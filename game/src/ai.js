// The rival skip: it does not cheat with hidden information, it rehearses.
// For each candidate delivery (aim point, weight, handle) it clones the
// stones, runs the same physics the player faces, and grades the result:
// counting stones are gold, guards are silver, hogging is a disaster.
// A little human wobble is added to the chosen shot so it can be beaten.

import { SHEET, POWER, STONE } from './config.js';
import { cloneStones, deliver, stepPhysics, anyMoving, settle, scoreEnd, distToButton, inHouse } from './physics.js';

function grade(stones, team) {
  const foe = 1 - team;
  const score = scoreEnd(stones);
  let value = 0;
  if (score.team === team) value += 3 + score.points * 2.2;
  if (score.team === foe) value -= 3 + score.points * 2.2;
  for (const s of stones) {
    if (s.out) continue;
    const d = distToButton(s);
    if (inHouse(s)) value += (s.team === team ? 1 : -1) * Math.max(0, 1.6 - d) * 0.9;
    // A guard in front of the house protects what is behind it.
    const guarding = s.x > SHEET.hogX && s.x < SHEET.teeX - SHEET.houseR[0]
      && Math.abs(s.y) < 1.1;
    if (guarding) value += s.team === team ? 0.55 : -0.55;
    if (s.x < SHEET.hogX) value += s.team === team ? -0.4 : 0.2;
  }
  return value;
}

function simulate(stones, team, angle, power, spin) {
  const sim = cloneStones(stones);
  const shot = { id: -1, team, x: 0, y: 0, vx: 0, vy: 0, spin: 0, angle: 0, moving: false, out: false, swept: 0, sweepable: true };
  sim.push(shot);
  deliver(shot, angle, power, spin);
  let touched = false;
  for (let t = 0; t < 16 && anyMoving(sim); t += 1 / 60) {
    const events = stepPhysics(sim, 1 / 60, false);
    if (events.length) touched = true;
  }
  settle(sim, shot, touched);
  return grade(sim, team);
}

/**
 * Pick a delivery for `team`. `stonesLeft` counts this team's remaining
 * stones including this one; late in the end it plays more aggressively.
 * Returns { angle, power, spin, call } where call names the shot for the HUD.
 */
export function chooseShot(stones, team, stonesLeft, rng = Math.random) {
  const score = scoreEnd(stones);
  const foeCounting = score.team === 1 - team;
  const targets = [];
  // Draws to different depths of the house.
  for (const tx of [SHEET.teeX - 0.9, SHEET.teeX - 0.35, SHEET.teeX + 0.25, SHEET.teeX + 0.8]) {
    for (const ty of [-0.55, 0, 0.55]) targets.push({ x: tx, y: ty, kind: 'draw' });
  }
  // Guards on the centre line and corners.
  targets.push({ x: SHEET.teeX - 2.6, y: 0, kind: 'guard' });
  targets.push({ x: SHEET.teeX - 2.2, y: -0.9, kind: 'guard' });
  targets.push({ x: SHEET.teeX - 2.2, y: 0.9, kind: 'guard' });
  // Takeouts on the opponent's best stones, and freezes onto our own.
  const foeStones = stones.filter((s) => !s.out && s.team !== team && inHouse(s))
    .sort((a, b) => distToButton(a) - distToButton(b)).slice(0, 3);
  for (const s of foeStones) targets.push({ x: s.x, y: s.y, kind: 'takeout', stone: s });
  const ownBest = stones.filter((s) => !s.out && s.team === team && inHouse(s))
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  if (ownBest) targets.push({ x: ownBest.x - STONE.radius * 2.1, y: ownBest.y, kind: 'freeze' });

  let best = null;
  for (const target of targets) {
    for (const spin of [-1, 0, 1]) {
      // Aim off by the expected curl so the stone bends onto the target.
      const curlDrift = spin * 0.42;
      const aimY = target.y - curlDrift;
      const angle = Math.atan2(aimY, target.x - SHEET.hackX);
      const dist = Math.hypot(target.x - SHEET.hackX, target.y);
      const drawPower = Math.sqrt(2 * STONE.friction * dist);
      const weights = target.kind === 'takeout'
        ? [drawPower * 1.05, drawPower * 1.14, drawPower * 1.26]
        : [drawPower * 0.97, drawPower * 1.02, drawPower * 1.08];
      for (const power of weights) {
        if (power > POWER.max) continue;
        let value = simulate(stones, team, angle, power, spin) + rng() * 0.22;
        // Shot-calling taste: protect a lead late, chase when behind.
        if (target.kind === 'guard' && score.team === team && stonesLeft <= 3) value += 0.5;
        if (target.kind === 'takeout' && foeCounting) value += 0.4;
        // Early stones build the end; peeling everything is poor curling
        // (and the free-guard-zone rule protects guards anyway).
        if (target.kind === 'takeout' && stonesLeft > 5) value -= 1.6;
        if (target.kind === 'guard' && stonesLeft > 5) value += 0.45;
        if (target.kind === 'draw' && !foeCounting && stonesLeft > 2) value += 0.25;
        if (!best || value > best.value) best = { angle, power, spin, kind: target.kind, value };
      }
    }
  }
  // Human wobble: good, not perfect.
  const wobble = 0.55 + rng() * 0.5;
  best.angle += (rng() - 0.5) * 0.006 * wobble;
  best.power *= 1 + (rng() - 0.5) * 0.022 * wobble;
  const call = {
    draw: 'draw to the house', guard: 'guard out front',
    takeout: 'takeout!', freeze: 'freeze onto it',
  }[best.kind];
  return { ...best, call };
}
