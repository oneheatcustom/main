// RINWEBDEV-4454 Fortune Express — прогрес-бар нагорі лобі. v1.2.0: верстка Figma 148:255, дані з профілю Smartico.
// Сегмент (група B) перевіряє тригер. Без маркера BATTLE_PASS_OPT_IN — JOIN THE RIDE (шле client action і веде на лендинг), з маркером — станція й XP.
(function () {
  if (window.fe4454) { window.fe4454.route(); return; } // тег уже працює — не дублюємо

  var ROOT_ID = 'fe4454-bar', STYLE_ID = 'fe4454-style';
  var LOBBY_RE = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?casino\/lobby\/?$/i;
  var ANCHOR = '[data-scroll-container="widget-page-wrapper"]';  // старий фронт
  var ANCHOR2 = '[data-scroll-container="page-wrapper"]';        // новий фронт (pari-pro.com)
  var HUB_URL = '/en/fortune_express';         // лендинг
  var START = Date.UTC(2026, 10, 30, 18, 30);  // 01.12 00:00 IST
  var END = Date.UTC(2026, 11, 31, 18, 30);    // 01.01 00:00 IST — далі бар прихований
  var F_XP = 'ach_gems_balance';               // XP Tickets = геми, лише копляться
  var TAG_OPT = 'BATTLE_PASS_OPT_IN';          // маркер opt-in
  var ACT_OPT = 'BATTLE_PASS_OPT_IN';          // client action, той самий, що й Board the train на лендингу
  var XP = [0, 50, 200, 450, 800, 1300, 1750, 2250, 2850, 3550, 4550, 5450, 6450, 7600, 9000, 11000,
    12800, 14800, 17100, 19800, 23800, 27300, 31300, 36000, 41500, 50000];
  var timer = null, routeT = null, last = '', viewSent = false, gen = 0;
  // картинки зашиті в код, щоб не залежати від зовнішнього хоста
  var IMG_TRAIN = 'data:image/png;base64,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';
  var IMG_TICKET = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAMAAABpA6zvAAAA/1BMVEXc3CgkHh+gmyjh3WFiXCOtplv49my2swTb2ieDewbW0xiqqFyonU3SzRt1bwRnYWng2p+wpWv39/qqnTHEvFl/dnbGuCewpDFCPSPEvRrGqTDd1l+Wjo3/AAAXAFKpfx/VzGK8wQD/fwAAAP/QuaKqqqrFtznCuG7Mv398bioAAADv9wGqpwS4twTS1wKLhgfFxwJuaAnk6wOZlQV5cwjl5k9bVA7c4wP//wBjXArb2VQrJSS/vz9PSDWhnAjPyVUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADh2E5JAAAAQHRSTlPw//Tz/fEMCx77pAWbYAf/GmEJo/gCWF//9ypT/wEJCKX/AgMLA7JhFJYA//7+/f7+/v7+/f7+/gH+/v8E//7+CN+UiwAAApRJREFUeNpllOeSozAQhAUIsBeM83pzuHxCgYyMDbz/W92MBBf2+gdluz56UpcJ+ygdBNdrMn/bbXbwE3wgfxGfon+I7TaOfde9f9sgaUF9vUYzsdk8AuGCBqWW+Tm/J4nWFjwaIgxPp3iPhADxQS2r/Nw0DeV7Fk6O4Wkf+74/jlmWSQkPwUvk8vx8bmh1CFkCYMBiD9R1Xk2KVlpQuP1SVZUhq/GWXQn7yrZP/qHrurquC9KCDOveKaVm8ITgc+R5/lgjR2SBMijvla0OYI2ORxbU3cSltEyLNC2wgUyV0Ce22eQGDAAcxxqVknWTooAsXMrngRTB0hELvBH9wHBcO3IiU7fnfEBLJbL9AwvA8REmNlzqr50ytWTK+wF3VHGxfMANEs0WBBy9jrjAXXpKaWWKc46gKrKEvc4nfIQl+k9P6/5ycUACHQU14EBu2ILZUAT6y6Grib9eXy5IZqY09IggJ6tkBjWMgzehiF2cd9tjaUFFYvYwgVEUHDrZpq6DYD6NLUtuh/E/s91x6nHrEylTCnbOhRYWzJQwYK7iH9bx+Prd94WUbe84jeP0uMmiNT0O9jTU37IIFv7m+a7IpHBgidkdzFyYy/R4GRuLLobLaAaZgKBKdSfSNi0Ut7cu83I64flM9pgeAAdYbiZkK9sWpmhNJjI8oDFsGtglgJFHVDkACdlGYcYwj9TmEcHxBm7NNh4kqgTP3yhgIqO9muLYNIdvLCRsR3iljKd4z6xgMYL2y5nD0iFJ2E+h8mqJKBdGHOaFxVQTR6sCg6v1gkhumD9+0yCAQZjO9+4xgYVr9rIyurEiINsnvD4MqhT7F6ZtKD5qFwTBwmh1u1rAf8izvbXWIWixgIcOdfLfeyFw7BfTarKhcUj/wgAAAABJRU5ErkJggg==';
  var RED = '#FF3B3B', YEL = '#E6FF1F', GRY = '#9C9AA3', WHT = '#fff';
  var FONT = 'Inter,-apple-system,"Segoe UI",Roboto,sans-serif';

  function has(tags, name) {
    for (var i = 0; i < tags.length; i++) { if (tags[i] === name) { return true; } }
    return false;
  }

  function track(action, label) {
    try {
      window.analytics && window.analytics.push({
        schema: 'iglu:com.iolite_sv/gtm_custom_event/jsonschema/1-0-0',
        data: { event_category: 'temporary_event_fortune_express_bar', event_action: action, event_label: [{ key: 'state', value: String(label) }] }
      });
    } catch (e) {}
  }

  // null = бар не показуємо (не залогінений, після 01.01, Smartico ще не готовий)
  function readState() {
    var p;
    try { p = window._smartico.api.getUserProfile(); } catch (e) { return null; }
    if (!p) { return null; }
    var tags = p.core_public_tags || [];
    var opt = has(tags, TAG_OPT);
    var now = new Date().getTime();
    if (now >= END) { return null; }
    if (now < START) { return { s: 'teaser', left: START - now }; }
    if (!opt) { return { s: 'join' }; }
    var xp = parseInt(p[F_XP], 10) || 0;
    var st = 0;
    for (var i = 1; i < XP.length; i++) { if (xp >= XP[i]) { st = i; } }
    if (st >= 25) { return { s: 'done', xp: xp }; }
    return { s: 'active', st: st, xp: xp, need: XP[st + 1] - xp, big: (Math.floor(st / 5) + 1) * 5 - st };
  }

  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ---------- верстка (Figma 148:255) ----------
  var GIFT = '<svg class="fe-gf" viewBox="0 0 16 14.66" fill="none"><path d="M13 4.66H3C1.89543 4.66 1 5.55543 1 6.66V12.66C1 13.7646 1.89543 14.66 3 14.66H13C14.1046 14.66 15 13.7646 15 12.66V6.66C15 5.55543 14.1046 4.66 13 4.66Z" fill="#FF3B3B"/><path d="M14.5 2.16H1.5C0.671573 2.16 0 2.83157 0 3.66V4.66C0 5.48843 0.671573 6.16 1.5 6.16H14.5C15.3284 6.16 16 5.48843 16 4.66V3.66C16 2.83157 15.3284 2.16 14.5 2.16Z" fill="#FF8A8A"/><path d="M9 2.16H7V14.66H9V2.16Z" fill="#E6FF1F"/><path d="M8 2.16C5 -1.84 2 0.66 4.5 2.16H8ZM8 2.16C11 -1.84 14 0.66 11.5 2.16H8Z" fill="#E6FF1F"/></svg>';
  var HUB = '<i class="fe-h"><svg viewBox="0 0 29 29" fill="none"><circle cx="14.5" cy="14.5" r="14" fill="#fff" fill-opacity=".08" stroke="#FF3B3B" stroke-opacity=".6"/><path d="M12 9.5L17 14.5L12 19.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  var TK = '<i class="fe-tk"></i>';

  function flag(col) {
    return '<svg viewBox="0 0 7.4 8.2" width="6" height="7" fill="none"><path d="M0.7 8.2V0.7L6.7 2.7L0.7 4.7" stroke="' + col + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  }

  function F(w, s, c) { return 'font-weight:' + w + ';font-size:' + s + 'px;color:' + c + ';'; }
  function T(css, inner) { return '<div class="fe-t" style="' + css + '">' + inner + '</div>'; }
  function pos(i) { return Math.round((i - 1) / 24 * 10000) / 100; } // % по треку, станція 1 = 0, 25 = 100

  // st = поточна станція, rail = top рейки, labels = підписи 5..25, joined = активні кольори
  function route2(st, cls, rail, labels, joined) {
    var pct = st >= 1 ? pos(st) : 0;
    var o = '<div class="fe-k ' + cls + '" style="top:' + rail + 'px"><i class="fe-sl"></i><i class="fe-rl"></i><i class="fe-pg" style="width:' + pct + '%"></i>';
    for (var i = 1; i <= 25; i++) {
      var x = 'left:' + pos(i) + '%';
      if (i % 5) {
        o += '<i class="fe-dt ' + (i <= st ? 'fe-dp' : 'fe-df') + '" style="' + x + '"></i>';
      } else {
        o += '<i class="fe-bg ' + (i <= st ? 'fe-p' : joined ? 'fe-f' : 'fe-n') + '" style="' + x + '">' +
          (i === 25 ? flag(i <= st ? '#1A1A1E' : YEL) : '<u></u>') + '</i>';
        if (labels) { o += '<b class="fe-lb' + (i <= st ? ' fe-ly' : '') + '" style="' + x + '">' + i + '</b>'; }
      }
    }
    return o + '<i class="fe-tr" style="left:' + pct + '%;opacity:' + (joined ? 1 : 0.55) + '"></i></div>';
  }

  function cd(ms) {
    var m = Math.floor(ms / 60000), D = Math.floor(m / 1440), H = Math.floor((m % 1440) / 60);
    return D >= 1 ? D + 'd ' + H + 'h' : H + 'h ' + (m % 60) + 'm';
  }

  function stations(n) { return n === 1 ? 'station' : 'stations'; }

  function mobile(d) {
    var o = HUB + '<i class="fe-pm"></i>', c = d.s === 'teaser' || d.s === 'join';
    if (c) {
      o += T('left:16px;top:17px;' + F(700, 11, RED), 'NEW YEAR BATTLE PASS · 1–31 DEC') +
        T('left:16px;top:32px;' + F(700, 26, WHT), 'Fortune Express') +
        route2(0, 'fe-km', 115, false, false) +
        T('left:15px;top:134px;', GIFT) +
        T('left:36px;top:136px;' + F(700, 11, GRY), 'Big prizes at 5 · 10 · 15 · 20 · 25');
      if (d.s === 'join') {
        o += '<div class="fe-t fe-btn" style="right:16px;top:130px">JOIN THE RIDE</div>';
      } else {
        o += '<div class="fe-t fe-pill" style="right:16px;top:130px">Departs in ' + cd(d.left) + '</div>';
      }
      return o;
    }
    var done = d.s === 'done', st = done ? 25 : d.st;
    o += T('left:16px;top:15px;' + F(700, 11, RED), done ? 'ROUTE COMPLETED' : 'STATION') +
      T('left:16px;top:28px;line-height:1;' + F(800, 36, YEL), st) +
      T('left:16px;top:67px;' + F(700, 11, GRY), 'of 25') +
      T('left:48%;top:13px;display:flex;align-items:center;' + F(700, 11, RED), TK + 'XP TICKETS') +
      T('left:48%;top:32px;' + F(700, 24, WHT), num(d.xp)) +
      T('left:48%;top:64px;' + F(400, 12, GRY), done ? 'All 25 stations done!' :
        '<b>' + num(d.need) + ' XP</b><span style="margin-left:11px">to next station</span>') +
      route2(st, 'fe-km', 114, true, true) +
      T('left:15px;top:145px;display:flex;align-items:center;' + F(400, 12, GRY), GIFT + (done ?
        '<span style="margin-left:11px;font-weight:700;color:#fff">Welcome to 2027!</span>' :
        '<b style="margin-left:11px">' + d.big + '</b><span style="margin-left:5px">' + stations(d.big) + ' to the next big prize</span>'));
    return o;
  }

  function desk(d) {
    var o = HUB + '<i class="fe-pd" style="left:210px"></i><i class="fe-pd" style="right:218px"></i>';
    if (d.s === 'teaser' || d.s === 'join') {
      o += T('left:24px;top:25px;' + F(700, 11, RED), 'NEW YEAR BATTLE PASS') +
        T('left:24px;top:40px;' + F(700, 22, WHT), 'Fortune Express') +
        T('left:24px;top:72px;' + F(400, 12, GRY), '1–31 December') +
        route2(0, 'fe-kd', 60, true, false);
      if (d.s === 'join') {
        o += '<div class="fe-rs">' + T('left:28px;top:25px;' + F(700, 11, RED), 'START YOUR JOURNEY') +
          '<div class="fe-t fe-btn" style="left:28px;top:50px">JOIN THE RIDE</div></div>';
      } else {
        o += '<div class="fe-rs">' + T('left:28px;top:25px;' + F(700, 11, RED), 'DEPARTS IN') +
          T('left:28px;top:50px;' + F(800, 22, YEL), cd(d.left)) + '</div>';
      }
      return o;
    }
    var done = d.s === 'done', st = done ? 25 : d.st;
    o += T('left:24px;top:25px;' + F(700, 11, RED), done ? 'ROUTE COMPLETED' : 'YOUR STATION') +
      T('left:24px;top:40px;line-height:1;' + F(800, 44, YEL), st) +
      T('left:24px;top:90px;' + F(700, 12, GRY), 'of 25 stations');
    if (done) {
      o += '<div class="fe-t fe-mid" style="' + F(700, 13, WHT) + '"><span class="fe-fx">' + GIFT +
        '<span style="margin-left:8px">All 25 stations done — welcome to 2027!</span></span></div>';
    } else {
      o += '<div class="fe-t fe-mid" style="' + F(400, 13, GRY) + '"><span><b>' + num(d.need) + ' XP</b><span style="margin-left:13px">to next station</span></span>' +
        '<span class="fe-fx">' + GIFT + '<b style="margin-left:6px">' + d.big + '</b><span style="margin-left:5px">' + stations(d.big) + ' to the next big prize</span></span></div>';
    }
    o += route2(st, 'fe-kd', 72, true, true) + '<div class="fe-rs">' +
      T('left:28px;top:25px;display:flex;align-items:center;' + F(700, 11, RED), TK + 'XP TICKETS') +
      T('left:28px;top:42px;' + F(700, 30, WHT), num(d.xp)) +
      (done ? '' : T('left:28px;top:82px;' + F(400, 12, GRY), 'Open hub to earn more')) + '</div>';
    return o;
  }

  function html(d) {
    return '<div class="fe-c"><i class="fe-b"></i><i class="fe-in"></i><div class="fe-m">' + mobile(d) +
      '</div><div class="fe-d">' + desk(d) + '</div></div>';
  }

  // правило з префіксом #fe4454-bar; sel може бути списком через кому
  function r(sel, body) {
    var a = sel.split(','), o = [];
    for (var j = 0; j < a.length; j++) { o.push('#' + ROOT_ID + ' ' + a[j]); }
    return o.join(',') + '{' + body + '}';
  }

  // одна «дірка» маски (виріз-півколо квитка)
  function hole(at, rad, area) {
    return 'radial-gradient(circle ' + rad + 'px at ' + at + ',transparent ' + rad + 'px,#000 ' + (rad + 0.5) + 'px) ' + area + ' no-repeat';
  }
  function mask(list) { var m = list.join(','); return '-webkit-mask:' + m + ';mask:' + m + ';'; }

  function style() {
    if (document.getElementById(STYLE_ID)) { return; }
    var s = document.createElement('style');
    s.id = STYLE_ID;
    var abs = 'position:absolute;display:block;';
    var css =
      r('', 'display:block;align-self:stretch;margin:0 12px;color:#fff;font-family:' + FONT + ';font-size:12px;line-height:1.2;text-decoration:none;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 0 6px rgba(224,30,30,.55))') +
      r('*', 'box-sizing:border-box;margin:0;padding:0;font-style:normal;font-weight:400;letter-spacing:0;text-transform:none;text-decoration:none;color:inherit') +
      r('.fe-c', 'position:relative;height:168px') +
      r('.fe-b,.fe-m,.fe-d', abs + 'left:0;top:0;right:0;bottom:0') +
      r('.fe-d', 'display:none') +
      r('.fe-b', 'border-radius:16px;background:linear-gradient(115deg,#FF8A8A 0%,#E01E1E 50%,#FFA3A3 100%);' +
        mask([hole('0 86px', 9, '0 0/50% 100%'), hole('100% 86px', 9, '100% 0/51% 100%')])) +
      r('.fe-in', abs + 'left:1.5px;top:1.5px;right:1.5px;bottom:1.5px;border-radius:14.5px;' +
        'background:radial-gradient(ellipse 75% 75% at 50% 115%,rgba(255,59,59,.55),rgba(255,59,59,0)),linear-gradient(180deg,#0A0A0C 0%,#140606 55%,#4A0909 100%);' +
        mask([hole('-1.5px 84.5px', 10.5, '0 0/50% 100%'), hole('calc(100% + 1.5px) 84.5px', 10.5, '100% 0/51% 100%')])) +
      r('.fe-t', 'position:absolute;white-space:nowrap;line-height:1.2') +
      r('.fe-t b', 'font-weight:700;color:' + YEL) +
      r('.fe-pm', abs + 'left:14px;right:14px;top:86px;height:0;border-top:1.5px dashed rgba(176,0,0,.45)') +
      r('.fe-pd', abs + 'top:14px;height:92px;width:0;border-left:1.5px dashed rgba(176,0,0,.45)') +
      r('.fe-h', abs + 'top:26px;right:16px;width:28px;height:28px') +
      r('.fe-h svg', 'display:block;width:100%;height:100%;overflow:visible') +
      r('.fe-gf', 'display:block;flex:none;width:16px;height:14.66px;overflow:visible') +
      r('.fe-tk', 'display:block;flex:none;width:19px;height:14px;margin-right:4px;background:url(' + IMG_TICKET + ') center/contain no-repeat') +
      r('.fe-fx', 'display:flex;align-items:center') +
      r('.fe-mid', 'left:246px;right:254px;top:25px;display:flex;justify-content:space-between;align-items:center') +
      r('.fe-rs', abs + 'right:0;top:0;bottom:0;width:218px') +
      r('.fe-btn,.fe-pill', 'width:112px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:5px') +
      r('.fe-btn', 'background:linear-gradient(180deg,#F8FF13 60%,#F1D818 90%);color:#000;font-weight:700;font-size:12px;font-style:italic;text-transform:uppercase;box-shadow:inset 0 -1.3px 3.3px rgba(57,57,57,.2),inset 0 .3px 1.3px rgba(255,245,245,.5)') +
      r('.fe-pill', 'border:1px solid ' + YEL + ';color:' + YEL + ';font-weight:700;font-size:11px') +
      // траса
      r('.fe-k', 'position:absolute;height:0') +
      r('.fe-km', 'left:28px;right:28px') +
      r('.fe-kd', 'left:246px;right:254px') +
      r('.fe-k>*', 'position:absolute') +
      r('.fe-sl', 'display:block;top:-2px;height:8px;left:-1px;right:7px;background:repeating-linear-gradient(90deg,#2C2C33 0,#2C2C33 2px,transparent 2px,transparent 9px)') +
      r('.fe-rl', 'display:block;top:0;left:0;right:0;height:4px;border-radius:2px;background:#2B2B31') +
      r('.fe-pg', 'display:block;top:0;left:0;height:4px;border-radius:2px;background:linear-gradient(90deg,#FF3B3B,#E6FF1F);box-shadow:0 0 6px rgba(230,255,31,.6)') +
      r('.fe-dt', 'display:block;top:2px;width:3.2px;height:3.2px;margin:-1.6px 0 0 -1.6px;border-radius:50%') +
      r('.fe-dp', 'background:#1A1A1E') +
      r('.fe-df', 'background:#6A6A74') +
      r('.fe-bg', 'display:flex;align-items:center;justify-content:center;top:2px;border:2px solid;border-radius:50%') +
      r('.fe-km .fe-bg', 'width:14px;height:14px;margin:-7px 0 0 -7px') +
      r('.fe-kd .fe-bg', 'width:16px;height:16px;margin:-8px 0 0 -8px') +
      r('.fe-bg u', 'display:block;width:5px;height:5px;border-radius:50%;text-decoration:none') +
      r('.fe-p', 'background:' + YEL + ';border-color:' + YEL) +
      r('.fe-p u', 'background:#1A1A1E') +
      r('.fe-f,.fe-n', 'background:#1A1A1E') +
      r('.fe-f', 'border-color:' + RED) +
      r('.fe-n', 'border-color:#55555E') +
      r('.fe-f u,.fe-n u', 'background:' + RED) +
      r('.fe-lb', 'display:block;transform:translateX(-50%);font-weight:700;color:' + GRY) +
      r('.fe-lb.fe-ly', 'color:' + YEL) +
      r('.fe-km .fe-lb', 'top:11px;font-size:9px') +
      r('.fe-kd .fe-lb', 'top:14px;font-size:10px') +
      r('.fe-tr', 'display:block;background:url(' + IMG_TRAIN + ') center/contain no-repeat') +
      r('.fe-km .fe-tr', 'width:55px;height:25px;top:-25px;margin-left:-27.5px') +
      r('.fe-kd .fe-tr', 'width:51px;height:23px;top:-23px;margin-left:-25.5px') +
      // десктоп
      '@media (min-width:1024px){' + // нижче 1024 центр десктопа тісний — лишаємо мобільну картку
      r('', 'align-self:center;width:var(--widget-wrapper-width,100%);max-width:100%;margin:0') + // ширина як у віджетів лобі (100% − 2×40px)
      r('.fe-m', 'display:none') +
      r('.fe-d', 'display:block') +
      r('.fe-c', 'height:120px') +
      r('.fe-b', mask([hole('210px 0', 9, '0 0/50% 50%'), hole('calc(100% - 218px) 0', 9, '100% 0/51% 50%'),
        hole('210px 100%', 9, '0 100%/50% 51%'), hole('calc(100% - 218px) 100%', 9, '100% 100%/51% 51%')])) +
      r('.fe-in', mask([hole('208.5px -1.5px', 10.5, '0 0/50% 50%'), hole('calc(100% - 216.5px) -1.5px', 10.5, '100% 0/51% 50%'),
        hole('208.5px calc(100% + 1.5px)', 10.5, '0 100%/50% 51%'), hole('calc(100% - 216.5px) calc(100% + 1.5px)', 10.5, '100% 100%/51% 51%')])) +
      r('.fe-h', 'top:44px;right:22px;width:32px;height:32px') +
      '}';
    s.innerHTML = css;
    document.head.appendChild(s);
  }

  function removeBar() {
    var r = document.getElementById(ROOT_ID);
    if (r && r.parentNode) { r.parentNode.removeChild(r); }
    last = '';
  }

  function unmount() { // пішли з лобі: прибираємо бар і таймер
    removeBar();
    if (timer) { clearInterval(timer); timer = null; }
  }

  // бар — завжди першим у контейнері лобі; якщо сайт вставив щось вище, повертаємо наверх
  function paint() {
    if (!LOBBY_RE.test(location.pathname)) { return; } // уже пішли з лобі — відкладена спроба нічого не робить
    var d = readState();
    if (!d) { removeBar(); return; }
    var r = document.getElementById(ROOT_ID);
    var a = r ? r.parentNode : (document.querySelector(ANCHOR) || document.querySelector(ANCHOR2));
    if (!a) { return; } // лобі ще рендериться
    if (!r) {
      style();
      r = document.createElement('a');
      r.id = ROOT_ID;
      r.href = HUB_URL;
      r.onclick = function (e) {
        var st = r.getAttribute('data-s');
        track('fortune_express_bar_rinwebdev4454_click', st);
        if (st !== 'join') { return; }
        try { window._smartico.action(ACT_OPT); } catch (er) {}
        if (e && e.preventDefault) { e.preventDefault(); }
        setTimeout(function () { location.href = HUB_URL; }, 300); // даємо action піти до переходу
      };
      last = '';
    }
    if (a.firstChild !== r) { a.insertBefore(r, a.firstChild); }
    var h = html(d);
    if (h !== last) {
      r.setAttribute('data-s', d.s === 'active' ? 'station_' + d.st : d.s);
      r.innerHTML = h;
      last = h;
    }
    if (!viewSent) { viewSent = true; track('fortune_express_bar_rinwebdev4454_view', r.getAttribute('data-s')); }
  }

  function route() {
    if (routeT) { clearTimeout(routeT); }
    routeT = setTimeout(function () { // pushState + popstate можуть прийти разом — один прохід
      routeT = null;
      if (!LOBBY_RE.test(location.pathname)) { unmount(); return; }
      var tries = 0, my = ++gen;
      (function wait() { // віджети лобі вантажаться ліниво — 15 с кожні 0.5 с тримаємо бар нагорі
        if (my !== gen) { return; } // новий перехід — старий цикл зупиняється
        paint();
        if (++tries < 30) { setTimeout(wait, 500); }
      })();
      // профіль Smartico оновлюється по сокету — перечитуємо локально раз на 30 с, у фоновій вкладці ні
      if (!timer) { timer = setInterval(function () { if (!document.hidden) { paint(); } }, 30000); }
    }, 300);
  }

  window.fe4454 = { route: route };
  var ev = ['popstate', 'hashchange', 'pushState', 'replaceState'];
  for (var i = 0; i < ev.length; i++) { window.addEventListener(ev[i], route); }
  route();
})();
