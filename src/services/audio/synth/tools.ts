/**
 * Tiny building blocks for making sounds out of thin air with Web Audio.
 * Every procedural effect and music instrument is built from these.
 */

export interface SynthContext {
  ctx: AudioContext;
  /** Where the sound should go (a volume bus). */
  out: AudioNode;
  /** One second of white noise, made once and reused. */
  noise: AudioBuffer;
}

export function makeNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** A beep that slides from f0 to f1 and fades out. */
export function tone(
  s: SynthContext,
  t: number,
  opts: {
    type?: OscillatorType;
    f0: number;
    f1?: number;
    dur: number;
    peak: number;
    attack?: number;
    /** Wobble: frequency (Hz) and depth (Hz) of a vibrato. */
    vibrato?: { rate: number; depth: number };
  },
): void {
  const { ctx } = s;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.f0, t);
  if (opts.f1 && opts.f1 !== opts.f0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.f1), t + opts.dur);
  }
  const attack = opts.attack ?? 0.005;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(opts.peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);

  let lfo: OscillatorNode | undefined;
  if (opts.vibrato) {
    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = opts.vibrato.rate;
    lfoGain.gain.value = opts.vibrato.depth;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + opts.dur + 0.05);
  }

  osc.connect(gain).connect(s.out);
  osc.start(t);
  osc.stop(t + opts.dur + 0.05);
}

/** A filtered burst of noise: the basis of splats, crunches, sizzles and whooshes. */
export function noiseBurst(
  s: SynthContext,
  t: number,
  opts: {
    dur: number;
    peak: number;
    filter: BiquadFilterType;
    freq: number;
    freqEnd?: number;
    q?: number;
    attack?: number;
  },
): void {
  const { ctx } = s;
  const src = ctx.createBufferSource();
  src.buffer = s.noise;
  // Start somewhere random in the noise so repeated sounds aren't identical.
  const offset = Math.random() * 0.5;
  const filter = ctx.createBiquadFilter();
  filter.type = opts.filter;
  filter.Q.value = opts.q ?? 1;
  filter.frequency.setValueAtTime(opts.freq, t);
  if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.dur);
  const gain = ctx.createGain();
  const attack = opts.attack ?? 0.004;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(opts.peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(filter).connect(gain).connect(s.out);
  src.start(t, offset, opts.dur + 0.05);
}
