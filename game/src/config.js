// Button & Broom — sheet geometry and physics constants.
// The sheet is a stylised, compressed top-down rink: 20 m long, 5 m wide,
// hack on the left, house on the right. All gameplay distances are metres.

export const SHEET = {
  length: 20,          // x: 0 .. 20
  halfWidth: 2.5,      // y: -2.5 .. 2.5 (centre line y = 0)
  hackX: 1.6,          // where every stone is delivered from
  hogX: 6.4,           // near hog line: a stone must fully cross it to stay
  teeX: 16.4,          // centre of the house (the button)
  backX: 18.6,         // back line: fully past it and the stone is out
  houseR: [1.83, 1.22, 0.61, 0.15], // 12ft, 8ft, 4ft rings and the button
};

export const STONE = {
  radius: 0.19,
  friction: 0.55,      // m/s^2 of pebble drag at full grip
  sweepFriction: 0.86, // multiplier while sweeping: the stone runs farther
  sweepCurl: 0.6,      // multiplier on curl while sweeping: it runs straighter
  restitution: 0.88,   // stone-on-stone bounce
  curlAccel: 0.05,    // peak sideways acceleration from rotation, m/s^2
  stopSpeed: 0.035,    // below this a stone is at rest
};

export const TEAMS = [
  { id: 0, name: 'YOU', colour: '#e23b3b', dark: '#8f1d1d', light: '#ff8a7a' },
  { id: 1, name: 'RIVAL', colour: '#f5b921', dark: '#9a6d05', light: '#ffd970' },
];

export const STONES_PER_TEAM = 8;

// Delivery speed window the power meter maps onto, m/s. A draw to the button
// needs about sqrt(2 * friction * 14.8) = 4.03 m/s.
export const POWER = { min: 2.6, max: 5.6, draw: 4.03 };

export const VIEW = { width: 1280, height: 720 };
