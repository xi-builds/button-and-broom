// All sound is synthesised with WebAudio: dual-layer granite rumble on
// pebbled ice, realistic granite takeout clacks, rhythmic double-stroke
// brush swishes, icy release glides and a warm championship fanfare.
// Zero external audio files, zero network requests.

let ctx = null;
let noiseBuf = null;
let rumbleGain = null;
let rumbleFilter = null;
let pebbleGain = null;
let pebbleFilter = null;

function createNoiseBuffer(ac, seconds = 2, brown = false) {
  const len = Math.floor(ac.sampleRate * seconds);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  if (brown) {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.042 * white) / 1.042;
      data[i] = last * 3.4;
    }
  } else {
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buffer;
}

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();

  noiseBuf = createNoiseBuffer(ctx, 1.5, false);

  // Layer 1: deep low-passed granite ice-sheet rumble.
  const brownBuf = createNoiseBuffer(ctx, 2.5, true);
  const rumbleSrc = ctx.createBufferSource();
  rumbleSrc.buffer = brownBuf;
  rumbleSrc.loop = true;
  rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = 'lowpass';
  rumbleFilter.frequency.value = 180;
  rumbleFilter.Q.value = 0.7;
  rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0;
  rumbleSrc.connect(rumbleFilter).connect(rumbleGain).connect(ctx.destination);
  rumbleSrc.start();

  // Layer 2: high-frequency pebbled-ice grain shimmer.
  const pebbleSrc = ctx.createBufferSource();
  pebbleSrc.buffer = noiseBuf;
  pebbleSrc.loop = true;
  pebbleFilter = ctx.createBiquadFilter();
  pebbleFilter.type = 'bandpass';
  pebbleFilter.frequency.value = 1550;
  pebbleFilter.Q.value = 1.1;
  pebbleGain = ctx.createGain();
  pebbleGain.gain.value = 0;
  pebbleSrc.connect(pebbleFilter).connect(pebbleGain).connect(ctx.destination);
  pebbleSrc.start();
}

export function setRumble(speed, sweeping) {
  if (!ctx || !rumbleGain || !pebbleGain) return;
  const now = ctx.currentTime;
  const norm = Math.max(0, Math.min(1, speed / 4.8));
  const rumbleTarget = norm > 0.01 ? (0.04 + norm * 0.2) * (sweeping ? 1.28 : 1) : 0;
  const pebbleTarget = norm > 0.01 ? (0.008 + norm * 0.032) * (sweeping ? 2.1 : 1) : 0;

  rumbleGain.gain.setTargetAtTime(rumbleTarget, now, 0.07);
  rumbleFilter.frequency.setTargetAtTime(150 + norm * 270 + (sweeping ? 140 : 0), now, 0.08);
  pebbleGain.gain.setTargetAtTime(pebbleTarget, now, 0.06);
  pebbleFilter.frequency.setTargetAtTime(1250 + norm * 950 + (sweeping ? 650 : 0), now, 0.08);
}

function tone(freq, dur, type, gain, slideTo, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, freq, q, filterType, gain, delay = 0) {
  if (!ctx || !noiseBuf) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, t);
  filter.Q.setValueAtTime(q, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t, Math.random() * 0.6, dur + 0.02);
}

export function clack(strength) {
  if (!ctx) return;
  const s = Math.max(0.1, Math.min(1, strength));
  // Crisp granite strike transient.
  noiseBurst(0.022, 3400, 0.9, 'highpass', 0.08 + s * 0.22);
  // Two inharmonic granite modal pings.
  tone(1820 + s * 220, 0.085, 'triangle', 0.06 + s * 0.14, 1520);
  tone(2880 + s * 380, 0.065, 'sine', 0.04 + s * 0.09, 2320);
  // Warm heavy stone body thud.
  tone(265, 0.11, 'sine', 0.07 + s * 0.14, 128);
}

export function sweepSwish() {
  if (!ctx) return;
  // Rhythmic double-stroke bristle scrub on pebbled ice.
  noiseBurst(0.082, 2450, 0.85, 'bandpass', 0.075, 0);
  noiseBurst(0.09, 3450, 1.0, 'bandpass', 0.06, 0.095);
}

export function release() {
  if (!ctx) return;
  // Soft icy glide whoosh paired with a subtle stone-handle release tone.
  noiseBurst(0.18, 980, 0.7, 'bandpass', 0.045, 0);
  tone(490, 0.14, 'sine', 0.055, 270);
  tone(740, 0.09, 'triangle', 0.022, 520);
}

export function uiClick() {
  if (!ctx) return;
  tone(920, 0.055, 'sine', 0.042, 680);
}

export function fanfare(win) {
  if (!ctx) return;
  if (win) {
    // Warm championship major-triad arpeggio with octave shimmer.
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const delay = i * 0.125;
      tone(f, 0.52, 'triangle', 0.085, null, delay);
      tone(f * 2, 0.38, 'sine', 0.028, null, delay + 0.015);
    });
    tone(1046.5, 0.85, 'sine', 0.05, null, 0.54);
    tone(1318.5, 0.75, 'sine', 0.03, null, 0.56);
  } else {
    // Subdued descending minor cadence.
    const notes = [392.0, 369.99, 349.23, 311.13];
    notes.forEach((f, i) => {
      const delay = i * 0.145;
      tone(f, 0.42, 'triangle', 0.068, null, delay);
    });
  }
}
