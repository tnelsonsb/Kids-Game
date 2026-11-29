/**
 * VOICE FILES: finds your recorded clips (src/assets/voice/<line id>.m4a) at
 * build time. The words themselves live in voiceLines.ts and each activity's voice.ts.
 */
export { COMMON_VOICE_LINES } from './voiceLines';

const voiceFiles = import.meta.glob('../assets/voice/*.{m4a,mp3,wav,aac}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/**
 * Clips found at build time, by line id. If a line has both a generated .mp3
 * and your own recording (.m4a/.wav/.aac), your recording wins.
 */
export const VOICE_FILES: Record<string, string> = {};
for (const [path, url] of Object.entries(voiceFiles)) {
  const file = path.split('/').pop()!;
  const id = file.replace(/\.[^.]+$/, '');
  const isMp3 = file.endsWith('.mp3');
  if (!VOICE_FILES[id] || !isMp3) VOICE_FILES[id] = url;
}
