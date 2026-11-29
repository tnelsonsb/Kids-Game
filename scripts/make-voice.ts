// Turns every voice line into a natural-sounding MP3 using Piper (offline
// text-to-speech) and the public-domain "Kristin" voice.
//
//   npm run make-voice              make any lines that are new or changed
//   npm run make-voice -- --force   remake everything
//   npm run make-voice -- --sample  make just a few samples into tools/voicegen/samples/<voice>/
//   add  --voice ljspeech  (or kristin) to try a different voice than the default below
//
// Needs the private toolbox in tools/voicegen/ (Piper + the voice), which is
// not uploaded to GitHub. Lines you've recorded yourself (.m4a/.wav) are never
// overwritten: they always win.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { PIZZA_VOICE } from '../src/activities/pizza/voice.ts';
import { TEST_KITCHEN_VOICE } from '../src/activities/test-kitchen/config.ts';
import { COMMON_VOICE_LINES } from '../src/manifests/voiceLines.ts';

const PYTHON = 'tools/voicegen/.venv/Scripts/python.exe';

/** The voices in the toolbox (all public domain). */
const VOICES: Record<string, string> = {
  kristin: 'tools/voicegen/voices/en_US-kristin-medium.onnx',
  ljspeech: 'tools/voicegen/voices/en_US-ljspeech-high.onnx',
};
/** The voice the game ships with. */
const DEFAULT_VOICE = 'kristin';

const cli = process.argv.slice(2);
const vi = cli.indexOf('--voice');
const voiceName = vi >= 0 ? cli.splice(vi, 2)[1] : DEFAULT_VOICE;
const MODEL = VOICES[voiceName];
if (!MODEL) {
  console.error(`Unknown voice "${voiceName}". Choose one of: ${Object.keys(VOICES).join(', ')}`);
  process.exit(1);
}

if (!existsSync(PYTHON) || !existsSync(MODEL)) {
  console.error('The voice toolbox is missing (tools/voicegen). Ask Claude to set it up again.');
  process.exit(1);
}

/** Same rule as the game: "{name}" is left out neatly when there's no name. */
function withoutName(text: string): string {
  let out = text.replaceAll('{name}', '');
  out = out.replace(/\s*,\s*([!?.])/g, '$1').replace(/^\s*,\s*/, '').replace(/\s{2,}/g, ' ').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}

const all = { ...COMMON_VOICE_LINES, ...PIZZA_VOICE, ...TEST_KITCHEN_VOICE };
const lines = Object.entries(all).map(([id, text]) => ({ id, text: withoutName(text) }));

mkdirSync('tools/voicegen', { recursive: true });
writeFileSync('tools/voicegen/lines.json', JSON.stringify(lines, null, 2));

const args = ['scripts/make_voice.py', '--lines', 'tools/voicegen/lines.json', '--model', MODEL, '--out', 'src/assets/voice'];
args.push('--voice-name', voiceName, ...cli);
const result = spawnSync(PYTHON, args, { stdio: 'inherit' });
process.exit(result.status ?? 1);
