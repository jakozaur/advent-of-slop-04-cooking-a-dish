// Page-level fun (cursor, speech, sound, progress, confetti). Contract: main.ts calls initFun(document.body).
// 页面雅趣 — five tasteful delights: chopstick companion, Chinese pronunciation, WebAudio sizzle,
// scroll progress and 福 confetti. Everything is injected at runtime: one <style>, a few fixed nodes,
// zero assets, zero network. All injected classes are prefixed `.fun-`.

const FUN_CSS = `
  /* ---- scroll progress ---- */
  .fun-progress {
    position: fixed; top: 0; left: 0; z-index: 1100;
    width: 100%; height: 3px;
    background: var(--gold);
    box-shadow: 0 1px 4px rgba(201, 162, 84, 0.5);
    transform: scaleX(0); transform-origin: 0 50%;
    pointer-events: none;
  }

  /* ---- pronunciation buttons ---- */
  .fun-say {
    display: inline-flex; align-items: center; justify-content: center;
    width: 1.2em; height: 1.2em; margin-left: 0.4em; padding: 0;
    border: 1px solid var(--line); border-radius: 50%;
    background: #fbf5e7; color: var(--ink-soft);
    font-size: 0.52em; line-height: 1; vertical-align: middle;
    cursor: pointer; opacity: 0.5;
    transition: opacity 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  }
  .fun-say svg { display: block; width: 62%; height: 62%; }
  .fun-say:hover { opacity: 1; color: var(--red); border-color: var(--gold); transform: scale(1.15); }
  .fun-say:active { transform: scale(1.02); }
  .fun-say:focus-visible { opacity: 1; outline: 2px solid var(--gold); outline-offset: 2px; }
  .fun-say-hero { font-size: 1.05rem; vertical-align: super; }

  /* ---- chopstick companion ---- */
  .fun-sticks {
    position: fixed; left: 0; top: 0; z-index: 1200;
    width: 60px; height: 70px;
    pointer-events: none; opacity: 0;
    transition: opacity 0.45s ease;
    will-change: transform;
  }
  .fun-sticks-on { opacity: 0.92; }
  .fun-sticks-svg { display: block; overflow: visible; transform-origin: 15px 59px; will-change: transform; }
  .fun-stick-a, .fun-stick-b { transition: transform 0.18s ease-out; }
  .fun-pinch .fun-stick-a { transform: rotate(2.5deg); }
  .fun-pinch .fun-stick-b { transform: rotate(-4deg); }

  /* ---- sound toggle ---- */
  .fun-sound {
    position: fixed; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); z-index: 1300;
    display: inline-flex; align-items: center; gap: 0.45rem;
    padding: 0.5rem 1rem;
    border: 1px solid var(--line); border-radius: 999px;
    background: #fbf5e7; color: var(--ink-soft);
    font-family: inherit; font-size: 0.85rem;
    cursor: pointer; opacity: 0.8;
    box-shadow: 0 6px 18px rgba(45, 33, 24, 0.12);
    transition: opacity 0.25s ease, color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  }
  .fun-sound:hover { opacity: 1; border-color: var(--gold); }
  .fun-sound:focus-visible { opacity: 1; outline: 2px solid var(--gold); outline-offset: 2px; }
  .fun-sound-on {
    opacity: 1; color: var(--red-deep); border-color: var(--gold);
    box-shadow: 0 6px 22px rgba(201, 162, 84, 0.45);
  }
  .fun-sound-on::after { content: ''; width: 0.45rem; height: 0.45rem; border-radius: 50%; background: var(--gold); }

  /* ---- 福 confetti ---- */
  .fun-confetti { position: fixed; inset: 0; z-index: 1400; pointer-events: none; }
  .fun-fu-fade {
    position: fixed; top: 15%; left: 50%; z-index: 1400;
    width: 5.4rem; height: 5.4rem;
    display: grid; place-items: center;
    background: var(--red); border-radius: 9px;
    box-shadow: 0 12px 32px rgba(124, 31, 24, 0.4);
    transform: translateX(-50%) rotate(45deg);
    opacity: 0; pointer-events: none;
    transition: opacity 0.8s ease;
  }
  .fun-fu-fade span {
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-size: 2.6rem; line-height: 1; color: var(--gold-soft);
    transform: rotate(-45deg);
  }
  .fun-fu-fade-on { opacity: 1; }
  .fun-seal { cursor: pointer; }
  .fun-seal:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
`;

function injectStyle(): void {
  if (document.getElementById('fun-style') !== null) return;
  const style = document.createElement('style');
  style.id = 'fun-style';
  style.textContent = FUN_CSS;
  document.head.appendChild(style);
}

/* ---------- 4 · scroll progress · 阅读进度 ---------- */
function initProgress(root: HTMLElement): void {
  const bar = document.createElement('div');
  bar.className = 'fun-progress';
  bar.setAttribute('aria-hidden', 'true');
  root.appendChild(bar);
  let raf = 0;
  const update = (): void => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
  };
  const onScroll = (): void => {
    if (raf === 0) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

/* ---------- 2 · pronunciation · 朗读 ---------- */
function initSpeech(root: HTMLElement): void {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') return;

  const speak = (text: string): void => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.92;
    const zhVoice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice !== undefined) utter.voice = zhVoice;
    synth.speak(utter);
  };

  const speakerSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
    '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  const targets = root.querySelectorAll('h1.dish, .step-zh, .ing-zh');
  for (const el of targets) {
    const text = (el.textContent ?? '').trim();
    if (text === '') continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = el.matches('h1.dish') ? 'fun-say fun-say-hero' : 'fun-say';
    btn.innerHTML = speakerSvg;
    const label = `朗读 ${text} · pronounce`;
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      speak(text);
    });
    // Append inside the element so no sibling ever disturbs the page layout.
    el.appendChild(btn);
  }
}

/* ---------- 1 · chopstick companion · 筷子伴侣 ---------- */
function initChopsticks(root: HTMLElement): void {
  const finePointer = window.matchMedia('(pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return;

  const wrap = document.createElement('div');
  wrap.className = 'fun-sticks';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg class="fun-sticks-svg" viewBox="0 0 120 140" width="60" height="70">' +
    '<defs><linearGradient id="funWood" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#e6d3a8"/><stop offset="1" stop-color="#c9a254"/>' +
    '</linearGradient></defs>' +
    '<g class="fun-stick-b" style="transform-origin:66px 4px">' +
    '<path d="M66 4 L16 104" stroke="url(#funWood)" stroke-width="3.4" stroke-linecap="round"/>' +
    '<circle cx="66" cy="4" r="2.6" fill="#9e2f24"/>' +
    '</g>' +
    '<g class="fun-stick-a" style="transform-origin:92px 12px">' +
    '<path d="M92 12 L30 118" stroke="url(#funWood)" stroke-width="3.4" stroke-linecap="round"/>' +
    '<circle cx="92" cy="12" r="2.6" fill="#9e2f24"/>' +
    '</g>' +
    '</svg>';
  root.appendChild(wrap);
  const svg = wrap.querySelector('svg');
  if (svg === null) return;

  let tx = -100;
  let ty = -100;
  let x = -100;
  let y = -100;
  let rot = 0;
  let raf = 0;
  let lastMove = 0;
  let visible = false;

  const tick = (now: number): void => {
    raf = 0;
    const dx = tx - x;
    const dy = ty - y;
    x += dx * 0.16;
    y += dy * 0.16;
    const targetRot = Math.max(-16, Math.min(16, dx * 0.35));
    rot += (targetRot - rot) * 0.12;
    // Tip of stick A sits at (15, 59) in the rendered 60x70 box; rotation pivots around the tip.
    wrap.style.transform = `translate3d(${x - 15}px, ${y - 59}px, 0)`;
    svg.style.transform = `rotate(${rot}deg)`;
    const settled = Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4;
    if (!(settled && now - lastMove > 900)) raf = requestAnimationFrame(tick);
  };

  const isFine = (e: PointerEvent): boolean => e.pointerType === 'mouse' || e.pointerType === 'pen';

  document.addEventListener(
    'pointermove',
    (e) => {
      if (!isFine(e)) return;
      tx = e.clientX;
      ty = e.clientY;
      lastMove = performance.now();
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        wrap.classList.add('fun-sticks-on');
      }
      if (raf === 0) raf = requestAnimationFrame(tick);
    },
    { passive: true },
  );

  document.addEventListener('pointerout', (e) => {
    if (e.relatedTarget === null && isFine(e)) {
      visible = false;
      wrap.classList.remove('fun-sticks-on');
      wrap.classList.remove('fun-pinch');
    }
  });

  // Pinch over anything interactive.
  const interactiveSel = 'a, button, input, select, textarea, summary, label, [role="button"]';
  let overInteractive = false;
  let pressing = false;
  const updatePinch = (): void => {
    wrap.classList.toggle('fun-pinch', overInteractive || pressing);
  };
  document.addEventListener('pointerover', (e) => {
    if (!isFine(e)) return;
    const hit = e.target instanceof Element ? e.target.closest(interactiveSel) : null;
    if (hit !== null) {
      overInteractive = true;
      updatePinch();
    }
  });
  document.addEventListener('pointerout', (e) => {
    if (!isFine(e)) return;
    const from = e.target instanceof Element ? e.target.closest(interactiveSel) : null;
    const to = e.relatedTarget instanceof Element ? e.relatedTarget.closest(interactiveSel) : null;
    if (from !== null && to === null) {
      overInteractive = false;
      updatePinch();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!isFine(e)) return;
    pressing = true;
    updatePinch();
  });
  document.addEventListener('pointerup', () => {
    pressing = false;
    updatePinch();
  });
}

/* ---------- 3 · sound toggle + WebAudio sizzle · 声音 ---------- */
function initSound(root: HTMLElement): void {
  type AudioCtor = typeof AudioContext;
  const AC: AudioCtor | undefined =
    typeof window.AudioContext === 'function'
      ? window.AudioContext
      : (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
  if (AC === undefined) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'fun-sound';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', '开关声音 · toggle sound');
  btn.title = '开启声音 · enable sound';
  btn.innerHTML = '<span aria-hidden="true">🔊</span> <span lang="zh">声音</span> · sound';
  root.appendChild(btn);

  let enabled = false;
  let hovering = false;
  let ctx: AudioContext | null = null;
  let ctxMaster: GainNode | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let sizzleGain: GainNode | null = null;
  let sizzleFlutter: GainNode | null = null;

  const ensureAudio = (): void => {
    if (ctx !== null) return;
    ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    ctxMaster = master;

    // Two seconds of looping white noise — the raw material for every sizzle.
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 2800;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 5200;
    bandpass.Q.value = 0.7;
    sizzleGain = ctx.createGain();
    sizzleGain.gain.value = 0;
    // A slow flutter so the sizzle breathes like a real wok.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.9;
    sizzleFlutter = ctx.createGain();
    sizzleFlutter.gain.value = 0;
    lfo.connect(sizzleFlutter);
    sizzleFlutter.connect(sizzleGain.gain);
    lfo.start();
    src.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(sizzleGain);
    sizzleGain.connect(master);
    src.start();
  };

  const rampSizzle = (on: boolean): void => {
    if (ctx === null || sizzleGain === null || sizzleFlutter === null) return;
    const t = ctx.currentTime;
    sizzleGain.gain.cancelScheduledValues(t);
    sizzleGain.gain.setTargetAtTime(on ? 0.05 : 0, t, on ? 0.12 : 0.25);
    sizzleFlutter.gain.cancelScheduledValues(t);
    sizzleFlutter.gain.setTargetAtTime(on ? 0.014 : 0, t, 0.2);
  };

  const burst = (delay: number): void => {
    if (ctx === null || ctxMaster === null || noiseBuf === null) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.value = 0.9;
    bandpass.frequency.setValueAtTime(3400, t0);
    bandpass.frequency.exponentialRampToValueAtTime(7600, t0 + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.13, t0 + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
    src.connect(bandpass);
    bandpass.connect(g);
    g.connect(ctxMaster);
    src.start(t0);
    src.stop(t0 + 0.95);
  };

  const bowl = root.querySelector('.bowl');
  if (bowl !== null) {
    bowl.addEventListener('pointerenter', () => {
      hovering = true;
      if (enabled) rampSizzle(true);
    });
    bowl.addEventListener('pointerleave', () => {
      hovering = false;
      if (enabled) rampSizzle(false);
    });
  }

  document.addEventListener('caramel:win', () => {
    if (!enabled) return;
    burst(0);
    burst(0.16);
  });

  btn.addEventListener('click', () => {
    enabled = !enabled;
    btn.classList.toggle('fun-sound-on', enabled);
    btn.setAttribute('aria-pressed', String(enabled));
    btn.title = enabled ? '关闭声音 · mute sound' : '开启声音 · enable sound';
    if (enabled) {
      ensureAudio();
      void ctx?.resume();
      if (hovering) rampSizzle(true);
    } else {
      rampSizzle(false);
      void ctx?.suspend();
    }
  });
}

/* ---------- 5 · 福 confetti · 福字彩带 ---------- */
function initConfetti(root: HTMLElement): void {
  const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  interface Piece {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    vr: number;
    size: number;
    kind: 'fu' | 'dot';
    color: string;
    phase: number;
    born: number;
  }

  const FU_COLORS = ['#9e2f24', '#7c1f18', '#b3342a'] as const;
  const DOT_COLORS = ['#c9a254', '#e6d3a8', '#b98e3e'] as const;
  const pick = <T>(list: readonly T[], fallback: T): T =>
    list[Math.floor(Math.random() * list.length)] ?? fallback;

  let canvas: HTMLCanvasElement | null = null;
  let ctx2d: CanvasRenderingContext2D | null = null;
  let pieces: Piece[] = [];
  let raf = 0;
  let lastT = 0;

  const resizeCanvas = (): void => {
    if (canvas === null) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx2d?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const teardown = (): void => {
    if (canvas !== null) canvas.remove();
    canvas = null;
    ctx2d = null;
    window.removeEventListener('resize', resizeCanvas);
  };

  const tick = (t: number): void => {
    raf = 0;
    if (ctx2d === null || canvas === null) {
      pieces = [];
      return;
    }
    const dt = Math.min(0.05, (t - lastT) / 1000);
    lastT = t;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx2d.clearRect(0, 0, w, h);
    const life = 4000;
    pieces = pieces.filter((p) => t - p.born < life && p.y < h + 60);
    if (pieces.length === 0) {
      ctx2d.clearRect(0, 0, w, h);
      teardown();
      return;
    }
    for (const p of pieces) {
      p.vy += 300 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const age = t - p.born;
      const alpha = age > 3000 ? Math.max(0, 1 - (age - 3000) / 1000) : 1;
      const drawX = p.x + Math.sin(t / 480 + p.phase) * 16;
      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      if (p.kind === 'fu') {
        ctx2d.translate(drawX, p.y);
        ctx2d.rotate(p.rot);
        const s = p.size;
        ctx2d.fillStyle = p.color;
        ctx2d.fillRect(-s / 2, -s / 2, s, s);
        ctx2d.fillStyle = '#e6d3a8';
        ctx2d.font = `${Math.round(s * 0.62)}px 'Ma Shan Zheng', 'Noto Serif SC', serif`;
        ctx2d.textAlign = 'center';
        ctx2d.textBaseline = 'middle';
        ctx2d.fillText('福', 0, s * 0.05);
      } else {
        ctx2d.fillStyle = p.color;
        ctx2d.beginPath();
        ctx2d.arc(drawX, p.y, p.size / 2, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.restore();
    }
    raf = requestAnimationFrame(tick);
  };

  // Reduced motion: no rain — a single 福 diamond that simply fades in and out.
  const fadeFu = (): void => {
    const el = document.createElement('div');
    el.className = 'fun-fu-fade';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span lang="zh">福</span>';
    root.appendChild(el);
    requestAnimationFrame(() => {
      el.classList.add('fun-fu-fade-on');
      window.setTimeout(() => {
        el.classList.remove('fun-fu-fade-on');
        window.setTimeout(() => el.remove(), 900);
      }, 1100);
    });
  };

  const spawn = (): void => {
    if (reducedMotion()) {
      fadeFu();
      return;
    }
    if (canvas === null) {
      canvas = document.createElement('canvas');
      canvas.className = 'fun-confetti';
      canvas.setAttribute('aria-hidden', 'true');
      ctx2d = canvas.getContext('2d');
      root.appendChild(canvas);
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
    }
    if (ctx2d === null) return;
    const now = performance.now();
    const w = window.innerWidth;
    for (let i = 0; i < 40; i += 1) {
      const isFu = i % 2 === 0;
      pieces.push({
        x: Math.random() * w,
        y: -30 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 60,
        vy: 50 + Math.random() * 80,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 3,
        size: isFu ? 14 + Math.random() * 10 : 4 + Math.random() * 5,
        kind: isFu ? 'fu' : 'dot',
        color: isFu ? pick(FU_COLORS, '#9e2f24') : pick(DOT_COLORS, '#c9a254'),
        phase: Math.random() * Math.PI * 2,
        born: now,
      });
    }
    // Cap concurrent pieces if the user goes on a stamping spree.
    if (pieces.length > 160) pieces.splice(0, pieces.length - 160);
    if (raf === 0) {
      lastT = now;
      raf = requestAnimationFrame(tick);
    }
  };

  document.addEventListener('caramel:win', spawn);

  const seal = root.querySelector('.seal');
  if (seal !== null) {
    seal.classList.add('fun-seal');
    seal.setAttribute('role', 'button');
    seal.setAttribute('tabindex', '0');
    seal.setAttribute('aria-label', '盖章纳福 · stamp the seal for fortune');
    seal.addEventListener('click', spawn);
    seal.addEventListener('keydown', (e) => {
      if (e instanceof KeyboardEvent && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        spawn();
      }
    });
  }
}

export function initFun(root: HTMLElement): void {
  if (document.documentElement.hasAttribute('data-fun-ready')) return;
  document.documentElement.setAttribute('data-fun-ready', '1');
  injectStyle();
  initProgress(root);
  initSpeech(root);
  initChopsticks(root);
  initSound(root);
  initConfetti(root);
}
