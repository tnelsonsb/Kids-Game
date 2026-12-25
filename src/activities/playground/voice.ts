/**
 * Everything the "Build a playground" job says. To use your own voice, record a clip
 * and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/park.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Some lines are borrowed from Bear's house (house.*): digging, mixing, pouring, flowers.
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const PLAYGROUND_VOICE: Record<string, string | string[]> = {
  'park.name': 'The playground!',
  'park.intro': ["Let's build a playground for Bear, {name}!", 'Hard hats on! We are building a playground!'],

  'park.dig.intro': 'First, we dig! Move the bucket... over the dirt!',
  'park.dig.done': ['All flat and ready! Super digging!', 'Great digging, {name}!'],

  'park.mix.intro': 'Bye bye, digger! Here comes the cement mixer!',

  'park.pour.done': ['A nice flat floor for the playground!', 'All smooth! Now we can build!'],

  'park.crane.hint': ['Move it... onto its shadow!', 'Slide your finger... and build the playground!'],
  'park.crane.swings': 'The swing set!',
  'park.crane.seat': ['A swing!', 'Swing, swing, swing!'],
  'park.crane.slide': ['A big slide!', 'Wheee! A slide!'],
  'park.crane.sandbox': ['A sandbox!', 'Sand to dig in!'],
  'park.crane.done': ['We built a playground! Wow!', 'What a super playground, {name}!'],

  'park.paint.intro': "Let's paint the playground! Pick a color!",
  'park.paint.hint': ['Drag a paint can... onto the slide!', 'Which color do you like, {name}? Paint the swings!'],
  'park.paint.done': ['What a bright playground!', 'So colorful! Bear loves it!'],

  'park.deco.intro': "Let's make it fun! Balloons, flags, and more!",
  'park.deco.hint': ['Drag a balloon... onto the playground!', 'Put a flag on the slide!'],
  'park.deco.balloon': 'A balloon!',
  'park.deco.flag': 'A flag!',
  'park.deco.ball': 'A ball!',
  'park.deco.bucket': 'A bucket!',
  'park.deco.done': ['What a fun playground, {name}!', 'It looks wonderful!'],

  'park.play.intro': 'Bear, come and play!',
  'park.play.hint': ['Tap the slide... or the swing!', 'Where should Bear play, {name}? Tap it!'],
  'park.play.slide': ['Up, up, up... and wheee!', 'Down the slide, Bear!'],
  'park.play.swing': ['Swing high, Bear!', 'Back and forth... and back and forth!'],
  'park.play.sand': ['Dig, dig, dig in the sand!', 'Sandy paws! Dig, dig, dig!'],
  'park.play.cheer': ['Bear loves his playground!', 'What a happy Bear! Great building, {name}!'],

  'park.again': ['Should we build another playground?', 'Want to build one more?'],
};
