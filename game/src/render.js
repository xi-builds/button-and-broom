// Multi-style Canvas 2D renderer uniting curated art worlds, 5-stage throw VFX,
// style-matched curling stones/sweepers, atmospheric lighting & integrated HUDs.

import { SHEET, STONE, TEAMS, VIEW } from './config.js';
import { themeForState } from './themes.js';
import { getWorldCanvas, drawSidelines, drawAtmosphere, resetWorldCaches, PX_SCALE } from './art-worlds.js';
import { drawHUD, drawTitleOverlay, drawScoredOverlay, getThemeSwatchHit } from './hud.js';
import { drawChargeVortex, drawReleaseBursts, drawMotionTrails, drawSweptTrail, drawImpactsAndParticles, drawVictoryBeams } from './vfx.js';
import { drawPixelText } from './pixel-font.js';

export const SCALE = 60.6;
export const ORIGIN = { x: 34, y: 368 };
export const sx = (x) => ORIGIN.x + x * SCALE;
export const sy = (y) => ORIGIN.y + y * SCALE;
export const wx = (px) => (px - ORIGIN.x) / SCALE;
export const wy = (py) => (py - ORIGIN.y) / SCALE;
export { getThemeSwatchHit };

let pixelStoneSprites = null;

export function resetRenderCaches() {
  resetWorldCaches();
  pixelStoneSprites = null;
}

function buildPixelStoneSprite(teamId) {
  const c = document.createElement('canvas'); c.width = 9; c.height = 9;
  const g = c.getContext('2d');
  const map = [
    '..GGGGG..', '.GMMMMMG.', 'GMCCCCCMG', 'GMCLCCCMG', 'GMCWWWHMG',
    'GMCCCMCMG', 'GMCCCCCMG', '.GDDDDDG.', '..GGGGG..',
  ];
  const pal = teamId === 0
    ? { G: '#191830', M: '#9ec0db', D: '#4a6484', C: '#e63946', L: '#ff8a94', W: '#edf7ff', H: '#8c1824' }
    : { G: '#191830', M: '#9ec0db', D: '#4a6484', C: '#ffae42', L: '#ffe68c', W: '#edf7ff', H: '#8f5808' };
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (map[y][x] !== '.') { g.fillStyle = pal[map[y][x]]; g.fillRect(x, y, 1, 1); }
  return c;
}

function drawStone(g, s, themeId, counting, rank, time) {
  const x = sx(s.x), y = sy(s.y), r = STONE.radius * SCALE;
  const team = TEAMS[s.team];

  if (themeId === 'celeste') {
    if (!pixelStoneSprites) pixelStoneSprites = [buildPixelStoneSprite(0), buildPixelStoneSprite(1)];
    const rx = Math.round(x / PX_SCALE) * PX_SCALE, ry = Math.round(y / PX_SCALE) * PX_SCALE;
    g.save(); g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(21,19,38,0.36)'; g.fillRect(rx - 10, ry - 7, 24, 21);
    if (counting && rank === 0) { g.strokeStyle = '#ffae42'; g.lineWidth = 3; g.strokeRect(rx - 15, ry - 15, 30, 30); }
    g.drawImage(pixelStoneSprites[s.team], rx - 13.5, ry - 13.5, 27, 27);
    if (rank > 0) {
      const ox = rank === 1 ? 12 : -27, oy = rank === 1 ? -18 : -21;
      g.fillStyle = '#151326'; g.fillRect(rx + ox, ry + oy, 15, 15);
      g.strokeStyle = '#f6c453'; g.lineWidth = 2; g.strokeRect(rx + ox, ry + oy, 15, 15);
      drawPixelText(g, `${rank}`, rx + ox + 7.5, ry + oy + 7.5, 1.5, '#f6c453', 'center');
    }
    g.restore();
    return;
  }

  if (themeId === 'persona') {
    g.fillStyle = '#0c0c10'; g.beginPath(); g.arc(x + 3.5, y + 3.5, r, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = themeId === 'ori' ? 'rgba(6,16,32,0.48)' : 'rgba(54,42,34,0.28)';
    g.beginPath(); g.ellipse(x + 2, y + 4, r * 1.05, r * 0.94, 0, 0, Math.PI * 2); g.fill();
  }

  if (counting) {
    const pulse = 0.8 + Math.sin(time * 4.5) * 0.2;
    if (themeId === 'ori') {
      const gg = g.createRadialGradient(x, y, r * 0.7, x, y, r + 14);
      gg.addColorStop(0, `rgba(255,226,130,${0.6 * pulse})`); gg.addColorStop(1, 'rgba(255,226,130,0)');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y, r + 14, 0, Math.PI * 2); g.fill();
    }
    g.save(); g.translate(x, y); g.rotate(time * 0.6);
    g.strokeStyle = themeId === 'persona' ? '#ffd400' : '#e6b850';
    g.lineWidth = themeId === 'persona' ? 3 : 2;
    g.setLineDash([7, 5]); g.beginPath(); g.arc(0, 0, r + 5, 0, Math.PI * 2); g.stroke();
    g.restore();
  }

  if (themeId === 'persona') {
    g.fillStyle = '#cfd8e3'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#0c0c10'; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = s.team === 0 ? '#e60023' : '#ffd400';
    g.beginPath(); g.arc(x, y, r * 0.68, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#0c0c10'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = '#f7f4ee'; g.beginPath(); g.arc(x - r * 0.24, y - r * 0.24, r * 0.18, 0, Math.PI * 2); g.fill();
  } else {
    const body = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    body.addColorStop(0, '#f4f7f9'); body.addColorStop(0.6, '#b0bdc9'); body.addColorStop(1, '#586674');
    g.fillStyle = body; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = themeId === 'ori' ? 'rgba(180,242,255,0.7)' : 'rgba(68,54,44,0.65)';
    g.lineWidth = 1.3; g.stroke();
    const cap = g.createRadialGradient(x - r * 0.22, y - r * 0.24, r * 0.08, x, y, r * 0.68);
    cap.addColorStop(0, team.light); cap.addColorStop(0.55, s.team === 0 && themeId === 'gris' ? '#c84f4a' : team.colour); cap.addColorStop(1, team.dark);
    g.fillStyle = cap; g.beginPath(); g.arc(x, y, r * 0.66, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.62)';
    g.beginPath(); g.ellipse(x - r * 0.28, y - r * 0.36, r * 0.26, r * 0.12, -0.65, 0, Math.PI * 2); g.fill();
  }

  g.save(); g.translate(x, y); g.rotate(s.angle);
  g.fillStyle = 'rgba(0,0,0,0.34)'; g.beginPath(); g.roundRect(-r * 0.42 + 1, -r * 0.14 + 1.2, r * 0.86, r * 0.3, r * 0.14); g.fill();
  g.fillStyle = '#faf6ee'; g.beginPath(); g.roundRect(-r * 0.43, -r * 0.14, r * 0.86, r * 0.28, r * 0.14); g.fill();
  g.fillStyle = team.dark; g.beginPath(); g.roundRect(-r * 0.43, -r * 0.14, r * 0.27, r * 0.28, r * 0.13); g.fill();
  if (themeId === 'persona') { g.strokeStyle = '#0c0c10'; g.lineWidth = 1.4; g.stroke(); }
  g.restore();

  if (rank > 0) {
    const bx = x + r * 0.85, by = y - r * 0.85;
    g.fillStyle = '#241a14'; g.beginPath(); g.arc(bx, by, 8.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f8d264'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = '#ffe9a0'; g.font = 'bold 10px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${rank}`, bx, by + 0.5);
  }
}

function drawSweeper(g, wxPos, wyPos, dir, side, teamId, time, themeId) {
  const team = TEAMS[teamId];
  const scrub = Math.sin(time * 18 + (side > 0 ? 1.1 : 0));

  if (themeId === 'celeste') {
    g.save(); g.imageSmoothingEnabled = false;
    const rx = Math.round(wxPos / PX_SCALE) * PX_SCALE, ry = Math.round(wyPos / PX_SCALE) * PX_SCALE;
    g.fillStyle = 'rgba(21,19,38,0.34)'; g.fillRect(rx - 9, ry - 6, 18, 15);
    g.fillStyle = team.colour; g.fillRect(rx - 6, ry - 6, 12, 12);
    g.fillStyle = '#edf7ff'; g.fillRect(rx - 3, ry - 3, 6, 6);
    g.fillStyle = '#ffae42'; g.fillRect(rx + 9, ry + side * 6 + Math.round(scrub) * 3, 6, 9);
    g.restore();
    return;
  }

  g.save(); g.translate(wxPos, wyPos); g.rotate(dir); g.scale(1, side);
  g.fillStyle = themeId === 'persona' ? '#0c0c10' : 'rgba(28,36,48,0.28)';
  g.beginPath(); g.ellipse(themeId === 'persona' ? 2.5 : 0, 2.5, 16, 11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#202836';
  g.beginPath(); g.ellipse(-6, -5, 6, 3.2, 0.15, 0, Math.PI * 2); g.ellipse(2, 5, 6, 3.2, -0.1, 0, Math.PI * 2); g.fill();
  g.fillStyle = themeId === 'ori' ? '#2c7e9c' : (themeId === 'gris' ? '#c85b52' : team.colour);
  g.beginPath(); g.roundRect(-9, -11, 18, 22, 8); g.fill();
  if (themeId === 'persona') { g.strokeStyle = '#0c0c10'; g.lineWidth = 2.2; g.stroke(); }
  g.fillStyle = themeId === 'ori' ? '#ffe285' : '#f8f2e4'; g.fillRect(-3.5, -10.5, 3.4, 21);

  const bhX = 11 + scrub * 1.5, bhY = 23 + scrub * 7;
  g.strokeStyle = themeId === 'ori' ? '#d8fbff' : '#5c4636'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-2, -1); g.lineTo(bhX, bhY); g.stroke();
  g.save(); g.translate(bhX, bhY); g.rotate(0.16);
  // Heated sweeping supercharge bloom right under oscillating broom pad!
  const bloom = g.createRadialGradient(0, 0, 2, 0, 0, 18);
  bloom.addColorStop(0, themeId === 'ori' ? 'rgba(130,250,255,0.65)' : 'rgba(255,244,200,0.65)');
  bloom.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = bloom; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = themeId === 'ori' ? '#92f8ff' : '#e6b84a';
  g.beginPath(); g.roundRect(-9, -4, 18, 8, 3); g.fill();
  g.strokeStyle = '#0c0c10'; g.lineWidth = themeId === 'persona' ? 2 : 1; g.stroke();
  g.restore();

  g.fillStyle = themeId === 'ori' ? '#f6f2e8' : team.dark;
  g.beginPath(); g.arc(-0.5, 0.2, 6.2, 0, Math.PI * 2); g.fill();
  if (themeId === 'persona') { g.strokeStyle = '#0c0c10'; g.lineWidth = 1.8; g.stroke(); }
  g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(-2.5, 0.2, 2.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

function drawAimGuide(g, guide, themeId, spin) {
  if (!guide || guide.length < 2) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(sx(guide[0].x), sy(guide[0].y));
  for (let i = 1; i < guide.length; i++) g.lineTo(sx(guide[i].x), sy(guide[i].y));

  if (themeId === 'ori') {
    g.strokeStyle = 'rgba(116,248,255,0.38)'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = '#fff6d0'; g.lineWidth = 2.4; g.setLineDash([7, 7]); g.stroke();
  } else if (themeId === 'persona') {
    g.strokeStyle = '#0c0c10'; g.lineWidth = 5; g.setLineDash([8, 6]); g.stroke();
    g.strokeStyle = '#ffd400'; g.lineWidth = 2.6; g.stroke();
  } else {
    g.strokeStyle = 'rgba(92,74,58,0.32)'; g.lineWidth = 4.2; g.setLineDash([6, 6]); g.stroke();
    g.strokeStyle = '#fff8ea'; g.lineWidth = 2.2; g.stroke();
  }
  g.setLineDash([]);

  const end = guide[guide.length - 1];
  const ex = sx(end.x), ey = sy(end.y), er = STONE.radius * SCALE;
  g.fillStyle = themeId === 'ori' ? 'rgba(116,248,255,0.28)' : 'rgba(255,248,220,0.32)';
  g.beginPath(); g.arc(ex, ey, er, 0, Math.PI * 2); g.fill();
  g.strokeStyle = themeId === 'ori' ? '#ffe285' : '#0c0c10'; g.lineWidth = 2.2; g.stroke();

  const lbl = spin > 0 ? 'IN-TURN ↷' : spin < 0 ? 'OUT-TURN ↶' : 'STRAIGHT';
  const lx = ex - 48, ly = ey - er - 24;
  g.font = 'bold 10px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = themeId === 'ori' ? 'rgba(8,18,36,0.88)' : 'rgba(255,248,230,0.9)';
  const tw = g.measureText(lbl).width + 12;
  g.beginPath(); g.roundRect(lx - tw / 2, ly - 8, tw, 16, 4); g.fill();
  g.fillStyle = themeId === 'ori' ? '#ffe285' : '#0c0c10'; g.fillText(lbl, lx, ly + 0.5);
  g.restore();
}

export function draw(g, st) {
  const themeId = themeForState(st);
  const world = getWorldCanvas(themeId, sx, sy, SCALE);
  g.save();
  g.imageSmoothingEnabled = themeId !== 'celeste';
  g.drawImage(world, 0, 0, VIEW.width, VIEW.height);
  g.restore();

  if (themeId === 'celeste') {
    const topY = sy(-SHEET.halfWidth);
    g.save(); g.imageSmoothingEnabled = false;
    drawPixelText(g, 'HOG', Math.round(sx(SHEET.hogX)), topY - 9, 1.3, '#edf7ff', 'center');
    drawPixelText(g, 'HOUSE', Math.round(sx(SHEET.teeX)), topY - 9, 1.3, '#f6c453', 'center');
    drawPixelText(g, 'BACK', Math.round(sx(SHEET.backX)), topY - 9, 1.3, '#84c5e8', 'center');
    g.restore();
  }

  drawSidelines(g, st, themeId);

  // Full 5-stage Throw & Glide VFX!
  drawSweptTrail(g, st.trail, themeId, sx, sy);
  drawReleaseBursts(g, st.releases, themeId, sx, sy);
  drawMotionTrails(g, st.motionTrail, themeId, sx, sy, SCALE);
  if (st.guide && st.guide.length > 1) drawAimGuide(g, st.guide, themeId, st.spin);
  drawChargeVortex(g, st, themeId, sx, sy, SCALE);

  const countingList = (st.counting && st.counting.counting) ? st.counting.counting : [];
  const rankMap = new Map();
  if (st.phase === 'scored') countingList.forEach((id, i) => rankMap.set(id, i + 1));
  const countingIds = new Set(countingList);

  for (const s of st.stones) {
    if (!s.out) drawStone(g, s, themeId, countingIds.has(s.id), rankMap.get(s.id) || 0, st.time);
  }

  if (st.sweeping && st.running) {
    const s = st.running;
    const spd = Math.hypot(s.vx || 0, s.vy || 0);
    const dir = spd > 0.05 ? Math.atan2(s.vy, s.vx) : 0;
    const fx = Math.cos(dir), fy = Math.sin(dir), nx = -fy, ny = fx;
    const bx = sx(s.x) + fx * 28, by = sy(s.y) + fy * 28;
    drawSweeper(g, bx - nx * 31, by - ny * 31, dir, 1, s.team, st.time, themeId);
    drawSweeper(g, bx + nx * 31, by + ny * 31, dir, -1, s.team, st.time, themeId);
  }

  drawImpactsAndParticles(g, st, themeId, sx, sy);
  drawVictoryBeams(g, st, themeId, sx, sy);

  // Global atmospheric lighting pass unifies background, ice, stones & VFX!
  drawAtmosphere(g, st, themeId);

  drawHUD(g, st, themeId);
  if (st.phase === 'title') drawTitleOverlay(g, st, themeId);
  if (st.phase === 'scored' && st.result) drawScoredOverlay(g, st, themeId, sx, sy);
}
