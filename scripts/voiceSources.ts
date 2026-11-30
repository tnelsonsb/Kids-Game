// Finds every voice line the game has, so the voice scripts never need editing when a
// food is added: the shared lines, plus each activity's lines (any export ending in
// _VOICE, from src/activities/<name>/voice.ts, or config.ts for the test kitchen).
import { existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { COMMON_VOICE_LINES } from '../src/manifests/voiceLines.ts';

export interface VoiceGroup {
  title: string;
  lines: Record<string, string>;
}

/** "rainbow-pizza" -> "Rainbow pizza" */
const titleOf = (dir: string) => dir.charAt(0).toUpperCase() + dir.slice(1).replaceAll('-', ' ');

export async function voiceGroups(): Promise<VoiceGroup[]> {
  const groups: VoiceGroup[] = [{ title: 'Shared (every activity)', lines: COMMON_VOICE_LINES }];
  const root = 'src/activities';
  const dirs = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => (a === 'test-kitchen' ? 1 : b === 'test-kitchen' ? -1 : a.localeCompare(b)));
  for (const dir of dirs) {
    const file = ['voice.ts', 'config.ts'].map((f) => `${root}/${dir}/${f}`).find((f) => existsSync(f));
    if (!file) continue;
    const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
    for (const [name, value] of Object.entries(mod)) {
      if (name.endsWith('_VOICE') && value && typeof value === 'object') groups.push({ title: titleOf(dir), lines: value as Record<string, string> });
    }
  }
  return groups;
}

/** Every line in one object (id -> text). */
export async function allVoiceLines(): Promise<Record<string, string>> {
  return Object.assign({}, ...(await voiceGroups()).map((g) => g.lines));
}
