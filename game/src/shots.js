// Screenshot scenes (?shot=cover|play|score): a real mid-end position staged
// stone by stone — guards, stones in the house, one running stone with its
// brush trail — so the cover shows the game as it actually plays.

import { SHEET } from './config.js';

function place(makeStone, stones, team, x, y, angle) {
  const s = makeStone(team, x, y);
  s.angle = angle;
  stones.push(s);
  return s;
}

function midEnd(st, makeStone) {
  const stones = [];
  // Guards and stones in the house, both colours, red counting one.
  place(makeStone, stones, 1, SHEET.teeX - 2.7, 0.12, 0.6);   // centre guard
  place(makeStone, stones, 0, SHEET.teeX - 2.25, -0.85, 2.2); // corner guard
  place(makeStone, stones, 1, SHEET.teeX - 0.95, 0.62, 1.1);
  place(makeStone, stones, 0, SHEET.teeX - 0.28, -0.34, 2.9);
  place(makeStone, stones, 1, SHEET.teeX + 0.72, 0.48, 0.2);
  place(makeStone, stones, 0, SHEET.teeX + 0.18, 0.1, 1.7);   // shot stone, near button
  place(makeStone, stones, 1, SHEET.teeX - 1.55, -1.25, 2.6);
  place(makeStone, stones, 0, SHEET.teeX + 1.25, -0.72, 0.9);
  place(makeStone, stones, 1, SHEET.teeX - 3.6, 1.5, 1.9);
  return stones;
}

export function stageShot(name, st, { makeStone, countingNow, predictedPath }) {
  st.end = 1; st.hammer = 0; st.total = [0, 0];
  st.thrown = [5, 6];
  st.stones = midEnd(st, makeStone);
  st.counting = countingNow(st.stones);
  st.trail = [];
  st.particles = [];

  if (name === 'score') {
    st.thrown = [8, 8];
    st.result = st.counting;
    if (st.result.team >= 0) st.total[st.result.team] = st.result.points;
    st.phase = 'scored';
    st.turn = 0;
    st.message = 'The end is scored.';
    st.hint = 'Closest stone to the button counts.';
    st.powerShown = 0;
    return;
  }

  if (name === 'play') {
    // Aiming the sixth red stone, guide bending around the guard.
    const stone = place(makeStone, st.stones, 0, SHEET.hackX, 0, 0.4);
    st.turn = 0; st.phase = 'charging'; st.spin = 1;
    st.powerShown = 0.52;
    st.guide = predictedPath(-0.045, 4.05, 1);
    st.message = 'Your stone 6 of 8. Aim at the house.';
    st.hint = 'Mouse aims · hold to charge weight · Q/E handle · release to deliver';
    void stone;
    return;
  }

  // Cover: a red stone running into the house, sweepers on it, trail behind.
  const running = place(makeStone, st.stones, 0, SHEET.teeX - 3.4, -0.32, 1.2);
  running.moving = true; running.sweepable = true;
  st.running = running;
  st.sweeping = true;
  st.turn = 0; st.phase = 'sliding'; st.spin = 1;
  st.powerShown = 0.5;
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    st.trail.push({
      x1: SHEET.hackX + 4.6 + t * 5.6, y1: -0.95 + t * 0.62,
      x2: SHEET.hackX + 4.85 + t * 5.6, y2: -0.93 + t * 0.62,
      age: (1 - t) * 5,
    });
  }
  for (let i = 0; i < 26; i++) {
    st.particles.push({
      x: running.x + 0.3 + Math.random() * 0.5,
      y: running.y + (Math.random() - 0.5) * 0.55,
      vx: 0, vy: 0, age: Math.random() * 0.3, life: 0.6, r: 1.4 + Math.random() * 2,
    });
  }
  st.message = 'Away! Sweep to carry it farther.';
  st.hint = 'Hold mouse or SPACE to sweep: farther and straighter.';
}
