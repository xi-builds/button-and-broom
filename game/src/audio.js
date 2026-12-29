// All sound is synthesised with WebAudio: the low rumble of granite on
// pebbled ice, the clack of a takeout, brush swishes and a small fanfare.
// No audio files, nothing fetched.

let ctx = null;
let rumbleGain = null;
let rumbleFilter = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  // Looping filtered noise = stone rumble, gain follows stone speed.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04; // brownish
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 420;
  rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0;
  src.connect(rumbleFilter).connect(rumbleGain).connect(ctx.destination);
  src.start();
}

export function setRumble(speed, sweeping) {
  if (!ctx || !rumbleGain) return;
  const target = Math.min(0.22, speed * 0.05) * (sweeping ? 1.5 : 1);
  rumbleGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  rumbleFilter.frequency.setTargetAtTime(320 + speed * 160 + (sweeping ? 500 : 0), ctx.currentTime, 0.08);
}

function blip(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

export function clack(strength) {
  if (!ctx) return;
  blip(1900 + strength * 900, 0.09, 'triangle', 0.05 + strength * 0.16, 700);
  blip(340, 0.12, 'sine', 0.04 + strength * 0.1, 180);
}

export function sweepSwish() {
  if (!ctx) return;
  const len = ctx.sampleRate * 0.18;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 2600; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = 0.06;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
}

export function release() { blip(520, 0.14, 'sine', 0.05, 260); }
export function uiClick() { blip(880, 0.06, 'sine', 0.04); }

export function fanfare(win) {
  if (!ctx) return;
  const notes = win ? [523, 659, 784, 1047] : [392, 370, 349, 311];
  notes.forEach((f, i) => setTimeout(() => blip(f, 0.34, 'triangle', 0.09), i * 140));
}
