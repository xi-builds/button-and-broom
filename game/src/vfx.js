// Dedicated 5-stage Throw & Action VFX Engine:
//   1. Charge vortex at the hack (swirling inward energy + radial power ring)
//   2. Release launch burst (directional shock-cone erupting on delivery)
//   3. Kinetic in-flight glide trails & afterimages (per art style!)
//   4. Sweeping supercharge melt-bloom & silky wet-ice ribbon
//   5. Multi-stage impact flash, CMYK glitch rings, & victory light beams

import { SHEET, STONE } from './config.js';

const PX = 3;

export function drawChargeVortex(g, st, themeId, sx, sy, SCALE) {
  if (st.phase !== 'charging' && st.powerShown <= 0.04) return;
  if (st.phase !== 'charging') return;

  const x = sx(SHEET.hackX), y = sy(0);
  const p = Math.max(0.08, Math.min(1, st.powerShown));
  const t = st.time;
  const rBase = STONE.radius * SCALE;

  // Color shifts smoothly with weight: cool frost -> golden Draw -> blazing crimson Takeout.
  const col = p < 0.38
    ? (themeId === 'gris' ? '#6b9ab8' : '#6ef0ff')
    : p <= 0.62
      ? '#ffd864'
      : (themeId === 'persona' ? '#e60023' : '#ff5268');

  g.save();
  // Soft radial charge aura blooming on the ice beneath the poised stone.
  const auraR = rBase * (2.1 + p * 2.4);
  if (themeId === 'ori') g.globalCompositeOperation = 'lighter';
  const aura = g.createRadialGradient(x, y, 4, x, y, auraR);
  aura.addColorStop(0, col);
  aura.addColorStop(0.45, themeId === 'gris' ? 'rgba(226,192,120,0.32)' : 'rgba(110,240,255,0.22)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.globalAlpha = 0.38 + p * 0.36;
  g.beginPath(); g.arc(x, y, auraR, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;

  // Radial segmented power gauge arc hugging the stone directly in world space!
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = themeId === 'persona' ? 4 : 2.5;
  g.beginPath(); g.arc(x, y, rBase + 13, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = col;
  g.lineWidth = themeId === 'persona' ? 5 : 3.2;
  g.lineCap = themeId === 'celeste' ? 'butt' : 'round';
  g.beginPath();
  g.arc(x, y, rBase + 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  g.stroke();

  // Swirling inward charge particles orbiting into the stone.
  const count = 10 + Math.round(p * 10);
  for (let i = 0; i < count; i++) {
    const phase = ((t * (1.8 + p * 2) + i / count) % 1);
    const inv = 1 - phase;
    const ang = i * 1.15 + t * (2.5 + p * 3) * (st.spin >= 0 ? 1 : -1);
    const dist = rBase + 4 + inv * (28 + p * 24);
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist;
    g.globalAlpha = Math.sin(phase * Math.PI);
    g.fillStyle = i % 2 === 0 ? col : '#ffffff';
    if (themeId === 'celeste') {
      g.fillRect(Math.round(px / PX) * PX, Math.round(py / PX) * PX, PX, PX);
    } else if (themeId === 'persona') {
      g.save(); g.translate(px, py); g.rotate(ang);
      g.fillRect(-5, -1.5, 10, 3);
      g.restore();
    } else {
      g.beginPath(); g.arc(px, py, 1.5 + inv * 2, 0, Math.PI * 2); g.fill();
    }
  }
  // Directional aim chevrons pulsing gently forward along launch line.
  const ang = st.aimAngle || 0;
  for (let k = 1; k <= 3; k++) {
    const dist = rBase + 22 + k * 14 + ((t * 40) % 14);
    const cx = x + Math.cos(ang) * dist, cy = y + Math.sin(ang) * dist;
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.globalAlpha = (1 - k * 0.25) * (0.45 + p * 0.45);
    g.strokeStyle = col; g.lineWidth = themeId === 'persona' ? 3 : 2;
    g.beginPath(); g.moveTo(-4, -5); g.lineTo(3, 0); g.lineTo(-4, 5); g.stroke();
    g.restore();
  }
  g.restore();
}

export function drawReleaseBursts(g, releases, themeId, sx, sy) {
  for (const rb of releases || []) {
    const p = Math.max(0, Math.min(1, rb.age / rb.life));
    const ease = 1 - Math.pow(1 - p, 3);
    const alpha = Math.max(0, 1 - p);
    const x = sx(rb.x), y = sy(rb.y);
    const ang = rb.angle || 0;

    g.save();
    g.translate(x, y);
    g.rotate(ang);

    if (themeId === 'persona') {
      // Bold Spider-Verse CMYK directional speed cone + skewed slash!
      const len = 34 + ease * 96;
      const spread = 14 + ease * 26;
      g.globalAlpha = alpha * 0.92;
      g.strokeStyle = '#00e5ff'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(ease * 18 - 3, 0, 8 + ease * 22, spread + 4, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#e60023'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(ease * 18 + 3, 0, 8 + ease * 22, spread + 2, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ffd400'; g.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(6, i * 6); g.lineTo(len, i * (10 + ease * 14)); g.stroke();
      }
    } else if (themeId === 'ori') {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha * 0.85;
      const g2 = g.createRadialGradient(ease * 16, 0, 2, ease * 16, 0, 32 + ease * 46);
      g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.35, '#72f4ff'); g2.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = g2; g.beginPath(); g.arc(ease * 16, 0, 32 + ease * 46, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffe285'; g.lineWidth = 2.4 * (1 - p * 0.5);
      g.beginPath(); g.ellipse(ease * 22, 0, 10 + ease * 20, 16 + ease * 28, 0, 0, Math.PI * 2); g.stroke();
    } else if (themeId === 'celeste') {
      g.globalAlpha = alpha;
      const rad = Math.round((12 + ease * 36) / PX) * PX;
      g.strokeStyle = '#84c5e8'; g.lineWidth = PX;
      g.strokeRect(-rad * 0.4, -rad, rad * 0.8, rad * 2);
      g.fillStyle = '#ffae42';
      for (let i = -2; i <= 2; i++) {
        g.fillRect(Math.round((ease * 54 + Math.abs(i) * 6) / PX) * PX, Math.round((i * (6 + ease * 10)) / PX) * PX, PX, PX);
      }
    } else {
      // GRIS watercolor petal / gold-leaf launch ripple!
      g.globalAlpha = alpha * 0.78;
      g.strokeStyle = '#d4a657'; g.lineWidth = 2.2 * (1 - p * 0.4);
      g.beginPath(); g.ellipse(ease * 18, 0, 10 + ease * 24, 15 + ease * 32, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(201,123,99,0.65)'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(ease * 8, 0, 14 + ease * 34, 18 + ease * 38, 0, 0, Math.PI * 2); g.stroke();
      for (let i = -2; i <= 2; i++) {
        const px = 14 + ease * (48 + Math.abs(i) * 8), py = i * (8 + ease * 10);
        g.fillStyle = i % 2 === 0 ? '#e2c078' : '#e6a89e';
        g.beginPath(); g.ellipse(px, py, 4.5, 2, i * 0.2, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  }
}

export function drawMotionTrails(g, motionTrail, themeId, sx, sy, SCALE) {
  if (!motionTrail || !motionTrail.length) return;
  const r = STONE.radius * SCALE;
  g.save();

  if (themeId === 'celeste') {
    // Iconic Celeste dash-style pixel afterimage silhouettes!
    g.imageSmoothingEnabled = false;
    for (let i = 0; i < motionTrail.length; i += 2) {
      const m = motionTrail[i];
      const a = Math.max(0, 1 - m.age / m.life);
      if (a <= 0.08) continue;
      const px = Math.round(sx(m.x) / PX) * PX;
      const py = Math.round(sy(m.y) / PX) * PX;
      g.globalAlpha = a * 0.56;
      g.fillStyle = m.team === 0 ? (i % 4 === 0 ? '#84c5e8' : '#e63946') : '#ffae42';
      g.fillRect(px - 9, py - 9, 18, 18);
      g.fillStyle = '#edf7ff';
      g.fillRect(px - 6, py - 6, 12, 12);
    }
    g.restore();
    return;
  }

  // Group into continuous per-stone gliding trails.
  const byStone = new Map();
  for (const m of motionTrail) {
    const key = m.id || m.team;
    if (!byStone.has(key)) byStone.set(key, []);
    byStone.get(key).push(m);
  }

  for (const list of byStone.values()) {
    if (list.length < 2) continue;
    const strokePath = (ox = 0, oy = 0) => {
      g.beginPath();
      g.moveTo(sx(list[0].x) + ox, sy(list[0].y) + oy);
      for (let i = 1; i < list.length; i++) g.lineTo(sx(list[i].x) + ox, sy(list[i].y) + oy);
      g.stroke();
    };
    g.lineCap = 'round'; g.lineJoin = 'round';

    if (themeId === 'persona') {
      // Spider-Verse CMYK chromatic-split kinetic ribbon!
      g.globalAlpha = 0.72;
      g.strokeStyle = '#00e5ff'; g.lineWidth = r * 1.15; strokePath(-4, -3);
      g.strokeStyle = '#e60023'; g.lineWidth = r * 1.1; strokePath(4, 2);
      g.strokeStyle = '#ffd400'; g.lineWidth = r * 0.6; strokePath(0, -1);
      g.strokeStyle = '#0c0c10'; g.lineWidth = 2.6; strokePath(-7, -6); strokePath(7, 6);
    } else if (themeId === 'ori') {
      // Smooth continuous additive glowing cyan-gold spirit flame wake (zero overlaps!).
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = list[list.length - 1].team === 0 ? 'rgba(116,248,255,0.42)' : 'rgba(255,214,112,0.42)';
      g.lineWidth = r * 1.4; strokePath();
      g.strokeStyle = 'rgba(255,250,224,0.68)';
      g.lineWidth = r * 0.45; strokePath();
      g.globalCompositeOperation = 'source-over';
    } else {
      // GRIS smooth continuous watercolor-pigment & gold-leaf kinetic silk (zero polka-dots!).
      const grad = g.createLinearGradient(sx(list[0].x), sy(list[0].y), sx(list[list.length - 1].x), sy(list[list.length - 1].y));
      const baseRgb = list[list.length - 1].team === 0 ? '201,102,94' : '226,184,96';
      grad.addColorStop(0, `rgba(${baseRgb},0)`);
      grad.addColorStop(0.6, `rgba(${baseRgb},0.28)`);
      grad.addColorStop(1, `rgba(${baseRgb},0.52)`);
      g.strokeStyle = grad; g.lineWidth = r * 1.5; strokePath();
      const gold = g.createLinearGradient(sx(list[0].x), sy(list[0].y), sx(list[list.length - 1].x), sy(list[list.length - 1].y));
      gold.addColorStop(0, 'rgba(232,198,122,0)');
      gold.addColorStop(1, 'rgba(244,218,148,0.82)');
      g.strokeStyle = gold; g.lineWidth = 2.6; strokePath();
    }
  }
  g.restore();
}

export function drawSweptTrail(g, trail, themeId, sx, sy) {
  if (!trail || !trail.length) return;
  g.save();
  if (themeId === 'celeste') {
    g.imageSmoothingEnabled = false;
    for (let i = 0; i < trail.length; i++) {
      const m = trail[i];
      const a = Math.max(0, 1 - m.age / 12);
      if (a <= 0.05) continue;
      const rx = Math.round(sx(m.x1) / PX) * PX;
      const ry = Math.round(sy(m.y1) / PX) * PX;
      g.fillStyle = `rgba(237,247,255,${0.5 * a})`;
      g.fillRect(rx - 3, ry - 6, 6, 12);
      if (i % 3 === 0) {
        g.fillStyle = `rgba(132,197,232,${0.65 * a})`;
        g.fillRect(rx - 3, ry - 9, 3, 3);
        g.fillRect(rx, ry + 6, 3, 3);
      }
    }
    g.restore();
    return;
  }

  g.lineCap = 'round'; g.lineJoin = 'round';
  const runs = [];
  let cur = [trail[0]];
  for (let i = 1; i < trail.length; i++) {
    if (Math.hypot(trail[i].x1 - trail[i - 1].x2, trail[i].y1 - trail[i - 1].y2) > 0.38) {
      runs.push(cur); cur = [trail[i]];
    } else cur.push(trail[i]);
  }
  runs.push(cur);

  for (const run of runs) {
    const avgAge = run.reduce((a, m) => a + m.age, 0) / run.length;
    const baseA = Math.max(0, 1 - avgAge / 14);
    if (baseA <= 0.01) continue;
    g.beginPath();
    g.moveTo(sx(run[0].x1), sy(run[0].y1));
    for (const m of run) g.lineTo(sx(m.x2), sy(m.y2));

    if (themeId === 'ori') {
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(96,240,255,${0.28 * baseA})`; g.lineWidth = 22; g.stroke();
      g.strokeStyle = `rgba(255,244,204,${0.56 * baseA})`; g.lineWidth = 6.5; g.stroke();
      g.globalCompositeOperation = 'source-over';
    } else if (themeId === 'persona') {
      g.strokeStyle = `rgba(0,229,255,${0.36 * baseA})`; g.lineWidth = 18; g.stroke();
      g.strokeStyle = `rgba(247,244,238,${0.86 * baseA})`; g.lineWidth = 10; g.stroke();
    } else {
      // GRIS translucent watercolor-sheen wet-ice ribbon.
      g.strokeStyle = `rgba(148,196,216,${0.26 * baseA})`; g.lineWidth = 22; g.stroke();
      g.strokeStyle = `rgba(255,252,244,${0.66 * baseA})`; g.lineWidth = 9; g.stroke();
      g.strokeStyle = `rgba(226,192,120,${0.48 * baseA})`; g.lineWidth = 2.4; g.stroke();
    }
  }
  g.restore();
}

export function drawImpactsAndParticles(g, st, themeId, sx, sy) {
  for (const imp of st.impacts || []) {
    const p = Math.max(0, Math.min(1, imp.age / imp.life));
    const ease = 1 - Math.pow(1 - p, 3);
    const alpha = Math.max(0, 1 - p);
    const ix = sx(imp.x), iy = sy(imp.y);
    const rad = 14 + ease * (48 + imp.strength * 28);

    g.save();
    if (themeId === 'persona') {
      // Spider-Verse CMYK chromatic-split glitch rings + bold starburst + BAM!
      g.globalAlpha = alpha;
      g.strokeStyle = '#00e5ff'; g.lineWidth = 5;
      g.beginPath(); g.arc(ix - 5, iy - 3, rad * 1.05, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#e60023'; g.lineWidth = 5;
      g.beginPath(); g.arc(ix + 5, iy + 3, rad, 0, Math.PI * 2); g.stroke();
      g.translate(ix, iy);
      g.beginPath();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const rr = i % 2 === 0 ? rad * 0.92 : rad * 0.44;
        if (i === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath();
      g.fillStyle = '#ffd400'; g.fill();
      g.strokeStyle = '#0c0c10'; g.lineWidth = 3; g.stroke();
      // Ransom-note style BAM! above blast.
      g.save(); g.translate(0, -rad * 0.92 - 12); g.rotate(-0.12);
      g.fillStyle = '#0c0c10'; g.fillRect(-34, -14, 72, 30);
      g.fillStyle = '#e60023'; g.fillRect(-38, -18, 72, 30);
      g.strokeStyle = '#0c0c10'; g.lineWidth = 2.6; g.strokeRect(-38, -18, 72, 30);
      g.fillStyle = '#ffd400';
      g.font = 'italic 900 20px "Impact", "Arial Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('BAM!', -2, -2);
      g.restore();
    } else if (themeId === 'ori') {
      g.globalCompositeOperation = 'lighter';
      const nova = g.createRadialGradient(ix, iy, 2, ix, iy, rad * 1.1);
      nova.addColorStop(0, `rgba(255,252,232,${alpha})`);
      nova.addColorStop(0.4, `rgba(116,248,255,${alpha * 0.65})`);
      nova.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = nova; g.beginPath(); g.arc(ix, iy, rad * 1.1, 0, Math.PI * 2); g.fill();
      g.strokeStyle = `rgba(255,226,130,${alpha})`; g.lineWidth = 2.5;
      g.beginPath(); g.arc(ix, iy, rad, 0, Math.PI * 2); g.stroke();
    } else if (themeId === 'celeste') {
      const rPx = Math.round(rad / PX) * PX;
      g.strokeStyle = `rgba(255,174,66,${alpha})`; g.lineWidth = PX;
      g.strokeRect(Math.round(ix / PX) * PX - rPx, Math.round(iy / PX) * PX - rPx, rPx * 2, rPx * 2);
    } else {
      // GRIS concentric watercolor ink ripple!
      g.strokeStyle = `rgba(201,123,99,${alpha * 0.8})`; g.lineWidth = 2.8;
      g.beginPath(); g.arc(ix, iy, rad, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = `rgba(226,192,120,${alpha * 0.9})`; g.lineWidth = 1.6;
      g.beginPath(); g.arc(ix, iy, rad * 0.66, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  }

  for (const pt of st.particles || []) {
    const a = Math.max(0, 1 - pt.age / pt.life);
    const px = sx(pt.x), py = sy(pt.y);
    if (themeId === 'celeste') {
      g.fillStyle = pt.tint === 'spark' ? `rgba(255,174,66,${a})` : `rgba(237,247,255,${a})`;
      g.fillRect(Math.round(px / PX) * PX, Math.round(py / PX) * PX, PX, PX);
    } else if (themeId === 'persona') {
      g.fillStyle = pt.tint === 'spark' ? `rgba(255,212,0,${a})` : `rgba(247,244,238,${a})`;
      g.strokeStyle = `rgba(12,12,16,${a})`; g.lineWidth = 1.4;
      g.beginPath(); g.arc(px, py, pt.r + 0.8, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (themeId === 'ori') {
      g.fillStyle = pt.tint === 'spark' ? `rgba(255,226,130,${a})` : `rgba(140,250,255,${a})`;
      g.beginPath(); g.arc(px, py, pt.r, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = pt.tint === 'spark' ? `rgba(226,192,120,${a})` : `rgba(255,250,242,${a * 0.9})`;
      g.beginPath(); g.arc(px, py, pt.r, 0, Math.PI * 2); g.fill();
    }
  }
}

export function drawVictoryBeams(g, st, themeId, sx, sy) {
  if (st.phase !== 'scored' || !st.result || st.result.team < 0) return;
  const counting = st.result.counting || [];
  g.save();
  for (const id of counting) {
    const stone = st.stones.find((s) => s.id === id);
    if (!stone) continue;
    const x = sx(stone.x), y = sy(stone.y);
    if (themeId === 'celeste') {
      g.imageSmoothingEnabled = false;
      const rx = Math.round(x / PX) * PX;
      g.fillStyle = 'rgba(255,212,96,0.16)';
      g.fillRect(rx - 9, 96, 18, y - 96);
      // Rising pixel sparkles.
      for (let i = 0; i < 4; i++) {
        const syOff = ((st.time * 40 + i * 38) % 120);
        g.fillStyle = i % 2 === 0 ? '#ffe680' : '#ffffff';
        g.fillRect(rx + (i % 2 === 0 ? -9 : 6), Math.round((y - 16 - syOff) / PX) * PX, PX, PX);
      }
    } else {
      const grad = g.createLinearGradient(0, y, 0, y - 160);
      grad.addColorStop(0, 'rgba(255,220,120,0.34)');
      grad.addColorStop(1, 'rgba(255,220,120,0)');
      g.fillStyle = grad;
      g.fillRect(x - 16, y - 160, 32, 160);
    }
  }
  g.restore();
}
