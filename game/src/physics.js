// Stone physics: pebble friction, rotational curl, sweeping and collisions.
// Pure functions over plain stone objects so the AI can simulate candidate
// shots on clones and the aim guide can preview a delivery.

import { SHEET, STONE } from './config.js';

let nextId = 1;

export function makeStone(team, x, y) {
  return {
    id: nextId++, team, x, y, vx: 0, vy: 0,
    spin: 0,          // -1 curls one way, +1 the other, 0 straight
    angle: Math.random() * Math.PI * 2, // handle orientation, purely visual
    moving: false, out: false, swept: 0,
  };
}

export function cloneStones(stones) {
  return stones.map((s) => ({ ...s }));
}

export function speedOf(s) { return Math.hypot(s.vx, s.vy); }

/** Launch a stone from the hack toward angle (radians, 0 = down the sheet). */
export function deliver(stone, angle, power, spin) {
  stone.x = SHEET.hackX; stone.y = 0;
  stone.vx = Math.cos(angle) * power;
  stone.vy = Math.sin(angle) * power;
  stone.spin = spin;
  stone.moving = true; stone.out = false; stone.swept = 0;
}

/**
 * Advance every stone by dt seconds. `sweeping` is true while the delivering
 * team brushes in front of its running stone. Returns collision events
 * [{x, y, strength}] for sound and spark effects.
 */
export function stepPhysics(stones, dt, sweeping) {
  const events = [];
  const sub = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / sub;
  for (let i = 0; i < sub; i++) {
    for (const s of stones) {
      if (!s.moving || s.out) continue;
      const sp = speedOf(s);
      if (sp <= STONE.stopSpeed) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
      const ux = s.vx / sp, uy = s.vy / sp;
      const drag = STONE.friction * (sweeping && s.sweepable ? STONE.sweepFriction : 1);
      // Curl bites hardest as the stone slows, like a real turning handle.
      const curlK = STONE.curlAccel * s.spin * Math.min(1.25, 1.6 - sp / 4.5)
        * (sweeping && s.sweepable ? STONE.sweepCurl : 1);
      s.vx += (-ux * drag - uy * curlK) * h;
      s.vy += (-uy * drag + ux * curlK) * h;
      s.x += s.vx * h;
      s.y += s.vy * h;
      s.angle += s.spin * h * (0.6 + sp * 0.25);
      if (sweeping && s.sweepable) s.swept += h;
      // Side boards: a stone that fully leaves the sheet is removed.
      if (Math.abs(s.y) > SHEET.halfWidth + STONE.radius || s.x > SHEET.length + 0.4) {
        s.out = true; s.moving = false; s.vx = 0; s.vy = 0;
      }
    }
    // Equal-mass elastic collisions with a little energy loss.
    for (let a = 0; a < stones.length; a++) {
      const A = stones[a];
      if (A.out) continue;
      for (let b = a + 1; b < stones.length; b++) {
        const B = stones[b];
        if (B.out) continue;
        const dx = B.x - A.x, dy = B.y - A.y;
        const d2 = dx * dx + dy * dy, min = STONE.radius * 2;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
        const overlap = (min - d) / 2;
        A.x -= nx * overlap; A.y -= ny * overlap;
        B.x += nx * overlap; B.y += ny * overlap;
        const rvx = B.vx - A.vx, rvy = B.vy - A.vy;
        const along = rvx * nx + rvy * ny;
        if (along >= 0) continue;
        const impulse = -(1 + STONE.restitution) * along / 2;
        A.vx -= impulse * nx; A.vy -= impulse * ny;
        B.vx += impulse * nx; B.vy += impulse * ny;
        // A struck stone picks up a whisper of the striker's rotation.
        B.spin = Math.max(-1, Math.min(1, B.spin + A.spin * 0.25));
        A.spin *= 0.6;
        A.moving = speedOf(A) > STONE.stopSpeed;
        B.moving = speedOf(B) > STONE.stopSpeed;
        events.push({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, strength: Math.min(1, -along / 2.2) });
      }
    }
  }
  return events;
}

export function anyMoving(stones) {
  return stones.some((s) => s.moving && !s.out);
}

/**
 * Housekeeping once everything stops: remove stones that never crossed the
 * hog line (unless they touched another stone, tracked by the caller via
 * `touched`), stones fully past the back line, and stones off the sheet.
 */
export function settle(stones, delivered, touched) {
  for (const s of stones) {
    if (s.out) continue;
    if (Math.abs(s.y) > SHEET.halfWidth + STONE.radius * 0.4) s.out = true;
    if (s.x - STONE.radius > SHEET.backX) s.out = true;
  }
  if (delivered && !delivered.out && !touched
      && delivered.x + STONE.radius < SHEET.hogX) {
    delivered.out = true; // hogged: never made the hog line
    return 'hogged';
  }
  return null;
}

/** Distance from a stone's centre to the button. */
export function distToButton(s) {
  return Math.hypot(s.x - SHEET.teeX, s.y);
}

export function inHouse(s) {
  return !s.out && distToButton(s) <= SHEET.houseR[0] + STONE.radius;
}

/**
 * Score an end: the team owning the stone closest to the button scores one
 * for each of its stones closer than the opponent's best. Stones outside the
 * house never count.
 */
export function scoreEnd(stones) {
  const live = stones.filter(inHouse)
    .sort((a, b) => distToButton(a) - distToButton(b));
  if (!live.length) return { team: -1, points: 0, counting: [] };
  const winner = live[0].team;
  const counting = [];
  for (const s of live) {
    if (s.team !== winner) break;
    counting.push(s.id);
  }
  return { team: winner, points: counting.length, counting };
}

/** Who is counting right now, for the live scoreboard (same rule, mid-end). */
export function countingNow(stones) {
  return scoreEnd(stones);
}
