/**
 * Everything the "Build a swimming pool" job says. To use your own voice, record a clip
 * and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/pool.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Some lines are borrowed from Bear's house (house.*) and the playground (park.*).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const POOL_VOICE: Record<string, string | string[]> = {
  'pool.name': 'The swimming pool!',
  'pool.intro': ["Let's build a swimming pool for Bear, {name}!", 'Hard hats on! We are building a pool! Splash, splash!'],

  'pool.dig.intro': 'First, we dig a big hole! Move the bucket... over the dirt!',
  'pool.dig.done': ['What a big hole! Just right for a pool!', 'Super digging, {name}!'],

  'pool.pour.intro': "Now let's pour the cement... into the hole!",
  'pool.pour.done': ['Look! A real swimming pool!', 'All smooth! Now it needs water!'],

  'pool.fill.intro': "Let's fill it up with water! Here comes the hose!",
  'pool.fill.hint': ['Touch the pool... and splash in the water!', 'Slide your finger... fill it up, up, up!'],
  'pool.fill.done': ['The pool is full of water! Splash!', 'All full! Great job, {name}!'],

  'pool.crane.intro': 'Up goes the crane! Lift it... onto its shadow!',
  'pool.crane.hint': ['Move it... onto its shadow!', 'Slide your finger... and build the pool!'],
  'pool.crane.board': ['A diving board! Boing, boing!', 'A diving board!'],
  'pool.crane.ladder': ['A ladder!', 'A ladder, to climb out!'],
  'pool.crane.umbrella': ['A big umbrella!', 'An umbrella, for the shade!'],
  'pool.crane.done': ['What a super swimming pool, {name}!', 'We built a pool! Wow!'],

  'pool.paint.intro': "Let's paint the pool! Pick a color!",
  'pool.paint.hint': ['Drag a paint can... onto the diving board!', 'Which color do you like, {name}? Paint the umbrella!'],
  'pool.paint.done': ['So bright and pretty!', 'What lovely colors! Bear loves it!'],

  'pool.deco.intro': "Let's make it fun! A duck, a beach ball, and more!",
  'pool.deco.hint': ['Drag the duck... into the pool!', 'Put a beach ball by the pool!'],
  'pool.deco.done': ['What a beautiful pool!', 'All ready for swimming! Great job, {name}!'],
  'pool.deco.duck': ['A little duck! Quack, quack!', 'A rubber duck!'],
  'pool.deco.beachball': 'A beach ball!',
  'pool.deco.palm': 'A palm tree!',
  'pool.deco.lifering': 'A swim ring!',
  'pool.deco.starfish': 'A starfish!',
  'pool.deco.shell': 'A seashell!',

  'pool.play.intro': 'Bear wants to swim! Where should he go?',
  'pool.play.hint': ['Tap the diving board... or the water!', 'Where should Bear swim, {name}? Tap it!'],
  'pool.play.dive': ['Boing, boing... SPLASH!', 'Up on the diving board!'],
  'pool.play.float': ['Floating in the water! Splish, splash!', 'In he goes!'],
  'pool.play.rest': ['A little rest in the shade!', 'Ahh, nice and cool!'],
  'pool.play.cheer': ['Bear loves his swimming pool!', 'What a splashy day! Great job, {name}!'],

  'pool.again': ['Should we build another pool?', 'Want to build one more?'],
};
