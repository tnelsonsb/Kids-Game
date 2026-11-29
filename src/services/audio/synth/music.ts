import { midiToFreq, noiseBurst, tone, type SynthContext } from './tools';

/**
 * Procedural background music: short, gentle loops written as data.
 * Notes are MIDI numbers (60 = middle C). `null` = rest.
 *
 * These are placeholders. Drop a real music file named after the music id
 * (e.g. src/assets/audio/music/kitchen.mp3) and it replaces the loop automatically.
 */
export interface Song {
  bpm: number;
  /** One chord per bar (played as soft plucks). */
  chords: number[][];
  /** Bass root note per bar. */
  bassRoots: number[];
  /** 8 steps per bar (eighth notes): 1 = play bass. */
  bassPattern: number[];
  /** 8 steps per bar: which steps pluck the chord. */
  chordPattern: number[];
  /** Melody, 8 steps per bar for the whole loop. */
  melody: (number | null)[];
  /** 8 steps per bar: shaker loudness 0..1. */
  shaker: number[];
}

const _ = null;

export const SONGS: Record<string, Song> = {
  title: {
    bpm: 116,
    chords: [[52, 55, 60], [53, 57, 60], [55, 59, 62], [52, 55, 60]],
    bassRoots: [36, 41, 43, 36],
    bassPattern: [1, 0, 0, 0, 1, 0, 1, 0],
    chordPattern: [1, 0, 1, 0, 1, 0, 1, 0],
    melody: [
      76, _, 79, _, 84, _, 79, _,
      81, _, 77, _, 81, _, 84, _,
      79, _, 74, _, 79, 81, 79, _,
      76, _, 72, _, 76, _, _, _,
    ],
    shaker: [0.5, 0.2, 0.6, 0.2, 0.5, 0.2, 0.6, 0.3],
  },
  kitchen: {
    bpm: 92,
    chords: [[53, 57, 60], [53, 58, 62], [55, 58, 62], [52, 55, 60]],
    bassRoots: [41, 46, 43, 36],
    bassPattern: [1, 0, 0, 0, 1, 0, 0, 0],
    chordPattern: [1, 0, 0, 1, 0, 0, 1, 0],
    melody: [
      72, _, _, 69, 72, _, 74, _,
      74, _, _, 72, 70, _, _, _,
      67, _, 70, _, 74, _, 72, 70,
      72, _, _, _, 76, _, _, _,
    ],
    shaker: [0.3, 0, 0.2, 0, 0.3, 0, 0.2, 0.1],
  },
};

/** Instruments: all soft and round, nothing harsh. */
function marimba(s: SynthContext, t: number, midi: number, vel: number): void {
  const f = midiToFreq(midi);
  tone(s, t, { f0: f, dur: 0.45, peak: 0.22 * vel, attack: 0.003 });
  tone(s, t, { f0: f * 4, dur: 0.06, peak: 0.04 * vel, attack: 0.002 });
}

function pluck(s: SynthContext, t: number, midi: number, vel: number): void {
  tone(s, t, { type: 'triangle', f0: midiToFreq(midi), dur: 0.35, peak: 0.07 * vel, attack: 0.01 });
}

function bass(s: SynthContext, t: number, midi: number): void {
  tone(s, t, { type: 'triangle', f0: midiToFreq(midi), dur: 0.3, peak: 0.22, attack: 0.01 });
}

function shaker(s: SynthContext, t: number, vel: number): void {
  noiseBurst(s, t, { dur: 0.045, peak: 0.05 * vel, filter: 'highpass', freq: 6000 });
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
    const inBar = step % 8;
    const m = song.melody[step];
    if (m != null) marimba(this.s, t, m, inBar % 2 === 0 ? 1 : 0.8);
    if (song.chordPattern[inBar]) {
      for (const n of song.chords[bar]) pluck(this.s, t, n, inBar === 0 ? 1 : 0.7);
    }
    if (song.bassPattern[inBar]) bass(this.s, t, song.bassRoots[bar]);
    const sh = song.shaker[inBar];
    if (sh > 0) shaker(this.s, t, sh);
  }
}
