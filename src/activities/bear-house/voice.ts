/**
 * Everything the "Build Bear a house" job says. To use your own voice, record a clip
 * and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/house.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * The counting ("One! Two!...") is shared: common.count.* in manifests/voiceLines.ts.
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const BEAR_HOUSE_VOICE: Record<string, string | string[]> = {
  'house.name': "Bear's house!",
  'house.intro': ["Bear needs a new house! Let's build it together, {name}!", "Hard hats on! Let's build a house for Bear!"],

  'house.dig.intro': 'First, we dig! Move the bucket... over the dirt!',
  'house.dig.hint': ['Scoop, scoop, scoop! Slide the bucket over the dirt!', 'Dig, dig, dig! Move your finger on the dirt!'],
  'house.dig.done': ['What a great big hole! Super digging!', 'All dug out! Great job, {name}!'],

  'house.load.intro': 'Here comes the dump truck! Beep, beep, beep!',
  'house.load.arrive': "Let's fill the truck with dirt! Tap the dirt pile!",
  'house.load.hint': ['Scoop the dirt... into the truck!', 'Tap the dirt pile... and fill the truck!'],
  'house.load.done': ['The truck is full! Great scooping, {name}!', 'All full! What a strong digger!'],

  'house.dump.intro': 'Bye bye, digger! Bear hops in the dump truck...',
  'house.dump.hint': ['Push the big green button... and hold it!', 'Hold the button... up goes the dirt!'],
  'house.dump.done': ['Whoosh! All the dirt slid out!', 'Dump, dump, dump! Great job, {name}!'],

  'house.mix.intro': 'Here comes the cement mixer! Beep, beep, beep!',
  'house.mix.arrive': 'Spin the drum! Swirl your finger round and round!',
  'house.mix.hint': ['Round and round and round... spin the drum!', 'Swirl, swirl, swirl the cement!'],
  'house.mix.done': ['The cement is all mixed! Super spinning, {name}!', 'Mixed and ready! Great job!'],

  'house.pour.intro': "Now let's pour the cement... into the hole!",
  'house.pour.hint': ['Touch the hole... and pour the cement!', 'Slide your finger... to fill the hole!'],
  'house.pour.done': ['All smooth and flat! Now we can build!', "What a perfect floor for Bear's house!"],

  'house.crane.intro': 'Up goes the big crane! Bear is driving it!',
  'house.crane.hint': ['Move the block... onto its shadow!', 'Slide your finger... and build the house!'],
  'house.crane.wall': ['A wall!', 'Clunk! A big wall!'],
  'house.crane.window': ['A window!', 'Peekaboo window!'],
  'house.crane.roof': 'And the roof on top!',
  'house.crane.done': ['We built a house! Wow!', 'What a super house, {name}!'],

  'house.paint.intro': "Let's paint Bear's house! Pick a color!",
  'house.paint.hint': ['Drag a paint can... onto the house!', 'Which color do you like, {name}? Paint the house!'],
  'house.paint.done': ['What a beautiful color!', 'So pretty! Bear loves it!'],

  'house.deco.intro': "Now let's make it cozy! A door, flowers, and more!",
  'house.deco.hint': ['Drag a flower... onto the house!', 'Put a door on the house!'],
  'house.deco.door': 'A door!',
  'house.deco.tulip': 'A tulip!',
  'house.deco.sunflower': 'A sunflower!',
  'house.deco.bush': 'A bush!',
  'house.deco.chimney': 'A chimney!',
  'house.deco.mailbox': 'A mailbox!',
  'house.deco.heart': 'A heart!',
  'house.deco.star': 'A star!',
  'house.deco.done': ['What a cozy house, {name}!', 'It looks wonderful!'],

  'house.movein.intro': 'Bear, come and see your new house!',
  'house.movein.welcome': ['Welcome home, Bear!', 'Bear loves his new house! Thank you, {name}!'],

  'house.again': ['Should we build another house?', 'Want to build one more?'],
};
