/**
 * Everything the "Free drawing" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/doodle.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * The color and tool names are shared (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const DOODLE_VOICE: Record<string, string | string[]> = {
  'doodle.name': 'Drawing!',
  'doodle.intro': ["Let's draw a picture together!", 'Hello, {name}! Time to draw!'],
  'doodle.again': ['Draw another picture!', "Let's draw again!"],

  'doodle.crayon.intro': 'Pick a color... and draw with your finger!',
  'doodle.crayon.hint': ['Draw with your finger... swirl, swirl, swirl!', 'Pick a color, then draw on the paper!'],
  'doodle.crayon.done': ['What lovely lines!', 'Beautiful drawing, {name}!'],
  'doodle.magic.intro': ['Now... magic brushes! Rainbow... and sparkles!', 'Ooh, magic brushes! Try the rainbow!'],
  'doodle.magic.hint': ['Draw a rainbow line... all around!', 'Tap the sparkle wand... and draw!'],
  'doodle.magic.done': ['So sparkly! So colorful!', 'Magic! What a rainbow, {name}!'],
  'doodle.stamp.intro': ['Stamps! Tap the paper... stamp, stamp, stamp!', "Let's add stamps! Stars, hearts, flowers!"],
  'doodle.stamp.hint': ['Tap the paper to stamp!', 'Stamp, stamp! Tap anywhere on the paper!'],
  'doodle.stamp.done': ['Stamp-tastic!', 'What pretty stamps, {name}!'],
  'doodle.show': ['A golden frame for your picture! You are a real artist, {name}!', 'Look at your picture! It belongs in a museum!'],
};
