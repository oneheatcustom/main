<style>
  /* ===== reset (scoped) ===================================================== */
  #pmcw-root,
  #pmcw-root *,
  #pmcw-root *::before,
  #pmcw-root *::after {
    box-sizing: border-box !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    letter-spacing: normal;
    text-decoration: none;
    text-transform: none;
    text-shadow: none;
    list-style: none;
    -webkit-tap-highlight-color: transparent;
    -webkit-font-smoothing: antialiased;
  }

  /* ===== overlay ============================================================ */
  #pmcw-root {
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483000 !important;
    display: flex !important;
    align-items: center;
    justify-content: center;
    font-family:
      "Raptor V2", "RaptorV2", "Raptor", Arial, Helvetica, sans-serif;
    font-style: italic;
    animation: pmcw-fade 0.22s ease-out both;
  }

  #pmcw-root .pmcw-overlay {
    position: absolute;
    inset: 0;
    background: rgba(5, 5, 5, 0.7);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
  }

  /* ===== card (mobile first — up to 1000px) ================================= */
  #pmcw-root .pmcw-card {
    /* --w drives EVERYTHING: 1 unit (--u) == 1/10 of a Figma px */
    --w: min(342px, 92vw);
    --u: calc(var(--w) / 34.2);

    position: relative;
    flex: 0 0 auto;
    width: var(--w);
    aspect-ratio: 684 / 811; /* == 342 x 405 card from Figma */
    border-radius: calc(var(--u) * 1.232);
    background-color: #000;
    background-image: url("https://static4.smr.vc/chat-attachments/a05ca129-f147-4ea2-86a3-7a96ba8467e1/263777/2.png");
    background-repeat: no-repeat;
    background-position: 50% 50%;
    background-size: 100% 100%;
    animation: pmcw-pop 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
  }

  /* ----- close -------------------------------------------------------------- */
  #pmcw-root .pmcw-close {
    position: absolute;
    top: calc(var(--u) * 1.449);
    left: calc(var(--u) * 29.302);
    width: calc(var(--u) * 1.449);
    height: calc(var(--u) * 1.449);
    display: block;
    color: #515151;
    text-decoration: none !important;
    cursor: pointer;
    transition:
      color 0.15s ease,
      transform 0.15s ease;
  }
  #pmcw-root .pmcw-close:hover {
    color: #fff;
    transform: scale(1.08);
  }
  #pmcw-root .pmcw-close svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  #pmcw-root .pmcw-copy {
    position: absolute;
    left: calc(var(--u) * 2.2);
    top: calc(var(--u) * 16.967);
    width: calc(var(--u) * 29.2);
    text-align: center;
  }

  #pmcw-root .pmcw-eyebrow,
  #pmcw-root .pmcw-subline {
    font-weight: 500;
    font-size: calc(var(--u) * 1.664);
    line-height: 0.85;
    color: #fff;
    text-transform: uppercase;
    white-space: nowrap;
  }
  #pmcw-root .pmcw-subline {
    margin-top: calc(var(--u) * 0.4) !important;
  }

  #pmcw-root .pmcw-headline {
    margin-top: calc(var(--u) * 0.4) !important;
    padding-left: calc(var(--u) * 1.135) !important;
    font-weight: 700;
    font-size: calc(var(--u) * 3.376);
    line-height: 0.85;
    color: #f8ff13;
    text-transform: uppercase;
    text-align: left;
  }

  #pmcw-root .pmcw-upto {
    display: none;
  }

  #pmcw-root .pmcw-amount {
    margin-top: calc(var(--u) * 0.41) !important;
    font-weight: 700;
    font-size: calc(var(--u) * 3.376);
    line-height: 0.85;
    color: #f8ff13;
    text-transform: uppercase;
    white-space: nowrap;
  }

  /* ----- CTA ---------------------------------------------------------------- */
  #pmcw-root .pmcw-cta {
    position: absolute;
    left: calc(var(--u) * 2.174);
    top: calc(var(--u) * 32.171);
    width: calc(var(--u) * 29.853);
    height: calc(var(--u) * 5.434);
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: calc(var(--u) * 0.506);
    background: linear-gradient(180deg, #f8ff13 60%, #f1d818 90%);
    box-shadow:
      inset 0 calc(var(--u) * 0.171) calc(var(--u) * 0.171)
        rgba(255, 255, 255, 0.25),
      inset 0 calc(var(--u) * 0.086) calc(var(--u) * 0.342)
        rgba(255, 245, 245, 0.5),
      inset 0 calc(var(--u) * -0.342) calc(var(--u) * 0.856)
        rgba(57, 57, 57, 0.2);
    color: #000;
    font-weight: 700;
    font-size: calc(var(--u) * 1.811);
    line-height: 0.8;
    text-transform: uppercase;
    text-align: center;
    text-decoration: none !important;
    user-select: none;
    -webkit-user-select: none;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    transition:
      filter 0.15s ease,
      transform 0.1s ease;
  }
  #pmcw-root .pmcw-cta:hover {
    filter: brightness(1.06);
  }
  #pmcw-root .pmcw-cta:active {
    transform: translateY(1px);
  }
  #pmcw-root .pmcw-cta > span {
    display: block;
    text-transform: uppercase;
  }

  @media (min-width: 1001px) {
    #pmcw-root .pmcw-card {
      --w: min(933px, 94vw);
      --u: calc(var(--w) / 93.3);
      aspect-ratio: 1200 / 619; /* == 933 x 481 card from Figma */
      border-radius: calc(var(--u) * 1.7);
      background-image: url("https://static4.smr.vc/chat-attachments/a05ca129-f147-4ea2-86a3-7a96ba8467e1/263777/1.png");
    }

    #pmcw-root .pmcw-close {
      top: calc(var(--u) * 3);
      left: calc(var(--u) * 86.4);
      width: calc(var(--u) * 2.6);
      height: calc(var(--u) * 2.6);
    }

    #pmcw-root .pmcw-copy {
      left: calc(var(--u) * 36.3);
      top: calc(var(--u) * 8);
      width: calc(var(--u) * 50.6);
    }

    #pmcw-root .pmcw-eyebrow,
    #pmcw-root .pmcw-subline {
      font-size: calc(var(--u) * 2.826);
    }
    #pmcw-root .pmcw-subline {
      margin-top: calc(var(--u) * 0.66) !important;
    }

    #pmcw-root .pmcw-headline {
      margin-top: calc(var(--u) * 0.683) !important;
      padding-left: calc(var(--u) * 1.927) !important;
      font-size: calc(var(--u) * 5.734);
    }

    #pmcw-root .pmcw-upto {
      display: inline;
      margin-left: calc(var(--u) * 1.2) !important;
      font-weight: 500;
      font-size: calc(var(--u) * 2.826);
      color: #fff;
      text-transform: uppercase;
      white-space: nowrap;
    }

    #pmcw-root .pmcw-amount {
      margin-top: calc(var(--u) * 0.7) !important;
      font-size: calc(var(--u) * 5.734);
    }

    #pmcw-root .pmcw-cta {
      left: calc(var(--u) * 36.3);
      top: calc(var(--u) * 33);
      width: calc(var(--u) * 50.6);
      height: calc(var(--u) * 8.7);
      border-radius: calc(var(--u) * 0.8);
      font-size: calc(var(--u) * 2.6);
      box-shadow:
        inset 0 calc(var(--u) * 0.271) calc(var(--u) * 0.271)
          rgba(255, 255, 255, 0.25),
        inset 0 calc(var(--u) * 0.135) calc(var(--u) * 0.541)
          rgba(255, 245, 245, 0.5),
        inset 0 calc(var(--u) * -0.541) calc(var(--u) * 1.353)
          rgba(57, 57, 57, 0.2);
    }
  }

  @keyframes pmcw-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes pmcw-pop {
    from {
      opacity: 0;
      transform: scale(0.94);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    #pmcw-root,
    #pmcw-root .pmcw-card {
      animation: none !important;
    }
  }
</style>

<div
  id="pmcw-root"
  role="dialog"
  aria-modal="true"
  aria-label="Crypto welcome pack"
>
  <div class="pmcw-overlay" data-pmcw="overlay"></div>

  <div class="pmcw-card">
    <a
      class="pmcw-close"
      href="#"
      role="button"
      aria-label="Close"
      data-pmcw="close"
    >
      <svg viewBox="0 0 26 26" aria-hidden="true" focusable="false">
        <path
          d="M3.9 3.9 22.1 22.1M22.1 3.9 3.9 22.1"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      </svg>
    </a>

    <div class="pmcw-copy">
      <div class="pmcw-eyebrow">Get your Welcome pack of</div>
      <div class="pmcw-headline">
        4 crypto 800%<br />bonuses<span class="pmcw-upto">with up to</span>
      </div>
      <div class="pmcw-amount">3000 USDT/USDC</div>
      <!-- TYPO from Figma: "yoyr" -> "your" -->
      <div class="pmcw-subline">for yoyr first crypto deposit!</div>
    </div>

    <button class="pmcw-cta" data-pmcw="cta">
      <span>Take it</span>
    </button>
  </div>
</div>

  function pmcwInit() {
    var root = document.getElementById("pmcw-root");
    if (!root || root.dataset.pmcwBound) return;
    root.dataset.pmcwBound = "1";

    function close(e) {
      if (e) e.preventDefault();
      root.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape" || e.keyCode === 27) close();
    }

    root.querySelector('[data-pmcw="close"]').addEventListener("click", close);
    root.querySelector('[data-pmcw="overlay"]').addEventListener("click", close);
    root.querySelector('[data-pmcw="cta"]').addEventListener("click", function () {
        history.pushState({}, '', '/regtel/800');});
    document.addEventListener("keydown", onKey);

  }
  pmcwInit();
