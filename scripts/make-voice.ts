// Turns every voice line into an MP3. The game's voice is "elevenlabs" (made online, costs
// credits; the key is in .env, which is never uploaded). "teacher" is the voice before it:
// Kokoro's af_heart + af_sky blended, a little slow, made offline on this PC for free. The
// older Piper voices are kept for comparison.
//
//   npm run make-voice              make any lines that are new or changed
//   npm run make-voice -- --dry-run         only count: how many clips, how many credits
//   npm run make-voice -- --check           look for missing, silent or odd clips (free)
//   npm run make-voice -- --only pizza.intro   redo single lines (a new take; repeat --only for more)
//   npm run make-voice -- --force   remake everything (pays for everything again)
//   npm run make-voice -- --sample  make just a few samples into tools/voicegen/samples/<voice>/
//   add  --voice teacher  (or heart, kristin, ljspeech) to try a different voice than the default below
//   npm run make-voice -- --name Sam         also make "Great job, Sam!" versions of {name} lines
//   npm run make-voice -- --remove-name Sam  delete that name's versions again
//   (Names are remembered in tools/voicegen/names.json, which stays on this PC. Note: the
//    clips themselves go into src/assets/voice/, so they're uploaded with the game.)
//
// How a line is said ([whispers], [giggles]...) goes in scripts/voiceTags.json by clip id,
// never in the line's words: the iPad's own backup voice would read the tag aloud.
//
// Needs the private toolbox in tools/voicegen/ (Kokoro + Piper + voices), which is
// not uploaded to GitHub. Lines you've recorded yourself (.m4a/.wav) are never
// overwritten: they always win.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { allVoiceLines } from './voiceSources.ts';

/** The toolbox is in the main project folder; a second copy of the project (git worktree) borrows it. */
function findToolbox(): string {
  const here = 'tools/voicegen';
  if (existsSync(`${here}/.venv`)) return here;
  try {
    const git = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim();
    return `${dirname(git)}/tools/voicegen`;
  } catch {
    return here;
  }
}
const TOOLBOX = findToolbox();
const PYTHON = `${TOOLBOX}/.venv/Scripts/python.exe`;
const TAGS_FILE = 'scripts/voiceTags.json';

/** The voices in the toolbox: which engine makes each one. */
const VOICES: Record<string, { engine: 'elevenlabs' | 'kokoro' | 'piper'; file?: string }> = {
  elevenlabs: { engine: 'elevenlabs' },
  teacher: { engine: 'kokoro', file: 'voices/kokoro-v1.0.onnx' },
  heart: { engine: 'kokoro', file: 'voices/kokoro-v1.0.onnx' },
  kristin: { engine: 'piper', file: 'voices/en_US-kristin-medium.onnx' },
  ljspeech: { engine: 'piper', file: 'voices/en_US-ljspeech-high.onnx' },
};
/** The voice the game ships with. */
const DEFAULT_VOICE = 'elevenlabs';

const cli = process.argv.slice(2);
const vi = cli.indexOf('--voice');
const voiceName = vi >= 0 ? cli.splice(vi, 2)[1] : DEFAULT_VOICE;
const VOICE = VOICES[voiceName];
if (!VOICE) {
  console.error(`Unknown voice "${voiceName}". Choose one of: ${Object.keys(VOICES).join(', ')}`);
  process.exit(1);
}

if (!existsSync(PYTHON) || (VOICE.file && !existsSync(`${TOOLBOX}/${VOICE.file}`))) {
  console.error('The voice toolbox is missing (tools/voicegen). Ask Claude to set it up again.');
  process.exit(1);
}

/** Same rule as the game: "{name}" is left out neatly when there's no name. */
function withoutName(text: string): string {
  let out = text.replaceAll('{name}', '');
  out = out.replace(/\s*,\s*([!?.])/g, '$1').replace(/\s+([!?.])/g, '$1').replace(/^\s*,\s*/, '').replace(/\s{2,}/g, ' ').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Must match nameSlug() in src/core/voice/VoicePlayer.ts. */
function nameSlug(name: string): string {
  return name.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Names to make personal versions for (remembered between runs).
const NAMES_FILE = `${TOOLBOX}/names.json`;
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

const all = await allVoiceLines();
const tags: Record<string, string> = JSON.parse(readFileSync(TAGS_FILE, 'utf8'));
for (const [id, tag] of Object.entries(tags)) {
  const problem = !(id in all) ? 'no voice line has this id' : !/^(\[[^[\]]+\]\s*)+$/.test(tag) ? 'a tag looks like [whispers]' : '';
  if (problem) {
    console.error(`${TAGS_FILE}: "${id}": ${problem}.`);
    process.exit(1);
  }
}
const lines = Object.entries(all).map(([id, text]) => ({ id, text: withoutName(text), tags: tags[id] }));
for (const name of names) {
  for (const [id, text] of Object.entries(all)) {
    if (text.includes('{name}')) lines.push({ id: `${id}@${nameSlug(name)}`, text: text.replaceAll('{name}', name), tags: tags[id] });
  }
}

writeFileSync(`${TOOLBOX}/lines.json`, JSON.stringify(lines, null, 2));

const args = ['scripts/make_voice.py', '--lines', `${TOOLBOX}/lines.json`, '--toolbox', TOOLBOX, '--engine', VOICE.engine, '--voice', voiceName, '--out', 'src/assets/voice', ...cli];
const result = spawnSync(PYTHON, args, { stdio: 'inherit' });
process.exit(result.status ?? 1);
