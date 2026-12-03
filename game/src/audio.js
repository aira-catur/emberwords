// audio.js — every sound in Emberwords is synthesized live with WebAudio:
// the anvil clang when a word lands, the chime of a filled order, the dull
// thud of a rejected word. No audio files, no network. The context is
// created lazily on the first user gesture (browsers refuse it earlier),
// and every call is safe before that — it simply stays silent.
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, freq, when = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 1.1;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export function sndPick() { tone(660, 0.06, 'triangle', 0.08); }
export function sndRemove() { tone(330, 0.06, 'triangle', 0.06); }
export function sndClang() {
  // an anvil strike: bright inharmonic partials over a noise tick
  noiseBurst(0.08, 0.25, 3200);
  tone(1244, 0.28, 'sine', 0.16);
  tone(1866, 0.2, 'sine', 0.1);
  tone(2511, 0.14, 'sine', 0.06);
  tone(622, 0.3, 'triangle', 0.1);
}
export function sndChime() {
  tone(784, 0.16, 'sine', 0.12);
  tone(988, 0.16, 'sine', 0.12, 0.09);
  tone(1319, 0.3, 'sine', 0.12, 0.18);
}
export function sndThud() { tone(160, 0.22, 'sine', 0.2, 0, 70); noiseBurst(0.1, 0.08, 300); }
export function sndLevel() {
  tone(523, 0.12, 'square', 0.07);
  tone(659, 0.12, 'square', 0.07, 0.08);
  tone(784, 0.12, 'square', 0.07, 0.16);
  tone(1047, 0.3, 'square', 0.08, 0.24);
}
export function sndWhoosh() { noiseBurst(0.25, 0.12, 900); }
export function sndGameOver() {
  tone(392, 0.3, 'triangle', 0.14);
  tone(330, 0.3, 'triangle', 0.14, 0.25);
  tone(262, 0.6, 'triangle', 0.14, 0.5);
}
