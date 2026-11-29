/**
 * VOICE-LINE MANIFEST: everything the game says out loud, by id.
 *
 * - `{name}` is replaced with the child's name from parent settings. If no name
 *   is set, it's left out neatly ("Great job, {name}!" -> "Great job!").
 * - To use YOUR OWN VOICE: record a clip and save it as
 *       src/assets/voice/<id>.m4a   (or .mp3 / .wav)
 *   e.g. src/assets/voice/common.greatJob.m4a
 *   It's then used instead of the robot voice automatically.
 *
 * Each activity adds its own lines (see its config folder); these are shared.
 */
export const COMMON_VOICE_LINES: Record<string, string> = {
  'common.tapToPlay': 'Tap the big button to play!',
  'common.letsCook': "Let's cook, {name}!",
  'common.greatJob': 'Great job, {name}!',
  'common.yay': 'Yay!',
  'common.wow': 'Wow!',
  'common.youDidIt': 'You did it!',
  'common.again': "Let's do it again!",
  'number.1': 'One!',
  'number.2': 'Two!',
  'number.3': 'Three!',
  'number.4': 'Four!',
  'number.5': 'Five!',
  'number.6': 'Six!',
  'number.7': 'Seven!',
  'number.8': 'Eight!',
  'number.9': 'Nine!',
  'number.10': 'Ten!',
};

const voiceFiles = import.meta.glob('../assets/voice/*.{m4a,mp3,wav,aac}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/** Recorded clips found at build time, by line id. */
export const VOICE_FILES: Record<string, string> = Object.fromEntries(
  Object.entries(voiceFiles).map(([path, url]) => [path.split('/').pop()!.replace(/\.[^.]+$/, ''), url]),
);
