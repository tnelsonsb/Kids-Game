// Turns every voice line into an MP3 with offline text-to-speech. The game's voice is
// "teacher": Kokoro's af_heart + af_sky voices blended, a little slow (warm and
// sing-song, picked by the owner). The older Piper voices are kept for comparison.
//
//   npm run make-voice              make any lines that are new or changed
//   npm run make-voice -- --force   remake everything
//   npm run make-voice -- --sample  make just a few samples into tools/voicegen/samples/<voice>/
//   add  --voice heart  (or kristin, ljspeech) to try a different voice than the default below
//   npm run make-voice -- --name Sam         also make "Great job, Sam!" versions of {name} lines
//   npm run make-voice -- --remove-name Sam  delete that name's versions again
//   (Names are remembered in tools/voicegen/names.json, which stays on this PC. Note: the
//    clips themselves go into src/assets/voice/, so they're uploaded with the game.)
//
// Needs the private toolbox in tools/voicegen/ (Kokoro + Piper + voices), which is
// not uploaded to GitHub. Lines you've recorded yourself (.m4a/.wav) are never
// overwritten: they always win.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PIZZA_VOICE } from '../src/activities/pizza/voice.ts';
import { RAINBOW_VOICE } from '../src/activities/rainbow-pizza/voice.ts';
import { CUPCAKE_VOICE } from '../src/activities/cupcake/voice.ts';
import { SMOOTHIE_VOICE } from '../src/activities/smoothie/voice.ts';
import { TEST_KITCHEN_VOICE } from '../src/activities/test-kitchen/config.ts';
import { COMMON_VOICE_LINES } from '../src/manifests/voiceLines.ts';

const PYTHON = 'tools/voicegen/.venv/Scripts/python.exe';

/** The voices in the toolbox: which engine makes each one. */
const VOICES: Record<string, { engine: 'kokoro' | 'piper'; file: string }> = {
  teacher: { engine: 'kokoro', file: 'tools/voicegen/voices/kokoro-v1.0.onnx' },
  heart: { engine: 'kokoro', file: 'tools/voicegen/voices/kokoro-v1.0.onnx' },
  kristin: { engine: 'piper', file: 'tools/voicegen/voices/en_US-kristin-medium.onnx' },
  ljspeech: { engine: 'piper', file: 'tools/voicegen/voices/en_US-ljspeech-high.onnx' },
};
/** The voice the game ships with. */
const DEFAULT_VOICE = 'teacher';

const cli = process.argv.slice(2);
const vi = cli.indexOf('--voice');
const voiceName = vi >= 0 ? cli.splice(vi, 2)[1] : DEFAULT_VOICE;
const VOICE = VOICES[voiceName];
if (!VOICE) {
  console.error(`Unknown voice "${voiceName}". Choose one of: ${Object.keys(VOICES).join(', ')}`);
  process.exit(1);
}

if (!existsSync(PYTHON) || !existsSync(VOICE.file)) {
  console.error('The voice toolbox is missing (tools/voicegen). Ask Claude to set it up again.');
  process.exit(1);
}

/** Same rule as the game: "{name}" is left out neatly when there's no name. */
function withoutName(text: string): string {
  let out = text.replaceAll('{name}', '');
  out = out.replace(/\s*,\s*([!?.])/g, '$1').replace(/^\s*,\s*/, '').replace(/\s{2,}/g, ' ').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Must match nameSlug() in src/core/voice/VoicePlayer.ts. */
function nameSlug(name: string): string {
  return name.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

mkdirSync('tools/voicegen', { recursive: true });

// Names to make personal versions for (remembered between runs).
const NAMES_FILE = 'tools/voicegen/names.json';
let names: string[] = existsSync(NAMES_FILE) ? JSON.parse(readFileSync(NAMES_FILE, 'utf8')) : [];
for (const flag of ['--name', '--remove-name']) {
  const i = cli.indexOf(flag);
  if (i < 0) continue;
  const name = cli.splice(i, 2)[1]?.trim();
  if (!name) continue;
  names = names.filter((n) => nameSlug(n) !== nameSlug(name));
  if (flag === '--name') names.push(name);
}
writeFileSync(NAMES_FILE, JSON.stringify(names, null, 2));

const all = { ...COMMON_VOICE_LINES, ...PIZZA_VOICE, ...RAINBOW_VOICE, ...CUPCAKE_VOICE, ...SMOOTHIE_VOICE, ...TEST_KITCHEN_VOICE };
const lines = Object.entries(all).map(([id, text]) => ({ id, text: withoutName(text) }));
for (const name of names) {
  for (const [id, text] of Object.entries(all)) {
    if (text.includes('{name}')) lines.push({ id: `${id}@${nameSlug(name)}`, text: text.replaceAll('{name}', name) });
  }
}

writeFileSync('tools/voicegen/lines.json', JSON.stringify(lines, null, 2));

const args = ['scripts/make_voice.py', '--lines', 'tools/voicegen/lines.json', '--engine', VOICE.engine, '--voice', voiceName, '--out', 'src/assets/voice', ...cli];
const result = spawnSync(PYTHON, args, { stdio: 'inherit' });
process.exit(result.status ?? 1);
