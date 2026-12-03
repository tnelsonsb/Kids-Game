/**
 * Everything the "Build Bear a house" job says. To use your own voice, record a clip
 * and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/house.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * The counting ("One! Two!...") is shared: common.count.* in manifests/voiceLines.ts.
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const BEAR_HOUSE_VOICE: Record<string, string | string[]> = {
  'house.name': "Bear's house!",
  'house.intro': ["Bear needs a new house! Let's build it together!", "Hard hats on! Let's build a house for Bear!"],

  'house.dig.intro': 'First, we dig! Move the bucket... over the dirt!',
  'house.dig.hint': ['Scoop, scoop, scoop! Slide the bucket over the dirt!', 'Dig, dig, dig! Move your finger on the dirt!'],
  'house.dig.done': ['What a great big hole! Super digging!', 'All dug out! Great job, {name}!'],

  'house.load.intro': 'Here comes the dump truck! Beep, beep, beep!',
  'house.load.arrive': "Let's fill the truck with dirt! Tap the dirt pile!",
  'house.load.hint': ['Scoop the dirt... into the truck!', 'Tap the dirt pile... and fill the truck!'],
  'house.load.done': ['The truck is full! Great scooping!', 'All full! What a strong digger!'],

  'house.again': ['Should we build another house?', 'Want to build one more?'],
};
