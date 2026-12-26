import { midiToFreq, noiseBurst, tone, type SynthContext } from './tools';

/**
 * Procedural background music: gentle 8-bar loops written as data.
 * Notes are MIDI numbers (60 = middle C, 72 = the C above). `_` = rest.
 * Each bar has 8 steps (eighth notes).
 *
 * Moods: title (bouncy), kitchen (calm, for cooking), oven (playful tick-tock),
 * party (celebration), garage (a toe-tapping workshop shuffle), drive (zippy road trip).
 *
 * These are placeholders. Drop a real music file named after the music id
 * (e.g. src/assets/audio/music/kitchen.mp3) and it replaces the loop automatically.
 */
export interface Song {
  bpm: number;
  /** One chord per bar (soft plucks). */
  chords: number[][];
  /** Bass root note per bar. */
  bassRoots: number[];
  /** 8 steps: 1 = bass note. */
  bassPattern: number[];
  /** 8 steps: 1 = pluck the chord. */
  chordPattern: number[];
  /** The tune: 8 steps per bar for the whole loop. */
  melody: (number | null)[];
  /** Echo the tune softly on a bell one octave up (every other bar). */
  bell?: boolean;
  /** Percussion, 8 steps each, values = loudness 0..1. */
  shaker?: number[];
  kick?: number[];
  clap?: number[];
  /** Woodblock "tick-tock". */
  wood?: number[];
  /** Melody instrument tone: 'marimba' (default) or 'flute'. */
  lead?: 'marimba' | 'flute';
}

const _ = null;

const C = [52, 55, 60];
const F = [53, 57, 60];
const G = [55, 59, 62];
const Am = [52, 57, 60];
const Bb = [53, 58, 62];
const Gm = [55, 58, 62];
const Dm = [53, 57, 62];
const Em = [52, 55, 59];
const D = [54, 57, 62];
const Bm = [54, 59, 62];
const A = [52, 57, 61];

export const SONGS: Record<string, Song> = {
  title: {
    bpm: 120,
    chords: [C, F, G, C, Am, F, G, C],
    bassRoots: [36, 41, 43, 36, 45, 41, 43, 36],
    bassPattern: [1, 0, 0, 0, 1, 0, 1, 0],
    chordPattern: [0, 0, 1, 0, 0, 0, 1, 0],
    melody: [
      76, _, 79, _, 84, _, 79, _,
      81, _, 77, _, 81, _, 84, _,
      79, _, 74, _, 79, 81, 79, _,
      76, _, 72, _, 76, _, _, _,
      76, _, 77, _, 79, _, 81, _,
      84, _, 81, _, 77, _, 81, _,
      79, _, 83, _, 86, _, 83, _,
      84, _, _, _, 72, _, _, _,
    ],
    bell: true,
    shaker: [0.5, 0.2, 0.6, 0.2, 0.5, 0.2, 0.6, 0.3],
    kick: [0.8, 0, 0, 0, 0.6, 0, 0, 0],
    clap: [0, 0, 0.5, 0, 0, 0, 0.5, 0],
  },
  kitchen: {
    bpm: 96,
    chords: [F, Bb, Gm, C, F, Dm, Bb, C],
    bassRoots: [41, 46, 43, 36, 41, 38, 46, 36],
    bassPattern: [1, 0, 0, 0, 1, 0, 0, 0],
    chordPattern: [1, 0, 0, 1, 0, 0, 1, 0],
    melody: [
      72, _, _, 69, 72, _, 74, _,
      74, _, _, 72, 70, _, _, _,
      67, _, 70, _, 74, _, 72, 70,
      72, _, _, _, 76, _, _, _,
      77, _, 76, _, 72, _, 69, _,
      74, _, 72, _, 69, _, 65, _,
      70, _, 72, _, 74, _, 77, _,
      76, _, 74, _, 72, _, _, _,
    ],
    bell: true,
    lead: 'flute',
    shaker: [0.3, 0, 0.2, 0, 0.3, 0, 0.2, 0.1],
    kick: [0.4, 0, 0, 0, 0, 0, 0, 0],
  },
  oven: {
    bpm: 108,
    chords: [G, Em, C, D, G, Em, C, D],
    bassRoots: [43, 40, 36, 38, 43, 40, 36, 38],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      79, _, 78, 79, _, 74, _, _,
      76, _, 74, 76, _, 71, _, _,
      72, 74, 76, _, 79, _, 76, _,
      74, _, _, _, 78, _, _, _,
      79, _, 83, _, 81, _, 79, _,
      76, _, 79, _, 78, _, 76, _,
      74, _, 76, _, 72, _, 71, _,
      74, _, 78, _, 81, _, _, _,
    ],
    wood: [0.6, 0, 0.4, 0, 0.6, 0, 0.4, 0],
    shaker: [0, 0.2, 0, 0.2, 0, 0.2, 0, 0.2],
  },
  lullaby: {
    bpm: 66,
    chords: [F, Dm, Bb, C, F, Dm, Bb, F],
    bassRoots: [41, 38, 46, 36, 41, 38, 46, 41],
    bassPattern: [1, 0, 0, 0, 0, 0, 0, 0],
    chordPattern: [1, 0, 0, 0, 1, 0, 0, 0],
    melody: [
      72, _, 69, _, 72, _, _, _,
      74, _, 72, _, 69, _, _, _,
      70, _, 74, _, 72, _, 70, _,
      69, _, _, _, 67, _, _, _,
      72, _, 69, _, 72, _, _, _,
      74, _, 77, _, 76, _, _, _,
      74, _, 72, _, 70, _, 67, _,
      65, _, _, _, _, _, _, _,
    ],
    lead: 'flute',
    bell: true,
  },
  garage: {
    bpm: 112,
    chords: [G, C, D, G, Em, C, D, G],
    bassRoots: [43, 36, 38, 43, 40, 36, 38, 43],
    bassPattern: [1, 0, 1, 1, 1, 0, 1, 0],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      79, _, 79, 81, 83, _, 79, _,
      76, _, 76, 79, 84, _, _, _,
      81, _, 78, _, 74, _, 78, 81,
      79, _, _, _, 74, _, _, _,
      76, _, 79, _, 83, _, 81, 79,
      76, _, 72, _, 76, 79, 84, _,
      81, _, 83, _, 81, _, 78, _,
      79, _, _, _, 67, _, _, _,
    ],
    wood: [0.5, 0, 0.3, 0, 0.5, 0, 0.3, 0.2],
    kick: [0.7, 0, 0, 0, 0.6, 0, 0, 0],
    clap: [0, 0, 0.45, 0, 0, 0, 0.45, 0],
  },
  drive: {
    bpm: 140,
    chords: [C, F, C, G, Am, F, G, C],
    bassRoots: [36, 41, 36, 43, 45, 41, 43, 36],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 1],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      72, 76, 79, _, 79, _, 76, _,
      77, _, 81, _, 84, _, 81, _,
      79, 76, 72, _, 76, _, 79, _,
      74, _, 79, _, 83, _, _, _,
      81, _, 76, _, 81, _, 84, _,
      81, _, 77, _, 72, _, 77, _,
      79, _, 83, _, 86, _, 83, _,
      84, _, 79, _, 72, _, _, _,
    ],
    bell: true,
    shaker: [0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3],
    kick: [0.8, 0, 0.5, 0, 0.8, 0, 0.5, 0],
    clap: [0, 0, 0.6, 0, 0, 0, 0.6, 0],
  },
  // Building-site music: a bouncy, stompy march (big friendly machines at work).
  construction: {
    bpm: 108,
    chords: [C, C, F, G, C, Am, F, G],
    bassRoots: [36, 36, 41, 43, 36, 45, 41, 43],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 1],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      72, _, 72, 74, 76, _, 72, _,
      76, _, 76, 77, 79, _, _, _,
      77, _, 76, _, 74, _, 72, _,
      74, _, 76, _, 74, _, _, _,
      72, _, 72, 74, 76, _, 79, _,
      81, _, 79, _, 76, _, 72, _,
      77, _, 76, _, 74, _, 76, 74,
      72, _, _, _, 67, _, _, _,
    ],
    wood: [0.6, 0, 0.3, 0, 0.6, 0, 0.3, 0.2],
    kick: [0.8, 0, 0, 0, 0.7, 0, 0, 0],
    clap: [0, 0, 0.5, 0, 0, 0, 0.5, 0],
  },
  // City music: a cheerful stroll down the street with a walking bass (an original melody).
  city: {
    bpm: 116,
    chords: [C, Am, F, G, C, Am, Dm, G],
    bassRoots: [36, 45, 41, 43, 36, 45, 38, 43],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    chordPattern: [0, 0, 1, 0, 0, 1, 0, 1],
    melody: [
      67, _, 72, _, 76, 74, 72, _,
      69, _, 72, _, 76, _, _, _,
      77, _, 76, 74, 72, _, 69, _,
      71, _, 74, _, 79, _, _, _,
      67, _, 72, _, 76, 74, 72, _,
      76, _, 79, _, 81, _, 79, _,
      77, 76, 74, _, 77, _, 74, _,
      74, _, 71, _, 72, _, _, _,
    ],
    wood: [0.3, 0, 0.5, 0, 0.3, 0, 0.5, 0.25],
    kick: [0.7, 0, 0, 0, 0.6, 0, 0, 0],
    clap: [0, 0, 0.45, 0, 0, 0, 0.45, 0],
  },
  // The Whoosh Squad: bouncy and brave, always climbing up a little (an original melody).
  hero: {
    bpm: 126,
    chords: [D, G, D, A, Bm, G, A, D],
    bassRoots: [38, 43, 38, 45, 47, 43, 45, 38],
    bassPattern: [1, 0, 0, 1, 1, 0, 1, 0],
    chordPattern: [0, 0, 1, 0, 0, 0, 1, 1],
    melody: [
      74, _, 74, 76, 78, _, 74, _,
      79, _, 78, _, 76, 74, _, _,
      78, _, 78, 79, 81, _, 78, _,
      76, _, 73, _, 76, _, _, _,
      74, 76, 78, _, 83, _, 81, _,
      79, _, 78, 76, 74, _, 71, _,
      73, _, 76, _, 79, _, 78, 76,
      74, _, 78, _, 74, _, _, _,
    ],
    wood: [0.3, 0, 0.3, 0.2, 0.3, 0, 0.3, 0.2],
    kick: [0.8, 0, 0, 0.3, 0.7, 0, 0, 0],
    clap: [0, 0, 0.45, 0, 0, 0, 0.45, 0],
  },
  // Farm music: a skippy, sunny barnyard tune (an original melody), flute on top.
  farm: {
    bpm: 120,
    chords: [F, F, Bb, F, Dm, Bb, C, F],
    bassRoots: [41, 41, 46, 41, 38, 46, 36, 41],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      72, _, 77, 77, 76, _, 72, _,
      69, _, 72, _, 77, _, _, _,
      74, _, 77, _, 79, 77, 74, _,
      72, _, 69, _, 72, _, _, _,
      74, 74, 77, _, 81, _, 77, _,
      79, _, 77, _, 74, _, 70, _,
      72, _, 76, _, 79, _, 76, 72,
      77, _, _, _, 65, _, _, _,
    ],
    lead: 'flute',
    wood: [0.5, 0, 0.3, 0.2, 0.5, 0, 0.3, 0],
    kick: [0.7, 0, 0, 0, 0.6, 0, 0, 0],
    clap: [0, 0, 0.4, 0, 0, 0, 0.4, 0],
  },
  studio: {
    // The art studio: unhurried and dreamy, a flute over soft plucks and a bell echo.
    bpm: 92,
    chords: [C, Am, F, G, C, Em, F, G],
    bassRoots: [36, 45, 41, 43, 36, 40, 41, 43],
    bassPattern: [1, 0, 0, 0, 1, 0, 0, 0],
    chordPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    melody: [
      76, _, 79, _, 84, _, 83, _,
      81, _, 76, _, 72, _, _, _,
      77, _, 81, _, 84, _, 81, _,
      79, _, 74, _, 71, _, _, _,
      76, _, 79, _, 84, _, 86, _,
      83, _, 79, _, 76, _, _, _,
      77, _, 76, _, 74, _, 72, _,
      74, _, 79, _, _, _, _, _,
    ],
    lead: 'flute',
    bell: true,
    shaker: [0.2, 0, 0.15, 0, 0.2, 0, 0.15, 0],
  },
  winter: {
    // Winter: a cozy, twinkly tune (our own) with a bell echo and jingly sleigh bells.
    bpm: 104,
    chords: [C, F, C, G, Am, F, G, C],
    bassRoots: [36, 41, 36, 43, 45, 41, 43, 36],
    bassPattern: [1, 0, 0, 0, 1, 0, 0, 0],
    chordPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    melody: [
      79, _, 76, _, 79, _, 84, _,
      81, _, 77, _, 72, _, _, _,
      76, _, 79, _, 84, _, 79, _,
      74, _, 79, _, 77, _, 74, _,
      72, _, 76, _, 81, _, 79, _,
      77, _, 81, _, 84, _, 81, _,
      79, _, 77, _, 74, _, 71, _,
      72, _, 76, _, 72, _, _, _,
    ],
    lead: 'flute',
    bell: true,
    shaker: [0.35, 0.15, 0.3, 0.15, 0.35, 0.15, 0.3, 0.15],
  },
  party: {
    bpm: 132,
    chords: [C, G, [57, 60, 64], F, C, G, F, G],
    bassRoots: [36, 43, 45, 41, 36, 43, 41, 43],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 1],
    chordPattern: [0, 1, 0, 1, 0, 1, 0, 1],
    melody: [
      84, _, 84, _, 79, _, 84, _,
      86, _, 86, _, 83, _, 79, _,
      84, _, 81, _, 76, _, 81, _,
      77, _, 81, _, 84, _, 89, _,
      88, _, 86, _, 84, _, 79, _,
      83, _, 86, _, 91, _, 86, _,
      84, _, 81, _, 77, _, 81, _,
      79, _, 83, _, 86, _, _, _,
    ],
    bell: true,
    shaker: [0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3],
    kick: [0.9, 0, 0, 0, 0.9, 0, 0, 0],
    clap: [0, 0, 0.7, 0, 0, 0, 0.7, 0],
  },
};

// ---------------------------------------------------------------------------
// Instruments: all soft and round, nothing harsh.

function marimba(s: SynthContext, t: number, midi: number, vel: number): void {
  const f = midiToFreq(midi);
  tone(s, t, { f0: f, dur: 0.45, peak: 0.2 * vel, attack: 0.003 });
  tone(s, t, { f0: f * 4, dur: 0.06, peak: 0.035 * vel, attack: 0.002 });
}

function flute(s: SynthContext, t: number, midi: number, vel: number): void {
  const f = midiToFreq(midi);
  tone(s, t, { type: 'triangle', f0: f, dur: 0.5, peak: 0.13 * vel, attack: 0.04, vibrato: { rate: 5, depth: 3 } });
  tone(s, t, { f0: f * 2, dur: 0.3, peak: 0.02 * vel, attack: 0.04 });
}

function bell(s: SynthContext, t: number, midi: number, vel: number): void {
  const f = midiToFreq(midi + 12);
  tone(s, t, { f0: f, dur: 0.7, peak: 0.05 * vel, attack: 0.002 });
  tone(s, t, { f0: f * 3.01, dur: 0.25, peak: 0.015 * vel, attack: 0.002 });
}

function pluck(s: SynthContext, t: number, midi: number, vel: number): void {
  tone(s, t, { type: 'triangle', f0: midiToFreq(midi), dur: 0.35, peak: 0.065 * vel, attack: 0.01 });
}

function bass(s: SynthContext, t: number, midi: number): void {
  tone(s, t, { type: 'triangle', f0: midiToFreq(midi), dur: 0.3, peak: 0.22, attack: 0.01 });
}

function shaker(s: SynthContext, t: number, vel: number): void {
  noiseBurst(s, t, { dur: 0.045, peak: 0.05 * vel, filter: 'highpass', freq: 6000 });
}

function kick(s: SynthContext, t: number, vel: number): void {
  tone(s, t, { f0: 130, f1: 48, dur: 0.18, peak: 0.32 * vel, attack: 0.002 });
}

function clap(s: SynthContext, t: number, vel: number): void {
  for (const d of [0, 0.012, 0.024]) {
    noiseBurst(s, t + d, { dur: 0.06, peak: 0.07 * vel, filter: 'bandpass', freq: 1600, q: 1.2 });
  }
}

function wood(s: SynthContext, t: number, vel: number, high: boolean): void {
  tone(s, t, { f0: high ? 1250 : 940, dur: 0.06, peak: 0.12 * vel, attack: 0.001 });
}

/**
 * Plays one Song on a loop using a "look-ahead" scheduler: every 25 ms it
 * books the notes for the next 0.15 s, which keeps the timing steady.
 */
export class SongPlayer {
  private step = 0;
  private nextTime = 0;
  private timer: number | undefined;
  private readonly stepDur: number;
  private readonly totalSteps: number;

  constructor(
    private s: SynthContext,
    private song: Song,
  ) {
    this.stepDur = 60 / song.bpm / 2;
    this.totalSteps = song.chords.length * 8;
  }

  start(): void {
    this.nextTime = this.s.ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stop(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  private schedule(): void {
    const { ctx } = this.s;
    // If the app was in the background, don't try to "catch up" on missed notes.
    if (this.nextTime < ctx.currentTime - 0.3) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % this.totalSteps;
      this.nextTime += this.stepDur;
    }
  }

  private playStep(step: number, t: number): void {
    const song = this.song;
    const bar = Math.floor(step / 8);
    const i = step % 8;
    const m = song.melody[step];
    if (m != null) {
      const vel = i % 2 === 0 ? 1 : 0.8;
      if (song.lead === 'flute') flute(this.s, t, m, vel);
      else marimba(this.s, t, m, vel);
      if (song.bell && bar % 2 === 1) bell(this.s, t + this.stepDur, m, vel);
    }
    if (song.chordPattern[i]) for (const n of song.chords[bar]) pluck(this.s, t, n, i === 0 ? 1 : 0.7);
    if (song.bassPattern[i]) bass(this.s, t, song.bassRoots[bar]);
    const sh = song.shaker?.[i] ?? 0;
    if (sh > 0) shaker(this.s, t, sh);
    const k = song.kick?.[i] ?? 0;
    if (k > 0) kick(this.s, t, k);
    const c = song.clap?.[i] ?? 0;
    if (c > 0) clap(this.s, t, c);
    const w = song.wood?.[i] ?? 0;
    if (w > 0) wood(this.s, t, w, i % 4 === 0);
  }
}
