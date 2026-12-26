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

  // --- the garage -------------------------------------------------------------------

  /** A wrench ratchet: quick clicky turns as a part snaps on. */
  ratchet(s, t, p) {
    for (let i = 0; i < 6; i++) {
      noiseBurst(s, t + i * 0.055, { dur: 0.03, peak: 0.3, filter: 'bandpass', freq: 3200 * p, q: 4 });
      tone(s, t + i * 0.055, { type: 'square', f0: 900 * p, dur: 0.02, peak: 0.04, attack: 0.001 });
    }
    tone(s, t + 0.36, { f0: 520 * p, f1: 780 * p, dur: 0.12, peak: 0.18 });
  },

  /** A friendly engine "vroom": a low rumble that revs up. */
  vroom(s, t, p) {
    tone(s, t, { type: 'sawtooth', f0: 55 * p, f1: 120 * p, dur: 0.9, peak: 0.12, attack: 0.05, vibrato: { rate: 28, depth: 12 } });
    tone(s, t, { type: 'triangle', f0: 110 * p, f1: 240 * p, dur: 0.9, peak: 0.1, attack: 0.05 });
    noiseBurst(s, t, { dur: 0.9, peak: 0.1, filter: 'lowpass', freq: 400, freqEnd: 900, attack: 0.05 });
  },

  /** A gentle "wee-woo" siren (two rounds). */
  siren(s, t, p) {
    for (let i = 0; i < 2; i++) {
      tone(s, t + i * 0.5, { type: 'triangle', f0: 740 * p, dur: 0.25, peak: 0.16, attack: 0.02, vibrato: { rate: 9, depth: 6 } });
      tone(s, t + i * 0.5 + 0.25, { type: 'triangle', f0: 590 * p, dur: 0.25, peak: 0.16, attack: 0.02, vibrato: { rate: 9, depth: 6 } });
    }
  },

  /** A cheerful two-note toot. */
  honk(s, t, p) {
    for (const [d, f] of [[0, 392], [0.18, 494]] as const) {
      tone(s, t + d, { type: 'square', f0: f * p, dur: 0.16, peak: 0.07, attack: 0.01 });
      tone(s, t + d, { type: 'triangle', f0: f * p, dur: 0.16, peak: 0.16, attack: 0.01 });
    }
  },

  /** A hose spraying: a soft hissing whoosh. */
  spray(s, t) {
    noiseBurst(s, t, { dur: 2, peak: 0.16, filter: 'bandpass', freq: 2600, freqEnd: 1800, q: 0.8, attack: 0.15 });
  },

  /** Water landing: a splashy patter. */
  splash(s, t, p) {
    noiseBurst(s, t, { dur: 0.45, peak: 0.3, filter: 'lowpass', freq: 2400, freqEnd: 500, q: 1 });
    for (let i = 0; i < 8; i++) {
      tone(s, t + rand(0, 0.4), { f0: rand(700, 1300) * p, f1: rand(300, 500) * p, dur: 0.06, peak: 0.06 });
    }
  },

  /** Digging: a gritty scrape of dirt and gravel. */
  scrape(s, t, p) {
    noiseBurst(s, t, { dur: 0.28, peak: 0.26, filter: 'bandpass', freq: 900 * p, freqEnd: 500 * p, q: 1.2, attack: 0.02 });
    for (let i = 0; i < 4; i++) noiseBurst(s, t + rand(0, 0.2), { dur: 0.03, peak: 0.12, filter: 'highpass', freq: 2500 });
  },

  /** A truck backing up: one friendly "beep". */
  beep(s, t, p) {
    tone(s, t, { type: 'square', f0: 1050 * p, dur: 0.18, peak: 0.07, attack: 0.005 });
    tone(s, t, { type: 'triangle', f0: 1050 * p, dur: 0.2, peak: 0.12, attack: 0.005 });
  },

  /** A big engine rumbling to life (a short low growl). */
  rumble(s, t, p) {
    tone(s, t, { type: 'sawtooth', f0: 48 * p, f1: 70 * p, dur: 0.6, peak: 0.1, attack: 0.04, vibrato: { rate: 22, depth: 8 } });
    noiseBurst(s, t, { dur: 0.6, peak: 0.12, filter: 'lowpass', freq: 300, freqEnd: 500, attack: 0.04 });
  },

  /** Dirt landing: a soft, heavy flump. */
  thud(s, t, p) {
    tone(s, t, { f0: 120 * p, f1: 55 * p, dur: 0.22, peak: 0.4 });
    noiseBurst(s, t, { dur: 0.2, peak: 0.22, filter: 'lowpass', freq: 700, freqEnd: 200 });
  },

  /** The dump truck's bed lifting: a soft rising hydraulic hum. */
  lift(s, t, p) {
    tone(s, t, { type: 'sawtooth', f0: 170 * p, f1: 260 * p, dur: 0.4, peak: 0.04, attack: 0.05 });
    tone(s, t, { type: 'triangle', f0: 170 * p, f1: 260 * p, dur: 0.4, peak: 0.09, attack: 0.05 });
  },

  /** The cement drum turning: a deep, gloopy slosh. */
  churn(s, t, p) {
    noiseBurst(s, t, { dur: 0.35, peak: 0.16, filter: 'lowpass', freq: 520 * p, freqEnd: 240 * p, attack: 0.04 });
    tone(s, t, { f0: 95 * p, f1: 70 * p, dur: 0.3, peak: 0.16, attack: 0.03 });
  },

  /** A dollop of wet cement landing: glop! */
  glop(s, t, p) {
    tone(s, t, { f0: 320 * p, f1: 110 * p, dur: 0.14, peak: 0.26 });
    noiseBurst(s, t, { dur: 0.1, peak: 0.12, filter: 'lowpass', freq: 900 });
  },

  /** A marimba note. Used for counting: pass a rising pitch for each number. */
  note(s, t, p) {
    const f = midiToFreq(72) * p;
    tone(s, t, { f0: f, dur: 0.5, peak: 0.32, attack: 0.003 });
    tone(s, t, { f0: f * 4, dur: 0.08, peak: 0.06, attack: 0.002 });
  },

  /** A crayon on paper: a short, papery scribble. */
  crayon(s, t, p) {
    noiseBurst(s, t, { dur: 0.1, peak: 0.12, filter: 'bandpass', freq: 2600 * p, freqEnd: 1800 * p, q: 1.5, attack: 0.01 });
  },

  /** A soft paintbrush swish. */
  brush(s, t, p) {
    noiseBurst(s, t, { dur: 0.14, peak: 0.08, filter: 'bandpass', freq: 1400 * p, freqEnd: 2200 * p, q: 0.8, attack: 0.03 });
  },

  /** A rubber stamp landing: a soft thump with a little pop. */
  stamp(s, t, p) {
    tone(s, t, { f0: 220 * p, f1: 120 * p, dur: 0.12, peak: 0.3 });
    tone(s, t + 0.02, { f0: 900 * p, f1: 1300 * p, dur: 0.06, peak: 0.08 });
  },

  /** Scratching the magic cover off: a light, sparkly scrape. */
  scratch(s, t, p) {
    noiseBurst(s, t, { dur: 0.09, peak: 0.1, filter: 'highpass', freq: 3200 * p, attack: 0.01 });
    tone(s, t, { type: 'triangle', f0: rand(1800, 2600) * p, dur: 0.06, peak: 0.03 });
  },

  /** Rain pattering for a couple of seconds. */
  rain(s, t) {
    noiseBurst(s, t, { dur: 1.8, peak: 0.07, filter: 'bandpass', freq: 3000, q: 0.7, attack: 0.3 });
    for (let i = 0; i < 26; i++) tone(s, t + rand(0, 1.7), { f0: rand(1500, 2600), f1: rand(700, 1000), dur: 0.04, peak: 0.05 });
  },

  /** A firework: a soft boom and a crackle of little sparks. */
  firework(s, t, p) {
    tone(s, t, { f0: 140 * p, f1: 60 * p, dur: 0.3, peak: 0.25 });
    noiseBurst(s, t, { dur: 0.25, peak: 0.16, filter: 'lowpass', freq: 1200, freqEnd: 300 });
    for (let i = 0; i < 9; i++) noiseBurst(s, t + 0.12 + rand(0, 0.45), { dur: 0.025, peak: 0.08, filter: 'highpass', freq: 3500 });
  },

  /** A saw going through wood: a rough, woody rasp. */
  saw(s, t, p) {
    noiseBurst(s, t, { dur: 0.18, peak: 0.14, filter: 'bandpass', freq: 900 * p, freqEnd: 1400 * p, q: 2, attack: 0.03 });
    tone(s, t, { type: 'sawtooth', f0: 110 * p, f1: 140 * p, dur: 0.16, peak: 0.03, attack: 0.03 });
  },

  /** Sleigh bells: a bright little jingle. */
  jingle(s, t, p) {
    for (let i = 0; i < 7; i++) {
      const f = rand(2400, 3400) * p;
      tone(s, t + i * 0.045 + rand(0, 0.02), { type: 'triangle', f0: f, dur: 0.12, peak: 0.07, attack: 0.002 });
      tone(s, t + i * 0.045, { f0: f * 1.5, dur: 0.06, peak: 0.03, attack: 0.002 });
    }
  },

  /** A bin's burp: low, round and wobbly (funny, not rude). */
  burp(s, t, p) {
    tone(s, t, { type: 'sawtooth', f0: 150 * p, f1: 85 * p, dur: 0.42, peak: 0.13, attack: 0.03, vibrato: { rate: 24, depth: 28 } });
    tone(s, t, { type: 'triangle', f0: 190 * p, f1: 100 * p, dur: 0.42, peak: 0.24, attack: 0.03, vibrato: { rate: 24, depth: 30 } });
    tone(s, t + 0.44, { f0: 420 * p, f1: 760 * p, dur: 0.08, peak: 0.14 });
  },

  /** A steam whistle: two breathy notes together, "whoo-whoo!" */
  whistle(s, t, p) {
    for (const [at, dur] of [[0, 0.22], [0.3, 0.5]]) {
      for (const [f, peak] of [[622, 0.13], [784, 0.1], [932, 0.06]]) tone(s, t + at, { type: 'triangle', f0: f * 0.96 * p, f1: f * p, dur, peak, attack: 0.04 });
      noiseBurst(s, t + at, { dur, peak: 0.06, filter: 'bandpass', freq: 2400 * p, freqEnd: 2000 * p, q: 1, attack: 0.03 });
    }
  },

  /** One "chug" of a little steam engine: a soft puff with a thump under it. */
  chug(s, t, p) {
    noiseBurst(s, t, { dur: 0.14, peak: 0.16, filter: 'bandpass', freq: 900 * p, freqEnd: 420 * p, q: 0.9, attack: 0.015 });
    tone(s, t, { f0: 130 * p, f1: 70 * p, dur: 0.1, peak: 0.16 });
  },

  /** A jet: a soft roar that swells and rises, and fades away. */
  jet(s, t, p) {
    noiseBurst(s, t, { dur: 2.6, peak: 0.2, filter: 'bandpass', freq: 320 * p, freqEnd: 1500 * p, q: 0.7, attack: 1.1 });
    tone(s, t, { type: 'triangle', f0: 150 * p, f1: 420 * p, dur: 2.5, peak: 0.05, attack: 1.0 });
  },

  /** The seat-belt sign: "bing, bong". */
  belt(s, t, p) {
    for (const [at, f] of [[0, 784], [0.32, 622]]) {
      tone(s, t + at, { f0: f * p, dur: 0.8, peak: 0.2, attack: 0.005 });
      tone(s, t + at, { f0: f * 2 * p, dur: 0.4, peak: 0.05, attack: 0.005 });
    }
  },

  /** "Quack, quack!" */
  quack(s, t, p) {
    for (const [at, k] of [[0, 1], [0.24, 0.92]]) {
      tone(s, t + at, { type: 'sawtooth', f0: 430 * k * p, f1: 270 * k * p, dur: 0.17, peak: 0.13, attack: 0.012 });
      noiseBurst(s, t + at, { dur: 0.15, peak: 0.13, filter: 'bandpass', freq: 1250 * p, freqEnd: 900 * p, q: 4, attack: 0.01 });
    }
  },

  /** A kitten's little "meow": up, then down. */
  meow(s, t, p) {
    tone(s, t, { type: 'triangle', f0: 520 * p, f1: 900 * p, dur: 0.16, peak: 0.2, attack: 0.03 });
    tone(s, t + 0.14, { type: 'triangle', f0: 900 * p, f1: 560 * p, dur: 0.34, peak: 0.2, attack: 0.02, vibrato: { rate: 7, depth: 16 } });
    tone(s, t + 0.14, { type: 'sine', f0: 1800 * p, f1: 1120 * p, dur: 0.3, peak: 0.05, attack: 0.02 });
  },

  /** Bear giggles: a few soft bouncy "hee-hee"s. */
  giggle(s, t, p) {
    for (let i = 0; i < 5; i++) tone(s, t + i * 0.13, { type: 'triangle', f0: (400 - i * 14) * p, f1: (500 - i * 14) * p, dur: 0.09, peak: 0.2, attack: 0.012 });
  },

  /** Zip's rope shooting out of its reel: a quick "zzzip!" and a little click at the end. */
  rope(s, t, p) {
    tone(s, t, { type: 'triangle', f0: 340 * p, f1: 1500 * p, dur: 0.17, peak: 0.14, attack: 0.01, vibrato: { rate: 60, depth: 60 } });
    noiseBurst(s, t, { dur: 0.17, peak: 0.12, filter: 'bandpass', freq: 1200 * p, freqEnd: 4200 * p, q: 2, attack: 0.02 });
    tone(s, t + 0.17, { f0: 1250 * p, f1: 900 * p, dur: 0.06, peak: 0.16, attack: 0.002 });
  },

  /** The hero phone: two quick trills of a little bell. */
  ring(s, t, p) {
    for (const at of [0, 0.34]) for (let i = 0; i < 6; i++) tone(s, t + at + i * 0.042, { type: 'triangle', f0: (i % 2 ? 1180 : 1480) * p, dur: 0.07, peak: 0.2, attack: 0.002 });
  },

  /** Roller skates: a soft rolling push. */
  skate(s, t, p) {
    noiseBurst(s, t, { dur: 0.34, peak: 0.16, filter: 'bandpass', freq: 520 * p, freqEnd: 900 * p, q: 1.4, attack: 0.1 });
    for (let i = 0; i < 4; i++) tone(s, t + 0.04 + i * 0.07, { f0: 190 * p, f1: 150 * p, dur: 0.03, peak: 0.07, attack: 0.002 });
  },

  /** Blowing a bubble: a breath, and a wobbly tone going up. */
  bubble(s, t, p) {
    noiseBurst(s, t, { dur: 0.3, peak: 0.1, filter: 'highpass', freq: 2400, q: 0.7, attack: 0.08 });
    tone(s, t + 0.05, { f0: 260 * p, f1: 820 * p, dur: 0.42, peak: 0.26, attack: 0.06, vibrato: { rate: 13, depth: 30 } });
  },

  /** A cape in the wind: three soft flaps, each lighter. */
  flap(s, t, p) {
    for (const [at, k] of [[0, 1], [0.11, 0.7], [0.21, 0.45]]) noiseBurst(s, t + at, { dur: 0.1, peak: 0.26 * k, filter: 'lowpass', freq: 900 * p, freqEnd: 260 * p, q: 0.8, attack: 0.012 });
  },

  /** A footstep (or a snowball) in fresh snow: a soft crunch. */
  crunch(s, t, p) {
    noiseBurst(s, t, { dur: 0.12, peak: 0.16, filter: 'bandpass', freq: 1600 * p, freqEnd: 900 * p, q: 1.2, attack: 0.01 });
  },
};
