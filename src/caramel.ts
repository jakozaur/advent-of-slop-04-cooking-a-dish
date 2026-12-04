// 炒糖色 · caramelize-the-sugar — the knife-edge signature step of 红烧肉, as a reflex mini-game.
// Contract: main.ts calls initCaramelGame on the #caramel-game mount.
// On every perfect amber we emit `caramel:win` (bubbling CustomEvent) on the mount
// for the certificate module listening further down the page.

/* ------------------------------------------------------------------ shared types */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Msg {
  zh: string;
  en: string;
}

interface SugarStage {
  zh: string;
  en: string;
  cls: string;
}

type Outcome = 'win' | 'pale' | 'burnt';
type Phase = 'cook' | 'anim' | 'result';
type PuffKind = 'steam' | 'smoke';

interface Bubble {
  el: SVGCircleElement;
  x: number;
  y: number;
  base: number;
  phase: number;
  speed: number;
}

interface Puff {
  el: SVGCircleElement;
  active: boolean;
  life: number;
  max: number;
  x: number;
  y: number;
  vy: number;
  sway: number;
  r0: number;
  kind: PuffKind;
}

interface Spark {
  el: SVGCircleElement;
  active: boolean;
  life: number;
  max: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Flame {
  el: SVGGElement;
  x: number;
  scale: number;
  phase: number;
}

/* ------------------------------------------------------------------ colour of the sugar */

const SYRUP_STOPS: ReadonlyArray<readonly [number, Rgb]> = [
  [0, { r: 246, g: 239, b: 223 }], // 冰糖 white crystals
  [22, { r: 239, g: 224, b: 184 }], // melting
  [45, { r: 226, g: 181, b: 94 }], // pale gold
  [65, { r: 199, g: 134, b: 42 }], // entering amber
  [75, { r: 176, g: 101, b: 29 }], // 琥珀 amber heart
  [85, { r: 138, g: 74, b: 22 }], // leaving the window
  [93, { r: 79, g: 39, b: 13 }], // dark brown
  [100, { r: 30, g: 16, b: 6 }], // 糊 burnt black
];

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;
const rgbCss = (c: Rgb): string =>
  `rgb(${String(Math.round(c.r))}, ${String(Math.round(c.g))}, ${String(Math.round(c.b))})`;

const syrupColor = (t: number): string => {
  const first = SYRUP_STOPS[0];
  const last = SYRUP_STOPS[SYRUP_STOPS.length - 1];
  if (first === undefined || last === undefined) return 'rgb(176, 101, 29)';
  if (t <= first[0]) return rgbCss(first[1]);
  if (t >= last[0]) return rgbCss(last[1]);
  for (let i = 0; i < SYRUP_STOPS.length - 1; i += 1) {
    const a = SYRUP_STOPS[i];
    const b = SYRUP_STOPS[i + 1];
    if (a === undefined || b === undefined) continue;
    if (t >= a[0] && t <= b[0]) {
      const f = (t - a[0]) / (b[0] - a[0]);
      return rgbCss({
        r: lerp(a[1].r, b[1].r, f),
        g: lerp(a[1].g, b[1].g, f),
        b: lerp(a[1].b, b[1].b, f),
      });
    }
  }
  return rgbCss(last[1]);
};

/* ------------------------------------------------------------------ microcopy */

const MSG_IDLE: Msg = {
  zh: '按住「开火」别松手，眼睛盯紧锅里的糖——糖色不等人的。',
  en: 'Hold 开火 and keep your eyes on the wok. Caramel waits for no one.',
};

const MSG_WIN: readonly Msg[] = [
  {
    zh: '火候刚刚好！这糖色红亮透亮，明天来我后厨报到吧。',
    en: "Perfect heat — you're hired. Report to my kitchen tomorrow.",
  },
  {
    zh: '琥珀色，金泡细密，漂亮！这口锅以后放心交给你了。',
    en: 'Amber with fine golden bubbles — textbook. The wok is yours now.',
  },
  {
    zh: '连我的梯度下降都降不了这么优雅。大师！',
    en: "Even my gradient descent couldn't descend this gracefully. Master!",
  },
];

const MSG_PALE: readonly Msg[] = [
  {
    zh: '太浅了！糖才刚刚化了个妆，根本还没上色。胆子大一点！',
    en: 'Pale and flavourless — the sugar barely blushed. Hold a little longer!',
  },
  {
    zh: '这叫糖水泡锅，不叫炒糖色。再来，按住别慌！',
    en: "That's sugar with commitment issues, not caramel. Be brave, try again!",
  },
];

const MSG_BURNT: readonly Msg[] = [
  {
    zh: '糊了！苦得连抽油烟机都在摇头。宁浅勿深，下回早点松手！',
    en: 'Bitter smoke — even the range hood is judging you. Release earlier next time!',
  },
  {
    zh: '苦得我参数都在颤抖。松手要趁早，下肉要及时！',
    en: 'So burnt my parameters trembled. Let go a heartbeat sooner!',
  },
];

const STAMP_DATA: Record<Outcome, { zh: string; en: string; cls: string }> = {
  win: { zh: '完美', en: 'perfect', cls: 'cg-stamp-win' },
  pale: { zh: '太浅了', en: 'too pale', cls: 'cg-stamp-pale' },
  burnt: { zh: '糊了', en: 'burnt', cls: 'cg-stamp-burnt' },
};

const pick = (arr: readonly Msg[]): Msg =>
  arr[Math.floor(Math.random() * arr.length)] ?? MSG_IDLE;

const stageFor = (t: number): SugarStage => {
  if (t < 15) return { zh: '冰糖如雪', en: 'snow-white crystals · hold the flame 按住开火', cls: 'cg-s-raw' };
  if (t < 40) return { zh: '渐渐融化', en: 'melting… 香味出来了', cls: 'cg-s-melt' };
  if (t < 65) return { zh: '浅浅金黄', en: 'pale gold — not yet 还差火候', cls: 'cg-s-gold' };
  if (t <= 85) return { zh: '琥珀色！下肉！', en: 'AMBER — pork in, NOW!', cls: 'cg-s-amber' };
  if (t < 95) return { zh: '太深了！', en: "too dark — you're past the window 过了", cls: 'cg-s-dark' };
  return { zh: '糊了……', en: 'burnt black · 一屋子苦味', cls: 'cg-s-burnt' };
};

/** Fine golden bubbles: fade in before the window, strongest through amber, die into smoke. */
const bubbliness = (t: number): number => {
  if (t <= 52) return 0;
  if (t < 66) return (t - 52) / 14;
  if (t <= 90) return 1;
  if (t < 99) return (99 - t) / 9;
  return 0;
};

/** Deterministic PRNG so the wok scene is composed the same way on every visit. */
const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ------------------------------------------------------------------ the game */

export function initCaramelGame(mount: HTMLElement): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const rand = mulberry32(20261204);

  /* ------------------------------ styles: one <style>, every class .cg- prefixed */
  const css = `
  .cg-root { max-width: 680px; margin: 0 auto; font-family: 'Noto Serif SC', 'Songti SC', Georgia, serif; }
  .cg-card { background: #fbf5e7; border: 1px solid var(--line); border-radius: 14px; padding: 1.4rem 1.5rem 1.5rem; box-shadow: 0 12px 32px rgba(45, 33, 24, 0.08); }
  .cg-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.6rem 0.9rem; }
  .cg-title { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.55rem; }
  .cg-title-zh { font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif; font-size: 2.1rem; line-height: 1; color: var(--red-deep); }
  .cg-title-pinyin { font-size: 0.85rem; color: var(--gold); font-weight: 600; letter-spacing: 0.04em; }
  .cg-title-en { font-size: 0.8rem; font-style: italic; color: var(--ink-soft); }
  .cg-stats { display: flex; flex-wrap: wrap; gap: 0.45rem; }
  .cg-chip { padding: 0.22rem 0.7rem; background: var(--paper); border: 1px solid var(--line); border-radius: 999px; font-size: 0.78rem; color: var(--ink-soft); }
  .cg-chip b { color: var(--red); font-weight: 700; margin-left: 0.15rem; }

  .cg-stage { position: relative; margin-top: 0.4rem; }
  .cg-svg { display: block; width: 100%; height: auto; }
  .cg-stamp { position: absolute; top: 8px; right: 10px; display: flex; flex-direction: column; align-items: center; padding: 0.4rem 0.85rem; border-radius: 9px; opacity: 0; transform: rotate(-10deg) scale(0.6); pointer-events: none; box-shadow: 0 8px 20px rgba(45, 33, 24, 0.28); }
  .cg-stamp-zh { font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif; font-size: 1.9rem; line-height: 1.05; }
  .cg-stamp-en { font-size: 0.62rem; letter-spacing: 0.18em; text-transform: uppercase; font-weight: 700; }
  .cg-stamp-win { background: var(--red); color: var(--gold-soft); border: 2px solid var(--gold-soft); }
  .cg-stamp-pale { background: #efe3c8; color: var(--ink-soft); border: 2px solid var(--ink-soft); }
  .cg-stamp-burnt { background: #241a12; color: #d8c9a8; border: 2px solid #d8c9a8; }
  .cg-stamp.cg-show { animation: cg-stampIn 0.5s cubic-bezier(0.2, 1.5, 0.35, 1) forwards; }
  @keyframes cg-stampIn { 0% { opacity: 0; transform: rotate(-26deg) scale(1.9); } 100% { opacity: 1; transform: rotate(-10deg) scale(1); } }
  .cg-pork-cube { opacity: 0; transform: translateY(-14px); transition: opacity 0.45s ease, transform 0.55s cubic-bezier(0.2, 1.35, 0.4, 1); }
  .cg-win .cg-pork-cube { opacity: 1; transform: translateY(0); }
  .cg-win .cg-pork-cube:nth-child(2) { transition-delay: 0.07s; }
  .cg-win .cg-pork-cube:nth-child(3) { transition-delay: 0.14s; }
  .cg-win .cg-pork-cube:nth-child(4) { transition-delay: 0.21s; }
  .cg-win .cg-pork-cube:nth-child(5) { transition-delay: 0.28s; }
  .cg-win .cg-pork-cube:nth-child(6) { transition-delay: 0.35s; }

  .cg-gauge { margin-top: 1.5rem; }
  .cg-gauge-track { position: relative; height: 14px; background: #efe3c8; border: 1px solid var(--line); border-radius: 999px; }
  .cg-gauge-fill { position: absolute; top: 0; bottom: 0; left: 0; width: 0%; border-radius: 999px; background: linear-gradient(90deg, #efe0b8 0%, #e2b55e 38%, #c7862a 62%, #b0651d 74%, #7c3a12 90%, #241408 100%); }
  .cg-gauge-zone { position: absolute; top: -5px; bottom: -5px; left: 65%; width: 20%; border: 1.5px dashed var(--gold); border-radius: 8px; background: rgba(201, 162, 84, 0.15); pointer-events: none; }
  .cg-gauge-zone span { position: absolute; top: -1.3rem; left: 50%; transform: translateX(-50%); font-size: 0.66rem; letter-spacing: 0.04em; color: #8a6d1f; white-space: nowrap; }
  .cg-gauge-needle { position: absolute; top: -4px; bottom: -4px; left: 0%; width: 3px; margin-left: -1.5px; background: var(--ink); border-radius: 2px; box-shadow: 0 0 0 1.5px #fbf5e7; }
  .cg-gauge-ends { display: flex; justify-content: space-between; margin-top: 0.2rem; font-size: 0.72rem; color: var(--ink-soft); }

  .cg-status { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0.2rem 0.55rem; min-height: 1.7em; margin: 0.55rem 0 0; text-align: center; }
  .cg-status-label { font-size: 0.7rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink-soft); }
  .cg-status b { display: inline-block; font-size: 1.18rem; font-weight: 700; }
  .cg-status-en { font-size: 0.85rem; color: var(--ink-soft); font-style: italic; }
  .cg-s-raw b { color: var(--ink-soft); }
  .cg-s-melt b { color: #8a6d1f; }
  .cg-s-gold b { color: #a97f1d; }
  .cg-s-amber b { color: #b0651d; animation: cg-amberPulse 0.9s ease-in-out infinite; }
  .cg-s-dark b { color: var(--red-deep); }
  .cg-s-burnt b { color: #241408; }
  @keyframes cg-amberPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }

  .cg-controls { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.8rem; margin-top: 0.95rem; }
  .cg-btn { font-family: inherit; display: flex; flex-direction: column; align-items: center; gap: 0.1rem; padding: 0.65rem 1.35rem 0.6rem; border-radius: 13px; border: 1px solid var(--line); cursor: pointer; transition: transform 0.12s ease, box-shadow 0.25s ease, opacity 0.2s ease; }
  .cg-btn[hidden] { display: none; }
  .cg-btn-zh { font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif; font-size: 1.55rem; line-height: 1.1; }
  .cg-btn-en { font-size: 0.68rem; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.82; }
  .cg-btn-heat { background: linear-gradient(180deg, var(--red), var(--red-deep)); color: #fbf1dc; border-color: var(--red-deep); box-shadow: 0 7px 18px rgba(124, 31, 24, 0.3); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  .cg-btn-heat:hover:not(:disabled) { transform: translateY(-1px); }
  .cg-btn-heat.cg-holding { transform: translateY(2px) scale(0.965); animation: cg-holdPulse 0.8s ease-in-out infinite; }
  @keyframes cg-holdPulse { 0%, 100% { box-shadow: 0 0 0 3px rgba(201, 162, 84, 0.35), 0 4px 10px rgba(124, 31, 24, 0.35); } 50% { box-shadow: 0 0 0 7px rgba(201, 162, 84, 0.5), 0 4px 12px rgba(124, 31, 24, 0.4); } }
  .cg-btn-pork { background: linear-gradient(180deg, var(--gold), #a97f33); color: #2d2118; border-color: #a97f33; box-shadow: 0 7px 18px rgba(169, 127, 51, 0.3); }
  .cg-btn-pork:hover:not(:disabled) { transform: translateY(-1px); }
  .cg-btn-again { background: #fbf5e7; color: var(--red-deep); border: 1.5px solid var(--gold); }
  .cg-btn-again:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 14px rgba(201, 162, 84, 0.3); }
  .cg-btn:active:not(:disabled) { transform: translateY(1px) scale(0.98); }
  .cg-btn:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }
  .cg-btn:focus-visible { outline: 2.5px solid var(--gold); outline-offset: 3px; }

  .cg-hint { max-width: 540px; margin: 0.75rem auto 0; text-align: center; font-size: 0.82rem; color: var(--ink-soft); line-height: 1.6; }
  .cg-hint span { display: block; }
  .cg-comment { margin-top: 1.05rem; padding: 0.75rem 1rem; background: #faf2df; border: 1px solid var(--line); border-left: 4px solid var(--gold); border-radius: 0 10px 10px 0; }
  .cg-comment-label { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--red); }
  .cg-comment-text { margin: 0.3rem 0 0; line-height: 1.7; }
  .cg-comment-text span[lang='zh'] { display: block; }
  .cg-comment-en { display: block; margin-top: 0.1rem; font-size: 0.92rem; font-style: italic; color: var(--ink-soft); }
  .cg-comment-streak { display: inline-block; margin-top: 0.3rem; margin-right: 0.4rem; font-weight: 700; color: var(--red); }

  @media (max-width: 560px) {
    .cg-top { flex-direction: column; align-items: flex-start; }
    .cg-controls { flex-direction: column; }
    .cg-btn { width: 100%; }
    .cg-title-zh { font-size: 1.8rem; }
    .cg-stamp-zh { font-size: 1.5rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cg-stamp.cg-show { animation: none; opacity: 1; transform: rotate(-10deg); }
    .cg-pork-cube { transition: none; transform: none; }
    .cg-btn, .cg-btn-heat.cg-holding, .cg-s-amber b { animation: none; transition: none; }
  }
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ------------------------------ markup */
  mount.classList.add('cg-root');
  mount.innerHTML = `
  <div class="cg-card">
    <div class="cg-top">
      <div class="cg-title">
        <span class="cg-title-zh" lang="zh">炒糖色</span>
        <span class="cg-title-pinyin">chǎo táng sè</span>
        <span class="cg-title-en">caramelize the sugar · the soul of 红烧肉</span>
      </div>
      <div class="cg-stats">
        <span class="cg-chip"><span lang="zh">尝试</span> tries <b class="cg-stat-attempts">0</b></span>
        <span class="cg-chip"><span lang="zh">连胜</span> streak <b class="cg-stat-streak">0</b></span>
        <span class="cg-chip"><span lang="zh">最佳</span> best <b class="cg-stat-best">0</b></span>
      </div>
    </div>

    <div class="cg-stage">
      <svg class="cg-svg" viewBox="0 0 360 300" role="img" aria-label="A wok over a gas flame: rock sugar melting from white crystals into amber caramel">
        <defs>
          <linearGradient id="cg-wok-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#57493c" />
            <stop offset="1" stop-color="#221a13" />
          </linearGradient>
          <linearGradient id="cg-flame-outer" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#e0531f" />
            <stop offset="1" stop-color="#f2a03d" />
          </linearGradient>
          <linearGradient id="cg-flame-inner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#f7c948" />
            <stop offset="1" stop-color="#fce9a8" />
          </linearGradient>
          <linearGradient id="cg-cube-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#b85a2a" />
            <stop offset="1" stop-color="#7c2f14" />
          </linearGradient>
          <linearGradient id="cg-cube-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#a94e22" />
            <stop offset="1" stop-color="#6d2810" />
          </linearGradient>
          <radialGradient id="cg-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stop-color="#f2a03d" stop-opacity="0.85" />
            <stop offset="1" stop-color="#f2a03d" stop-opacity="0" />
          </radialGradient>
        </defs>

        <g class="cg-particles"></g>
        <ellipse class="cg-heatglow" cx="180" cy="254" rx="122" ry="26" fill="url(#cg-glow)" opacity="0" />

        <g class="cg-flames">
          <g class="cg-flame" opacity="0">
            <path d="M0 0 C -15 -8 -13 -30 0 -44 C 13 -30 15 -8 0 0 Z" fill="url(#cg-flame-outer)" />
            <path d="M0 -5 C -8 -10 -7 -24 0 -33 C 7 -24 8 -10 0 -5 Z" fill="url(#cg-flame-inner)" />
          </g>
          <g class="cg-flame" opacity="0">
            <path d="M0 0 C -17 -9 -15 -36 0 -52 C 15 -36 17 -9 0 0 Z" fill="url(#cg-flame-outer)" />
            <path d="M0 -6 C -9 -12 -8 -28 0 -38 C 8 -28 9 -12 0 -6 Z" fill="url(#cg-flame-inner)" />
          </g>
          <g class="cg-flame" opacity="0">
            <path d="M0 0 C -15 -8 -13 -30 0 -44 C 13 -30 15 -8 0 0 Z" fill="url(#cg-flame-outer)" />
            <path d="M0 -5 C -8 -10 -7 -24 0 -33 C 7 -24 8 -10 0 -5 Z" fill="url(#cg-flame-inner)" />
          </g>
        </g>

        <rect x="58" y="274" width="244" height="12" rx="6" fill="#3a2f24" />
        <rect x="94" y="286" width="20" height="8" rx="3.5" fill="#2c231a" />
        <rect x="246" y="286" width="20" height="8" rx="3.5" fill="#2c231a" />

        <path d="M42 146 C 26 144 24 158 40 160" fill="none" stroke="#221a13" stroke-width="6" stroke-linecap="round" />
        <path d="M318 146 C 334 144 336 158 320 160" fill="none" stroke="#221a13" stroke-width="6" stroke-linecap="round" />
        <path d="M60 152 C 60 220 116 246 180 246 C 244 246 300 220 300 152 L 300 148 L 60 148 Z" fill="url(#cg-wok-grad)" />
        <path d="M76 196 C 96 226 138 238 180 238" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.07" stroke-linecap="round" />
        <ellipse cx="180" cy="148" rx="120" ry="22" fill="#17110c" />

        <ellipse class="cg-syrup" cx="180" cy="149" rx="106" ry="16.5" fill="#f6efdf" />
        <g class="cg-crystals">
          <rect x="146" y="140" width="17" height="11" rx="3" fill="#fbf7ea" stroke="#e0d3b6" stroke-width="1" transform="rotate(-9 154 145)" />
          <rect x="166" y="135" width="15" height="10" rx="3" fill="#fdfaf1" stroke="#e0d3b6" stroke-width="1" transform="rotate(6 173 140)" />
          <rect x="188" y="141" width="16" height="10" rx="3" fill="#f8f3e4" stroke="#e0d3b6" stroke-width="1" transform="rotate(-4 196 146)" />
          <rect x="208" y="137" width="14" height="10" rx="3" fill="#fdfaf1" stroke="#e0d3b6" stroke-width="1" transform="rotate(10 215 142)" />
          <rect x="176" y="148" width="14" height="9" rx="3" fill="#fbf7ea" stroke="#e0d3b6" stroke-width="1" transform="rotate(3 183 152)" />
        </g>
        <g class="cg-bubbles"></g>
        <ellipse class="cg-gloss" cx="162" cy="144" rx="44" ry="5.5" fill="#ffffff" opacity="0" />

        <g class="cg-pork">
          <g class="cg-pork-cube">
            <rect x="126" y="124" width="34" height="24" rx="6" fill="url(#cg-cube-a)" stroke="#5f2410" stroke-width="1.2" transform="rotate(-8 143 136)" />
            <ellipse cx="137" cy="128" rx="9" ry="3.2" fill="#e9a765" opacity="0.55" transform="rotate(-8 137 128)" />
          </g>
          <g class="cg-pork-cube">
            <rect x="166" y="114" width="35" height="25" rx="6" fill="url(#cg-cube-b)" stroke="#5f2410" stroke-width="1.2" transform="rotate(5 183 126)" />
            <ellipse cx="177" cy="118" rx="9" ry="3.2" fill="#e9a765" opacity="0.55" transform="rotate(5 177 118)" />
          </g>
          <g class="cg-pork-cube">
            <rect x="204" y="122" width="34" height="24" rx="6" fill="url(#cg-cube-a)" stroke="#5f2410" stroke-width="1.2" transform="rotate(9 221 134)" />
            <ellipse cx="215" cy="126" rx="9" ry="3.2" fill="#e9a765" opacity="0.55" transform="rotate(9 215 126)" />
          </g>
          <g class="cg-pork-cube">
            <rect x="144" y="144" width="35" height="24" rx="6" fill="url(#cg-cube-b)" stroke="#5f2410" stroke-width="1.2" transform="rotate(-4 161 156)" />
            <ellipse cx="155" cy="148" rx="9" ry="3.2" fill="#e9a765" opacity="0.55" transform="rotate(-4 155 148)" />
          </g>
          <g class="cg-pork-cube">
            <rect x="186" y="142" width="35" height="24" rx="6" fill="url(#cg-cube-a)" stroke="#5f2410" stroke-width="1.2" transform="rotate(6 203 154)" />
            <ellipse cx="197" cy="146" rx="9" ry="3.2" fill="#e9a765" opacity="0.55" transform="rotate(6 197 146)" />
          </g>
          <g class="cg-pork-cube" fill="#5c8a3c">
            <rect x="148" y="118" width="12" height="4" rx="2" transform="rotate(-24 154 120)" />
            <rect x="196" y="110" width="12" height="4" rx="2" transform="rotate(18 202 112)" />
            <rect x="222" y="136" width="12" height="4" rx="2" transform="rotate(-14 228 138)" />
            <rect x="170" y="138" width="12" height="4" rx="2" transform="rotate(30 176 140)" />
          </g>
        </g>

        <g class="cg-sparkles"></g>
      </svg>
      <div class="cg-stamp" aria-hidden="true">
        <span class="cg-stamp-zh" lang="zh"></span>
        <span class="cg-stamp-en"></span>
      </div>
    </div>

    <div class="cg-gauge" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="火候 heat level — amber window between 65 and 85">
      <div class="cg-gauge-track">
        <div class="cg-gauge-zone"><span>琥珀区 · amber 65–85</span></div>
        <div class="cg-gauge-fill"></div>
        <div class="cg-gauge-needle"></div>
      </div>
      <div class="cg-gauge-ends"><span>生 · raw</span><span>糊 · burnt</span></div>
    </div>

    <p class="cg-status cg-s-raw" aria-live="polite"></p>

    <div class="cg-controls">
      <button type="button" class="cg-btn cg-btn-heat" aria-pressed="false" aria-label="开火 — press and hold to heat the wok; you can also hold Space">
        <span class="cg-btn-zh" lang="zh">开火</span>
        <span class="cg-btn-en">hold to heat · 按住 / Space</span>
      </button>
      <button type="button" class="cg-btn cg-btn-pork">
        <span class="cg-btn-zh" lang="zh">下肉！</span>
        <span class="cg-btn-en">pork in!</span>
      </button>
      <button type="button" class="cg-btn cg-btn-again" hidden>
        <span class="cg-btn-zh" lang="zh">再来一次</span>
        <span class="cg-btn-en">play again</span>
      </button>
    </div>

    <p class="cg-hint">
      <span lang="zh">小贴士：余温会继续上色，松手要趁早；宁浅勿深，过火即苦。</span>
      <span>Tip: momentum keeps cooking after you release — let go a heartbeat early. Amber, not ash.</span>
    </p>

    <div class="cg-comment">
      <span class="cg-comment-label">Chef Kimi · 主厨 Kimi</span>
      <p class="cg-comment-text" aria-live="polite"></p>
    </div>
  </div>`;

  /* ------------------------------ element handles */
  const must = <T extends Element>(el: T | null): T => {
    if (el === null) throw new Error('caramel game markup is broken');
    return el;
  };
  const stageBox = must(mount.querySelector<HTMLElement>('.cg-stage'));
  const syrup = must(mount.querySelector<SVGEllipseElement>('.cg-syrup'));
  const crystals = must(mount.querySelector<SVGGElement>('.cg-crystals'));
  const gloss = must(mount.querySelector<SVGEllipseElement>('.cg-gloss'));
  const bubbleLayer = must(mount.querySelector<SVGGElement>('.cg-bubbles'));
  const puffLayer = must(mount.querySelector<SVGGElement>('.cg-particles'));
  const sparkLayer = must(mount.querySelector<SVGGElement>('.cg-sparkles'));
  const heatGlow = must(mount.querySelector<SVGEllipseElement>('.cg-heatglow'));
  const stampEl = must(mount.querySelector<HTMLElement>('.cg-stamp'));
  const stampZh = must(mount.querySelector<HTMLElement>('.cg-stamp-zh'));
  const stampEn = must(mount.querySelector<HTMLElement>('.cg-stamp-en'));
  const gaugeEl = must(mount.querySelector<HTMLElement>('.cg-gauge'));
  const gaugeFill = must(mount.querySelector<HTMLElement>('.cg-gauge-fill'));
  const gaugeNeedle = must(mount.querySelector<HTMLElement>('.cg-gauge-needle'));
  const statusEl = must(mount.querySelector<HTMLElement>('.cg-status'));
  const commentEl = must(mount.querySelector<HTMLElement>('.cg-comment-text'));
  const heatBtn = must(mount.querySelector<HTMLButtonElement>('.cg-btn-heat'));
  const porkBtn = must(mount.querySelector<HTMLButtonElement>('.cg-btn-pork'));
  const againBtn = must(mount.querySelector<HTMLButtonElement>('.cg-btn-again'));
  const statAttempts = must(mount.querySelector<HTMLElement>('.cg-stat-attempts'));
  const statStreak = must(mount.querySelector<HTMLElement>('.cg-stat-streak'));
  const statBest = must(mount.querySelector<HTMLElement>('.cg-stat-best'));

  /* ------------------------------ SVG actors built in code */
  const bubbles: Bubble[] = [];
  for (let i = 0; i < 14; i += 1) {
    const angle = rand() * Math.PI * 2;
    const spread = Math.sqrt(rand()) * 0.82;
    const el = document.createElementNS(SVG_NS, 'circle');
    el.setAttribute('fill', '#f8df9a');
    el.setAttribute('stroke', '#a3641a');
    el.setAttribute('stroke-width', '0.6');
    el.setAttribute('opacity', '0');
    bubbleLayer.appendChild(el);
    bubbles.push({
      el,
      x: 180 + Math.cos(angle) * 94 * spread,
      y: 149 + Math.sin(angle) * 13.5 * spread,
      base: 1.6 + rand() * 2.6,
      phase: rand() * Math.PI * 2,
      speed: 2.2 + rand() * 3.2,
    });
  }

  const puffs: Puff[] = [];
  for (let i = 0; i < 22; i += 1) {
    const el = document.createElementNS(SVG_NS, 'circle');
    el.setAttribute('opacity', '0');
    puffLayer.appendChild(el);
    puffs.push({ el, active: false, life: 0, max: 1, x: 0, y: 0, vy: 0, sway: 0, r0: 4, kind: 'steam' });
  }

  const sparks: Spark[] = [];
  for (let i = 0; i < 16; i += 1) {
    const el = document.createElementNS(SVG_NS, 'circle');
    el.setAttribute('opacity', '0');
    sparkLayer.appendChild(el);
    sparks.push({ el, active: false, life: 0, max: 1, x: 0, y: 0, vx: 0, vy: 0 });
  }

  const flames: Flame[] = [];
  const flameDefs = [
    { x: 128, scale: 0.8 },
    { x: 180, scale: 1 },
    { x: 232, scale: 0.8 },
  ] as const;
  for (const [i, el] of Array.from(mount.querySelectorAll<SVGGElement>('.cg-flame')).entries()) {
    const def = flameDefs[i];
    if (def === undefined) continue;
    flames.push({ el, x: def.x, scale: def.scale, phase: i * 1.9 });
  }

  /* ------------------------------ state */
  let phase: Phase = 'cook';
  let temp = 0; // 0–100, the heat of the sugar
  let vel = 0; // rate of temperature change — carries the inertia/overshoot
  let holding = false;
  let holdTime = 0;
  let attempts = 0;
  let streak = 0;
  let best = 0;
  let flameLevel = 0;
  let puffTimer = 0.2;
  let lastStageCls = '';
  let lastAria = -1;

  /* ------------------------------ microcopy renderers */
  const setComment = (msg: Msg): void => {
    commentEl.innerHTML = `<span lang="zh">${msg.zh}</span><span class="cg-comment-en">${msg.en}</span>`;
  };
  const renderWinComment = (): void => {
    const msg = pick(MSG_WIN);
    const streakHtml =
      streak >= 3
        ? `<span class="cg-comment-streak" lang="zh">连中 ${String(streak)} 次！锅都服了你。</span><span class="cg-comment-streak">${String(streak)} in a row — the wok bows to you.</span>`
        : '';
    commentEl.innerHTML = `<span lang="zh">${msg.zh}</span><span class="cg-comment-en">${msg.en}</span>${streakHtml}`;
  };
  const updateStats = (): void => {
    statAttempts.textContent = String(attempts);
    statStreak.textContent = String(streak);
    statBest.textContent = String(best);
  };

  /* ------------------------------ particles */
  const spawnPuff = (kind: PuffKind, t: number): void => {
    if (reducedMotion) return;
    const puff = puffs.find((p) => !p.active);
    if (puff === undefined) return;
    puff.active = true;
    puff.kind = kind;
    puff.life = 0;
    puff.max = kind === 'smoke' ? 1.7 : 1.3;
    puff.x = 180 + (rand() - 0.5) * 150;
    puff.y = 138;
    puff.vy = kind === 'smoke' ? -34 - rand() * 12 : -24 - rand() * 8;
    puff.sway = rand() * Math.PI * 2;
    puff.r0 = kind === 'smoke' ? 5 + rand() * 4 : 4 + rand() * 3;
    puff.el.setAttribute('fill', kind === 'smoke' ? (t > 96 ? '#3f352c' : '#7a6c5e') : '#ffffff');
  };

  const burstSparkles = (): void => {
    if (reducedMotion) return;
    for (const spark of sparks) {
      spark.active = true;
      spark.life = 0;
      spark.max = 0.9 + rand() * 0.5;
      const a = rand() * Math.PI * 2;
      const speed = 40 + rand() * 70;
      spark.x = 180 + Math.cos(a) * 30;
      spark.y = 140 + Math.sin(a) * 10;
      spark.vx = Math.cos(a) * speed;
      spark.vy = Math.sin(a) * speed * 0.6 - 30;
      spark.el.setAttribute('fill', rand() > 0.5 ? '#e9c46a' : '#c9a254');
    }
  };

  /* ------------------------------ hold-to-heat controls */
  const startHold = (): void => {
    if (phase !== 'cook' || holding) return;
    holding = true;
    holdTime = 0;
    heatBtn.classList.add('cg-holding');
    heatBtn.setAttribute('aria-pressed', 'true');
  };
  const stopHold = (): void => {
    if (!holding) return;
    holding = false;
    heatBtn.classList.remove('cg-holding');
    heatBtn.setAttribute('aria-pressed', 'false');
  };

  heatBtn.addEventListener('pointerdown', (e: PointerEvent) => {
    if (heatBtn.disabled) return;
    try {
      heatBtn.setPointerCapture(e.pointerId);
    } catch {
      /* older browsers — holding still works within the button */
    }
    startHold();
  });
  heatBtn.addEventListener('pointerup', stopHold);
  heatBtn.addEventListener('pointercancel', stopHold);
  heatBtn.addEventListener('lostpointercapture', stopHold);
  heatBtn.addEventListener('contextmenu', (e: MouseEvent) => e.preventDefault());
  heatBtn.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) startHold();
    }
  });
  heatBtn.addEventListener('keyup', (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault();
      stopHold();
    }
  });
  window.addEventListener('blur', stopHold);

  /* ------------------------------ judging & reset */
  const setCookingControls = (enabled: boolean): void => {
    heatBtn.disabled = !enabled;
    porkBtn.disabled = !enabled;
  };

  const judge = (): void => {
    if (phase !== 'cook') return;
    stopHold();
    phase = 'anim';
    setCookingControls(false);
    attempts += 1;

    const t = temp;
    let outcome: Outcome;
    if (t >= 65 && t <= 85) outcome = 'win';
    else if (t < 65) outcome = 'pale';
    else outcome = 'burnt';

    const stamp = STAMP_DATA[outcome];
    stampZh.textContent = stamp.zh;
    stampEn.textContent = stamp.en;
    stampEl.className = `cg-stamp cg-show ${stamp.cls}`;

    if (outcome === 'win') {
      streak += 1;
      if (streak > best) best = streak;
      stageBox.classList.add('cg-win');
      burstSparkles();
      renderWinComment();
      mount.dispatchEvent(new CustomEvent('caramel:win', { bubbles: true }));
    } else {
      streak = 0;
      setComment(pick(outcome === 'pale' ? MSG_PALE : MSG_BURNT));
      if (outcome === 'burnt') {
        for (let i = 0; i < 6; i += 1) spawnPuff('smoke', 100);
      }
    }
    updateStats();

    window.setTimeout(
      () => {
        phase = 'result';
        againBtn.hidden = false;
        againBtn.focus();
      },
      reducedMotion ? 120 : 600,
    );
  };

  const reset = (): void => {
    phase = 'cook';
    temp = 0;
    vel = 0;
    holdTime = 0;
    stopHold();
    stageBox.classList.remove('cg-win');
    stampEl.className = 'cg-stamp';
    for (const puff of puffs) {
      puff.active = false;
      puff.el.setAttribute('opacity', '0');
    }
    for (const spark of sparks) {
      spark.active = false;
      spark.el.setAttribute('opacity', '0');
    }
    setCookingControls(true);
    againBtn.hidden = true;
    setComment(MSG_IDLE);
    heatBtn.focus();
  };

  porkBtn.addEventListener('click', judge);
  againBtn.addEventListener('click', reset);

  /* ------------------------------ physics: rising heat with inertia, slow cooling */
  const updatePhysics = (dt: number): void => {
    if (holding) {
      holdTime += dt;
      // The longer you hold, the hotter the flame roars.
      const target = 20 + 30 * Math.min(holdTime / 2.2, 1);
      vel += (target - vel) * Math.min(1, dt * 5);
    } else {
      // Released: the wok coasts on its momentum, then slowly cools.
      vel += (-13 - vel) * Math.min(1, dt * 3.2);
    }
    temp += vel * dt;
    if (temp >= 100) {
      temp = 100;
      if (vel > 0) vel = 0;
    }
    if (temp <= 0) {
      temp = 0;
      if (vel < 0) vel = 0;
    }
  };

  /* ------------------------------ per-frame render */
  const renderFlames = (now: number, dt: number): void => {
    let target = 0;
    if (holding) target = 0.55 + 0.45 * Math.min(holdTime / 1.4, 1);
    else if (phase === 'cook' && temp > 25) target = 0.16;
    flameLevel += (target - flameLevel) * Math.min(1, dt * 7);
    for (const flame of flames) {
      const flick = reducedMotion
        ? 1
        : 1 + 0.13 * Math.sin(now * 21 + flame.phase * 2.2) + 0.08 * Math.sin(now * 34 + flame.phase);
      const sy = Math.max(0.001, flameLevel * flick * flame.scale);
      const sx = flame.scale * (0.92 + 0.08 * (reducedMotion ? 1 : Math.sin(now * 17 + flame.phase)));
      flame.el.setAttribute(
        'transform',
        `translate(${flame.x.toFixed(1)} 274) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`,
      );
      flame.el.setAttribute('opacity', flameLevel < 0.03 ? '0' : Math.min(1, flameLevel * 2.2).toFixed(3));
    }
    heatGlow.setAttribute('opacity', (flameLevel * 0.5).toFixed(3));
  };

  const renderSyrup = (now: number): void => {
    syrup.setAttribute('fill', syrupColor(temp));
    crystals.setAttribute('opacity', clamp01((26 - temp) / 12).toFixed(3));
    const g = clamp01(1 - Math.abs(temp - 76) / 26) * 0.55;
    gloss.setAttribute('opacity', g.toFixed(3));
    if (!reducedMotion) gloss.setAttribute('cx', (162 + Math.sin(now * 1.6) * 6).toFixed(1));
  };

  const renderBubbles = (now: number): void => {
    const b = bubbliness(temp);
    for (const bubble of bubbles) {
      if (b <= 0.01) {
        bubble.el.setAttribute('opacity', '0');
        continue;
      }
      const osc = reducedMotion ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * bubble.speed + bubble.phase));
      bubble.el.setAttribute('cx', bubble.x.toFixed(1));
      bubble.el.setAttribute('cy', bubble.y.toFixed(1));
      bubble.el.setAttribute('r', (bubble.base * osc).toFixed(2));
      bubble.el.setAttribute('opacity', (b * 0.9).toFixed(2));
    }
  };

  const renderPuffs = (dt: number): void => {
    puffTimer -= dt;
    if (puffTimer <= 0) {
      if (temp > 88) {
        spawnPuff('smoke', temp);
        puffTimer = 0.13;
      } else if (temp > 35) {
        spawnPuff('steam', temp);
        puffTimer = 0.32;
      } else {
        puffTimer = 0.2;
      }
    }
    for (const puff of puffs) {
      if (!puff.active) continue;
      puff.life += dt;
      if (puff.life >= puff.max) {
        puff.active = false;
        puff.el.setAttribute('opacity', '0');
        continue;
      }
      const p = puff.life / puff.max;
      const drift = Math.sin(puff.sway + puff.life * 2.4) * 9 * p;
      puff.el.setAttribute('cx', (puff.x + drift).toFixed(1));
      puff.el.setAttribute('cy', (puff.y + puff.vy * puff.life).toFixed(1));
      puff.el.setAttribute('r', (puff.r0 + p * 11).toFixed(1));
      puff.el.setAttribute('opacity', ((1 - p) * (puff.kind === 'smoke' ? 0.5 : 0.42)).toFixed(3));
    }
  };

  const renderSparks = (dt: number): void => {
    for (const spark of sparks) {
      if (!spark.active) continue;
      spark.life += dt;
      if (spark.life >= spark.max) {
        spark.active = false;
        spark.el.setAttribute('opacity', '0');
        continue;
      }
      const p = spark.life / spark.max;
      spark.vy += 120 * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.el.setAttribute('cx', spark.x.toFixed(1));
      spark.el.setAttribute('cy', spark.y.toFixed(1));
      spark.el.setAttribute('r', (2.6 * (1 - p) + 0.6).toFixed(2));
      spark.el.setAttribute('opacity', (1 - p).toFixed(3));
    }
  };

  const renderGauge = (): void => {
    gaugeFill.style.width = `${temp.toFixed(1)}%`;
    gaugeNeedle.style.left = `${temp.toFixed(1)}%`;
    const rounded = Math.round(temp);
    if (rounded !== lastAria) {
      lastAria = rounded;
      gaugeEl.setAttribute('aria-valuenow', String(rounded));
    }
  };

  const renderStatus = (): void => {
    const s = stageFor(temp);
    if (s.cls === lastStageCls) return;
    lastStageCls = s.cls;
    statusEl.className = `cg-status ${s.cls}`;
    statusEl.innerHTML = `<span class="cg-status-label">糖色 sugar</span><b lang="zh">${s.zh}</b><span class="cg-status-en">${s.en}</span>`;
  };

  /* ------------------------------ main loop */
  setComment(MSG_IDLE);
  let last = performance.now();
  const frame = (nowMs: number): void => {
    const now = nowMs / 1000;
    const dt = Math.min((nowMs - last) / 1000, 0.05);
    last = nowMs;
    if (phase === 'cook') updatePhysics(dt);
    renderFlames(now, dt);
    renderSyrup(now);
    renderBubbles(now);
    renderPuffs(dt);
    renderSparks(dt);
    renderGauge();
    renderStatus();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
