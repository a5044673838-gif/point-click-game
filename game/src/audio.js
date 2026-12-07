// All sound is synthesised with WebAudio — no audio files, no network. A soft click for
// picking things up, a warm two-note chime for a solved step, a bright crackle for the
// spark, and a slow arpeggio when the lamp lights.

let context = null;

/** Lazily create the audio context on the first user gesture. */
function audioContext() {
  if (context === null) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Play one short sine tone. */
function tone(frequency, startAt, duration, volume) {
  const ctx = audioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(ctx.currentTime + startAt);
  oscillator.stop(ctx.currentTime + startAt + duration + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.08, 0.08); },
  select() { tone(520, 0, 0.07, 0.07); tone(780, 0.05, 0.09, 0.06); },
  success() { tone(523, 0, 0.16, 0.1); tone(784, 0.12, 0.22, 0.1); },
  wrong() { tone(220, 0, 0.12, 0.07); tone(185, 0.1, 0.16, 0.06); },
  spark() {
    const ctx = audioContext();
    if (!ctx) return;
    // A short burst of filtered noise, like flint striking steel.
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2500;
    source.connect(filter).connect(ctx.destination);
    source.start();
    tone(1568, 0.02, 0.3, 0.08);
  },
  win() {
    [523, 659, 784, 1047].forEach((frequency, index) => tone(frequency, index * 0.14, 0.5, 0.09));
  },
};
