// 红烧肉大师证书 · Master of Hongshao Rou certificate generator.
// Contract: main.ts calls initCertificate on the #certificate mount.

const CERT_W = 1200;
const CERT_H = 850;
const PIXEL_SCALE = 2; // hi-res backing store so the downloaded PNG looks sharp

const RED = '#9e2f24';
const RED_DEEP = '#7c1f18';
const SEAL_RED = '#b3342a';
const GOLD = '#c9a254';
const GOLD_SOFT = '#e6d3a8';
const INK = '#2d2118';
const INK_SOFT = '#6a563f';

const CALLIG = '"Ma Shan Zheng", "Noto Serif SC", serif';
const SERIF = '"Noto Serif SC", Georgia, serif';

const SEAL_CX = 952;
const SEAL_CY = 684;
const SEAL_SIZE = 150;
const SEAL_ROT = (-8 * Math.PI) / 180;

const STAMP_MS = 640;
const IMPACT_AT = 0.55;

const FORM_HINT = '中英文皆可 · Chinese or Latin names both welcome — the seal judges no one.';
const ERROR_HINT = '先签个名 · sign your name first — 印章不盖无名氏！';
const ACTIONS_HINT =
  '肥而不腻，实至名归 · rich, yet never greasy — frame it, share it, hang it above the wok.';

interface SealPose {
  scale: number;
  rotation: number;
  alpha: number;
  dust: number; // 0 = no ring, (0..1) = expanding impact-ring progress
}

const FINAL_POSE: SealPose = { scale: 1, rotation: SEAL_ROT, alpha: 1, dust: 0 };

/* ---------- small deterministic helpers ---------- */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function diamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();
}

function spacedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number): number {
  let total = 0;
  let count = 0;
  for (const ch of text) {
    total += ctx.measureText(ch).width;
    count += 1;
  }
  return total + spacing * Math.max(0, count - 1);
}

/** Letter-spaced text drawn from xLeft; returns the x just past the last glyph. */
function drawSpacedLeft(
  ctx: CanvasRenderingContext2D,
  text: string,
  xLeft: number,
  y: number,
  spacing: number,
): number {
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'center';
  let x = xLeft;
  for (const ch of text) {
    const w = ctx.measureText(ch).width;
    ctx.fillText(ch, x + w / 2, y);
    x += w + spacing;
  }
  ctx.textAlign = prevAlign;
  return x - spacing;
}

/** Letter-spaced text centered on cx; returns its total width. */
function drawSpacedCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number,
): number {
  const w = spacedWidth(ctx, text, spacing);
  drawSpacedLeft(ctx, text, cx - w / 2, y, spacing);
  return w;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const candidate = line === '' ? word : `${line} ${word}`;
    if (line !== '' && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/* ---------- certificate artwork ---------- */

function drawPaper(ctx: CanvasRenderingContext2D): void {
  const base = ctx.createRadialGradient(CERT_W / 2, CERT_H / 2 - 40, 120, CERT_W / 2, CERT_H / 2, 780);
  base.addColorStop(0, '#fdf8ec');
  base.addColorStop(0.55, '#f9f1de');
  base.addColorStop(1, '#efe2c5');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CERT_W, CERT_H);

  const rng = mulberry32(20261204);
  // rice-paper speckles
  for (let i = 0; i < 900; i += 1) {
    const x = rng() * CERT_W;
    const y = rng() * CERT_H;
    const r = rng() * 1.4 + 0.3;
    ctx.fillStyle = `rgba(109, 83, 19, ${(rng() * 0.05 + 0.02).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // stray fibres
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 160; i += 1) {
    const x = rng() * CERT_W;
    const y = rng() * CERT_H;
    const len = rng() * 26 + 8;
    const ang = rng() * Math.PI;
    ctx.strokeStyle = `rgba(138, 109, 63, ${(rng() * 0.05 + 0.02).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  // faint age blotches
  for (let i = 0; i < 7; i += 1) {
    const x = rng() * CERT_W;
    const y = rng() * CERT_H;
    const r = rng() * 60 + 30;
    const blotch = ctx.createRadialGradient(x, y, 0, x, y, r);
    blotch.addColorStop(0, 'rgba(201, 162, 84, 0.05)');
    blotch.addColorStop(1, 'rgba(201, 162, 84, 0)');
    ctx.fillStyle = blotch;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // gentle vignette
  const vignette = ctx.createRadialGradient(
    CERT_W / 2,
    CERT_H / 2,
    CERT_H * 0.42,
    CERT_W / 2,
    CERT_H / 2,
    CERT_H * 0.95,
  );
  vignette.addColorStop(0, 'rgba(60, 40, 16, 0)');
  vignette.addColorStop(1, 'rgba(60, 40, 16, 0.1)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CERT_W, CERT_H);
}

function drawFrame(ctx: CanvasRenderingContext2D): void {
  ctx.lineWidth = 5;
  ctx.strokeStyle = RED;
  ctx.strokeRect(26, 26, CERT_W - 52, CERT_H - 52);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = GOLD;
  ctx.strokeRect(44, 44, CERT_W - 88, CERT_H - 88);

  // corner brackets tucked inside the gold rule
  const inset = 56;
  const arm = 26;
  const corners: Array<[number, number, number, number]> = [
    [inset, inset, 1, 1],
    [CERT_W - inset, inset, -1, 1],
    [inset, CERT_H - inset, 1, -1],
    [CERT_W - inset, CERT_H - inset, -1, -1],
  ];
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'square';
  ctx.strokeStyle = RED;
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + arm * sy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + arm * sx, cy);
    ctx.stroke();
    diamond(ctx, cx + 8 * sx, cy + 8 * sy, 3.4, GOLD);
  }
}

function drawFuDivider(ctx: CanvasRenderingContext2D, cy: number): void {
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(340, cy);
  ctx.lineTo(536, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(664, cy);
  ctx.lineTo(860, cy);
  ctx.stroke();
  diamond(ctx, 548, cy, 3.2, GOLD);
  diamond(ctx, 652, cy, 3.2, GOLD);

  ctx.save();
  ctx.translate(CERT_W / 2, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = RED;
  roundedRect(ctx, -23, -23, 46, 46, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 1.6;
  roundedRect(ctx, -18, -18, 36, 36, 5);
  ctx.stroke();
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `27px ${CALLIG}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', 0, 2);
  ctx.restore();
}

function drawFeatureLine(ctx: CanvasRenderingContext2D, cx: number, y: number): void {
  const zh = '肥而不腻';
  const en = ' · rich, yet never greasy.';
  const spacing = 6;
  ctx.font = `38px ${CALLIG}`;
  const wZh = spacedWidth(ctx, zh, spacing);
  ctx.font = `italic 24px ${SERIF}`;
  const wEn = ctx.measureText(en).width;

  let x = cx - (wZh + wEn) / 2;
  ctx.font = `38px ${CALLIG}`;
  ctx.fillStyle = RED;
  x = drawSpacedLeft(ctx, zh, x, y, spacing);
  ctx.font = `italic 24px ${SERIF}`;
  ctx.fillStyle = INK;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  ctx.fillText(en, x + 6, y);
  ctx.textAlign = prevAlign;
}

function drawSignature(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  ctx.fillStyle = INK;
  ctx.font = `46px ${CALLIG}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Kimi', cx, baseY);
  // flourish
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 64, baseY + 10);
  ctx.bezierCurveTo(cx - 20, baseY + 22, cx + 30, baseY + 18, cx + 78, baseY + 3);
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(cx + 85, baseY + 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function steamWisp(ctx: CanvasRenderingContext2D, x: number, y: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - h * 0.3, y - h * 0.3, x + h * 0.3, y - h * 0.6, x, y - h);
  ctx.stroke();
}

function drawPorkCube(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);

  // soft shadow
  ctx.fillStyle = 'rgba(45, 33, 24, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.6, s * 0.52, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // layered belly, clipped to a rounded cube
  roundedRect(ctx, -s / 2, -s / 2, s, s, s * 0.16);
  ctx.save();
  ctx.clip();
  const glossBase = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
  glossBase.addColorStop(0, '#b85a2a');
  glossBase.addColorStop(1, '#7c2f14');
  ctx.fillStyle = glossBase;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  const layers: Array<[number, number, string]> = [
    [0, 0.18, '#6d2810'], // caramelised skin
    [0.18, 0.045, '#e9a765'], // sizzle line
    [0.225, 0.15, '#f4e3c2'], // fat
    [0.375, 0.21, '#a34a20'], // lean
    [0.585, 0.11, '#f4e3c2'], // fat
    [0.695, 0.305, '#8a3a1a'], // lean
  ];
  for (const [top, height, color] of layers) {
    ctx.fillStyle = color;
    ctx.fillRect(-s / 2, -s / 2 + s * top, s, s * height);
  }
  // gloss
  ctx.fillStyle = 'rgba(255, 246, 224, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, -s * 0.3, s * 0.22, s * 0.08, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 224, 0.7)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.28, -s * 0.18, s * 0.06, s * 0.03, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#5f2410';
  ctx.lineWidth = 2;
  roundedRect(ctx, -s / 2, -s / 2, s, s, s * 0.16);
  ctx.stroke();

  // scallion confetti
  ctx.fillStyle = '#5c8a3c';
  ctx.save();
  ctx.rotate(0.45);
  ctx.fillRect(-s * 0.02, -s * 0.56, s * 0.22, s * 0.055);
  ctx.restore();
  ctx.save();
  ctx.rotate(-0.35);
  ctx.fillRect(-s * 0.26, -s * 0.5, s * 0.18, s * 0.05);
  ctx.restore();

  // steam
  ctx.strokeStyle = 'rgba(138, 109, 63, 0.5)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  steamWisp(ctx, -s * 0.16, -s * 0.58, s * 0.3);
  steamWisp(ctx, s * 0.14, -s * 0.6, s * 0.26);

  ctx.restore();
}

function drawSealPlaceholder(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.translate(SEAL_CX, SEAL_CY);
  ctx.rotate(SEAL_ROT);
  ctx.strokeStyle = 'rgba(158, 47, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  roundedRect(ctx, -SEAL_SIZE / 2, -SEAL_SIZE / 2, SEAL_SIZE, SEAL_SIZE, SEAL_SIZE * 0.12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(158, 47, 36, 0.42)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `17px ${SERIF}`;
  ctx.fillText('盖章处', 0, -9);
  ctx.font = `11px ${SERIF}`;
  ctx.fillText('seal lands here', 0, 14);
  ctx.restore();
}

function drawSeal(ctx: CanvasRenderingContext2D, pose: SealPose): void {
  const s = SEAL_SIZE;
  const half = s / 2;
  ctx.save();
  ctx.translate(SEAL_CX, SEAL_CY);
  ctx.rotate(pose.rotation);
  ctx.scale(pose.scale, pose.scale);
  ctx.globalAlpha = pose.alpha;

  ctx.fillStyle = SEAL_RED;
  roundedRect(ctx, -half, -half, s, s, s * 0.12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 31, 24, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(246, 238, 221, 0.9)';
  ctx.lineWidth = 2.2;
  roundedRect(ctx, -half + 11, -half + 11, s - 22, s - 22, s * 0.08);
  ctx.stroke();

  ctx.fillStyle = '#f6eedd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${Math.round(s * 0.3)}px ${CALLIG}`;
  ctx.fillText('Kimi', 0, -s * 0.16);
  ctx.fillText('製', 0, s * 0.19);

  // distressed ink: paper-coloured flecks on top of the stamp
  const rng = mulberry32(20261204 + 7);
  for (let i = 0; i < 46; i += 1) {
    const x = (rng() - 0.5) * s * 0.92;
    const y = (rng() - 0.5) * s * 0.92;
    const r = rng() * 2.2 + 0.5;
    ctx.fillStyle = `rgba(249, 241, 222, ${(rng() * 0.28 + 0.06).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // impact dust ring, drawn square-on around the seal
  if (pose.dust > 0 && pose.dust < 1) {
    ctx.save();
    ctx.globalAlpha = (1 - pose.dust) * 0.4;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(SEAL_CX, SEAL_CY, s * (0.6 + pose.dust * 0.55), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function renderCertificate(ctx: CanvasRenderingContext2D, name: string, seal: SealPose | null): void {
  ctx.setTransform(PIXEL_SCALE, 0, 0, PIXEL_SCALE, 0, 0);
  ctx.clearRect(0, 0, CERT_W, CERT_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  drawPaper(ctx);
  drawFrame(ctx);

  // serial
  ctx.fillStyle = INK_SOFT;
  ctx.font = `13px ${SERIF}`;
  drawSpacedCentered(ctx, 'No. 004 · ADVENT OF AI SLOP', CERT_W / 2, 74, 3);

  // calligraphy title with a soft gold offset
  ctx.font = `84px ${CALLIG}`;
  ctx.fillStyle = GOLD_SOFT;
  drawSpacedCentered(ctx, '红烧肉大师证书', CERT_W / 2, 172, 12);
  ctx.fillStyle = RED_DEEP;
  drawSpacedCentered(ctx, '红烧肉大师证书', CERT_W / 2, 169, 12);

  // english subtitle with flanking rules
  ctx.font = `20px ${SERIF}`;
  ctx.fillStyle = INK_SOFT;
  const subW = drawSpacedCentered(ctx, 'MASTER OF HONGSHAO ROU', CERT_W / 2, 222, 9);
  const ruleY = 215;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(CERT_W / 2 - subW / 2 - 130, ruleY);
  ctx.lineTo(CERT_W / 2 - subW / 2 - 26, ruleY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(CERT_W / 2 + subW / 2 + 26, ruleY);
  ctx.lineTo(CERT_W / 2 + subW / 2 + 130, ruleY);
  ctx.stroke();
  diamond(ctx, CERT_W / 2 - subW / 2 - 18, ruleY, 3.4, GOLD);
  diamond(ctx, CERT_W / 2 + subW / 2 + 18, ruleY, 3.4, GOLD);

  drawFuDivider(ctx, 268);

  // certification line
  ctx.font = `20px ${SERIF}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText('This certifies that · 兹证明', CERT_W / 2, 320);

  // the name, inked large with a gold underline (or a dashed placeholder)
  const hasName = name !== '';
  const displayName = hasName ? name : '你的名字 · your name';
  const nameSpacing = hasName ? 6 : 2;
  let nameSize = 64;
  ctx.font = `${nameSize}px ${CALLIG}`;
  while (nameSize > 30 && spacedWidth(ctx, displayName, nameSpacing) > 800) {
    nameSize -= 2;
    ctx.font = `${nameSize}px ${CALLIG}`;
  }
  if (hasName) {
    ctx.fillStyle = INK;
    drawSpacedCentered(ctx, displayName, CERT_W / 2, 402, nameSpacing);
    const nameW = spacedWidth(ctx, displayName, nameSpacing);
    const lineY = 420;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(CERT_W / 2 - nameW / 2 - 34, lineY);
    ctx.lineTo(CERT_W / 2 + nameW / 2 + 34, lineY);
    ctx.stroke();
    diamond(ctx, CERT_W / 2 - nameW / 2 - 44, lineY, 4, GOLD);
    diamond(ctx, CERT_W / 2 + nameW / 2 + 44, lineY, 4, GOLD);
  } else {
    ctx.fillStyle = 'rgba(106, 86, 63, 0.32)';
    ctx.font = `40px ${CALLIG}`;
    drawSpacedCentered(ctx, displayName, CERT_W / 2, 402, nameSpacing);
    ctx.strokeStyle = 'rgba(201, 162, 84, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 8]);
    ctx.beginPath();
    ctx.moveTo(430, 420);
    ctx.lineTo(770, 420);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // bilingual body, flowing down from a cursor so wrapping stays tidy
  let y = 466;
  ctx.font = `25px ${SERIF}`;
  ctx.fillStyle = INK;
  const enLines = wrapText(
    ctx,
    'has studied the seven steps of hongshao rou under Chef Kimi and is hereby declared',
    880,
  );
  for (const line of enLines) {
    ctx.fillText(line, CERT_W / 2, y);
    y += 34;
  }
  y += 14;
  drawFeatureLine(ctx, CERT_W / 2, y);
  y += 54;
  ctx.font = `24px ${SERIF}`;
  ctx.fillStyle = INK;
  ctx.fillText('已跟随 Kimi 主厨研习红烧肉七步技法，特授予「红烧肉大师」称号。', CERT_W / 2, y);

  // bottom row: date, signature, pork, seal
  const now = new Date();
  const zhDate = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(now);
  const enDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);

  ctx.font = `13px ${SERIF}`;
  ctx.fillStyle = INK_SOFT;
  drawSpacedCentered(ctx, '授证日期 · DATE OF ISSUE', 205, 688, 2);
  ctx.font = `23px ${SERIF}`;
  ctx.fillStyle = INK;
  ctx.fillText(zhDate, 205, 716);
  ctx.font = `15px ${SERIF}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText(enDate, 205, 742);

  drawSignature(ctx, 478, 710);
  ctx.font = `13px ${SERIF}`;
  ctx.fillStyle = INK_SOFT;
  drawSpacedCentered(ctx, '主厨签名 · CHEF’S SIGNATURE', 478, 746, 2);

  drawPorkCube(ctx, 672, 698, 62);

  if (seal === null) {
    drawSealPlaceholder(ctx);
  } else {
    drawSeal(ctx, seal);
  }
}

/* ---------- fonts: never render blank, serif always stands by ---------- */

function loadCertificateFonts(onDone: () => void): void {
  if (!('fonts' in document)) return;
  const wanted = ['84px "Ma Shan Zheng"', '400 26px "Noto Serif SC"', '900 26px "Noto Serif SC"'];
  const loads = wanted.map((spec) =>
    document.fonts.load(spec).then(
      () => undefined,
      () => undefined,
    ),
  );
  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, 2600);
  });
  Promise.race([Promise.all(loads).then(() => undefined), timeout])
    .then(onDone)
    .catch(() => undefined);
}

/* ---------- page styles (single injected element, .cert- prefixed) ---------- */

const certCss = `
  .cert-card {
    max-width: 980px;
    margin: 0 auto;
    padding: 1.6rem clamp(1rem, 3vw, 2rem) 1.8rem;
    background: #fbf5e7;
    border: 1px solid var(--line, #ddccab);
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(45, 33, 24, 0.06);
    text-align: center;
  }
  .cert-stage { position: relative; }
  .cert-canvas {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 6px;
    background: #f9f1de;
    box-shadow: 0 12px 32px rgba(45, 33, 24, 0.14), 0 2px 6px rgba(45, 33, 24, 0.1);
  }
  .cert-form {
    margin-top: 1.3rem;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.9rem;
    flex-wrap: wrap;
  }
  .cert-form[hidden] { display: none; }
  .cert-field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    flex: 1 1 260px;
    max-width: 380px;
    text-align: left;
  }
  .cert-label {
    font-size: 0.8rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-soft, #6a563f);
  }
  .cert-input {
    font: inherit;
    padding: 0.65rem 1rem;
    color: var(--ink, #2d2118);
    background: var(--paper, #f6eedd);
    border: 1px solid var(--line, #ddccab);
    border-radius: 10px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .cert-input:focus {
    outline: none;
    border-color: var(--red, #9e2f24);
    box-shadow: 0 0 0 3px rgba(158, 47, 36, 0.15);
  }
  .cert-input.cert-shake { animation: certShake 0.3s ease; border-color: var(--red, #9e2f24); }
  .cert-btn {
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    padding: 0.7rem 1.5rem;
    border: 1px solid transparent;
    border-radius: 999px;
    transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
  }
  .cert-btn:focus-visible { outline: 2px solid var(--red, #9e2f24); outline-offset: 3px; }
  .cert-btn:disabled { opacity: 0.6; cursor: default; }
  .cert-btn-stamp {
    background: linear-gradient(160deg, var(--red, #9e2f24), var(--red-deep, #7c1f18));
    color: #fbf1dc;
    box-shadow: 0 6px 16px rgba(124, 31, 24, 0.3);
  }
  .cert-btn-stamp:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 22px rgba(124, 31, 24, 0.35);
  }
  .cert-btn-download {
    background: linear-gradient(160deg, var(--gold-soft, #e6d3a8), var(--gold, #c9a254));
    color: #4a3517;
    box-shadow: 0 6px 16px rgba(201, 162, 84, 0.4);
  }
  .cert-btn-download:hover { transform: translateY(-2px); }
  .cert-btn-again {
    background: transparent;
    color: var(--red, #9e2f24);
    border-color: var(--red, #9e2f24);
  }
  .cert-btn-again:hover { background: rgba(158, 47, 36, 0.08); }
  .cert-actions {
    margin-top: 1.3rem;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.8rem;
    flex-wrap: wrap;
  }
  .cert-actions[hidden] { display: none; }
  .cert-hint {
    flex-basis: 100%;
    margin: 0.4rem auto 0;
    max-width: 540px;
    font-size: 0.9rem;
    color: var(--ink-soft, #6a563f);
  }
  .cert-hint.cert-hint-error { color: var(--red, #9e2f24); font-weight: 600; }
  @keyframes certThud {
    0% { transform: translateY(0); }
    30% { transform: translateY(3px); }
    60% { transform: translateY(-1.5px); }
    100% { transform: translateY(0); }
  }
  .cert-stage.cert-thud { animation: certThud 0.34s ease-out; }
  @keyframes certShake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    75% { transform: translateX(6px); }
  }
  @media (max-width: 560px) {
    .cert-form { flex-direction: column; align-items: stretch; }
    .cert-field { max-width: none; }
    .cert-form .cert-btn, .cert-actions .cert-btn { width: 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cert-stage.cert-thud, .cert-input.cert-shake { animation: none; }
    .cert-btn, .cert-input { transition: none; }
  }
`;

/* ---------- module entry ---------- */

export function initCertificate(mount: HTMLElement): void {
  if (document.querySelector('style[data-hongshao-cert]') === null) {
    const style = document.createElement('style');
    style.setAttribute('data-hongshao-cert', '');
    style.textContent = certCss;
    document.head.appendChild(style);
  }

  mount.textContent = '';
  const card = document.createElement('div');
  card.className = 'cert-card';
  card.innerHTML = `
    <div class="cert-stage">
      <canvas class="cert-canvas" width="${CERT_W * PIXEL_SCALE}" height="${CERT_H * PIXEL_SCALE}"
        role="img" aria-label="Master of Hongshao Rou certificate, awaiting your name and the official seal"></canvas>
    </div>
    <form class="cert-form" novalidate>
      <label class="cert-field">
        <span class="cert-label">签个名 · your name</span>
        <input class="cert-input" type="text" name="cert-name" maxlength="24"
          placeholder="王小厨 · Jane Wok" autocomplete="off" spellcheck="false" />
      </label>
      <button class="cert-btn cert-btn-stamp" type="submit">盖章领证 · stamp my certificate</button>
      <p class="cert-hint" aria-live="polite">${FORM_HINT}</p>
    </form>
    <div class="cert-actions" hidden>
      <button class="cert-btn cert-btn-download" type="button">下载 · download PNG</button>
      <button class="cert-btn cert-btn-again" type="button">再来一张 · make another</button>
      <p class="cert-hint">${ACTIONS_HINT}</p>
    </div>`;
  mount.appendChild(card);

  const must = <T extends Element>(selector: string): T => {
    const el = card.querySelector<T>(selector);
    if (el === null) throw new Error(`certificate: missing ${selector}`);
    return el;
  };
  const canvas = must<HTMLCanvasElement>('.cert-canvas');
  const stage = must<HTMLElement>('.cert-stage');
  const form = must<HTMLFormElement>('.cert-form');
  const input = must<HTMLInputElement>('.cert-input');
  const formHint = must<HTMLElement>('.cert-form .cert-hint');
  const stampBtn = must<HTMLButtonElement>('.cert-btn-stamp');
  const actions = must<HTMLElement>('.cert-actions');
  const downloadBtn = must<HTMLButtonElement>('.cert-btn-download');
  const againBtn = must<HTMLButtonElement>('.cert-btn-again');

  const ctx = canvas.getContext('2d');
  if (ctx === null) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentName = '';
  let stamping = false;
  let rafId = 0;

  const cleanName = (raw: string): string =>
    [...raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('');

  const render = (name: string, seal: SealPose | null): void => {
    renderCertificate(ctx, name, seal);
    canvas.setAttribute(
      'aria-label',
      name === ''
        ? 'Master of Hongshao Rou certificate, awaiting your name and the official seal'
        : `Master of Hongshao Rou certificate awarded to ${name}, sealed by Chef Kimi`,
    );
  };

  const finishStamp = (): void => {
    stamping = false;
    stampBtn.disabled = false;
    render(currentName, FINAL_POSE);
    form.hidden = true;
    actions.hidden = false;
    downloadBtn.focus();
  };

  const sealPoseAt = (p: number): SealPose => {
    if (p < IMPACT_AT) {
      const q = p / IMPACT_AT;
      const ease = q * q * q; // accelerating slam
      return {
        scale: 2.7 - 1.7 * ease,
        rotation: -0.55 + (SEAL_ROT + 0.55) * ease,
        alpha: Math.min(1, q * 2.4),
        dust: 0,
      };
    }
    const q = (p - IMPACT_AT) / (1 - IMPACT_AT);
    return {
      scale: 1 + 0.1 * Math.sin(q * Math.PI) * (1 - q * 0.35), // small rebound
      rotation: SEAL_ROT,
      alpha: 1,
      dust: Math.min(1, q / 0.75),
    };
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (stamping) return;

    const name = cleanName(input.value);
    if (name === '') {
      input.classList.remove('cert-shake');
      void input.offsetWidth; // restart the shake animation
      input.classList.add('cert-shake');
      formHint.textContent = ERROR_HINT;
      formHint.classList.add('cert-hint-error');
      input.focus();
      return;
    }
    formHint.classList.remove('cert-hint-error');
    formHint.textContent = FORM_HINT;

    currentName = name;
    stamping = true;
    stampBtn.disabled = true;
    cancelAnimationFrame(rafId);

    if (reduceMotion) {
      finishStamp();
      return;
    }

    let thudded = false;
    const start = performance.now();
    const step = (now: number): void => {
      const p = Math.min(1, (now - start) / STAMP_MS);
      render(currentName, sealPoseAt(p));
      if (!thudded && p >= IMPACT_AT) {
        thudded = true;
        stage.classList.add('cert-thud');
        window.setTimeout(() => stage.classList.remove('cert-thud'), 380);
      }
      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        finishStamp();
      }
    };
    rafId = requestAnimationFrame(step);
  });

  // live preview: ink the name as it is typed, the seal waits for the click
  input.addEventListener('input', () => {
    if (stamping || form.hidden) return;
    formHint.classList.remove('cert-hint-error');
    formHint.textContent = FORM_HINT;
    render(cleanName(input.value), null);
  });

  downloadBtn.addEventListener('click', () => {
    canvas.toBlob((blob) => {
      if (blob === null) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'hongshao-rou-master.png';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, 'image/png');
  });

  againBtn.addEventListener('click', () => {
    cancelAnimationFrame(rafId);
    stamping = false;
    stampBtn.disabled = false;
    actions.hidden = true;
    form.hidden = false;
    render(cleanName(input.value), null);
    input.focus();
    input.select();
  });

  // first paint with whatever fonts are up, then repaint once the webfonts land
  render('', null);
  loadCertificateFonts(() => {
    if (!stamping && !form.hidden) render(cleanName(input.value), null);
    if (!stamping && form.hidden) render(currentName, FINAL_POSE);
  });
}
