// Compact, sculptural, world-native HUDs (zero full-width opaque SaaS slabs!):
//   gris    — Borderless fine-art editorial typography & sepia-gold hairlines
//   ori     — Borderless glowing twilight serif & Spirit-Cell orb counters
//   persona — Slanted Persona 5 ransom-note cutout ink panels
//   celeste — 100% custom 5x7 bitmap pixel font inside Celeste midnight-gold frames

import { SHEET, TEAMS, VIEW, STONES_PER_TEAM } from './config.js';
import { THEME_ORDER, THEME_META } from './themes.js';
import { PX_SCALE } from './art-worlds.js';
import { drawPixelText } from './pixel-font.js';

const SERIF = 'Georgia, "Palatino Linotype", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';
const COMIC = '"Impact", "Arial Black", sans-serif';

let swatchBoxes = [];
export function getThemeSwatchHit(x, y) {
  for (const b of swatchBoxes) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return undefined;
}

function drawHammer(g, x, y, color, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.55);
  g.strokeStyle = color; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 5); g.lineTo(0, -3.5); g.stroke();
  g.fillStyle = color; g.beginPath(); g.roundRect(-4.5, -6, 9, 3.8, 1); g.fill();
  g.restore();
}

function drawSwatches(g, st, active, x, y) {
  swatchBoxes = [];
  const items = [
    ...THEME_ORDER.map((id, i) => ({ id, label: `${i + 1}`, meta: THEME_META[id] })),
    { id: 'auto', label: 'A', meta: { swatch: '#5f6c7b', swatchAccent: '#fff' } },
  ];
  items.forEach((item, i) => {
    const bx = x + i * 23;
    const sel = item.id === 'auto' ? st.themeLock === null : st.themeLock === item.id;
    swatchBoxes.push({ id: item.id, x: bx - 1, y: y - 1, w: 21, h: 19 });
    g.fillStyle = item.meta.swatch; g.fillRect(bx, y, 19, 17);
    g.fillStyle = item.meta.swatchAccent; g.fillRect(bx, y + 13, 19, 4);
    g.strokeStyle = sel ? (active === 'gris' ? '#2c221a' : '#fff') : 'rgba(0,0,0,0.45)';
    g.lineWidth = sel ? 2 : 1; g.strokeRect(bx, y, 19, 17);
    if (active === 'celeste') {
      drawPixelText(g, item.label, bx + 9.5, y + 6.5, 1, '#fff', 'center');
    } else {
      g.fillStyle = '#fff'; g.font = `bold 9.5px ${SANS}`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(item.label, bx + 9.5, y + 7);
    }
  });
}

function zoneText(st) {
  if (st.powerShown <= 0.02) return 'READY';
  if (st.powerShown < st.drawMark - 0.1) return 'GUARD';
  return st.powerShown <= st.drawMark + 0.14 ? 'DRAW' : 'TAKEOUT';
}

function statusText(st) {
  const sitting = st.counting && st.counting.team >= 0 && st.phase !== 'title';
  if (!sitting) return 'HOUSE EMPTY';
  return st.phase === 'scored'
    ? `FINAL +${st.counting.points} ${TEAMS[st.counting.team].name}`
    : `${TEAMS[st.counting.team].name} +${st.counting.points}`;
}

// ---------- 1. GRIS (Borderless Fine-Art Editorial Typography) ----------

function drawGrisHUD(g, st) {
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#2d241e'; g.font = `700 24px ${SERIF}`;
  g.fillText('BUTTON & BROOM', 44, 34);
  g.fillStyle = '#7e6652'; g.font = `italic 600 11.5px ${SERIF}`;
  g.fillText(`End ${st.end}  ·  Watercolor Edition`, 45, 56);
  drawSwatches(g, st, 'gris', 226, 48);

  const teamBlock = (id, tx, right) => {
    const t = TEAMS[id], left = STONES_PER_TEAM - st.thrown[id];
    g.textAlign = right ? 'right' : 'left';
    g.fillStyle = '#2d241e'; g.font = `700 16px ${SERIF}`;
    g.fillText(t.name, tx, 30);
    if (st.hammer === id) {
      drawHammer(g, right ? tx - 68 : tx + 52, 29, '#c49640', 0.9);
      g.fillStyle = '#a67b2a'; g.font = `italic 10px ${SERIF}`;
      g.fillText('hammer', right ? tx - 80 : tx + 64, 30);
    }
    for (let i = 0; i < STONES_PER_TEAM; i++) {
      const px = (right ? tx - 8 : tx + 8) + (right ? -i * 17 : i * 17);
      const on = i < left;
      g.fillStyle = on ? (id === 0 ? '#c4514a' : '#d8a642') : 'rgba(92,74,58,0.14)';
      g.beginPath(); g.arc(px, 54, 5.4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = on ? '#5c4636' : 'rgba(92,74,58,0.32)'; g.lineWidth = 1; g.stroke();
    }
  };
  teamBlock(0, 412, false); teamBlock(1, 1236, true);

  g.textAlign = 'center';
  g.fillStyle = '#2d241e'; g.font = `700 40px ${SERIF}`;
  g.fillText(`${st.total[0]}  —  ${st.total[1]}`, 820, 36);
  g.fillStyle = '#9c5a46'; g.font = `italic 600 11px ${SERIF}`;
  g.fillText(statusText(st), 820, 62);

  // Floating bottom fine-art callout & whisper-clean weight line.
  g.textAlign = 'left'; g.fillStyle = '#2d241e'; g.font = `700 16.5px ${SERIF}`;
  g.fillText(st.message, 44, 672);
  g.fillStyle = '#7e6652'; g.font = `italic 12px ${SERIF}`;
  g.fillText(st.hint || ' ', 44, 694);

  g.textAlign = 'center'; g.fillStyle = '#5c4636'; g.font = `italic 12px ${SERIF}`;
  const spinTxt = st.spin === 0 ? 'straight' : st.spin > 0 ? 'in-turn ↷' : 'out-turn ↶';
  g.fillText(`curl: ${spinTxt}  [Q/W/E]`, 742, 682);

  const mx = 868, my = 682, mw = 368;
  g.textAlign = 'left'; g.fillStyle = '#7e6652'; g.font = `600 10px ${SERIF}`;
  g.fillText('WEIGHT', mx, my - 14);
  g.textAlign = 'right'; g.fillStyle = '#9c5a46'; g.fillText(zoneText(st), mx + mw, my - 14);
  g.strokeStyle = 'rgba(92,74,58,0.34)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + mw, my); g.stroke();
  if (st.powerShown > 0) {
    const wg = g.createLinearGradient(mx, 0, mx + mw, 0);
    wg.addColorStop(0, '#6a9ea8'); wg.addColorStop(0.55, '#d4a64a'); wg.addColorStop(1, '#c4514a');
    g.strokeStyle = wg; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + mw * st.powerShown, my); g.stroke();
  }
  const dx = mx + mw * st.drawMark;
  g.save(); g.translate(dx, my); g.rotate(Math.PI / 4); g.fillStyle = '#2d241e'; g.fillRect(-4, -4, 8, 8); g.restore();
  g.textAlign = 'center'; g.fillStyle = '#7e6652'; g.font = `italic 9.5px ${SERIF}`; g.fillText('draw', dx, my + 16);
}

// ---------- 2. ORI (Borderless Luminous Spirit-Cell HUD) ----------

function drawOriHUD(g, st) {
  g.strokeStyle = 'rgba(255,226,130,0.4)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(46, 70); g.lineTo(570, 70); g.moveTo(710, 70); g.lineTo(1234, 70); g.stroke();
  for (const dx of [46, 570, 710, 1234]) {
    g.save(); g.translate(dx, 70); g.rotate(Math.PI / 4); g.fillStyle = '#ffe285'; g.fillRect(-2.8, -2.8, 5.6, 5.6); g.restore();
  }
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#fff9eb'; g.font = `600 24px ${SERIF}`;
  g.fillText('Button & Broom', 48, 32);
  g.fillStyle = '#8ef0f8'; g.font = `italic 11px ${SERIF}`;
  g.fillText(`End ${st.end} · Spirit Glade`, 49, 54);
  drawSwatches(g, st, 'ori', 214, 46);

  const teamBlock = (id, tx, right) => {
    const t = TEAMS[id], left = STONES_PER_TEAM - st.thrown[id];
    g.textAlign = right ? 'right' : 'left';
    g.fillStyle = id === 0 ? '#ffb6bc' : '#ffe494'; g.font = `700 15.5px ${SERIF}`;
    g.fillText(t.name, tx, 28);
    if (st.hammer === id) {
      drawHammer(g, right ? tx - 68 : tx + 52, 28, '#ffe285', 0.9);
      g.fillStyle = '#ffe285'; g.font = `italic 10px ${SERIF}`;
      g.fillText('hammer', right ? tx - 80 : tx + 64, 28);
    }
    for (let i = 0; i < STONES_PER_TEAM; i++) {
      const px = (right ? tx - 8 : tx + 8) + (right ? -i * 18 : i * 18);
      if (i < left) {
        const og = g.createRadialGradient(px, 52, 1, px, 52, 7.5);
        og.addColorStop(0, '#fff'); og.addColorStop(0.5, id === 0 ? '#ff6470' : '#ffcf54'); og.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = og; g.beginPath(); g.arc(px, 52, 7.5, 0, Math.PI * 2); g.fill();
      } else {
        g.strokeStyle = 'rgba(142,238,245,0.32)'; g.lineWidth = 1; g.beginPath(); g.arc(px, 52, 4, 0, Math.PI * 2); g.stroke();
      }
    }
  };
  teamBlock(0, 396, false); teamBlock(1, 1232, true);

  g.save(); g.shadowColor = 'rgba(116,248,255,0.65)'; g.shadowBlur = 16;
  g.textAlign = 'center'; g.fillStyle = '#fff9eb'; g.font = `700 40px ${SERIF}`;
  g.fillText(`${st.total[0]}  ·  ${st.total[1]}`, 640, 34); g.restore();
  g.textAlign = 'center'; g.fillStyle = '#ffe285'; g.font = `italic 600 11px ${SERIF}`;
  g.fillText(statusText(st), 640, 66);

  g.textAlign = 'left'; g.fillStyle = '#fff8e8'; g.font = `600 16.5px ${SERIF}`;
  g.fillText(st.message, 48, 672);
  g.fillStyle = '#92dce6'; g.font = `italic 12px ${SERIF}`;
  g.fillText(st.hint || ' ', 48, 694);
  g.textAlign = 'center'; g.fillStyle = '#ffe285'; g.font = `italic 12px ${SERIF}`;
  g.fillText(`curl: ${st.spin === 0 ? 'straight' : st.spin > 0 ? 'in-turn ↷' : 'out-turn ↶'} [Q/W/E]`, 736, 682);

  const mx = 868, my = 682, mw = 364;
  g.textAlign = 'left'; g.fillStyle = '#8ef0f8'; g.font = `600 10px ${SERIF}`; g.fillText('WEIGHT', mx, my - 14);
  g.textAlign = 'right'; g.fillStyle = '#ffe285'; g.fillText(zoneText(st), mx + mw, my - 14);
  g.strokeStyle = 'rgba(142,238,245,0.34)'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + mw, my); g.stroke();
  if (st.powerShown > 0) {
    const sg = g.createLinearGradient(mx, 0, mx + mw, 0);
    sg.addColorStop(0, '#5ce6d0'); sg.addColorStop(0.55, '#ffe285'); sg.addColorStop(1, '#ff6e82');
    g.strokeStyle = sg; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + mw * st.powerShown, my); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(mx + mw * st.powerShown, my, 4.5, 0, Math.PI * 2); g.fill();
  }
  const dx = mx + mw * st.drawMark;
  g.save(); g.translate(dx, my); g.rotate(Math.PI / 4); g.fillStyle = '#ffe285'; g.fillRect(-4.2, -4.2, 8.4, 8.4); g.restore();
  g.textAlign = 'center'; g.fillStyle = '#c8f0f6'; g.font = `italic 9.5px ${SERIF}`; g.fillText('draw', dx, my + 16);
}

// ---------- 3. PERSONA 5 (Ransom-Note Cutout Slanted Ink Panels) ----------

function slant(g, x, y, w, h, fill, border = '#0c0c10', skew = -0.18) {
  g.save(); g.translate(x, y); g.transform(1, 0, skew, 1, 0, 0);
  g.fillStyle = border; g.fillRect(5, 5, w, h);
  g.fillStyle = fill; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  g.restore();
}

function drawPersonaHUD(g, st) {
  slant(g, 34, 12, 310, 56, '#0c0c10', '#ffd400');
  // Ransom-cutout brand accent block!
  g.save(); g.translate(52, 34); g.rotate(-0.04);
  g.fillStyle = '#e60023'; g.fillRect(-8, -14, 122, 26);
  g.fillStyle = '#f7f4ee'; g.font = `italic 900 21px ${COMIC}`;
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BUTTON', -2, -1);
  g.fillStyle = '#ffd400'; g.fillText('& BROOM', 120, -1);
  g.restore();
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#f7f4ee'; g.font = `900 9.5px ${SANS}`;
  g.fillText(`END ${st.end} · POP-NOIR`, 52, 56);
  drawSwatches(g, st, 'persona', 194, 46);

  slant(g, 366, 14, 214, 52, '#e60023');
  g.fillStyle = '#f7f4ee'; g.font = `italic 900 18px ${COMIC}`;
  g.textAlign = 'left'; g.fillText('YOU', 384, 31);
  if (st.hammer === 0) drawHammer(g, 438, 30, '#ffd400', 0.95);
  for (let i = 0; i < STONES_PER_TEAM; i++) {
    g.fillStyle = i < STONES_PER_TEAM - st.thrown[0] ? '#ffd400' : 'rgba(12,12,16,0.4)';
    g.beginPath(); g.arc(386 + i * 20, 52, 5.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#0c0c10'; g.lineWidth = 1.6; g.stroke();
  }

  slant(g, 602, 8, 174, 62, '#f7f4ee');
  g.fillStyle = '#0c0c10'; g.font = `italic 900 36px ${COMIC}`;
  g.textAlign = 'center'; g.fillText(`${st.total[0]}-${st.total[1]}`, 688, 34);
  g.fillStyle = '#e60023'; g.font = `900 10px ${SANS}`; g.fillText(statusText(st), 688, 58);

  slant(g, 798, 14, 214, 52, '#ffd400');
  g.fillStyle = '#0c0c10'; g.font = `italic 900 18px ${COMIC}`;
  g.textAlign = 'right'; g.fillText('RIVAL', 994, 31);
  if (st.hammer === 1) drawHammer(g, 922, 30, '#e60023', 0.95);
  for (let i = 0; i < STONES_PER_TEAM; i++) {
    g.fillStyle = i < STONES_PER_TEAM - st.thrown[1] ? '#0c0c10' : 'rgba(255,255,255,0.45)';
    g.beginPath(); g.arc(822 + i * 20, 52, 5.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#0c0c10'; g.lineWidth = 1.6; g.stroke();
  }

  slant(g, 1038, 18, 206, 44, '#0c0c10', '#e60023');
  g.fillStyle = '#ffd400'; g.font = `italic 900 15px ${COMIC}`;
  g.textAlign = 'center'; g.fillText(st.turn === 0 ? 'YOUR SHOT!' : 'RIVAL SHOT!', 1140, 40);

  slant(g, 34, 650, 680, 52, '#f7f4ee');
  g.textAlign = 'left'; g.fillStyle = '#0c0c10'; g.font = `900 17px ${SANS}`;
  g.fillText(st.message, 56, 668);
  g.fillStyle = '#384152'; g.font = `700 11.5px ${SANS}`; g.fillText(st.hint || ' ', 56, 689);

  slant(g, 738, 650, 506, 52, '#0c0c10', '#ffd400');
  g.fillStyle = '#ffd400'; g.font = `italic 900 12px ${COMIC}`;
  g.textAlign = 'left'; g.fillText(st.spin === 0 ? 'STRAIGHT' : st.spin > 0 ? 'IN-TURN' : 'OUT-TURN', 758, 668);
  g.fillStyle = '#f7f4ee'; g.font = `700 10px ${SANS}`; g.fillText('[Q/W/E]', 758, 686);

  const mx = 868, my = 668, mw = 348;
  g.textAlign = 'right'; g.fillStyle = '#ffd400'; g.font = `italic 900 11.5px ${COMIC}`;
  g.fillText(`POWER: ${zoneText(st)}`, mx + mw, my - 9);
  g.fillStyle = '#22222c'; g.fillRect(mx, my, mw, 18);
  if (st.powerShown > 0) {
    g.fillStyle = st.powerShown > 0.72 ? '#e60023' : '#ffd400';
    g.fillRect(mx, my, mw * st.powerShown, 18);
  }
  g.strokeStyle = '#f7f4ee'; g.lineWidth = 2; g.strokeRect(mx, my, mw, 18);
  g.fillStyle = '#00e5ff'; g.fillRect(mx + mw * st.drawMark - 2.5, my - 4, 5, 26);
}

// ---------- 4. CELESTE SUMMIT (100% Custom 5x7 Bitmap Pixel Font!) ----------

function celesteFrame(g, x, y, w, h, inner = '#151326') {
  const s = PX_SCALE;
  const rx = Math.round(x / s) * s, ry = Math.round(y / s) * s;
  const rw = Math.round(w / s) * s, rh = Math.round(h / s) * s;
  g.fillStyle = '#0b0a16'; g.fillRect(rx - s, ry - s, rw + s * 2, rh + s * 2);
  g.fillStyle = '#f6c453'; g.fillRect(rx, ry, rw, rh);
  g.fillStyle = '#84c5e8'; g.fillRect(rx, ry + rh - s, rw, s);
  g.fillStyle = inner; g.fillRect(rx + s, ry + s, rw - s * 2, rh - s * 2);
}

function drawCelesteHUD(g, st) {
  g.save();
  g.imageSmoothingEnabled = false;
  celesteFrame(g, 24, 12, 1230, 62, '#151326');

  drawPixelText(g, 'BUTTON & BROOM', 42, 30, 2, '#edf7ff', 'left', '#0b0a16');
  drawPixelText(g, `END ${st.end} · SUMMIT`, 42, 52, 1.5, '#84c5e8', 'left');
  drawSwatches(g, st, 'celeste', 240, 44);

  // Team counters in crisp bitmap pixels.
  const team = (id, x, right) => {
    const t = TEAMS[id], left = STONES_PER_TEAM - st.thrown[id];
    drawPixelText(g, t.name, x, 30, 2, id === 0 ? '#ff6b76' : '#ffcf54', right ? 'right' : 'left');
    if (st.hammer === id) {
      drawHammer(g, right ? x - 72 : x + 56, 29, '#f6c453', 0.9);
      drawPixelText(g, 'HMR', right ? x - 86 : x + 70, 30, 1.5, '#f6c453', right ? 'right' : 'left');
    }
    for (let i = 0; i < STONES_PER_TEAM; i++) {
      const px = (right ? x - 12 : x + 3) + (right ? -i * 15 : i * 15);
      g.fillStyle = i < left ? t.colour : '#2c2f4d';
      g.fillRect(px, 47, 9, 9);
      if (i < left) { g.fillStyle = '#edf7ff'; g.fillRect(px + 2, 50, 5, 2); }
    }
  };
  team(0, 412, false); team(1, 1232, true);

  // Center score box.
  celesteFrame(g, 742, 15, 138, 56, '#232447');
  drawPixelText(g, `${st.total[0]}-${st.total[1]}`, 811, 34, 3, '#ffae42', 'center', '#0b0a16');
  drawPixelText(g, statusText(st), 811, 56, 1.5, '#edf7ff', 'center');

  // Bottom Celeste bar.
  celesteFrame(g, 24, 650, 1230, 58, '#151326');
  drawPixelText(g, st.message, 42, 669, 2, '#edf7ff', 'left');
  drawPixelText(g, st.hint || ' ', 42, 690, 1.3, '#84c5e8', 'left');
  drawPixelText(g, st.spin === 0 ? 'STRAIGHT' : st.spin > 0 ? 'IN-TURN' : 'OUT-TURN', 742, 670, 1.6, '#ffae42', 'center');
  drawPixelText(g, '[Q] [W] [E]', 742, 690, 1.3, '#84c5e8', 'center');

  const mx = 860, my = 676, mw = 366;
  drawPixelText(g, 'WEIGHT', mx, my - 13, 1.5, '#84c5e8', 'left');
  drawPixelText(g, zoneText(st), mx + mw, my - 13, 1.5, '#ffae42', 'right');
  g.fillStyle = '#2c2f4d'; g.fillRect(mx, my, mw, 15);
  const segs = 18, filled = Math.round(segs * st.powerShown);
  for (let i = 0; i < segs; i++) {
    if (i < filled) {
      g.fillStyle = i < 7 ? '#5fa852' : i < 13 ? '#ffae42' : '#e63946';
      g.fillRect(mx + 2 + i * (mw / segs), my + 2, mw / segs - 3, 11);
    }
  }
  const dx = Math.round((mx + mw * st.drawMark) / 3) * 3;
  g.fillStyle = '#edf7ff'; g.fillRect(dx - 1.5, my - 4, 3, 23);
  g.restore();
}

export function drawHUD(g, st, themeId) {
  if (themeId === 'ori') drawOriHUD(g, st);
  else if (themeId === 'persona') drawPersonaHUD(g, st);
  else if (themeId === 'celeste') drawCelesteHUD(g, st);
  else drawGrisHUD(g, st);
}

// ---------- TITLE & UNOBSTRUCTED SCORED OVERLAYS ----------

export function drawTitleOverlay(g, st, themeId) {
  g.fillStyle = 'rgba(10,12,20,0.46)'; g.fillRect(0, 0, VIEW.width, VIEW.height);
  const px = 310, py = 184, pw = 660, ph = 352;
  if (themeId === 'celeste') {
    g.save(); g.imageSmoothingEnabled = false;
    celesteFrame(g, px, py, pw, ph, '#151326');
    drawPixelText(g, 'ONE-END CURLING · 4 ART WORLDS', 640, py + 54, 2, '#f6c453', 'center');
    drawPixelText(g, 'BUTTON & BROOM', 640, py + 114, 5, '#edf7ff', 'center', '#0b0a16');
    drawPixelText(g, 'MOUSE AIMS · HOLD TO CHARGE · RELEASE', 640, py + 184, 1.8, '#84c5e8', 'center');
    drawPixelText(g, 'Q/W/E CURL · HOLD MOUSE OR SPACE SWEEP', 640, py + 216, 1.8, '#84c5e8', 'center');
    drawPixelText(g, 'KEYS 1-4 SWITCH STYLE (0 AUTO)', 640, py + 248, 1.8, '#f6c453', 'center');
    g.fillStyle = '#e63946'; g.fillRect(464, py + 282, 352, 46);
    drawPixelText(g, 'CLICK OR SPACE TO PLAY', 640, py + 305, 2.2, '#edf7ff', 'center');
    g.restore();
    return;
  }
  if (themeId === 'persona') slant(g, px, py, pw, ph, '#f7f4ee');
  else if (themeId === 'ori') {
    g.fillStyle = 'rgba(10,20,38,0.88)'; g.beginPath(); g.roundRect(px, py, pw, ph, 16); g.fill();
    g.strokeStyle = '#ffe285'; g.lineWidth = 2; g.stroke();
  } else {
    g.fillStyle = '#f8f2e4'; g.beginPath(); g.roundRect(px, py, pw, ph, 8); g.fill();
    g.strokeStyle = '#5c4636'; g.lineWidth = 2.5; g.stroke();
  }
  const dark = themeId !== 'ori';
  const font = themeId === 'persona' ? COMIC : SERIF;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = themeId === 'persona' ? '#e60023' : '#c49640'; g.font = `700 12px ${font}`;
  g.fillText('ONE-END CURLING  ·  FOUR INDIE ART WORLDS', 640, py + 54);
  g.fillStyle = dark ? '#2d241e' : '#fff9eb'; g.font = `900 50px ${font}`;
  g.fillText('BUTTON & BROOM', 640, py + 112);
  g.fillStyle = dark ? '#5c4636' : '#a8e8f2'; g.font = `600 15px ${SANS}`;
  g.fillText('Mouse aims · Hold to charge · Release to throw', 640, py + 180);
  g.fillText('Q/W/E curl · Hold mouse / SPACE to sweep', 640, py + 212);
  g.fillText('Keys 1–4 switch style (0 = auto per position)', 640, py + 244);
  g.fillStyle = themeId === 'persona' ? '#e60023' : '#c49640';
  g.beginPath(); g.roundRect(470, py + 282, 340, 46, 6); g.fill();
  g.fillStyle = '#fff9eb'; g.font = `900 15.5px ${font}`;
  g.fillText('CLICK OR PRESS SPACE TO PLAY', 640, py + 305);
}

export function drawScoredOverlay(g, st, themeId, sx, sy) {
  const r = st.result;
  if (!r) return;

  // Left-biased atmospheric scrim leaving the ENTIRE right-side House unobstructed!
  const scrim = g.createLinearGradient(0, 0, VIEW.width, 0);
  scrim.addColorStop(0, 'rgba(10,12,24,0.58)');
  scrim.addColorStop(0.42, 'rgba(10,12,24,0.38)');
  scrim.addColorStop(0.58, 'rgba(10,12,24,0.04)');
  scrim.addColorStop(1, 'rgba(10,12,24,0)');
  g.fillStyle = scrim; g.fillRect(0, 212, VIEW.width, 312);

  // Golden measurement circles on the unobstructed house.
  if (r.team >= 0 && r.counting.length) {
    const hx = sx(SHEET.teeX), hy = sy(0);
    g.save();
    for (const id of r.counting) {
      const stone = st.stones.find((s) => s.id === id);
      if (!stone) continue;
      const dist = Math.hypot(sx(stone.x) - hx, sy(stone.y) - hy);
      g.strokeStyle = themeId === 'persona' ? '#0c0c10' : '#ffd85c';
      g.lineWidth = themeId === 'celeste' ? 3 : 2;
      if (themeId !== 'celeste') g.setLineDash([6, 5]);
      g.beginPath(); g.arc(hx, hy, dist, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
    g.restore();
  }

  const cx = 56, cy = 228, cw = 486, ch = 280;
  const midX = cx + cw / 2;
  const headline = r.team < 0 ? 'BLANK END' : r.team === 0 ? `YOU SCORE ${r.points}!` : `RIVAL SCORES ${r.points}`;

  if (themeId === 'celeste') {
    g.save(); g.imageSmoothingEnabled = false;
    celesteFrame(g, cx, cy, cw, ch, '#151326');
    drawPixelText(g, `END ${st.end} · FINAL RESULT`, midX, cy + 36, 2, '#f6c453', 'center');
    drawPixelText(g, headline, midX, cy + 88, 4, r.team === 0 ? '#78e08f' : '#ff6b76', 'center', '#0b0a16');
    drawPixelText(g, `CLOSEST ${r.points} STONE${r.points > 1 ? 'S' : ''} COUNT`, midX, cy + 132, 1.8, '#84c5e8', 'center');
    g.fillStyle = '#232447'; g.fillRect(cx + 54, cy + 156, cw - 108, 48);
    drawPixelText(g, `YOU ${st.total[0]} - ${st.total[1]} RIVAL`, midX, cy + 180, 3, '#ffae42', 'center');
    g.fillStyle = '#e63946'; g.fillRect(midX - 122, cy + 220, 244, 42);
    drawPixelText(g, 'PLAY REMATCH', midX, cy + 241, 2.2, '#edf7ff', 'center');
    g.restore();
    return;
  }

  if (themeId === 'persona') slant(g, cx, cy, cw, ch, '#f7f4ee');
  else if (themeId === 'ori') {
    g.fillStyle = 'rgba(10,20,38,0.92)'; g.beginPath(); g.roundRect(cx, cy, cw, ch, 16); g.fill();
    g.strokeStyle = '#ffe285'; g.lineWidth = 2; g.stroke();
  } else {
    g.fillStyle = '#faf4e6'; g.beginPath(); g.roundRect(cx, cy, cw, ch, 10); g.fill();
    g.strokeStyle = '#5c4636'; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = '#d4aa5a'; g.lineWidth = 1.2; g.stroke();
  }
  const font = themeId === 'persona' ? COMIC : SERIF;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = themeId === 'ori' ? '#ffe285' : '#9c6334'; g.font = `bold 11.5px ${font}`;
  g.fillText(`END ${st.end} · FINAL RESULT`, midX, cy + 36);
  g.fillStyle = r.team === 0 ? (themeId === 'ori' ? '#8ef5b0' : '#2d7a36') : '#c43235';
  g.font = `900 42px ${font}`; g.fillText(headline, midX, cy + 88);
  g.fillStyle = themeId === 'ori' ? '#b8eaf2' : '#5a3a22'; g.font = `600 13.5px ${SANS}`;
  g.fillText(r.team < 0 ? 'No stone in the house.' : `Closest ${r.points} stone${r.points > 1 ? 's' : ''} outscored theirs.`, midX, cy + 128);
  g.fillStyle = themeId === 'ori' ? 'rgba(255,255,255,0.12)' : '#2d241e';
  g.beginPath(); g.roundRect(cx + 52, cy + 154, cw - 104, 50, 6); g.fill();
  g.fillStyle = '#fff5e0'; g.font = `900 28px ${font}`;
  g.fillText(`YOU  ${st.total[0]} - ${st.total[1]}  RIVAL`, midX, cy + 179);
  g.fillStyle = themeId === 'persona' ? '#e60023' : '#c49640';
  g.beginPath(); g.roundRect(midX - 122, cy + 220, 244, 40, 6); g.fill();
  g.fillStyle = '#fff9eb'; g.font = `900 14px ${font}`; g.fillText('PLAY REMATCH', midX, cy + 240);
}
