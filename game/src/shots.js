// Screenshot scenes (?shot=cover|play|impact|score): each showcases a
// masterwork indie art style AND rich active throw / charge / impact / victory VFX!

import { SHEET, POWER } from './config.js';

function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function place(makeStone, stones, team, x, y, angle) {
  const s = makeStone(team, x, y); s.angle = angle; stones.push(s); return s;
}

function midEnd(makeStone) {
  const stones = [];
  place(makeStone, stones, 1, SHEET.teeX - 2.75, 0.14, 0.55);
  place(makeStone, stones, 0, SHEET.teeX - 2.28, -0.92, 2.15);
  place(makeStone, stones, 1, SHEET.teeX - 0.92, 0.68, 1.05);
  place(makeStone, stones, 0, SHEET.teeX - 0.30, -0.32, 2.85);
  place(makeStone, stones, 1, SHEET.teeX + 0.74, 0.54, 0.25);
  place(makeStone, stones, 0, SHEET.teeX + 0.16, 0.10, 1.65);
  place(makeStone, stones, 1, SHEET.teeX - 1.52, -1.26, 2.55);
  place(makeStone, stones, 0, SHEET.teeX + 1.24, -0.74, 0.92);
  place(makeStone, stones, 1, SHEET.teeX - 3.65, 1.48, 1.85);
  return stones;
}

function addCurvedTrail(st, x0, y0, x1, y1, bend, count, ageBase, ageSpan) {
  let px = x0, py = y0;
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend;
    st.trail.push({ x1: px, y1: py, x2: x, y2: y, age: ageBase + (1 - t) * ageSpan, dir: Math.atan2(y - py, x - px) });
    px = x; py = y;
  }
}

function addMotionArc(st, id, team, x0, y0, x1, y1, bend, count, life = 0.5) {
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend;
    st.motionTrail.push({ id, team, x, y, speed: 3.1, age: (1 - t) * life * 0.85, life });
  }
}

export function stageShot(name, st, { makeStone, countingNow, predictedPath }) {
  const rng = createRng(name === 'impact' ? 9103 : name === 'play' ? 4217 : name === 'score' ? 7731 : 2026);
  st.end = 1; st.hammer = 0; st.total = [0, 0];
  st.thrown = [5, 6];
  st.stones = midEnd(makeStone);
  st.counting = countingNow(st.stones);
  st.trail = []; st.particles = []; st.impacts = []; st.releases = []; st.motionTrail = [];
  st.shake = 0; st.time = 1.4; st.guide = null; st.running = null; st.sweeping = false;

  if (name === 'score') {
    // 4-score.jpg: Celeste Summit 16-bit Bayer-dithered pixel art + victory beams!
    st.themeLock = 'celeste';
    st.thrown = [8, 8];
    addCurvedTrail(st, SHEET.hogX + 0.5, -0.58, SHEET.teeX - 1.2, -0.25, -0.28, 30, 5.2, 3.8);
    st.result = st.counting;
    if (st.result.team >= 0) st.total[st.result.team] = st.result.points;
    st.phase = 'scored'; st.turn = 0; st.spin = 1;
    st.message = 'The end is scored.'; st.hint = 'Closest stone to the button counts.';
    st.powerShown = 0;
    return;
  }

  if (name === 'play') {
    // 2-aim.jpg: Ori twilight glade + swirling Charge Vortex at the hack!
    st.themeLock = 'ori';
    addCurvedTrail(st, SHEET.hogX + 0.8, 0.72, SHEET.teeX - 2.3, 0.34, 0.22, 28, 5.0, 3.4);
    place(makeStone, st.stones, 0, SHEET.hackX, 0, 0.42);
    st.turn = 0; st.phase = 'charging'; st.spin = 1; st.aimAngle = -0.048;
    st.powerShown = 0.54;
    const pwr = POWER.min + (POWER.max - POWER.min) * st.powerShown;
    st.guide = predictedPath(-0.048, pwr, 1);
    st.message = 'Your stone 6 of 8. Aim at the house.';
    st.hint = 'Mouse aims · hold for weight · Q/E curl · release to throw';
    return;
  }

  if (name === 'impact') {
    // 3-takeout.jpg: Persona 5 / Spider-Verse CMYK speed ribbon + launch burst + BAM!
    st.themeLock = 'persona';
    st.stones = [];
    place(makeStone, st.stones, 1, SHEET.teeX - 2.75, 0.65, 0.8);
    place(makeStone, st.stones, 0, SHEET.teeX - 2.1, -1.15, 2.2);
    place(makeStone, st.stones, 0, SHEET.teeX + 0.08, -0.06, 1.4);
    place(makeStone, st.stones, 1, SHEET.teeX + 0.72, 0.68, 0.3);
    place(makeStone, st.stones, 0, SHEET.teeX + 1.08, -0.62, 2.9);
    place(makeStone, st.stones, 1, SHEET.teeX - 1.38, -0.95, 1.9);
    place(makeStone, st.stones, 0, SHEET.teeX + 0.52, -0.92, 0.7);
    place(makeStone, st.stones, 1, SHEET.teeX + 1.32, 0.14, 1.4);
    const target = place(makeStone, st.stones, 1, SHEET.teeX - 0.56, 0.14, 0.5);
    const striker = place(makeStone, st.stones, 0, SHEET.teeX - 0.94, 0.08, 2.35);
    striker.moving = true; striker.vx = 3.5; striker.vy = 0.28;
    target.moving = true; target.vx = 2.9; target.vy = 0.72;
    const hitX = (striker.x + target.x) / 2, hitY = (striker.y + target.y) / 2;
    st.counting = countingNow(st.stones);
    st.thrown = [6, 6]; st.turn = 0; st.phase = 'sliding'; st.spin = -1;
    st.powerShown = 0.84; st.running = striker; st.sweeping = false;
    // Hack launch echo + full CMYK chromatic-split kinetic glide ribbon!
    st.releases.push({ x: SHEET.hackX, y: 0, angle: 0.005, power: 5.0, team: 0, age: 0.22, life: 0.65 });
    addMotionArc(st, striker.id, 0, SHEET.hackX + 0.3, 0, striker.x, striker.y, -0.18, 28, 0.55);
    addCurvedTrail(st, SHEET.hogX + 0.5, -0.22, striker.x - 0.12, striker.y - 0.01, -0.14, 34, 0.2, 3.0);
    st.impacts.push({ x: hitX, y: hitY, strength: 1.0, age: 0.06, life: 0.45 });
    for (let i = 0; i < 36; i++) {
      const a = rng() * Math.PI * 2, d = 0.06 + rng() * 0.72;
      st.particles.push({ x: hitX + Math.cos(a) * d * 0.68, y: hitY + Math.sin(a) * d * 0.68, vx: 0, vy: 0, age: rng() * 0.12, life: 0.48, r: 1.4 + rng() * 2.8, tint: i % 3 === 0 ? 'spark' : 'ice' });
    }
    st.message = 'Takeout! Granite hits granite in the rings.';
    st.hint = 'Hard weight drives their counter out of scoring position.';
    return;
  }

  // 1-cover.jpg: GRIS Watercolor — launch burst echo + flowing watercolor-gold ribbon + sweeping!
  st.themeLock = 'gris';
  const running = place(makeStone, st.stones, 0, SHEET.teeX - 3.9, -0.44, 1.15);
  running.moving = true; running.sweepable = true; running.vx = 2.95; running.vy = 0.34;
  st.running = running; st.sweeping = true; st.turn = 0; st.phase = 'sliding'; st.spin = 1;
  st.powerShown = 0.5; st.counting = countingNow(st.stones);

  st.releases.push({ x: SHEET.hackX, y: 0, angle: -0.04, power: 4.1, team: 0, age: 0.2, life: 0.65 });
  addMotionArc(st, running.id, 0, SHEET.hackX + 0.5, -0.05, running.x, running.y, -0.42, 28, 0.55);

  const dir = Math.atan2(running.vy, running.vx);
  addCurvedTrail(st, SHEET.hogX + 0.15, -0.96, running.x + Math.cos(dir) * 0.62, running.y + Math.sin(dir) * 0.62, -0.22, 44, 0.0, 4.6);
  addCurvedTrail(st, SHEET.hogX + 1.2, 1.12, SHEET.teeX - 2.9, 1.38, -0.18, 22, 7.6, 3.2);

  const perp = dir + Math.PI / 2;
  for (let i = 0; i < 30; i++) {
    const along = 0.28 + rng() * 0.42, across = (rng() - 0.5) * 0.62;
    st.particles.push({
      x: running.x + Math.cos(dir) * along + Math.cos(perp) * across,
      y: running.y + Math.sin(dir) * along + Math.sin(perp) * across,
      vx: 0, vy: 0, age: rng() * 0.24, life: 0.58, r: 0.9 + rng() * 1.7, tint: i % 4 === 0 ? 'spark' : 'frost',
    });
  }
  st.message = 'Away! Sweep to carry it farther.';
  st.hint = 'Hold mouse or SPACE to sweep: farther and straighter.';
}
