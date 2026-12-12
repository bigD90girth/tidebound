// Synthesized sound: no audio files, just WebAudio oscillators and
// filtered noise — card whooshes, a struck bell, waves under the
// floor, the lamp flaring. M toggles mute. Everything is lazy: the
// context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;
let waveNodes = null;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (waveNodes) waveNodes.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, filterFreq, vol = 0.14, sweepTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + dur * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.16, 900, 0.10, 2400); },
  hit(big = false) { noise(0.14, 300, big ? 0.30 : 0.18, 90); tone(big ? 90 : 130, 0.18, 'triangle', 0.22, 50); },
  block() { tone(420, 0.12, 'triangle', 0.14, 300); noise(0.08, 1800, 0.06); },
  bell() { tone(660, 1.1, 'sine', 0.16); tone(990, 0.8, 'sine', 0.08); tone(1320, 0.5, 'sine', 0.04); },
  tide() { noise(0.7, 400, 0.13, 900); },
  heal() { tone(523, 0.35, 'sine', 0.10); tone(784, 0.45, 'sine', 0.10, null, 0.12); },
  coin() { tone(1320, 0.09, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.07); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.12, 110); noise(0.16, 500, 0.14, 150); },
  die() { tone(330, 0.6, 'triangle', 0.16, 55); noise(0.5, 700, 0.12, 120); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'triangle', 0.13, null, i * 0.2)); },
  click() { tone(880, 0.05, 'triangle', 0.06); },
};

// A slow swell of filtered noise under everything: the sea in the walls.
export function startWaves() {
  if (waveNodes || !ensure()) return;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = muted ? 0 : 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(); lfo.start();
  waveNodes = { gain };
}
