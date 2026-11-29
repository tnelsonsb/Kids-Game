import { midiToFreq, noiseBurst, tone, type SynthContext } from './tools';

/**
 * Procedural sound effects. Each recipe "plays" itself at time t.
 * `p` is a pitch multiplier (1 = normal).
 *
 * These are placeholders that work with zero files. To replace one with a real
 * recording, drop a file named after the sound *id* (see src/manifests/audio.ts)
 * into src/assets/audio/sfx/ and it is used automatically.
 */
export type SfxRecipe = (s: SynthContext, t: number, p: number) => void;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export const SFX_RECIPES: Record<string, SfxRecipe> = {
  tap(s, t, p) {
    tone(s, t, { f0: 1100 * p, f1: 880 * p, dur: 0.07, peak: 0.18 });
  },

  pop(s, t, p) {
    tone(s, t, { f0: 480 * p, f1: 1500 * p, dur: 0.1, peak: 0.5 });
    tone(s, t, { type: 'triangle', f0: 1500 * p, f1: 1800 * p, dur: 0.04, peak: 0.12 });
  },

  pickup(s, t, p) {
    tone(s, t, { f0: 520 * p, f1: 940 * p, dur: 0.13, peak: 0.28 });
  },

  dropBack(s, t, p) {
    tone(s, t, { f0: 760 * p, f1: 420 * p, dur: 0.18, peak: 0.22 });
  },

  squish(s, t, p) {
    noiseBurst(s, t, { dur: 0.28, peak: 0.45, filter: 'lowpass', freq: 1000, freqEnd: 260, q: 4 });
    tone(s, t, { f0: 260 * p, f1: 110 * p, dur: 0.26, peak: 0.35, vibrato: { rate: 22, depth: 30 } });
  },

  splat(s, t, p) {
    noiseBurst(s, t, { dur: 0.34, peak: 0.55, filter: 'lowpass', freq: 1900, freqEnd: 220, q: 2 });
    tone(s, t, { f0: 150 * p, f1: 60 * p, dur: 0.2, peak: 0.45 });
  },

  sprinkle(s, t, p) {
    for (let i = 0; i < 10; i++) {
      tone(s, t + i * 0.035 + rand(0, 0.02), {
        type: 'triangle',
        f0: rand(2500, 4500) * p,
        dur: 0.05,
        peak: 0.07,
      });
    }
  },

  sparkle(s, t, p) {
    [84, 88, 91, 96].forEach((m, i) => {
      tone(s, t + i * 0.06, { type: 'triangle', f0: midiToFreq(m) * p, dur: 0.22, peak: 0.12 });
    });
  },

  whoosh(s, t) {
    noiseBurst(s, t, { dur: 0.38, peak: 0.32, filter: 'bandpass', freq: 350, freqEnd: 2600, q: 1.2, attack: 0.08 });
  },

  boing(s, t, p) {
    tone(s, t, { f0: 210 * p, f1: 520 * p, dur: 0.32, peak: 0.3, vibrato: { rate: 16, depth: 45 } });
  },

  ding(s, t, p) {
    const f = midiToFreq(84) * p;
    tone(s, t, { f0: f, dur: 1.8, peak: 0.32, attack: 0.002 });
    tone(s, t, { f0: f * 2.76, dur: 0.9, peak: 0.1, attack: 0.002 });
    tone(s, t, { f0: f * 5.4, dur: 0.4, peak: 0.05, attack: 0.002 });
  },

  sizzle(s, t) {
    noiseBurst(s, t, { dur: 1.3, peak: 0.08, filter: 'highpass', freq: 3500, attack: 0.15 });
    for (let i = 0; i < 26; i++) {
      noiseBurst(s, t + rand(0, 1.2), { dur: 0.015, peak: 0.16, filter: 'bandpass', freq: rand(4000, 8000), q: 3 });
    }
  },

  chomp(s, t, p) {
    for (const d of [0, 0.19]) {
      noiseBurst(s, t + d, { dur: 0.09, peak: 0.5, filter: 'bandpass', freq: 1300, q: 1.5 });
      tone(s, t + d, { f0: 190 * p, f1: 80 * p, dur: 0.11, peak: 0.4 });
    }
  },

  cheer(s, t, p) {
    // A happy little fanfare...
    [79, 84, 88].forEach((m, i) => {
      tone(s, t + i * 0.1, { type: 'triangle', f0: midiToFreq(m) * p, dur: 0.18, peak: 0.2 });
    });
    tone(s, t + 0.3, { type: 'triangle', f0: midiToFreq(91) * p, dur: 0.7, peak: 0.22, vibrato: { rate: 6, depth: 8 } });
    tone(s, t + 0.3, { f0: midiToFreq(79) * p, dur: 0.7, peak: 0.12 });
    // ...with a sprinkle of "clapping".
    for (let i = 0; i < 34; i++) {
      noiseBurst(s, t + 0.25 + rand(0, 1), { dur: 0.03, peak: 0.12, filter: 'bandpass', freq: rand(1500, 2600), q: 2 });
    }
  },

  /** Oven timer tick. */
  tick(s, t, p) {
    tone(s, t, { f0: 1500 * p, dur: 0.04, peak: 0.12, attack: 0.001 });
  },

  /** Oven door shutting: a soft, rounded thunk. */
  clunk(s, t, p) {
    tone(s, t, { f0: 180 * p, f1: 90 * p, dur: 0.2, peak: 0.45 });
    noiseBurst(s, t, { dur: 0.08, peak: 0.25, filter: 'lowpass', freq: 900 });
  },

  /** Pizza cutter: a bright rolling swish. */
  slice(s, t, p) {
    noiseBurst(s, t, { dur: 0.32, peak: 0.28, filter: 'bandpass', freq: 2400, freqEnd: 5200, q: 3, attack: 0.03 });
    tone(s, t, { type: 'triangle', f0: 1800 * p, f1: 2600 * p, dur: 0.25, peak: 0.05 });
  },

  /** "Mmm!": a happy humming rise. */
  yum(s, t, p) {
    tone(s, t, { type: 'triangle', f0: 260 * p, f1: 390 * p, dur: 0.5, peak: 0.25, attack: 0.05, vibrato: { rate: 7, depth: 10 } });
    tone(s, t + 0.45, { type: 'triangle', f0: 390 * p, f1: 520 * p, dur: 0.35, peak: 0.2, vibrato: { rate: 7, depth: 10 } });
  },

  /** A magical rising sweep (reveals, stickers). */
  rise(s, t, p) {
    [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => {
      tone(s, t + i * 0.045, { type: 'triangle', f0: midiToFreq(m) * p, dur: 0.3, peak: 0.08 });
    });
  },

  /** A marimba note. Used for counting: pass a rising pitch for each number. */
  note(s, t, p) {
    const f = midiToFreq(72) * p;
    tone(s, t, { f0: f, dur: 0.5, peak: 0.32, attack: 0.003 });
    tone(s, t, { f0: f * 4, dur: 0.08, peak: 0.06, attack: 0.002 });
  },
};
