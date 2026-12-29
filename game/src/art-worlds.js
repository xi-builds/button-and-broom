// Full-bleed (0..720px) curated indie art worlds, animated sidelines & lighting:
//   gris    — GRIS watercolor blooms, cold-press paper, sepia ink, gold leaf
//   ori     — Ori 3-layer twilight glade, weeping willows & volumetric god-rays
//   persona — Persona 5 / Spider-Verse punk-noir 4-color, halftone & CMYK offset
//   celeste — Celeste Summit 4x4 Bayer-dithered 16-bit pixel art (3x buffer)

import { SHEET, VIEW } from './config.js';

export const PX_SCALE = 3;
export const PX_W = Math.floor(VIEW.width / PX_SCALE);   // 426
export const PX_H = Math.floor(VIEW.height / PX_SCALE);  // 240

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

let paperTile = null;
const halftoneCache = {};
const worldCache = new Map();

export function resetWorldCaches() { worldCache.clear(); }

function getPaperTile() {
  if (paperTile) return paperTile;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const rng = makeRng(9091);
  for (let i = 0; i < 4800; i++) {
    const x = rng() * 256, y = rng() * 256;
    g.fillStyle = rng() < 0.5 ? `rgba(255,250,240,${0.04 + rng() * 0.05})` : `rgba(82,66,54,${0.025 + rng() * 0.035})`;
    g.fillRect(x, y, 1 + rng() * 2, 1 + rng() * 2);
  }
  paperTile = c;
  return c;
}

export function getHalftone(g, color, step = 10, r = 2.2) {
  const key = `${color}_${step}_${r}`;
  if (halftoneCache[key]) return halftoneCache[key];
  const c = document.createElement('canvas');
  c.width = step * 2; c.height = step * 2;
  const cg = c.getContext('2d');
  cg.fillStyle = color;
  for (const [ox, oy] of [[step * 0.5, step * 0.5], [step * 1.5, step * 1.5]]) {
    cg.beginPath(); cg.arc(ox, oy, r, 0, Math.PI * 2); cg.fill();
  }
  return (halftoneCache[key] = g.createPattern(c, 'repeat'));
}

// Organic wet-on-wet watercolor pigment bloom with darkened pooling rim!
function drawWatercolorBloom(g, cx, cy, rx, ry, fill, rim, rng) {
  const pts = 22;
  g.save();
  g.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wob = 0.8 + Math.sin(a * 3 + rng() * 0.4) * 0.12 + (rng() - 0.5) * 0.14;
    const px = cx + Math.cos(a) * rx * wob;
    const py = cy + Math.sin(a) * ry * wob;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fillStyle = fill; g.fill();
  g.strokeStyle = rim; g.lineWidth = 1.6; g.stroke();
  g.restore();
}

// ---------- 1. GRIS (Watercolor, Cold-Press Paper, Sepia Ink & Gold Leaf) ----------

function buildGris(sx, sy, SCALE) {
  const c = document.createElement('canvas');
  c.width = VIEW.width * 2; c.height = VIEW.height * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const rng = makeRng(202612);
  const left = sx(0), right = sx(SHEET.length);
  const top = sy(-SHEET.halfWidth), bottom = sy(SHEET.halfWidth);
  const sw = right - left, sh = bottom - top;

  // Full-bleed warm cold-press cotton paper background.
  const paperBg = g.createLinearGradient(0, 0, VIEW.width, VIEW.height);
  paperBg.addColorStop(0, '#f5efe4');
  paperBg.addColorStop(0.55, '#ede6d8');
  paperBg.addColorStop(1, '#e5ddcf');
  g.fillStyle = paperBg; g.fillRect(0, 0, VIEW.width, VIEW.height);

  // Soft wet-on-wet watercolor washes bleeding organically across edges!
  drawWatercolorBloom(g, 140, 120, 260, 130, 'rgba(138,176,188,0.22)', 'rgba(92,130,146,0.16)', rng);
  drawWatercolorBloom(g, 520, 95, 220, 110, 'rgba(208,148,136,0.20)', 'rgba(164,98,88,0.14)', rng);
  drawWatercolorBloom(g, 1080, 130, 280, 140, 'rgba(226,192,120,0.24)', 'rgba(182,144,68,0.16)', rng);
  drawWatercolorBloom(g, 200, 620, 270, 120, 'rgba(201,132,120,0.20)', 'rgba(156,88,76,0.14)', rng);
  drawWatercolorBloom(g, 660, 640, 260, 120, 'rgba(128,166,178,0.22)', 'rgba(84,122,136,0.16)', rng);
  drawWatercolorBloom(g, 1120, 610, 250, 120, 'rgba(158,176,150,0.20)', 'rgba(104,128,96,0.14)', rng);

  // Delicate architectural sepia-ink arches & sacred geometry compass circles.
  g.strokeStyle = 'rgba(104,84,68,0.24)'; g.lineWidth = 1.1;
  const hx = sx(SHEET.teeX), hy = sy(0);
  for (const r of [165, 235, 310]) {
    g.beginPath(); g.arc(hx, hy, r, 0, Math.PI * 2); g.stroke();
  }
  g.strokeStyle = 'rgba(200,162,92,0.34)'; g.lineWidth = 1.0;
  g.beginPath(); g.moveTo(0, 74); g.lineTo(VIEW.width, 74); g.moveTo(0, 650); g.lineTo(VIEW.width, 650); g.stroke();

  // Graceful sepia-ink architectural half-arches along upper corners.
  for (const ax of [120, 380, 880, 1140]) {
    g.strokeStyle = 'rgba(92,74,58,0.22)'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(ax, 194, 58, Math.PI, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(ax - 58, 194); g.lineTo(ax - 58, 108); g.moveTo(ax + 58, 194); g.lineTo(ax + 58, 108); g.stroke();
  }

  // Translucent watercolor-glass curling sheet framed by fine double sepia ink & gold leaf.
  g.save();
  g.fillStyle = 'rgba(104,88,74,0.12)';
  g.beginPath(); g.roundRect(left - 2, top + 6, sw + 10, sh + 4, 8); g.fill();
  g.beginPath(); g.roundRect(left, top, sw, sh, 6); g.clip();

  const ice = g.createLinearGradient(left, top, right, bottom);
  ice.addColorStop(0, '#eef4f5');
  ice.addColorStop(0.5, '#faf7f0');
  ice.addColorStop(1, '#e8f0f3');
  g.fillStyle = ice; g.fillRect(left, top, sw, sh);

  // Subtle internal watercolor frost washes.
  drawWatercolorBloom(g, left + 260, hy - 40, 210, 90, 'rgba(176,208,220,0.16)', 'rgba(120,162,180,0.09)', rng);
  drawWatercolorBloom(g, hx - 120, hy + 50, 240, 110, 'rgba(226,192,120,0.12)', 'rgba(182,144,68,0.08)', rng);

  // Pigment-edged watercolor House rings!
  const rings = [
    [SHEET.houseR[0], 'rgba(54,106,142,0.82)', 'rgba(34,74,104,0.62)'],
    [SHEET.houseR[1], 'rgba(250,246,238,0.92)', 'rgba(148,132,112,0.35)'],
    [SHEET.houseR[2], 'rgba(201,94,86,0.86)', 'rgba(148,54,48,0.65)'],
    [SHEET.houseR[3], 'rgba(248,242,226,0.96)', 'rgba(202,162,92,0.65)'],
  ];
  for (const [rM, fill, rim] of rings) {
    const rad = rM * SCALE;
    g.fillStyle = fill;
    g.beginPath(); g.arc(hx, hy, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rim; g.lineWidth = 1.8; g.stroke();
  }

  // Delicate architectural sheet lines.
  const vline = (xM, col, w, dash = []) => {
    g.save(); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash);
    g.beginPath(); g.moveTo(sx(xM), top + 2); g.lineTo(sx(xM), bottom - 2); g.stroke();
    g.restore();
  };
  vline(SHEET.hackX, 'rgba(104,84,68,0.38)', 1.2);
  vline(SHEET.hogX, 'rgba(186,78,68,0.82)', 4.2);
  vline(SHEET.teeX - SHEET.houseR[0], 'rgba(104,84,68,0.32)', 1.2, [6, 6]);
  vline(SHEET.teeX, 'rgba(84,72,62,0.4)', 1.2);
  vline(SHEET.backX, 'rgba(54,106,142,0.78)', 3.4);
  g.strokeStyle = 'rgba(84,72,62,0.35)'; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(left + 4, hy); g.lineTo(right - 4, hy); g.stroke();

  // Delicate ink hack plate.
  const hackPx = sx(SHEET.hackX);
  g.strokeStyle = '#685444'; g.lineWidth = 1.4;
  g.strokeRect(hackPx - 18, hy - 22, 36, 44);
  for (const dy of [-0.16, 0.16]) {
    g.fillStyle = '#5c4636'; g.beginPath(); g.roundRect(hackPx - 13, sy(dy) - 5, 26, 10, 2); g.fill();
  }
  g.restore();

  // Double-ruled fine sepia-ink & gold-leaf sheet border.
  g.strokeStyle = '#5c4636'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(left, top, sw, sh, 6); g.stroke();
  g.strokeStyle = '#d4aa5a'; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(left - 5, top - 5, sw + 10, sh + 10, 9); g.stroke();

  // Delicate tracked serif line labels right along the top rule.
  g.font = '600 9px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#5c4636';
  for (const [lx, txt] of [[sx(SHEET.hackX), 'HACK'], [sx(SHEET.hogX), 'HOG LINE'], [hx, 'THE HOUSE'], [sx(SHEET.backX), 'BACK LINE']]) {
    g.fillText(txt, lx, top - 14);
  }

  // Real cold-press cotton paper texture across entire composition!
  const pat = g.createPattern(getPaperTile(), 'repeat');
  if (pat) { g.fillStyle = pat; g.fillRect(0, 0, VIEW.width, VIEW.height); }
  return c;
}

// ---------- 2. ORI (3-Layer Twilight Bioluminescent Glade) ----------

function buildOri(sx, sy, SCALE) {
  const c = document.createElement('canvas');
  c.width = VIEW.width * 2; c.height = VIEW.height * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const rng = makeRng(33108);
  const left = sx(0), right = sx(SHEET.length);
  const top = sy(-SHEET.halfWidth), bottom = sy(SHEET.halfWidth);
  const sw = right - left, sh = bottom - top;

  // Layer 1: Deep twilight indigo-violet valley sky.
  const sky = g.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#090a1c');
  sky.addColorStop(0.28, '#132044');
  sky.addColorStop(0.5, '#0e1b38');
  sky.addColorStop(0.75, '#132140');
  sky.addColorStop(1, '#070917');
  g.fillStyle = sky; g.fillRect(0, 0, VIEW.width, VIEW.height);

  // Subtle distant ridge silhouettes for atmospheric depth.
  g.fillStyle = 'rgba(22,38,72,0.55)';
  g.beginPath(); g.moveTo(0, 180);
  for (let x = 0; x <= VIEW.width; x += 80) g.lineTo(x, 128 + Math.sin(x * 0.008) * 28);
  g.lineTo(VIEW.width, 230); g.lineTo(0, 230); g.closePath(); g.fill();

  // Layer 2: Soft bioluminescent forest haze pools & glowing Luma mushrooms.
  for (const [mx, my, r, col] of [
    [160, 140, 240, 'rgba(64,224,224,0.18)'], [620, 110, 280, 'rgba(138,100,245,0.14)'],
    [1040, 140, 260, 'rgba(255,216,120,0.16)'], [240, 595, 250, 'rgba(128,96,245,0.14)'],
    [680, 610, 290, 'rgba(64,224,224,0.18)'], [1080, 590, 250, 'rgba(255,168,128,0.14)'],
  ]) {
    const mg = g.createRadialGradient(mx, my, 8, mx, my, r);
    mg.addColorStop(0, col); mg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(mx, my, r, 0, Math.PI * 2); g.fill();
  }

  // Deep mirror-sapphire frozen pond.
  g.save();
  g.beginPath(); g.roundRect(left, top, sw, sh, 12); g.clip();
  const pond = g.createLinearGradient(0, top, 0, bottom);
  pond.addColorStop(0, '#0f2442');
  pond.addColorStop(0.28, '#1b436c');
  pond.addColorStop(0.5, '#255a86');
  pond.addColorStop(0.72, '#1a3f66');
  pond.addColorStop(1, '#0d1f3a');
  g.fillStyle = pond; g.fillRect(left, top, sw, sh);

  // Subtle submerged ice-vein caustics.
  g.strokeStyle = 'rgba(130,242,255,0.14)'; g.lineWidth = 0.9;
  for (let i = 0; i < 40; i++) {
    let x = left + rng() * sw, y = top + rng() * sh;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 3; s++) { x += (rng() - 0.5) * 90; y += (rng() - 0.5) * 44; g.lineTo(x, y); }
    g.stroke();
  }

  // Radiant Spirit-Well House rings.
  const hx = sx(SHEET.teeX), hy = sy(0);
  const aura = g.createRadialGradient(hx, hy, 12, hx, hy, SHEET.houseR[0] * SCALE * 1.55);
  aura.addColorStop(0, 'rgba(255,226,130,0.42)');
  aura.addColorStop(0.55, 'rgba(84,232,240,0.22)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura; g.beginPath(); g.arc(hx, hy, SHEET.houseR[0] * SCALE * 1.55, 0, Math.PI * 2); g.fill();
  for (const [rM, c1, c2, stroke] of [
    [SHEET.houseR[0], 'rgba(28,128,176,0.88)', 'rgba(14,58,98,0.92)', 'rgba(132,244,255,0.85)'],
    [SHEET.houseR[1], 'rgba(218,244,252,0.82)', 'rgba(148,196,222,0.84)', 'rgba(255,255,255,0.65)'],
    [SHEET.houseR[2], 'rgba(226,76,118,0.88)', 'rgba(138,28,62,0.92)', 'rgba(255,196,178,0.78)'],
    [SHEET.houseR[3], 'rgba(255,248,214,0.98)', 'rgba(242,196,102,0.96)', '#fff4c8'],
  ]) {
    const rad = rM * SCALE;
    const rg = g.createRadialGradient(hx - rad * 0.2, hy - rad * 0.2, 4, hx, hy, rad);
    rg.addColorStop(0, c1); rg.addColorStop(1, c2);
    g.fillStyle = rg; g.beginPath(); g.arc(hx, hy, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = stroke; g.lineWidth = 1.6; g.stroke();
  }

  // Luminous enchanted lines.
  const vline = (xM, col, w, dash = []) => {
    g.save(); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash);
    g.beginPath(); g.moveTo(sx(xM), top + 2); g.lineTo(sx(xM), bottom - 2); g.stroke();
    g.restore();
  };
  vline(SHEET.hackX, 'rgba(140,234,250,0.42)', 1.4);
  vline(SHEET.hogX, 'rgba(255,108,136,0.9)', 4.6);
  vline(SHEET.teeX - SHEET.houseR[0], 'rgba(140,234,250,0.34)', 1.3, [6, 6]);
  vline(SHEET.teeX, 'rgba(255,228,150,0.46)', 1.3);
  vline(SHEET.backX, 'rgba(104,210,255,0.85)', 3.6);
  g.strokeStyle = 'rgba(170,234,252,0.32)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(left + 6, hy); g.lineTo(right - 6, hy); g.stroke();

  // Glowing hack ring.
  const hackPx = sx(SHEET.hackX);
  g.fillStyle = '#0d2238'; g.beginPath(); g.roundRect(hackPx - 19, hy - 22, 38, 44, 6); g.fill();
  g.strokeStyle = 'rgba(128,242,250,0.75)'; g.lineWidth = 1.5; g.stroke();
  for (const dy of [-0.16, 0.16]) { g.fillStyle = '#204868'; g.beginPath(); g.roundRect(hackPx - 13, sy(dy) - 5, 26, 10, 3); g.fill(); }
  g.restore();

  // Glowing pond edge rim.
  g.strokeStyle = 'rgba(116,242,250,0.52)'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(left, top, sw, sh, 12); g.stroke();

  // Layer 3: Dark rim-lit foreground corner foliage framing the diorama!
  for (const [fx, fy, flipX, flipY] of [[0, 0, 1, 1], [VIEW.width, 0, -1, 1], [0, VIEW.height, 1, -1], [VIEW.width, VIEW.height, -1, -1]]) {
    g.save(); g.translate(fx, fy); g.scale(flipX, flipY);
    g.fillStyle = '#050814';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(130, 26, 175, 118); g.quadraticCurveTo(86, 112, 0, 175); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(108,242,255,0.42)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(12, 168); g.quadraticCurveTo(86, 112, 175, 118); g.stroke();
    g.restore();
  }

  g.font = '600 9.5px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [lx, txt, col] of [[sx(SHEET.hackX), 'HACK', '#9aeff5'], [sx(SHEET.hogX), 'HOG LINE', '#ff9ba8'], [hx, 'THE HOUSE', '#ffe285'], [sx(SHEET.backX), 'BACK LINE', '#8ad6ff']]) {
    g.fillStyle = col; g.fillText(txt, lx, top - 13);
  }
  return c;
}

// ---------- 3. PERSONA 5 / SPIDER-VERSE (Punk-Noir 4-Color, Halftone & CMYK) ----------

function buildPersona(sx, sy, SCALE) {
  const c = document.createElement('canvas');
  c.width = VIEW.width * 2; c.height = VIEW.height * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const left = sx(0), right = sx(SHEET.length);
  const top = sy(-SHEET.halfWidth), bottom = sy(SHEET.halfWidth);
  const sw = right - left, sh = bottom - top;

  // Strict punk-noir 4-color discipline: jet black, blazing crimson, cream paper, electric gold!
  g.fillStyle = '#0c0c10'; g.fillRect(0, 0, VIEW.width, VIEW.height);

  // Full-bleed aggressive diagonal crimson & stark-paper torn wedges.
  g.fillStyle = '#e60023';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(540, 0); g.lineTo(380, VIEW.height); g.lineTo(0, VIEW.height); g.closePath(); g.fill();
  g.fillStyle = '#f7f4ee';
  g.beginPath(); g.moveTo(790, 0); g.lineTo(1280, 0); g.lineTo(1280, 310); g.lineTo(660, 0); g.closePath(); g.fill();
  g.fillStyle = '#ffd400';
  g.beginPath(); g.moveTo(920, VIEW.height); g.lineTo(1280, 420); g.lineTo(1280, VIEW.height); g.closePath(); g.fill();

  // Graduated Ben-Day halftone dot screen over wedges.
  g.fillStyle = getHalftone(g, 'rgba(12,12,16,0.22)', 11, 2.6);
  g.fillRect(0, 0, VIEW.width, VIEW.height);

  // Crisp 5-point punk-pop stars tucked dynamically in corners.
  const drawStar = (cx, cy, ro, col) => {
    g.save(); g.translate(cx, cy); g.rotate(0.2);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? ro : ro * 0.42;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r); else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#0c0c10'; g.lineWidth = 2.5; g.stroke();
    g.restore();
  };
  drawStar(108, 146, 22, '#ffd400');
  drawStar(1170, 578, 24, '#e60023');

  // CMYK registration-shifted ice sheet border (Spider-Verse print misregistration!).
  g.fillStyle = '#00e5ff'; g.fillRect(left - 10, top - 10, sw + 14, sh + 14);
  g.fillStyle = '#e60023'; g.fillRect(left - 4, top - 4, sw + 14, sh + 14);
  g.fillStyle = '#0c0c10'; g.fillRect(left + 4, top + 6, sw + 8, sh + 8);

  // Stark screen-printed ice sheet.
  g.save();
  g.beginPath(); g.rect(left, top, sw, sh); g.clip();
  g.fillStyle = '#f7f4ee'; g.fillRect(left, top, sw, sh);
  g.fillStyle = 'rgba(0,229,255,0.08)';
  for (const sxPos of [120, 460, 820, 1080]) {
    g.beginPath(); g.moveTo(sxPos, bottom); g.lineTo(sxPos + 54, bottom); g.lineTo(sxPos + 150, top); g.lineTo(sxPos + 96, top); g.closePath(); g.fill();
  }
  g.fillStyle = getHalftone(g, 'rgba(12,12,16,0.1)', 9, 1.8);
  g.fillRect(left, top, sw, 30); g.fillRect(left, bottom - 30, sw, 30);

  // Bold screen-printed House rings.
  const hx = sx(SHEET.teeX), hy = sy(0);
  for (const [rM, col] of [[SHEET.houseR[0], '#0c0c10'], [SHEET.houseR[1], '#f7f4ee'], [SHEET.houseR[2], '#e60023'], [SHEET.houseR[3], '#ffd400']]) {
    const rad = rM * SCALE;
    g.fillStyle = col; g.beginPath(); g.arc(hx, hy, rad, 0, Math.PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(hx, hy, rad, 0, Math.PI * 2); g.clip();
    g.fillStyle = getHalftone(g, 'rgba(255,255,255,0.18)', 7, 1.4);
    g.beginPath(); g.arc(hx - rad * 0.25, hy - rad * 0.25, rad * 0.85, 0, Math.PI * 2); g.fill();
    g.restore();
    g.strokeStyle = '#0c0c10'; g.lineWidth = 3; g.stroke();
  }

  // Stark inked sheet lines.
  const vline = (xM, col, w, dash = []) => {
    g.save(); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash);
    g.beginPath(); g.moveTo(sx(xM), top); g.lineTo(sx(xM), bottom); g.stroke(); g.restore();
  };
  vline(SHEET.hackX, '#0c0c10', 2);
  vline(SHEET.hogX, '#0c0c10', 8.5); vline(SHEET.hogX, '#e60023', 4.6);
  vline(SHEET.teeX - SHEET.houseR[0], '#0c0c10', 2.2, [8, 6]);
  vline(SHEET.teeX, '#0c0c10', 2);
  vline(SHEET.backX, '#0c0c10', 6.5); vline(SHEET.backX, '#ffd400', 3.4);
  g.strokeStyle = '#0c0c10'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(left, hy); g.lineTo(right, hy); g.stroke();

  const hackPx = sx(SHEET.hackX);
  g.fillStyle = '#0c0c10'; g.fillRect(hackPx - 16, hy - 20, 36, 44);
  g.fillStyle = '#ffd400'; g.fillRect(hackPx - 18, hy - 22, 36, 44);
  g.strokeStyle = '#0c0c10'; g.lineWidth = 2.6; g.strokeRect(hackPx - 18, hy - 22, 36, 44);
  for (const dy of [-0.16, 0.16]) { g.fillStyle = '#0c0c10'; g.fillRect(hackPx - 13, sy(dy) - 5, 26, 10); }
  g.restore();

  g.strokeStyle = '#0c0c10'; g.lineWidth = 4; g.strokeRect(left, top, sw, sh);

  // Slanted Persona ransom-stamp line labels.
  g.font = 'italic 900 10px "Impact", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [lx, txt, bg, fg] of [[sx(SHEET.hackX), 'HACK', '#ffd400', '#0c0c10'], [sx(SHEET.hogX), 'HOG', '#e60023', '#f7f4ee'], [hx, 'HOUSE', '#0c0c10', '#ffd400'], [sx(SHEET.backX), 'BACK', '#f7f4ee', '#0c0c10']]) {
    g.save(); g.translate(lx, top - 14); g.transform(1, 0, -0.2, 1, 0, 0);
    g.fillStyle = '#0c0c10'; g.fillRect(-26, -7, 56, 16);
    g.fillStyle = bg; g.fillRect(-28, -9, 56, 16);
    g.strokeStyle = '#0c0c10'; g.lineWidth = 2; g.strokeRect(-28, -9, 56, 16);
    g.fillStyle = fg; g.fillText(txt, 0, -0.5);
    g.restore();
  }
  return c;
}

// ---------- 4. CELESTE SUMMIT (True 426x240 4x4 Bayer-Dithered Pixel Art!) ----------

function drawCelestePine(g, cx, cy) {
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  px(cx - 2, cy + 7, 4, 5, '#3b2530');
  px(cx - 10, cy + 3, 20, 5, '#193545');
  px(cx - 8, cy - 2, 16, 6, '#234c5e');
  px(cx - 6, cy - 7, 12, 6, '#2f6578');
  px(cx - 4, cy - 11, 8, 5, '#3c7e90');
  px(cx - 2, cy - 13, 4, 3, '#edf7ff');
  px(cx - 7, cy - 3, 5, 2, '#edf7ff');
  px(cx + 2, cy - 2, 5, 2, '#9ec9e6');
  px(cx - 9, cy + 3, 6, 2, '#edf7ff');
}

function buildCeleste(sx, sy, SCALE) {
  const c = document.createElement('canvas');
  c.width = PX_W; c.height = PX_H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const rng = makeRng(202501);
  const p = (v) => Math.round(v / PX_SCALE);

  const left = p(sx(0)), right = p(sx(SHEET.length));
  const top = p(sy(-SHEET.halfWidth)), bottom = p(sy(SHEET.halfWidth));
  const sw = right - left, sh = bottom - top;

  // Ordered 4x4 Bayer dithered twilight mountain-sky background!
  const ramp = ['#191830', '#232447', '#2f3a66', '#3c527a', '#53739e'];
  for (let y = 0; y < PX_H; y++) {
    const t = y < 120 ? (y / 120) : ((PX_H - y) / 120);
    const f = Math.min(ramp.length - 1.01, Math.max(0, t * (ramp.length - 1)));
    const idx = Math.floor(f);
    const frac = f - idx;
    for (let x = 0; x < PX_W; x++) {
      g.fillStyle = (frac * 16 > BAYER4[y & 3][x & 3]) ? ramp[idx + 1] : ramp[idx];
      g.fillRect(x, y, 1, 1);
    }
  }

  // Distant snowy mountain peaks peeking gently above the horizon.
  g.fillStyle = '#2f3f69';
  for (const [mx, mw, mh] of [[60, 72, 26], [190, 96, 32], [320, 82, 28]]) {
    g.beginPath(); g.moveTo(mx - mw / 2, top - 8); g.lineTo(mx, top - 8 - mh); g.lineTo(mx + mw / 2, top - 8); g.closePath(); g.fill();
    g.fillStyle = '#c4e4f7';
    g.beginPath(); g.moveTo(mx - 10, top - 8 - mh + 9); g.lineTo(mx, top - 8 - mh); g.lineTo(mx + 10, top - 8 - mh + 9); g.closePath(); g.fill();
    g.fillStyle = '#2f3f69';
  }

  // Snowy drift banks with crisp pixel frost highlights.
  g.fillStyle = '#8cb6d9'; g.fillRect(0, top - 11, PX_W, 7); g.fillRect(0, bottom + 5, PX_W, 7);
  g.fillStyle = '#edf7ff'; g.fillRect(0, top - 12, PX_W, 3); g.fillRect(0, bottom + 4, PX_W, 2);

  // Hand-pixelated pine clusters framing top & bottom.
  for (const tx of [18, 52, 114, 178, 244, 304, 368, 408]) {
    drawCelestePine(g, tx, 42);
    drawCelestePine(g, tx + 4, 198);
  }

  // Crisp stepped pixel rink border.
  g.fillStyle = '#121021'; g.fillRect(left - 4, top - 4, sw + 8, sh + 8);
  g.fillStyle = '#3c527a'; g.fillRect(left - 3, top - 3, sw + 6, sh + 6);
  g.fillStyle = '#84c5e8'; g.fillRect(left - 2, top - 2, sw + 4, 1); g.fillRect(left - 2, bottom + 1, sw + 4, 1);

  // Ice sheet with subtle 4x4 Bayer frost dithering!
  for (let y = top; y < bottom; y++) {
    const edge = Math.min(y - top, bottom - 1 - y);
    for (let x = left; x < right; x++) {
      const f = Math.min(1, edge / 14);
      g.fillStyle = (f * 16 > BAYER4[y & 3][x & 3]) ? '#dff1fc' : '#a8d1ec';
      g.fillRect(x, y, 1, 1);
    }
  }
  // Tiny scattered pixel frost glints.
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 42; i++) g.fillRect(left + Math.floor(rng() * sw), top + Math.floor(rng() * sh), 2, 1);

  // Crisp stepped pixel House rings.
  const hx = p(sx(SHEET.teeX)), hy = p(sy(0));
  for (const [r, col] of [
    [Math.round(SHEET.houseR[0] * SCALE / PX_SCALE), '#285f9c'],
    [Math.round(SHEET.houseR[1] * SCALE / PX_SCALE), '#edf7ff'],
    [Math.round(SHEET.houseR[2] * SCALE / PX_SCALE), '#e63946'],
    [Math.round(SHEET.houseR[3] * SCALE / PX_SCALE), '#fff5dc'],
  ]) {
    g.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) {
      const span = Math.floor(Math.sqrt(r * r - dy * dy));
      g.fillRect(hx - span, hy + dy, span * 2 + 1, 1);
    }
  }
  const hogX = p(sx(SHEET.hogX)), backX = p(sx(SHEET.backX)), hackX = p(sx(SHEET.hackX));
  const guardX = p(sx(SHEET.teeX - SHEET.houseR[0]));
  g.fillStyle = '#e63946'; g.fillRect(hogX - 1, top, 2, sh);
  g.fillStyle = '#285f9c'; g.fillRect(backX, top, 2, sh);
  g.fillStyle = '#5f87b0'; g.fillRect(hackX, top, 1, sh);
  for (let y = top; y < bottom; y += 5) g.fillRect(guardX, y, 1, 3);
  g.fillRect(hx, top, 1, sh); g.fillRect(left, hy, sw, 1);
  // Hack plate.
  g.fillStyle = '#232447'; g.fillRect(hackX - 6, hy - 7, 12, 14);
  g.fillStyle = '#ffae42'; g.fillRect(hackX - 4, hy - 5, 8, 3); g.fillRect(hackX - 4, hy + 2, 8, 3);

  // Small dark sign backing plaques for crisp bitmap labels drawn in render.js.
  g.fillStyle = '#151326';
  g.fillRect(hogX - 8, top - 6, 16, 6);
  g.fillRect(hx - 12, top - 6, 24, 6);
  g.fillRect(backX - 10, top - 6, 20, 6);
  return c;
}

export function getWorldCanvas(themeId, sx, sy, SCALE) {
  if (worldCache.has(themeId)) return worldCache.get(themeId);
  const canvas = themeId === 'ori' ? buildOri(sx, sy, SCALE)
    : themeId === 'persona' ? buildPersona(sx, sy, SCALE)
    : themeId === 'celeste' ? buildCeleste(sx, sy, SCALE)
    : buildGris(sx, sy, SCALE);
  worldCache.set(themeId, canvas);
  return canvas;
}

// ---------- LIVE ANIMATED SIDELINES ----------

export function drawSidelines(g, st, themeId) {
  const t = st.time;
  if (themeId === 'gris') {
    // Swaying fine sepia-ink botanical reeds & swinging golden star-lanterns!
    const reeds = [76, 178, 304, 492, 650, 824, 962, 1142, 1218];
    reeds.forEach((rx, i) => {
      const topSide = i % 2 === 0;
      const by = topSide ? 204 : 532;
      const dir = topSide ? -1 : 1;
      const sway = Math.sin(t * 1.6 + i * 0.9) * 8;
      g.strokeStyle = 'rgba(92,74,58,0.48)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(rx, by); g.quadraticCurveTo(rx + sway * 0.5, by + dir * 28, rx + sway, by + dir * 56); g.stroke();
      g.fillStyle = i % 3 === 0 ? 'rgba(201,123,99,0.65)' : 'rgba(226,192,120,0.68)';
      g.beginPath(); g.arc(rx + sway, by + dir * 56, 3.8, 0, Math.PI * 2); g.fill();
    });
    for (const [lx, ly] of [[242, 128], [608, 120], [1028, 130], [348, 594], [892, 592]]) {
      const sw = Math.sin(t * 1.5 + lx) * 5;
      g.strokeStyle = 'rgba(130,104,76,0.45)'; g.lineWidth = 0.9;
      g.beginPath(); g.moveTo(lx, ly - 24); g.lineTo(lx + sw, ly); g.stroke();
      const hg = g.createRadialGradient(lx + sw, ly, 2, lx + sw, ly, 34);
      hg.addColorStop(0, 'rgba(242,202,118,0.52)'); hg.addColorStop(1, 'rgba(242,202,118,0)');
      g.fillStyle = hg; g.beginPath(); g.arc(lx + sw, ly, 34, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(lx + sw, ly); g.rotate(Math.PI / 4);
      g.fillStyle = '#f2ce7c'; g.fillRect(-5, -5, 10, 10);
      g.strokeStyle = '#685038'; g.lineWidth = 1; g.strokeRect(-5, -5, 10, 10);
      g.restore();
    }
    // Drifting dawn rose-gold petals.
    for (let i = 0; i < 18; i++) {
      const px = (i * 113 + t * (16 + (i % 4) * 3)) % VIEW.width;
      const py = i % 2 === 0 ? 86 + ((i * 29 + t * 9) % 116) : 532 + ((i * 31 + t * 9) % 102);
      g.save(); g.translate(px, py); g.rotate(t + i);
      g.fillStyle = i % 2 === 0 ? 'rgba(209,138,126,0.55)' : 'rgba(226,192,120,0.55)';
      g.beginPath(); g.ellipse(0, 0, 4.5, 2, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    return;
  }

  if (themeId === 'ori') {
    // Swaying bioluminescent willow vines & glowing Luma mushrooms + 32 fireflies!
    const vines = [90, 224, 376, 510, 684, 836, 984, 1144];
    vines.forEach((vx, i) => {
      const topSide = i % 2 === 0;
      const y0 = topSide ? 0 : VIEW.height;
      const dir = topSide ? 1 : -1;
      const len = 104 + (i % 3) * 28;
      const sway = Math.sin(t * 1.4 + i) * 12;
      g.strokeStyle = 'rgba(72,226,232,0.34)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(vx, y0); g.quadraticCurveTo(vx + sway * 0.4, y0 + dir * len * 0.5, vx + sway, y0 + dir * len); g.stroke();
      const bx = vx + sway, by = y0 + dir * len;
      const bg = g.createRadialGradient(bx, by, 1, bx, by, 14);
      bg.addColorStop(0, i % 3 === 0 ? 'rgba(255,226,130,0.9)' : 'rgba(116,248,255,0.9)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = bg; g.beginPath(); g.arc(bx, by, 14, 0, Math.PI * 2); g.fill();
    });
    // Glowing Luma-Pool mushroom clusters on banks.
    for (const [mx, my, col] of [[296, 186, '#72f4ff'], [764, 188, '#ffe285'], [1082, 184, '#ff98b8'], [190, 548, '#ffe285'], [612, 546, '#72f4ff'], [948, 548, '#72f4ff']]) {
      const mg = g.createRadialGradient(mx, my, 1, mx, my, 24);
      mg.addColorStop(0, col); mg.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.globalAlpha = 0.55; g.fillStyle = mg; g.beginPath(); g.arc(mx, my, 24, 0, Math.PI * 2); g.fill(); g.restore();
      g.fillStyle = col; g.beginPath(); g.ellipse(mx, my, 10, 5.5, 0, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(220,240,255,0.5)'; g.fillRect(mx - 1.5, my, 3, 9);
    }
    // 32 drifting glowing spirit spores & fireflies.
    for (let i = 0; i < 32; i++) {
      const sp = 14 + (i % 5) * 6;
      const wx = ((i * 97 + t * sp * (i % 3 === 0 ? -1 : 1)) % VIEW.width + VIEW.width) % VIEW.width;
      const wy = (i % 2 === 0 ? 132 : 596) + Math.sin(t * (1.5 + (i % 4) * 0.4) + i * 1.3) * 34;
      const gold = i % 3 === 0;
      const gg = g.createRadialGradient(wx, wy, 1, wx, wy, 11);
      gg.addColorStop(0, gold ? 'rgba(255,226,130,0.9)' : 'rgba(116,248,255,0.9)');
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gg; g.beginPath(); g.arc(wx, wy, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(wx, wy, 1.8, 0, Math.PI * 2); g.fill();
    }
    return;
  }

  if (themeId === 'persona') {
    // Dramatic radial anime speedlines & floating CMYK glitch bars!
    const pulse = Math.sin(t * 10) * 8;
    for (let i = 0; i < 34; i++) {
      const x = (i * 42 + ((t * 60) % 42)) % VIEW.width;
      const len = 36 + (i % 3) * 18 + pulse * (i % 2 === 0 ? 1 : -1);
      g.fillStyle = i % 3 === 0 ? '#0c0c10' : i % 3 === 1 ? '#ffd400' : 'rgba(255,255,255,0.8)';
      g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x + 4, 0); g.lineTo(x + 16, len); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x - 4, VIEW.height); g.lineTo(x + 4, VIEW.height); g.lineTo(x - 14, VIEW.height - len); g.closePath(); g.fill();
    }
    // Floating CMYK accent glitch bars near edges.
    g.fillStyle = '#00e5ff'; g.fillRect(190 + Math.sin(t * 5) * 12, 168, 42, 4);
    g.fillStyle = '#ffd400'; g.fillRect(880 - Math.sin(t * 4) * 14, 558, 56, 4);
    // Bold slanted comic SFX callouts on sidelines.
    const drawCallout = (x, y, txt, bg, fg, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.transform(1, 0, -0.18, 1, 0, 0);
      g.fillStyle = '#0c0c10'; g.fillRect(-52, -16, 108, 36);
      g.fillStyle = bg; g.fillRect(-56, -20, 108, 36);
      g.strokeStyle = '#0c0c10'; g.lineWidth = 3; g.strokeRect(-56, -20, 108, 36);
      g.fillStyle = fg; g.font = 'italic 900 20px "Impact", "Arial Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, -2, -1);
      g.restore();
    };
    if (st.impacts && st.impacts.length) {
      drawCallout(1020, 148, 'CRACK!', '#ffd400', '#0c0c10', -0.08);
      drawCallout(260, 578, 'WHAM!', '#e60023', '#f7f4ee', 0.06);
    } else if (st.sweeping) {
      drawCallout(640, 148, 'SWEEP!', '#ffd400', '#0c0c10', -0.05);
    }
    return;
  }

  // Celeste Summit pixel sidelines: flickering campfires, cheering fans & diagonal snow!
  const frame = Math.floor(t * 5) % 2;
  const cheer = st.phase === 'scored' || st.sweeping;
  g.save();
  g.imageSmoothingEnabled = false;
  g.scale(PX_SCALE, PX_SCALE);

  // Flickering pixel campfires with crisp circular stepped amber halo (no box!).
  for (const fx of [82, 208, 336]) {
    for (const fy of [58, 188]) {
      const hr = frame === 0 ? 11 : 9;
      g.fillStyle = 'rgba(255,174,66,0.16)';
      for (let dy = -hr; dy <= hr; dy++) {
        for (let dx = -hr; dx <= hr; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= hr * hr && ((dx + dy) & 1) === 0) g.fillRect(fx + dx, fy + dy, 1, 1);
        }
      }
      g.fillStyle = '#5c341d'; g.fillRect(fx - 4, fy + 2, 10, 2);
      g.fillStyle = '#e63946'; g.fillRect(fx - 2, fy - (frame === 0 ? 4 : 2), 6, 5);
      g.fillStyle = '#ffae42'; g.fillRect(fx - 1, fy - (frame === 0 ? 3 : 1), 4, 4);
      g.fillStyle = '#fff5b0'; g.fillRect(fx, fy - 1, 2, 2);
      // Rising amber pixel ember.
      g.fillStyle = '#ffae42'; g.fillRect(fx + (frame === 0 ? -2 : 3), fy - 6 - Math.floor((t * 8 + fx) % 8), 1, 1);
    }
  }
  // Animated cheering pixel fans in Celeste winter coats & waving scarves!
  const fans = [
    [40, 56, '#e63946', '#edf7ff'], [128, 56, '#3c7ec2', '#ffae42'],
    [164, 56, '#e63946', '#ffae42'], [248, 56, '#5ea86b', '#edf7ff'],
    [292, 56, '#e63946', '#edf7ff'], [376, 56, '#c97832', '#edf7ff'],
    [118, 190, '#e63946', '#edf7ff'], [166, 190, '#3c7ec2', '#ffae42'],
    [252, 190, '#e63946', '#ffae42'], [298, 190, '#5ea86b', '#edf7ff'],
    [378, 190, '#e63946', '#edf7ff'],
  ];
  fans.forEach(([x, y, jc, hc], i) => {
    const hop = cheer && ((frame + i) % 2 === 0) ? -2 : 0;
    const yy = y + hop;
    g.fillStyle = '#151326'; g.fillRect(x - 3, yy + 3, 6, 4);
    g.fillStyle = jc; g.fillRect(x - 3, yy - 1, 6, 5);
    g.fillStyle = '#f2caa6'; g.fillRect(x - 2, yy - 5, 4, 4);
    g.fillStyle = hc; g.fillRect(x - 3, yy - 7, 6, 3);
    g.fillStyle = i % 2 === 0 ? '#e63946' : '#ffae42';
    g.fillRect(x + 3, yy - 2 + (frame === 0 ? -1 : 0), 4, 2);
  });
  // Diagonal Celeste-style wind-driven pixel snow!
  g.fillStyle = '#edf7ff';
  for (let i = 0; i < 40; i++) {
    const sxp = Math.floor((i * 31 + t * 22) % PX_W);
    const syp = Math.floor((i * 23 + t * 14) % PX_H);
    if (syp > 68 && syp < 176) continue;
    g.fillRect(sxp, syp, i % 5 === 0 ? 2 : 1, 1);
  }
  g.restore();
}

// ---------- GLOBAL ATMOSPHERIC LIGHTING PASS (Unifies World + Ice + Stones!) ----------

export function drawAtmosphere(g, st, themeId) {
  if (themeId === 'ori') {
    // 3 diagonal volumetric moonbeam god-rays piercing across the entire screen & ice pond!
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [x0, w, a] of [[180, 150, 0.08], [620, 210, 0.11], [1020, 160, 0.07]]) {
      const grad = g.createLinearGradient(x0, 0, x0 - 180, VIEW.height);
      grad.addColorStop(0, `rgba(140,245,255,${a})`);
      grad.addColorStop(0.55, `rgba(255,226,140,${a * 0.5})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x0, 0); g.lineTo(x0 + w, 0);
      g.lineTo(x0 + w - 220, VIEW.height); g.lineTo(x0 - 220, VIEW.height);
      g.closePath(); g.fill();
    }
    g.restore();
  } else if (themeId === 'gris') {
    // Soft warm golden dawn light wash unifying paper, ice & stones.
    const wash = g.createRadialGradient(VIEW.width * 0.85, 80, 40, VIEW.width * 0.72, 260, 740);
    wash.addColorStop(0, 'rgba(255,224,158,0.16)');
    wash.addColorStop(1, 'rgba(255,224,158,0)');
    g.fillStyle = wash; g.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
