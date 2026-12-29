// Button & Broom — game flow: title, aim, charge, deliver, sweep, score.
// You are red and hold the hammer (last stone); the rival skip throws first
// and rehearses every shot with the same physics you face.

import { SHEET, POWER, STONES_PER_TEAM, TEAMS, VIEW } from './config.js';
import { makeStone, deliver, stepPhysics, anyMoving, settle, countingNow, cloneStones, speedOf } from './physics.js';
import { chooseShot } from './ai.js';
import { draw, wx, wy, getThemeSwatchHit, resetRenderCaches } from './render.js';
import { stageShot } from './shots.js';
import { THEME_ORDER, loadAssets } from './themes.js';
import { initAudio, setRumble, clack, sweepSwish, release, uiClick, fanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let dpr = Math.min(2, window.devicePixelRatio || 1);

function fit() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW.height * scale) / 2}px`;
}
addEventListener('resize', fit); fit();
loadAssets(() => resetRenderCaches());

const st = {
  phase: 'title', stones: [], turn: 1, thrown: [0, 0], hammer: 0,
  end: 1, total: [0, 0], counting: { team: -1, points: 0, counting: [] },
  aimAngle: 0, spin: 1, powerShown: 0, drawMark: (POWER.draw - POWER.min) / (POWER.max - POWER.min),
  message: 'Welcome to the rink.', hint: '', guide: null, trail: [], particles: [],
  impacts: [], releases: [], motionTrail: [], shake: 0, themeLock: null,
  sweeping: false, running: null, time: 0, result: null, aiCall: '',
};
let chargeStart = 0;
let aiTimer = 0;
let aiPlan = null;
let deliveredStone = null;
let touched = false;
let sweepSoundAt = 0;
let trailTick = 0;
let preShot = null;
let mouse = { x: VIEW.width * 0.8, y: VIEW.height / 2, down: false };
let keys = new Set();

function say(message, hint = '') {
  st.message = message; st.hint = hint;
  status.textContent = message;
}

function resetMatch() {
  st.stones = []; st.thrown = [0, 0]; st.total = [0, 0];
  st.end = 1; st.hammer = 0; st.result = null; st.trail = [];
  st.particles = []; st.impacts = []; st.releases = []; st.motionTrail = []; st.shake = 0;
  st.counting = { team: -1, points: 0, counting: [] };
  startTurn();
}

function startTurn() {
  st.running = null; st.sweeping = false; st.powerShown = 0; st.guide = null;
  const totalThrown = st.thrown[0] + st.thrown[1];
  if (totalThrown >= STONES_PER_TEAM * 2) return finishEnd();
  st.turn = totalThrown % 2 === 0 ? 1 - st.hammer : st.hammer;
  if (st.turn === 0) {
    st.phase = 'aim';
    const stone = makeStone(0, SHEET.hackX, 0);
    st.stones.push(stone); deliveredStone = stone;
    say(`Your stone ${st.thrown[0] + 1} of ${STONES_PER_TEAM}. Aim at the house.`,
      'Mouse aims · hold for weight · Q/E curl · 1-4 style');
  } else {
    st.phase = 'ai';
    aiTimer = 0;
    aiPlan = chooseShot(st.stones, 1, STONES_PER_TEAM - st.thrown[1]);
    st.aiCall = aiPlan.call;
    say(`Rival skip calls: ${aiPlan.call}.`, 'Watch the line — you will answer with the hammer.');
  }
}

function inFreeGuardZone(s) {
  return !s.out && s.x > SHEET.hogX && s.x < SHEET.teeX
    && Math.hypot(s.x - SHEET.teeX, s.y) > SHEET.houseR[0];
}

function throwStone(team, angle, power, spin) {
  const thrownBefore = st.thrown[0] + st.thrown[1];
  preShot = thrownBefore < 5 ? {
    guards: st.stones.filter((x) => x.team !== team && inFreeGuardZone(x)).map((x) => x.id),
    positions: new Map(st.stones.map((x) => [x.id, { x: x.x, y: x.y, out: x.out }])),
  } : null;
  let stone = deliveredStone;
  if (team === 1) { stone = makeStone(1, SHEET.hackX, 0); st.stones.push(stone); }
  stone.sweepable = true;
  deliver(stone, angle, power, spin);
  deliveredStone = stone;
  st.running = stone;
  st.thrown[team]++;
  st.phase = 'sliding';
  st.guide = null;
  touched = false;
  release();

  // Trigger directional release launch burst VFX at the hack!
  st.releases.push({ x: SHEET.hackX, y: 0, angle, power, team, age: 0, life: 0.65 });
  for (let i = 0; i < 16; i++) {
    const a = angle + (Math.random() - 0.5) * 0.9;
    const spd = 1.2 + Math.random() * 2.4;
    st.particles.push({
      x: SHEET.hackX + Math.cos(angle) * 0.15,
      y: Math.sin(angle) * 0.15,
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
      age: 0, life: 0.35 + Math.random() * 0.3,
      r: 1.2 + Math.random() * 2.2,
      tint: i % 2 === 0 ? 'spark' : 'ice',
    });
  }

  say(team === 0 ? 'Away! Sweep to carry it farther.' : `Rival delivers — ${st.aiCall}.`,
    team === 0 ? 'Hold mouse or SPACE to sweep: farther and straighter.' : '');
}

function finishEnd() {
  st.counting = countingNow(st.stones);
  st.result = st.counting;
  if (st.result.team >= 0) st.total[st.result.team] += st.result.points;
  st.phase = 'scored';
  st.running = null; st.sweeping = false;
  fanfare(st.result.team === 0);
  say(st.result.team < 0 ? 'Blank end.' : `${TEAMS[st.result.team].name} scores ${st.result.points}.`,
    'Click for a rematch.');
}

function predictedPath(angle, power, spin) {
  const sim = cloneStones(st.stones.filter((s) => s !== deliveredStone));
  const ghost = makeStone(0, SHEET.hackX, 0);
  ghost.sweepable = true;
  sim.push(ghost);
  deliver(ghost, angle, power, spin);
  const points = [];
  for (let t = 0; t < 14 && anyMoving(sim); t += 1 / 30) {
    stepPhysics(sim, 1 / 30, false);
    points.push({ x: ghost.x, y: ghost.y });
    if (ghost.out) break;
  }
  return points;
}

function update(dt) {
  st.time += dt;
  for (const mark of st.trail) mark.age += dt;
  st.trail = st.trail.filter((m) => m.age < 14);
  for (const imp of st.impacts) imp.age += dt;
  st.impacts = st.impacts.filter((imp) => imp.age < imp.life);
  for (const rb of st.releases) rb.age += dt;
  st.releases = st.releases.filter((rb) => rb.age < rb.life);
  for (const mt of st.motionTrail) mt.age += dt;
  st.motionTrail = st.motionTrail.filter((mt) => mt.age < mt.life);
  st.shake = Math.max(0, st.shake - dt * 3.4);

  const drag = Math.pow(0.92, dt * 60);
  for (const p of st.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag;
  }
  st.particles = st.particles.filter((p) => p.age < p.life);

  if (st.phase === 'aim' || st.phase === 'charging') {
    const targetX = Math.max(wx(mouse.x), SHEET.hackX + 2);
    st.aimAngle = Math.atan2(wy(mouse.y), targetX - SHEET.hackX);
    st.aimAngle = Math.max(-0.16, Math.min(0.16, st.aimAngle));
    if (keys.has('arrowleft')) st.aimAngle -= dt * 0.05;
    if (keys.has('arrowright')) st.aimAngle += dt * 0.05;
    if (st.phase === 'charging') {
      const held = (performance.now() - chargeStart) / 1000;
      st.powerShown = Math.min(1, held / 1.5);
    } else {
      st.powerShown = 0;
    }
    const power = POWER.min + (POWER.max - POWER.min) * Math.max(st.powerShown, st.drawMark);
    st.guide = predictedPath(st.aimAngle, power, st.spin);
  }

  if (st.phase === 'ai') {
    aiTimer += dt;
    st.spin = aiPlan.spin;
    st.powerShown = (aiPlan.power - POWER.min) / (POWER.max - POWER.min);
    if (!st.guide) st.guide = predictedPath(aiPlan.angle, aiPlan.power, aiPlan.spin);
    if (aiTimer > 1.15) throwStone(1, aiPlan.angle, aiPlan.power, aiPlan.spin);
  }

  if (st.phase === 'sliding') {
    const wantSweep = st.running && st.running.team === 0
      ? (mouse.down || keys.has(' '))
      : st.running && speedOf(st.running) > 1.6 && st.running.x > SHEET.hogX;
    st.sweeping = Boolean(wantSweep && st.running && st.running.moving);
    const before = st.running ? { x: st.running.x, y: st.running.y } : null;
    const events = stepPhysics(st.stones, dt, st.sweeping);

    // Record kinetic glide trails / afterimages for every moving stone!
    trailTick += dt;
    if (trailTick >= 0.025) {
      trailTick = 0;
      for (const s of st.stones) {
        if (s.out || !s.moving) continue;
        const spd = speedOf(s);
        if (spd > 0.75) {
          st.motionTrail.push({ id: s.id, x: s.x, y: s.y, team: s.team, speed: spd, age: 0, life: 0.45 });
        }
      }
    }

    for (const e of events) {
      touched = true;
      clack(e.strength);
      st.impacts.push({ x: e.x, y: e.y, strength: e.strength, age: 0, life: 0.45 });
      st.shake = Math.min(1, st.shake + e.strength * 0.65);
      const count = 12 + Math.round(e.strength * 10);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (0.7 + Math.random() * 2.2) * (0.6 + e.strength * 0.7);
        st.particles.push({
          x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
          age: 0, life: 0.35 + Math.random() * 0.42, r: 1.1 + Math.random() * 2.3,
          tint: i % 3 === 0 ? 'spark' : 'ice',
        });
      }
    }
    if (st.sweeping && before) {
      const dir = Math.atan2(st.running.vy, st.running.vx);
      const lead = 0.44;
      st.trail.push({
        x1: before.x + Math.cos(dir) * lead, y1: before.y + Math.sin(dir) * lead,
        x2: st.running.x + Math.cos(dir) * lead, y2: st.running.y + Math.sin(dir) * lead,
        age: 0, dir,
      });
      if (st.time > sweepSoundAt) { sweepSwish(); sweepSoundAt = st.time + 0.3; }
      const perp = dir + Math.PI / 2;
      for (let i = 0; i < 3; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const spread = (Math.random() - 0.5) * 0.38;
        const fan = perp * side + (Math.random() - 0.5) * 0.65;
        const spd = 0.35 + Math.random() * 0.75;
        st.particles.push({
          x: st.running.x + Math.cos(dir) * (0.34 + Math.random() * 0.14) + Math.cos(perp) * spread,
          y: st.running.y + Math.sin(dir) * (0.34 + Math.random() * 0.14) + Math.sin(perp) * spread,
          vx: Math.cos(fan) * spd * 0.8 + Math.cos(dir) * 0.25,
          vy: Math.sin(fan) * spd * 0.8 + Math.sin(dir) * 0.25,
          age: 0, life: 0.32 + Math.random() * 0.26, r: 0.9 + Math.random() * 1.5, tint: 'frost',
        });
      }
    }
    setRumble(st.running ? speedOf(st.running) : 0, st.sweeping);
    if (!anyMoving(st.stones)) {
      setRumble(0, false);
      let note = settle(st.stones, deliveredStone, touched);
      if (preShot && preShot.guards.length) {
        const violated = preShot.guards.some((id) => {
          const guard = st.stones.find((x) => x.id === id);
          return guard && !inFreeGuardZone(guard);
        });
        if (violated) {
          for (const stone of st.stones) {
            const prev = preShot.positions.get(stone.id);
            if (prev) { stone.x = prev.x; stone.y = prev.y; stone.out = prev.out; }
            stone.vx = 0; stone.vy = 0; stone.moving = false;
          }
          deliveredStone.out = true;
          note = 'freeguard';
        }
      }
      preShot = null;
      st.counting = countingNow(st.stones);
      if (note === 'hogged') say('Hogged! That stone never crossed the hog line.', 'It is removed from play.');
      if (note === 'freeguard') say('Free guard zone! That guard was protected.', 'Stones restored; the delivered stone is removed.');
      st.sweeping = false;
      setTimeout(startTurn, note ? 900 : 350);
      st.phase = 'settling';
    }
  }
}

function press() {
  initAudio();
  if (st.phase === 'title') { uiClick(); resetMatch(); return; }
  if (st.phase === 'scored') { uiClick(); resetMatch(); return; }
  if (st.phase === 'aim') { st.phase = 'charging'; chargeStart = performance.now(); }
}

function releasePress() {
  if (st.phase !== 'charging') return;
  const power = POWER.min + (POWER.max - POWER.min) * st.powerShown;
  throwStone(0, st.aimAngle, power, st.spin);
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW.width,
    y: (event.clientY - rect.top) / rect.height * VIEW.height,
  };
}

canvas.addEventListener('pointermove', (e) => { const p = toLogical(e); mouse.x = p.x; mouse.y = p.y; });
canvas.addEventListener('pointerdown', (e) => {
  const p = toLogical(e); mouse.x = p.x; mouse.y = p.y;
  const hit = getThemeSwatchHit(p.x, p.y);
  if (hit !== undefined) { initAudio(); uiClick(); st.themeLock = hit === 'auto' ? null : hit; return; }
  mouse.down = true;
  press();
});
addEventListener('pointerup', () => { mouse.down = false; releasePress(); });
addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys.add(key);
  if (key === 'q') st.spin = -1;
  if (key === 'e') st.spin = 1;
  if (key === 'w') st.spin = 0;
  if (key === '1') { st.themeLock = 'gris'; uiClick(); }
  if (key === '2') { st.themeLock = 'ori'; uiClick(); }
  if (key === '3') { st.themeLock = 'persona'; uiClick(); }
  if (key === '4') { st.themeLock = 'celeste'; uiClick(); }
  if (key === '0') { st.themeLock = null; uiClick(); }
  if (key === 't') {
    const idx = st.themeLock ? THEME_ORDER.indexOf(st.themeLock) : -1;
    st.themeLock = idx === THEME_ORDER.length - 1 ? null : THEME_ORDER[idx + 1];
    uiClick();
  }
  if (key === ' ') { e.preventDefault(); if (!e.repeat) press(); }
});
addEventListener('keyup', (e) => { const key = e.key.toLowerCase(); keys.delete(key); if (key === ' ') releasePress(); });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const forcedTheme = params.get('theme');
if (shot) stageShot(shot, st, { makeStone, countingNow, predictedPath });
if (forcedTheme === 'auto') st.themeLock = null;
else if (forcedTheme && THEME_ORDER.includes(forcedTheme)) st.themeLock = forcedTheme;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else st.time += dt;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!shot && st.shake > 0.004) {
    const mag = st.shake * 4.5;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  draw(ctx, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
