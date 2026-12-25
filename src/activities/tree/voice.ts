/**
 * Everything the "Bear's Christmas tree" game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/tree.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const TREE_VOICE: Record<string, string | string[]> = {
  'tree.name': "Bear's Christmas tree!",
  'tree.intro': ["Let's find a Christmas tree for Bear's house!", 'Hello, {name}! Let\'s go and get a Christmas tree!'],
  'tree.again': ['Get another tree!', "Let's do it again!"],

  'tree.pick.intro': 'Look at all the trees! Which one do you like? Tap a tree!',
  'tree.pick.hint': ['Tap a tree... pick your favorite!', 'Which tree? Tap one!'],
  'tree.pick.done': ['This one! What a beautiful tree!', 'Great choice, {name}! That is the perfect tree!'],

  'tree.saw.intro': "Let's saw the tree! Rub back and forth, back and forth!",
  'tree.saw.hint': ['Back and forth... saw, saw, saw!', 'Rub your finger back and forth!'],
  'tree.saw.done': ['Timber! Down it goes, into the soft snow!', 'The tree is down! Great sawing, {name}!'],

  'tree.haul.intro': "Let's take the tree home on the sled! Slide it along!",
  'tree.haul.hint': ['Push the sled... all the way home!', 'Slide your finger... push, push, push!'],
  'tree.haul.done': ['Home we go! Whee!', 'Off to Bear\'s house!'],

  'tree.stand.intro': "We're home! Let's stand the tree up. Tap the tree!",
  'tree.stand.hint': ['Tap the tree... up it goes!', 'Put the tree in its stand!'],
  'tree.stand.done': ['There! Our tree is standing tall!', 'Look how tall it is!'],

  'tree.lights.intro': "Let's put on the lights! Draw across the tree!",
  'tree.lights.hint': ['Slide your finger across the tree... lights, lights, lights!', 'Draw on the tree to add more lights!'],
  'tree.lights.done': ['So many twinkly lights!', 'Look at the lights twinkle!'],

  'tree.orn.intro': "Now let's hang the ornaments! Put them on the tree!",
  'tree.orn.hint': ['Take an ornament... and put it on the tree!', 'Hang it on a branch!'],
  'tree.orn.done': ['What a pretty tree!', 'Beautiful decorating, {name}!'],
  'tree.orn.red': 'A red ball!',
  'tree.orn.blue': 'A blue ball!',
  'tree.orn.cane': 'A candy cane!',
  'tree.orn.bell': 'A jingle bell!',
  'tree.orn.gingerbread': 'A gingerbread man!',
  'tree.orn.snowflake': 'A snowflake!',

  'tree.star.intro': 'One more thing... the star! Put the star on top of the tree!',
  'tree.star.hint': ['Take the star... all the way to the top!', 'Tap the star!'],
  'tree.star.done': ['Ooh, look! The tree is shining! And presents!', 'Wow, {name}! Our Christmas tree is all lit up!'],
};
