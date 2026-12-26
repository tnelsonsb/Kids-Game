/**
 * AUDIO MANIFEST: every sound the game can make, by id.
 *
 * Scenes call e.g. `app.audio.playSfx('pop')`. Each id either:
 *   - uses a REAL FILE if one exists named after the id
 *       effects: src/assets/audio/sfx/<id>.mp3 (or .m4a / .wav)
 *       music:   src/assets/audio/music/<id>.mp3 (or .m4a / .wav)
 *   - or falls back to the procedural `synth` recipe (sfx.ts / music.ts).
 *
 * So, to upgrade a sound: drop in a correctly named file. No code changes.
 * (Use .mp3 or .m4a. Older iPads can't play .ogg.)
 */

export interface AudioEntry {
  /** Name of the procedural recipe used when no file exists. */
  synth?: string;
  /** 0..1 loudness trim for this sound. */
  volume?: number;
}

export interface ResolvedAudioEntry extends AudioEntry {
  /** URL of a dropped-in file, if one was found at build time. */
  file?: string;
}

export interface ResolvedAudioManifest {
  sfx: Record<string, ResolvedAudioEntry>;
  music: Record<string, ResolvedAudioEntry>;
}

const SFX: Record<string, AudioEntry> = {
  tap: { synth: 'tap', volume: 0.7 },
  pop: { synth: 'pop' },
  pickup: { synth: 'pickup' },
  dropBack: { synth: 'dropBack' },
  squish: { synth: 'squish' },
  splat: { synth: 'splat' },
  sprinkle: { synth: 'sprinkle' },
  sparkle: { synth: 'sparkle' },
  whoosh: { synth: 'whoosh' },
  boing: { synth: 'boing' },
  ding: { synth: 'ding' },
  sizzle: { synth: 'sizzle' },
  chomp: { synth: 'chomp' },
  cheer: { synth: 'cheer' },
  note: { synth: 'note' },
  tick: { synth: 'tick', volume: 0.6 },
  clunk: { synth: 'clunk' },
  slice: { synth: 'slice' },
  yum: { synth: 'yum' },
  rise: { synth: 'rise' },
  ratchet: { synth: 'ratchet', volume: 0.8 },
  vroom: { synth: 'vroom', volume: 0.8 },
  siren: { synth: 'siren', volume: 0.7 },
  honk: { synth: 'honk', volume: 0.8 },
  spray: { synth: 'spray', volume: 0.7 },
  splash: { synth: 'splash' },
  scrape: { synth: 'scrape', volume: 0.8 },
  beep: { synth: 'beep', volume: 0.6 },
  rumble: { synth: 'rumble', volume: 0.7 },
  thud: { synth: 'thud' },
  lift: { synth: 'lift', volume: 0.6 },
  churn: { synth: 'churn', volume: 0.8 },
  glop: { synth: 'glop', volume: 0.8 },
  // The art studio.
  crayon: { synth: 'crayon' },
  brush: { synth: 'brush' },
  stamp: { synth: 'stamp' },
  scratch: { synth: 'scratch' },
  rain: { synth: 'rain' },
  firework: { synth: 'firework' },
  // Winter.
  saw: { synth: 'saw', volume: 0.8 },
  jingle: { synth: 'jingle', volume: 0.8 },
  crunch: { synth: 'crunch', volume: 0.8 },
  burp: { synth: 'burp', volume: 0.9 },
  // Bear City.
  whistle: { synth: 'whistle', volume: 0.8 },
  chug: { synth: 'chug', volume: 0.6 },
  jet: { synth: 'jet', volume: 0.8 },
  belt: { synth: 'belt', volume: 0.7 },
  quack: { synth: 'quack', volume: 0.8 },
  meow: { synth: 'meow', volume: 0.8 },
  giggle: { synth: 'giggle', volume: 0.8 },
  // The Whoosh Squad.
  rope: { synth: 'rope', volume: 0.8 },
  flap: { synth: 'flap', volume: 0.8 },
  ring: { synth: 'ring', volume: 0.7 },
  skate: { synth: 'skate', volume: 0.6 },
  bubble: { synth: 'bubble', volume: 0.8 },
};

const MUSIC: Record<string, AudioEntry> = {
  title: { synth: 'title' },
  kitchen: { synth: 'kitchen' },
  oven: { synth: 'oven' },
  party: { synth: 'party' },
  lullaby: { synth: 'lullaby' },
  garage: { synth: 'garage' },
  drive: { synth: 'drive' },
  construction: { synth: 'construction' },
  farm: { synth: 'farm' },
  studio: { synth: 'studio' },
  winter: { synth: 'winter' },
  city: { synth: 'city' },
  hero: { synth: 'hero' },
};

// Vite looks in these folders at build time and bundles whatever it finds.
const sfxFiles = import.meta.glob('../assets/audio/sfx/*.{mp3,m4a,wav,aac}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;
const musicFiles = import.meta.glob('../assets/audio/music/*.{mp3,m4a,wav,aac}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export function filesById(globResult: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [path, url] of Object.entries(globResult)) {
    const id = path.split('/').pop()!.replace(/\.[^.]+$/, '');
    out[id] = url;
  }
  return out;
}

function resolve(
  entries: Record<string, AudioEntry>,
  files: Record<string, string>,
): Record<string, ResolvedAudioEntry> {
  const out: Record<string, ResolvedAudioEntry> = {};
  for (const [id, e] of Object.entries(entries)) out[id] = { ...e, file: files[id] };
  // A dropped-in file with a brand-new id also works, even without an entry above.
  for (const [id, file] of Object.entries(files)) out[id] ??= { file };
  return out;
}

export const AUDIO_MANIFEST: ResolvedAudioManifest = {
  sfx: resolve(SFX, filesById(sfxFiles)),
  music: resolve(MUSIC, filesById(musicFiles)),
};
