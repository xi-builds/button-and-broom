// Canvas rendering: a floodlit rink seen from above. The ice, house and
// lines are pre-rendered once (pebbled texture, painted rings); stones,
// brush trails, sweepers and the HUD are drawn every frame.

import { SHEET, STONE, TEAMS, VIEW, STONES_PER_TEAM } from './config.js';

export const SCALE = 58.4;                 // pixels per metre
export const ORIGIN = { x: 56, y: 392 };   // screen position of (0, 0)
export const sx = (x) => ORIGIN.x + x * SCALE;
export const sy = (y) => ORIGIN.y + y * SCALE;
export const wx = (px) => (px - ORIGIN.x) / SCALE;
export const wy = (py) => (py - ORIGIN.y) / SCALE;

let iceLayer = null;

function buildIce() {
  const c = document.createElement('canvas');
  c.width = VIEW.width; c.height = VIEW.height;
  const g = c.getContext('2d');

  // Arena: deep blue boards and a dim crowd beyond the sheet.
  const bg = g.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#0a1526'); bg.addColorStop(0.5, '#10233f'); bg.addColorStop(1, '#081120');
  g.fillStyle = bg; g.fillRect(0, 0, VIEW.width, VIEW.height);
  let seed = 42;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 900; i++) {
    const x = rand() * VIEW.width;
    const top = rand() < 0.5;
    const y = top ? 118 + rand() * 96 : 552 + rand() * 60;
    g.fillStyle = `hsla(${210 + rand() * 140}, 35%, ${26 + rand() * 30}%, 0.5)`;
    g.beginPath(); g.arc(x, y, 2.4 + rand() * 2.2, 0, 7); g.fill();
  }

  const left = sx(0), right = sx(SHEET.length);
  const top = sy(-SHEET.halfWidth), bottom = sy(SHEET.halfWidth);
  // Sheet shadow and boards.
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.beginPath(); g.roundRect(left - 14, top - 8, right - left + 28, bottom - top + 30, 18); g.fill();
  g.fillStyle = '#1d3a5f';
  g.beginPath(); g.roundRect(left - 12, top - 12, right - left + 24, bottom - top + 24, 16); g.fill();
  g.fillStyle = '#f4b41a';
  g.fillRect(left - 12, top - 12, right - left + 24, 4);
  g.fillRect(left - 12, bottom + 8, right - left + 24, 4);

  // Ice with a lengthwise sheen.
  const ice = g.createLinearGradient(left, top, right, bottom);
  ice.addColorStop(0, '#dcecf7'); ice.addColorStop(0.45, '#eef6fc');
  ice.addColorStop(0.75, '#e2eff9'); ice.addColorStop(1, '#d4e6f4');
  g.fillStyle = ice;
  g.beginPath(); g.roundRect(left, top, right - left, bottom - top, 8); g.fill();
  g.save();
  g.beginPath(); g.roundRect(left, top, right - left, bottom - top, 8); g.clip();
  // Pebble: thousands of frozen droplets catching the light.
  for (let i = 0; i < 5200; i++) {
    const x = left + rand() * (right - left);
    const y = top + rand() * (bottom - top);
    g.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(140,175,205,0.28)';
    g.beginPath(); g.arc(x, y, 0.8 + rand() * 1.3, 0, 7); g.fill();
  }
  // Skate scuffs along the playing lanes.
  g.strokeStyle = 'rgba(160,195,225,0.35)'; g.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const y = top + rand() * (bottom - top);
    const x = left + rand() * (right - left) * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + rand() * 160, y + (rand() - 0.5) * 6); g.stroke();
  }

  const line = (x, colour, width, dash = []) => {
    g.strokeStyle = colour; g.lineWidth = width; g.setLineDash(dash);
    g.beginPath(); g.moveTo(sx(x), top + 4); g.lineTo(sx(x), bottom - 4); g.stroke();
    g.setLineDash([]);
  };
  // House rings, painted under the ice.
  const rings = [
    [SHEET.houseR[0], '#2b6cb0'], [SHEET.houseR[1], '#f7fafc'],
    [SHEET.houseR[2], '#c53030'], [SHEET.houseR[3], '#f7fafc'],
  ];
  for (const [r, colour] of rings) {
    const grad = g.createRadialGradient(sx(SHEET.teeX) - r * SCALE * 0.3, sy(0) - r * SCALE * 0.3, r * SCALE * 0.1,
      sx(SHEET.teeX), sy(0), r * SCALE);
    grad.addColorStop(0, colour); grad.addColorStop(1, shade(colour, -18));
    g.fillStyle = grad;
    g.beginPath(); g.arc(sx(SHEET.teeX), sy(0), r * SCALE, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(20,50,90,0.35)'; g.lineWidth = 1.5;
  for (const r of SHEET.houseR) { g.beginPath(); g.arc(sx(SHEET.teeX), sy(0), r * SCALE, 0, 7); g.stroke(); }

  line(SHEET.hackX, 'rgba(90,120,160,0.5)', 2);
  line(SHEET.hogX, '#c53030', 5);
  line(SHEET.teeX - SHEET.houseR[0], 'rgba(90,120,160,0.45)', 2, [7, 7]); // guard zone edge
  line(SHEET.teeX, 'rgba(30,60,100,0.55)', 2);
  line(SHEET.backX, '#2b6cb0', 4);
  // Centre line.
  g.strokeStyle = 'rgba(90,130,175,0.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(left + 6, sy(0)); g.lineTo(right - 6, sy(0)); g.stroke();
  // The hack: two footholds.
  g.fillStyle = '#33475f';
  for (const dy of [-0.16, 0.16]) {
    g.beginPath(); g.roundRect(sx(SHEET.hackX) - 16, sy(dy) - 5, 30, 10, 4); g.fill();
  }
  g.restore();

  // Labels burned into the boards.
  g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillStyle = 'rgba(190,220,250,0.75)';
  g.fillText('HOG LINE', sx(SHEET.hogX), top - 20);
  g.fillText('THE HOUSE', sx(SHEET.teeX), top - 20);
  g.fillText('BACK LINE', sx(SHEET.backX), top - 20);
  return c;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const gg = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${gg},${b})`;
}

function drawStone(g, s, counting) {
  const x = sx(s.x), y = sy(s.y), r = STONE.radius * SCALE;
  const team = TEAMS[s.team];
  // Contact shadow.
  g.fillStyle = 'rgba(25,55,90,0.35)';
  g.beginPath(); g.ellipse(x + 3, y + 5, r * 1.02, r * 0.92, 0, 0, 7); g.fill();
  if (counting) {
    g.strokeStyle = 'rgba(255,215,64,0.95)'; g.lineWidth = 3;
    g.setLineDash([6, 5]);
    g.beginPath(); g.arc(x, y, r + 6, performance.now() / 700, performance.now() / 700 + 7); g.stroke();
    g.setLineDash([]);
  }
  // Granite body.
  const body = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.15, x, y, r);
  body.addColorStop(0, '#fdfefe'); body.addColorStop(0.55, '#c9d4de'); body.addColorStop(1, '#7e93a6');
  g.fillStyle = body;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(70,95,120,0.8)'; g.lineWidth = 1.4; g.stroke();
  // Running band speckle.
  g.fillStyle = 'rgba(90,115,140,0.5)';
  for (let i = 0; i < 7; i++) {
    const a = s.angle + i * 2.4;
    g.beginPath(); g.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, 1.3, 0, 7); g.fill();
  }
  // Coloured cap and handle, rotating with the stone's spin.
  const cap = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r * 0.72);
  cap.addColorStop(0, team.light); cap.addColorStop(0.6, team.colour); cap.addColorStop(1, team.dark);
  g.fillStyle = cap;
  g.beginPath(); g.arc(x, y, r * 0.7, 0, 7); g.fill();
  g.save();
  g.translate(x, y); g.rotate(s.angle);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath(); g.roundRect(-r * 0.52, -r * 0.17, r * 1.04, r * 0.34, r * 0.17); g.fill();
  g.fillStyle = team.dark;
  g.beginPath(); g.roundRect(-r * 0.52, -r * 0.17, r * 0.3, r * 0.34, r * 0.15); g.fill();
  g.restore();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.48, r * 0.3, r * 0.16, -0.6, 0, 7); g.fill();
}

function drawSweeper(g, x, y, team, phase, flip) {
  // A little skip with a broom, scrubbing the ice ahead of the stone.
  const bob = Math.sin(phase * 14) * 3;
  g.save(); g.translate(x, y + bob * 0.3); g.scale(1, flip);
  g.fillStyle = 'rgba(25,55,90,0.3)';
  g.beginPath(); g.ellipse(0, 16, 15, 5, 0, 0, 7); g.fill();
  g.strokeStyle = '#22364f'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 2); g.lineTo(-7, 15); g.moveTo(0, 2); g.lineTo(8, 14); g.stroke();
  g.strokeStyle = TEAMS[team].colour; g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, -12); g.lineTo(2, 3); g.stroke();
  g.fillStyle = '#f2c9a0';
  g.beginPath(); g.arc(1, -19, 6.5, 0, 7); g.fill();
  g.fillStyle = TEAMS[team].dark;
  g.beginPath(); g.arc(1, -21, 6.5, Math.PI, 7); g.fill();
  const brushX = 20 + Math.sin(phase * 14) * 7;
  g.strokeStyle = '#8a6b42'; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(3, -6); g.lineTo(brushX, 13); g.stroke();
  g.fillStyle = '#e8b93c';
  g.beginPath(); g.roundRect(brushX - 4, 11, 17, 7, 3); g.fill();
  g.restore();
}

function panel(g, x, y, w, h, fill = 'rgba(10,24,44,0.88)') {
  g.fillStyle = fill;
  g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
  g.strokeStyle = 'rgba(130,180,230,0.35)'; g.lineWidth = 1.5; g.stroke();
}

function drawHUD(g, st) {
  panel(g, 24, 16, VIEW.width - 48, 92);
  g.textBaseline = 'middle';
  // Title block.
  g.textAlign = 'left';
  g.fillStyle = '#eaf4ff'; g.font = '800 27px system-ui, sans-serif';
  g.fillText('BUTTON & BROOM', 48, 46);
  g.fillStyle = '#8fb8dd'; g.font = '600 14px system-ui, sans-serif';
  g.fillText(`END ${st.end}  ·  ONE-END MATCH`, 48, 76);

  // Team cards with stones remaining and the hammer.
  const card = (team, cx) => {
    const t = TEAMS[team];
    const active = st.turn === team && (st.phase === 'aim' || st.phase === 'charging' || st.phase === 'sliding' || st.phase === 'ai');
    panel(g, cx, 28, 300, 68, active ? 'rgba(24,52,88,0.95)' : 'rgba(13,30,54,0.9)');
    if (active) { g.strokeStyle = t.colour; g.lineWidth = 2.5; g.beginPath(); g.roundRect(cx, 28, 300, 68, 14); g.stroke(); }
    g.fillStyle = t.colour;
    g.beginPath(); g.arc(cx + 30, 62, 15, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx + 20, 58, 20, 7, 3); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#eaf4ff'; g.font = '800 21px system-ui, sans-serif';
    g.fillText(t.name, cx + 56, 50);
    g.font = '600 13px system-ui, sans-serif'; g.fillStyle = '#9fc3e6';
    g.fillText(st.hammer === team ? '🔨 HAMMER — last stone' : 'throws first', cx + 56, 76);
    // Stones left as pips.
    for (let i = 0; i < STONES_PER_TEAM; i++) {
      const px = cx + 196 + (i % 4) * 24, py = 46 + Math.floor(i / 4) * 26;
      g.globalAlpha = i < STONES_PER_TEAM - st.thrown[team] ? 1 : 0.18;
      g.fillStyle = t.colour;
      g.beginPath(); g.arc(px, py, 8.5, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(px - 6, py - 2.5, 12, 5, 2); g.fill();
      g.globalAlpha = 1;
    }
  };
  card(0, 356); card(1, 924);
  // Centre score.
  g.textAlign = 'center';
  g.fillStyle = '#ffffff'; g.font = '900 52px system-ui, sans-serif';
  g.fillText(`${st.total[0]} — ${st.total[1]}`, 790, 56);
  g.font = '700 14px system-ui, sans-serif';
  if (st.counting.team >= 0 && st.phase !== 'title') {
    g.fillStyle = TEAMS[st.counting.team].light;
    g.fillText(`${TEAMS[st.counting.team].name} counting ${st.counting.points}`, 790, 90);
  } else {
    g.fillStyle = '#8fb8dd'; g.fillText('house is empty', 790, 90);
  }
}

function drawBottom(g, st) {
  panel(g, 24, 612, VIEW.width - 48, 92);
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#eaf4ff'; g.font = '700 20px system-ui, sans-serif';
  g.fillText(st.message, 48, 642);
  g.fillStyle = '#8fb8dd'; g.font = '500 15px system-ui, sans-serif';
  g.fillText(st.hint, 48, 674);

  // Power meter with the draw-weight marker.
  const mx = 820, my = 640, mw = 380;
  g.fillStyle = '#9fc3e6'; g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText('WEIGHT', mx, my - 16);
  const grad = g.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, '#37b24d'); grad.addColorStop(0.55, '#f5b921'); grad.addColorStop(1, '#e23b3b');
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.beginPath(); g.roundRect(mx, my, mw, 18, 9); g.fill();
  if (st.powerShown > 0) {
    g.fillStyle = grad;
    g.beginPath(); g.roundRect(mx, my, mw * st.powerShown, 18, 9); g.fill();
  }
  const drawX = mx + mw * st.drawMark;
  g.strokeStyle = '#fff'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(drawX, my - 5); g.lineTo(drawX, my + 23); g.stroke();
  g.fillStyle = '#cfe6fa'; g.font = '600 12px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText('draw weight', drawX, my + 38);
  // Handle / curl indicator.
  g.textAlign = 'right'; g.font = '700 15px system-ui, sans-serif'; g.fillStyle = '#eaf4ff';
  const handle = st.spin === 0 ? 'handle: straight' : st.spin > 0 ? 'handle: in-turn ↷' : 'handle: out-turn ↶';
  g.fillText(handle, mx + mw, my - 16);
}

export function draw(g, st) {
  if (!iceLayer) iceLayer = buildIce();
  g.drawImage(iceLayer, 0, 0);

  // Brush trail: polished streaks where sweeping happened.
  for (const mark of st.trail) {
    const a = Math.max(0, 1 - mark.age / 14);
    g.strokeStyle = `rgba(255,255,255,${0.8 * a})`;
    g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx(mark.x1), sy(mark.y1)); g.lineTo(sx(mark.x2), sy(mark.y2)); g.stroke();
    g.strokeStyle = `rgba(120,180,230,${0.35 * a})`; g.lineWidth = 5;
    g.beginPath(); g.moveTo(sx(mark.x1), sy(mark.y1)); g.lineTo(sx(mark.x2), sy(mark.y2)); g.stroke();
  }

  // Aim guide: dotted predicted path.
  if (st.guide && st.guide.length > 1) {
    for (let i = 0; i < st.guide.length; i += 2) {
      const p = st.guide[i];
      const fade = 1 - i / st.guide.length;
      g.fillStyle = `rgba(20,70,140,${0.25 + 0.55 * fade})`;
      g.beginPath(); g.arc(sx(p.x), sy(p.y), 3.4, 0, 7); g.fill();
    }
    const end = st.guide[st.guide.length - 1];
    g.strokeStyle = 'rgba(20,70,140,0.8)'; g.lineWidth = 2;
    g.beginPath(); g.arc(sx(end.x), sy(end.y), STONE.radius * SCALE, 0, 7); g.stroke();
  }

  const countingIds = new Set(st.counting.counting);
  for (const s of st.stones) if (!s.out) drawStone(g, s, countingIds.has(s.id));

  // Sweepers flank the running stone while brushing.
  if (st.sweeping && st.running) {
    const s = st.running;
    drawSweeper(g, sx(s.x) + 26, sy(s.y) - 30, s.team, st.time, 1);
    drawSweeper(g, sx(s.x) + 26, sy(s.y) + 38, s.team, st.time + 0.4, 1);
  }
  // Ice spray particles.
  for (const p of st.particles) {
    g.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - p.age / p.life)})`;
    g.beginPath(); g.arc(sx(p.x), sy(p.y), p.r, 0, 7); g.fill();
  }

  drawHUD(g, st);
  drawBottom(g, st);

  if (st.phase === 'title') {
    g.fillStyle = 'rgba(6,16,32,0.55)'; g.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(g, 290, 168, 700, 384, 'rgba(9,22,42,0.94)');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f5b921'; g.font = '800 19px system-ui, sans-serif';
    g.fillText('🥌  ONE END · EIGHT STONES EACH · WINNER TAKES THE END', 640, 214);
    g.fillStyle = '#ffffff'; g.font = '900 64px system-ui, sans-serif';
    g.fillText('BUTTON & BROOM', 640, 272);
    g.fillStyle = '#bcd9f5'; g.font = '500 19px system-ui, sans-serif';
    const lines = [
      'You throw red with the hammer — the last stone of the end.',
      'Aim with the mouse · hold to charge weight · release to deliver',
      'Q / E set the handle (curl) · hold mouse or SPACE to sweep',
      'Sweeping makes the stone run farther and straighter.',
      'Closest stone to the button scores; count every stone that beats theirs.',
    ];
    lines.forEach((line, i) => g.fillText(line, 640, 332 + i * 32));
    const pulse = 0.75 + Math.sin(st.time * 3.2) * 0.25;
    g.fillStyle = `rgba(245,185,33,${pulse})`; g.font = '800 24px system-ui, sans-serif';
    g.fillText('CLICK OR PRESS SPACE TO PLAY', 640, 512);
  }

  if (st.phase === 'scored' && st.result) {
    g.fillStyle = 'rgba(6,16,32,0.5)'; g.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(g, 340, 216, 600, 288, 'rgba(9,22,42,0.95)');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const r = st.result;
    g.font = '900 52px system-ui, sans-serif';
    g.fillStyle = r.team === 0 ? '#7ee787' : r.team === 1 ? '#ffb3a7' : '#eaf4ff';
    g.fillText(r.team < 0 ? 'BLANK END' : r.team === 0 ? `YOU SCORE ${r.points}!` : `RIVAL SCORES ${r.points}`, 640, 292);
    g.fillStyle = '#bcd9f5'; g.font = '500 19px system-ui, sans-serif';
    g.fillText(r.team < 0
      ? 'No stone in the house. The hammer stays with you.'
      : `${TEAMS[r.team].name === 'YOU' ? 'Your' : "The rival's"} ${r.points} stone${r.points > 1 ? 's' : ''} beat${r.points > 1 ? '' : 's'} everything they had in the house.`, 640, 348);
    g.fillStyle = '#ffffff'; g.font = '800 30px system-ui, sans-serif';
    g.fillText(`FINAL   YOU ${st.total[0]} — ${st.total[1]} RIVAL`, 640, 404);
    const pulse = 0.75 + Math.sin(st.time * 3.2) * 0.25;
    g.fillStyle = `rgba(245,185,33,${pulse})`; g.font = '800 21px system-ui, sans-serif';
    g.fillText('CLICK FOR A REMATCH', 640, 462);
  }
}
