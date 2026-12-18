(function () {
  if (window.vtBar) { window.vtBar.route(); return; } // тег уже працює — не дублюємо

  // ---------- налаштування ----------
  var ROOT_ID = 'vt-bar', STYLE_ID = 'vt-style';
  var HOME_RE = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/?)?$/i;        // головна: /, /en, /en/, /en-in/
  var WIDGET = '[data-a-w*=\'"widget_id":"7fc3f51f-2d8b-419d-84d9-ebbfe2268bf3"\']'; // віджет CMS «For prospecting TEST» на головній
  // id місій Smartico (17.12). Гейт = 15 днів; у кожного гейту три лінії: sport / casino / mix.
  // main — 15 основних місій (вони і є «Missions done X of 15»); bonus і complete на барі не рахуються, лише для довідки.
  var TRACK = [
    { // Gate 1 · Start (дні 1–15)
      sport:  { main: [80849, 80850, 80851, 80852, 80853, 80854, 80855, 80856, 80857, 80858, 80859, 80860, 80861, 80862, 80886], bonus: [80863, 80867, 80868], complete: 80873 },
      casino: { main: [80849, 80850, 80851, 80852, 80863, 80864, 80865, 80866, 80867, 80868, 80869, 80870, 80871, 80872, 80886], bonus: [80857, 80858, 80860], complete: 80874 },
      mix:    { main: [80849, 80850, 80851, 80852, 80853, 80855, 80857, 80859, 80861, 80864, 80866, 80868, 80870, 80872, 80886], bonus: [], complete: 80875 }
    },
    { // Gate 2 · Rise (дні 16–30)
      sport:  { main: [80876, 80877, 80878, 80879, 80880, 80881, 80882, 80883, 80884, 80885, 80887, 80888, 80889, 80890, 80891], bonus: [80892, 80897, 80898], complete: 80902 },
      casino: { main: [80876, 80877, 80878, 80879, 80887, 80892, 80893, 80894, 80895, 80896, 80897, 80898, 80899, 80900, 80901], bonus: [80884, 80885, 80889], complete: 80903 },
      mix:    { main: [80876, 80877, 80878, 80879, 80880, 80882, 80884, 80887, 80888, 80890, 80893, 80895, 80897, 80899, 80901], bonus: [], complete: 80904 }
    },
    { // Gate 3 · Elite (дні 31–45)
      sport:  { main: [80905, 80906, 80907, 80908, 80909, 80910, 80911, 80912, 80913, 80914, 80915, 80916, 80917, 80918, 80919], bonus: [80920, 80925, 80926], complete: 80931 },
      casino: { main: [80905, 80906, 80907, 80908, 80909, 80921, 80922, 80923, 80924, 80925, 80926, 80927, 80928, 80929, 80930], bonus: [80914, 80915, 80917], complete: 80932 },
      mix:    { main: [80905, 80906, 80907, 80908, 80909, 80910, 80912, 80914, 80916, 80918, 80922, 80924, 80926, 80928, 80930], bonus: [], complete: 80933 }
    }
  ];
  var LANES = ['sport', 'casino', 'mix'];
  // Заглушка «Choose Your Way» для тих, хто ще не обрав лінію. Кому її показувати:
  // VIP_RE = null — тег покладається на тригер GTM (тег запускається лише для VIP, як сегмент у 4454);
  // VIP_RE = /.../ — додатково перевіряємо core_public_tags профілю Smartico на цей маркер.
  var SHOW_CHOOSE = true;
  var VIP_RE = null;
  // лінію обрано, але Smartico ще не віддав дати треку — замість пустого місця заглушка (текст уточнюємо)
  var SOON_TEXT = 'Your track starts soon';
  // день треку дає JS-маркер Smartico PROSPECT_DAY_N у профілі (Journey щодня міняє на наступний)
  var DAY_RE = /^PROSPECT_DAY_(\d+)$/i;
  var GATE_DAYS = 15, GATES = TRACK.length, DAYS = GATES * GATE_DAYS; // 45 днів
  var CHEVRONS = 33;
  var DAY_MS = 86400000;
  var timer = null, routeT = null, fastT = null, last = '', viewSent = false;
  var why = 'тег ще не запускав перевірку'; // остання причина, чому бару немає — для window.vtBar.debug()
  var missions = null, msBusy = false, msSub = false;

  // картинки з CMS (Strapi uploads); шлях відносний — працює на обох доменах
  var IMG_BG = '/content/uploads/vt_bg_061fa0d004.webp';
  var IMG_G1 = '/content/uploads/vt_gate1_ea0cbdeb7e.webp';  // Figma «mission - Gate 1»
  var IMG_G2 = '/content/uploads/vt_gate2_8b1dea3ab8.webp';  // Figma «mission - Gate 2»
  var IMG_G3 = '/content/uploads/vt_gate3_fb1869669f.webp';  // Figma «mission - Gate 3»
  var IMG_WAY = '/content/uploads/vt_choose_way_a4abc7c3b7.webp';  // Figma «mission - Choose Your Way» (компас)
  var YEL = '#F8FF13';
  var FONT = '"Raptor V2","Raptor",Inter,-apple-system,"Segoe UI",Roboto,sans-serif';

  // ---------- аналітика (формат тест-фіч: temporary_event_<фіча>, дія, label — масив key/value) ----------
  function track(action, label) {
    try {
      window.analytics && window.analytics.push({
        schema: 'iglu:com.iolite_sv/gtm_custom_event/jsonschema/1-0-0',
        data: { event_category: 'temporary_event_vip_track_bar', event_action: action, event_label: [{ key: 'state', value: String(label) }] }
      });
    } catch (e) {}
  }

  // ---------- місії (Smartico getMissions, асинхронно) ----------
  function setMissions(list) { missions = list || []; paint(); }

  function loadMissions() {
    var api;
    try { api = window._smartico.api; } catch (e) {}
    if (msBusy || !api || !api.getMissions) { return; }
    msBusy = true;
    try {
      // один запит із підпискою: далі Smartico сам шле оновлення по сокету, опитування не потрібне
      var pr = msSub ? api.getMissions() : api.getMissions({ onUpdate: setMissions });
      msSub = true;
      if (pr && pr.then) {
        pr.then(function (l) { msBusy = false; setMissions(l); }, function () { msBusy = false; });
      } else { msBusy = false; if (pr) { setMissions(pr); } }
    } catch (e) { msBusy = false; }
  }

  function ts(v) { v = +v || 0; return v && v < 1e12 ? v * 1000 : v; } // Smartico віддає мс; секунди теж приймаємо

  function isVip(p) { // VIP для заглушки: без VIP_RE довіряємо тригеру GTM
    if (!VIP_RE) { return true; }
    var tags = p.core_public_tags || [];
    for (var i = 0; i < tags.length; i++) { if (VIP_RE.test(String(tags[i]))) { return true; } }
    return false;
  }

  // Вибір лінії робиться в розділі Smartico 2441: client action «vip track lane» з core_location = sport / casino / mix.
  // У профілі маркера немає, тому лінію бачимо по місіях: після вибору Smartico відкриває місії обраної лінії.
  // Рахуємо лише місії, унікальні для лінії (спільні 80849… є у всіх), плюс її «Gate complete»; доступна = прийшла і не is_locked.
  var UNIQUE = (function () { // UNIQUE[g][lane] = id, що є лише в цій лінії гейту g
    var out = [], g, k, j, i;
    for (g = 0; g < TRACK.length; g++) {
      out[g] = {};
      for (k = 0; k < LANES.length; k++) {
        var mine = TRACK[g][LANES[k]].main, u = [];
        for (i = 0; i < mine.length; i++) {
          var shared = false;
          for (j = 0; j < LANES.length; j++) {
            if (j !== k && TRACK[g][LANES[j]].main.indexOf(mine[i]) >= 0) { shared = true; }
          }
          if (!shared) { u.push(mine[i]); }
        }
        u.push(TRACK[g][LANES[k]].complete);
        out[g][LANES[k]] = u;
      }
    }
    return out;
  })();

  function avail(m) { return !!m && !m.is_locked; }

  // лінія гравця або null (ще не обрав / не учасник): та, чиїх унікальних місій доступно найбільше, без нічиєї
  function laneOf(byId) {
    var best = null, bestN = 0, tie = false;
    for (var k = 0; k < LANES.length; k++) {
      var n = 0;
      for (var g = 0; g < TRACK.length; g++) {
        var ids = UNIQUE[g][LANES[k]];
        for (var i = 0; i < ids.length; i++) { if (avail(byId[ids[i]])) { n++; } }
      }
      if (n > bestN) { bestN = n; best = LANES[k]; tie = false; } else if (n && n === bestN) { tie = true; }
    }
    return tie ? null : best;
  }

  function trackCount(byId) { // скільки місій треку (80849–80933) прийшло з getMissions
    var n = 0;
    for (var id in byId) { if (+id >= 80849 && +id <= 80933) { n++; } }
    return n;
  }

  // основні місії гейту g (0..2) лінії lane: { done, total, from, till }
  function gateStats(g, lane, byId) {
    var ids = TRACK[g][lane].main, d = 0, from = 0, till = 0;
    for (var i = 0; i < ids.length; i++) {
      var m = byId[ids[i]];
      if (!m) { continue; }
      if (m.is_completed) { d++; }
      var f = ts(m.active_from_ts), u = ts(m.active_till_ts);
      if (f && (!from || f < from)) { from = f; }
      if (u > till) { till = u; }
    }
    return { done: d, total: ids.length, from: from, till: till };
  }

  function dayTag(p) { // номер дня з маркера; якщо раптом два маркери — беремо більший
    var tags = (p && p.core_public_tags) || [], d = 0, m;
    for (var i = 0; i < tags.length; i++) {
      m = DAY_RE.exec(String(tags[i]));
      if (m && +m[1] > d) { d = +m[1]; }
    }
    return d;
  }

  // null = бар не показуємо (не залогінений, місії ще не прийшли, лінію не обрано, трек не йде)
  function readState() {
    var p;
    try { p = window._smartico.api.getUserProfile(); } catch (e) { why = 'Smartico ще не завантажився (_smartico.api недоступний)'; return null; }
    if (!p) { why = 'немає профілю Smartico — гравець не залогінений'; return null; } // місії не запитуємо
    if (!missions) { why = msBusy ? 'чекаємо відповідь getMissions()' : 'getMissions() недоступний або впав'; loadMissions(); return null; }
    var byId = {}, i, g;
    for (i = 0; i < missions.length; i++) { if (missions[i] && missions[i].id != null) { byId[missions[i].id] = missions[i]; } }
    var lane = laneOf(byId);
    if (!lane) {
      if (SHOW_CHOOSE && isVip(p)) { return { s: 'choose' }; } // VIP, але лінію ще не обрано — заглушка з компасом
      why = 'лінію не визначено: місій треку ' + trackCount(byId) + ', гравець ще не обрав лінію' +
        (SHOW_CHOOSE ? ' і не проходить VIP_RE' : '');
      return null;
    }
    var mDay = dayTag(p);
    if (mDay) { // є маркер дня: гейт і дні до нього рахуємо з нього (гейт = 15 днів)
      if (mDay > DAYS) { why = 'маркер PROSPECT_DAY_' + mDay + ' — трек завершено'; return null; }
      var mg = Math.ceil(mDay / GATE_DAYS), ms = gateStats(mg - 1, lane, byId);
      return { s: 'active', lane: lane, day: mDay, gate: mg, toGate: mg * GATE_DAYS - mDay + 1,
        done: ms.done, total: ms.total, left: ms.total - ms.done };
    }
    // маркера немає — старт треку з дат місій будь-якого гейту (місії минулих гейтів Smartico може вже не віддавати)
    var st = [], start = 0;
    for (g = 0; g < GATES; g++) {
      st[g] = gateStats(g, lane, byId);
      var c = st[g].from ? st[g].from - g * GATE_DAYS * DAY_MS : 0;
      if (c && (!start || c < start)) { start = c; }
    }
    var now = new Date().getTime();
    if (!start || now < start) { return { s: 'soon', lane: lane }; } // немає дат або трек ще не почався
    if (now >= start + DAYS * DAY_MS) { why = 'трек завершено (45 днів від ' + new Date(start).toISOString() + ')'; return null; }
    var day = Math.floor((now - start) / DAY_MS) + 1, gate = 0;
    for (g = 0; g < GATES; g++) { // поточний гейт — перший, чий дедлайн ще попереду (дедлайн з active_till_ts, інакше за днями)
      var till = st[g].till || start + (g + 1) * GATE_DAYS * DAY_MS;
      if (till > now) { gate = g + 1; st[g].till = till; break; }
    }
    if (!gate) { why = 'усі гейти позаду'; return null; }
    var s = st[gate - 1];
    return { s: 'active', lane: lane, day: day, gate: gate, toGate: Math.max(1, Math.ceil((s.till - now) / DAY_MS)),
      done: s.done, total: s.total, left: s.total - s.done };
  }

  // ---------- верстка (одна розмітка, розміри мобільного/десктопа — у CSS) ----------
  function line(d) {
    var on = Math.round(CHEVRONS * d.done / d.total), o = '';
    for (var i = 0; i < CHEVRONS; i++) {
      o += '<i class="' + (i < on ? 'vt-cy' : 'vt-cg') + '" style="left:calc((100% - var(--vt-cw)) * ' +
        Math.round(i / (CHEVRONS - 1) * 10000) / 10000 + ')"></i>';
    }
    return o;
  }

  function html(d) {
    if (d.s === 'choose') { return htmlChoose(); }
    if (d.s === 'soon') { return htmlSoon(); }
    return '<div class="vt-c"><i class="vt-e1"></i><i class="vt-e2"></i><i class="vt-bg"></i>' +
      '<div class="vt-f"><i class="vt-n"></i>' +
      '<div class="vt-ttl">Day ' + d.day + ' of ' + DAYS + '</div>' +
      '<div class="vt-eb">' + d.toGate + (d.toGate === 1 ? ' day' : ' days') + ' to gate ' + d.gate + '</div>' +
      '<div class="vt-ln">' + line(d) + '</div>' +
      '<div class="vt-row">' +
      '<span class="vt-gp vt-g1"><span class="vt-lb">Missions done:</span><b class="vt-v">' +
        d.done + ' of ' + d.total + '</b></span>' +
      '<span class="vt-gp vt-g2"><span class="vt-lb">Missions left:</span><b class="vt-v">' +
        d.left + '</b></span>' +
      '<span class="vt-gp vt-g3"><span class="vt-lb">Next gate:</span><i class="vt-ic"><u class="vt-i' + d.gate + '"></u></i></span>' +
      '</div></div></div>';
  }

  // заглушка до вибору лінії: та сама картка, сіра траса, компас і заклик обрати шлях (клік → розділ 2441)
  function htmlChoose() {
    return '<div class="vt-c vt-chs"><i class="vt-e1"></i><i class="vt-e2"></i><i class="vt-bg"></i>' +
      '<div class="vt-f"><i class="vt-n"></i>' +
      '<div class="vt-ttl">Choose your way</div>' +
      '<div class="vt-eb">VIP Track &middot; ' + DAYS + ' days</div>' +
      '<div class="vt-ln">' + line({ done: 0, total: 1 }) + '</div>' +
      '<div class="vt-row">' +
      '<span class="vt-gp vt-g1"><b class="vt-v">Sport &middot; Casino &middot; Mix</b></span>' +
      '<span class="vt-gp vt-g2"><b class="vt-cta">Choose now &rsaquo;</b></span>' +
      '<span class="vt-gp vt-g3"><span class="vt-lb">Start:</span><i class="vt-ic"><u class="vt-i0"></u></i></span>' +
      '</div></div></div>';
  }

  // заглушка, поки немає дат треку: та сама картка, лише великий текст по центру; клік → посилання віджета
  function htmlSoon() {
    return '<div class="vt-c vt-soon"><i class="vt-e1"></i><i class="vt-e2"></i><i class="vt-bg"></i>' +
      '<div class="vt-f"><i class="vt-n"></i><div class="vt-ttl">' + SOON_TEXT + '</div></div></div>';
  }

  // правило з префіксом #vt-bar; sel може бути списком через кому
  function r(sel, body) {
    var a = sel.split(','), o = [];
    for (var j = 0; j < a.length; j++) { o.push('#' + ROOT_ID + ' ' + a[j]); }
    return o.join(',') + '{' + body + '}';
  }

  function chev(col) {
    return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 8.105 6.891\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M8.104 3.445L4.659 6.891H0L3.445 3.445L0 0H4.659Z\' fill=\'%23' + col + '\'/%3E%3C/svg%3E") center/100% 100% no-repeat';
  }

  function style() {
    if (document.getElementById(STYLE_ID)) { return; }
    var s = document.createElement('style');
    s.id = STYLE_ID;
    var abs = 'position:absolute;display:block;';
    var glow = [], k;
    for (k = 0; k < 8; k++) { glow.push('0 0 8.5px rgba(250,255,97,.39)'); }
    var css =
      // ---------- мобільний (Figma 5086:110, 343×84) ----------
      r('', 'display:block;width:100%;margin:0;color:#fff;font-family:' + FONT + ';line-height:1;text-decoration:none;-webkit-tap-highlight-color:transparent') +
      // віджет: висота за вмістом; картинку віджета ховаємо, лише поки наш бар усередині посилання
      WIDGET + ' a{height:auto}' +
      WIDGET + ' a>#' + ROOT_ID + '~*{display:none}' +
      r('*', 'box-sizing:border-box;margin:0;padding:0;font-style:normal;letter-spacing:0;text-decoration:none;color:inherit') +
      r('.vt-c', 'position:relative;height:84px;overflow:hidden;border-radius:8px;background:linear-gradient(180deg,#000 0%,#18022F 100%);--vt-cw:8.105px') +
      r('.vt-e1,.vt-e2,.vt-bg,.vt-f,.vt-n', abs) +
      r('.vt-e1', 'left:-9px;top:90px;width:248px;height:118px;border-radius:50%;background:#7700F1;filter:blur(38.85px)') +
      r('.vt-e2', 'left:172px;top:-70px;width:184px;height:118px;border-radius:50%;background:' + YEL + ';filter:blur(50px)') +
      r('.vt-bg', 'left:-11px;right:-25px;top:-30px;height:214px;background:url(' + IMG_BG + ') center/cover no-repeat;mix-blend-mode:luminosity;opacity:.4') +
      r('.vt-f', 'left:11px;right:10px;top:10px;height:65px;border-radius:8px;background:rgba(0,0,0,.15)') +
      r('.vt-n', 'left:0;top:0;right:0;bottom:0;border:1px solid ' + YEL + ';border-radius:inherit;box-shadow:' + glow.join(',')) +
      r('.vt-ttl,.vt-eb', 'position:absolute;white-space:nowrap;text-transform:uppercase') +
      r('.vt-ttl', 'left:13px;top:8px;font-weight:600;font-size:11.788px;color:' + YEL) +
      r('.vt-eb', 'right:13px;top:10px;font-weight:400;font-size:8px;line-height:10px') +
      r('.vt-ln', abs + 'left:13px;right:13px;top:24px;height:6.891px') +
      r('.vt-ln i', abs + 'top:0;width:var(--vt-cw);height:100%') +
      r('.vt-cy', 'background:' + chev('F8FF13')) +
      r('.vt-cg', 'background:' + chev('B7B7B7')) +
      r('.vt-row', 'position:absolute;left:13px;right:13px;top:42px;height:14px;display:flex;justify-content:space-between;align-items:center;white-space:nowrap') +
      r('.vt-gp', 'display:flex;align-items:center') +
      r('.vt-lb', 'font-weight:400;font-size:6px;text-transform:uppercase;margin-right:2px') +
      r('.vt-v', 'font-weight:700;font-size:14px') +
      r('.vt-g3 .vt-lb', 'margin-right:7px') +
      r('.vt-ic', 'position:relative;top:-3px;display:block;flex:none;width:31.07px;height:25.55px;overflow:hidden') +
      r('.vt-ic u', abs + 'left:-1.38px;top:-3.45px;width:32.45px;height:32.45px') +
      r('.vt-i1', 'background:url(' + IMG_G1 + ') center/cover no-repeat') +
      r('.vt-i2', 'background:url(' + IMG_G2 + ') center/cover no-repeat') +
      r('.vt-i3', 'background:url(' + IMG_G3 + ') center/cover no-repeat') +
      r('.vt-i0', 'background:url(' + IMG_WAY + ') center/cover no-repeat') +
      r('.vt-cta', 'font-weight:700;font-size:11px;text-transform:uppercase;color:' + YEL) +
      r('.vt-chs .vt-v', 'font-size:12px') +
      r('.vt-soon .vt-ttl', 'left:0;right:0;top:50%;-webkit-transform:translateY(-50%);transform:translateY(-50%);padding:0 12px;white-space:normal;text-align:center;font-size:18px;line-height:1.15') +
      // ---------- десктоп (Figma 4407:277, 960×120) ----------
      '@media (min-width:1024px){' +
      r('.vt-c', 'height:120px;border-radius:0;background:linear-gradient(180deg,#000 0%,#2F035C 100%);--vt-cw:16.44px') +
      r('.vt-e1', 'left:107px') +
      r('.vt-e2', 'left:288px') +
      r('.vt-bg', 'left:0;right:0;top:-155px;height:543px') +
      r('.vt-f', 'left:14px;right:14px;top:14px;height:92px;border-radius:18px') +
      r('.vt-ttl', 'left:19px;top:19px;font-size:29.204px') +
      r('.vt-eb', 'left:19px;right:auto;top:54px;font-size:14.883px;line-height:18px') +
      r('.vt-ln', 'left:274px;right:35px;top:27px;height:13.978px') +
      r('.vt-row', 'left:274px;right:34px;top:58px;height:16px') +
      r('.vt-lb', 'font-size:9.266px;margin-right:8px') +
      r('.vt-g2 .vt-lb', 'margin-right:5px') +
      r('.vt-g3 .vt-lb', 'margin-right:8px') +
      r('.vt-v', 'font-size:16.186px') +
      r('.vt-cta', 'font-size:13px') +
      r('.vt-chs .vt-ttl', 'font-size:22px;top:22px') +
      r('.vt-chs .vt-v', 'font-size:16.186px') +
      r('.vt-soon .vt-ttl', 'font-size:34px') +
      r('.vt-ic', 'top:-6px;width:39px;height:32px') +
      r('.vt-ic u', 'left:-1.85px;top:-4.63px;width:43.55px;height:43.55px') +
      '}';
    s.innerHTML = css;
    document.head.appendChild(s);
  }

  // ---------- монтування ----------
  function removeBar() {
    var el = document.getElementById(ROOT_ID);
    if (el && el.parentNode) { el.parentNode.removeChild(el); }
    last = '';
  }

  function unmount() { // пішли з головної: прибираємо бар і таймер
    removeBar();
    if (timer) { clearInterval(timer); timer = null; }
    if (fastT) { clearTimeout(fastT); fastT = null; }
  }

  function label(d) {
    if (d.s === 'choose') { return 'choose_your_way'; }
    if (d.s === 'soon') { return d.lane + '_upcoming_soon'; }
    return d.lane + '_gate_' + d.gate + '_day_' + d.day;
  }

  // true = бар на місці; бар — першим у посиланні віджета, картинку віджета ховає CSS
  function paint() {
    if (!HOME_RE.test(location.pathname)) { why = 'не головна сторінка: ' + location.pathname; return true; } // уже пішли з головної
    var d = readState();
    if (!d) { removeBar(); return false; }
    var w = document.querySelector(WIDGET), host = w && w.querySelector('a');
    if (!host) { removeBar(); why = 'не знайдено віджет ' + WIDGET; return false; }
    var el = document.getElementById(ROOT_ID);
    if (!el) {
      style();
      el = document.createElement('div');
      el.id = ROOT_ID;
      el.onclick = function () { track('vip_track_bar_rinwebdev4545_click', el.getAttribute('data-s')); }; // перехід робить саме посилання віджета
      last = '';
    }
    if (host.firstChild !== el) { host.insertBefore(el, host.firstChild); } // сайт перемалював віджет — повертаємо
    var h = html(d);
    if (h !== last) {
      el.setAttribute('data-s', label(d));
      el.innerHTML = h;
      last = h;
    }
    if (!viewSent) { viewSent = true; track('vip_track_bar_rinwebdev4545_view', label(d)); }
    return true;
  }

  function route() {
    if (routeT) { clearTimeout(routeT); }
    routeT = setTimeout(function () { // pushState + popstate можуть прийти разом — один прохід
      routeT = null;
      if (!HOME_RE.test(location.pathname)) { unmount(); return; }
      var tries = 0;
      if (fastT) { clearTimeout(fastT); } // один цикл на захід на головну
      (function wait() { // перші 15 с кожні 0.5 с: чекаємо дані і повертаємо бар, якщо сайт перемалював віджет
        fastT = null;
        paint();
        if (++tries < 30) { fastT = setTimeout(wait, 500); }
      })();
      // далі раз на 3 с: бар на місці — лише локальна перевірка без запитів; місії оновлює підписка onUpdate
      if (!timer) { timer = setInterval(function () { if (!document.hidden) { paint(); } }, 3000); }
    }, 300);
  }

  // діагностика в консолі: window.vtBar.debug()
  function debug() {
    var p = null, out, st = readState(); // спершу перевірка, щоб why був актуальним
    try { p = window._smartico.api.getUserProfile(); } catch (e) {}
    out = { bar: !!document.getElementById(ROOT_ID), reason: document.getElementById(ROOT_ID) ? 'бар показано' : (st ? 'дані є, бар ще не вставлено' : why),
      path: location.pathname, home: HOME_RE.test(location.pathname), smartico: !!window._smartico, profile: !!p,
      widget: !!document.querySelector(WIDGET),
      missionsLoaded: missions ? missions.length : null, state: st };
    if (missions) {
      var byId = {}; for (var i = 0; i < missions.length; i++) { if (missions[i]) { byId[missions[i].id] = missions[i]; } }
      out.trackMissions = trackCount(byId); out.lane = laneOf(byId);
    }
    if (p) {
      var tg = p.core_public_tags || [], pt = [];
      for (var t = 0; t < tg.length; t++) { if (/^PROSPECT/i.test(String(tg[t]))) { pt.push(tg[t]); } }
      out.dayMarker = dayTag(p); out.prospectTags = pt;
    }
    return out;
  }

  window.vtBar = { route: route, debug: debug };
  var ev = ['popstate', 'hashchange', 'pushState', 'replaceState'];
  for (var i = 0; i < ev.length; i++) { window.addEventListener(ev[i], route); }
  route();
})();
