// Button & Broom — game flow: title, aim, charge, deliver, sweep, score.
// You are red and hold the hammer (last stone); the rival skip throws first
// and rehearses every shot with the same physics you face.

import { SHEET, POWER, STONES_PER_TEAM, TEAMS, VIEW } from './config.js';
import { makeStone, deliver, stepPhysics, anyMoving, settle, countingNow, cloneStones, speedOf } from './physics.js';
import { chooseShot } from './ai.js';
import { draw, wx, wy } from './render.js';
import { stageShot } from './shots.js';
import { initAudio, setRumble, clack, sweepSwish, release, uiClick, fanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width; canvas.height = VIEW.height;

function fit() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW.height * scale) / 2}px`;
}
addEventListener('resize', fit); fit();

const st = {
  phase: 'title', stones: [], turn: 1, thrown: [0, 0], hammer: 0,
  end: 1, total: [0, 0], counting: { team: -1, points: 0, counting: [] },
  aimAngle: 0, spin: 1, powerShown: 0, drawMark: (POWER.draw - POWER.min) / (POWER.max - POWER.min),
  message: 'Welcome to the rink.', hint: '', guide: null, trail: [], particles: [],
  sweeping: false, running: null, time: 0, result: null, aiCall: '',
};
let chargeStart = 0;
let aiTimer = 0;
let aiPlan = null;
let deliveredStone = null;
let touched = false;
let sweepSoundAt = 0;
let preShot = null; // free-guard-zone snapshot taken at delivery
let mouse = { x: VIEW.width * 0.8, y: VIEW.height / 2, down: false };
let keys = new Set();

function say(message, hint = '') {
  st.message = message; st.hint = hint;
  status.textContent = message;
}

function resetMatch() {
  st.stones = []; st.thrown = [0, 0]; st.total = [0, 0];
  st.end = 1; st.hammer = 0; st.result = null; st.trail = [];
  st.counting = { team: -1, points: 0, counting: [] };
  startTurn();
}

function startTurn() {
  st.running = null; st.sweeping = false; st.powerShown = 0; st.guide = null;
  const totalThrown = st.thrown[0] + st.thrown[1];
  if (totalThrown >= STONES_PER_TEAM * 2) return finishEnd();
  // Hammer team throws last, so the other team opens the end.
  st.turn = totalThrown % 2 === 0 ? 1 - st.hammer : st.hammer;
  if (st.turn === 0) {
    st.phase = 'aim';
    const stone = makeStone(0, SHEET.hackX, 0);
    st.stones.push(stone); deliveredStone = stone;
    say(`Your stone ${st.thrown[0] + 1} of ${STONES_PER_TEAM}. Aim at the house.`,
      'Mouse aims · hold to charge weight · Q/E handle · release to deliver');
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
  // Free guard zone: among the first five stones, an opponent guard in the
  // zone may not be removed; if it is, stones are restored and the
  // delivered stone is taken out of play.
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
  for (const p of st.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 2.2 * dt;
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
    // Show the rival's intended line briefly before it delivers.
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
    for (const e of events) {
      touched = true;
      clack(e.strength);
      for (let i = 0; i < 10; i++) {
        st.particles.push({
          x: e.x, y: e.y, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6,
          age: 0, life: 0.5 + Math.random() * 0.4, r: 1.5 + Math.random() * 2,
        });
      }
    }
    if (st.sweeping && before) {
      st.trail.push({ x1: before.x + 0.25, y1: before.y, x2: st.running.x + 0.25, y2: st.running.y, age: 0 });
      if (st.time > sweepSoundAt) { sweepSwish(); sweepSoundAt = st.time + 0.32; }
      for (let i = 0; i < 2; i++) {
        st.particles.push({
          x: st.running.x + 0.3, y: st.running.y + (Math.random() - 0.5) * 0.4,
          vx: 0.4 + Math.random() * 0.5, vy: (Math.random() - 0.5) * 0.8,
          age: 0, life: 0.45, r: 1.4 + Math.random() * 1.8,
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
            const before = preShot.positions.get(stone.id);
            if (before) { stone.x = before.x; stone.y = before.y; stone.out = before.out; }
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
  if (st.phase === 'aim') {
    st.phase = 'charging';
    chargeStart = performance.now();
  }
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
  const p = toLogical(e); mouse.x = p.x; mouse.y = p.y; mouse.down = true;
  press();
});
addEventListener('pointerup', () => { mouse.down = false; releasePress(); });
addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys.add(key);
  if (key === 'q') st.spin = -1;
  if (key === 'e') st.spin = 1;
  if (key === 'w') st.spin = 0;
  if (key === ' ') {
    e.preventDefault();
    if (!e.repeat) press();
  }
});
addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keys.delete(key);
  if (key === ' ') releasePress();
});

// Screenshot scenes (?shot=cover|play|score) stage a real mid-end position.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, st, { makeStone, countingNow, predictedPath });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else st.time += dt;
  draw(ctx, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
