/**
 * Everything the cupcake game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/cupcake.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const CUPCAKE_VOICE: Record<string, string | string[]> = {
  'cupcake.name': 'Cupcake!',
  'cupcake.intro': ["Let's bake some cupcakes!", "Hello, {name}! Let's bake some yummy cupcakes!"],

  'cupcake.ingredients.intro': "Let's make cupcake batter! Put everything... in the bowl!",
  'cupcake.ingredients.hint': ['Drag it... into the bowl!', 'Put it in the bowl... plop!', 'What goes in next? Tap it!'],
  'cupcake.ingredients.done': ['Everything is in the bowl!', 'All in! Great job, {name}!'],

  'cupcake.mix.intro': "Let's stir the batter... round and round!",
  'cupcake.mix.hint': [
    'Stir, stir, stir with the spoon!',
    'Round and round... stir the batter!',
    'Use your finger... to stir with the spoon!',
  ],
  'cupcake.mix.done': [
    'Ooh, nice and smooth!',
    'Great stirring, {name}!',
    'All mixed up! Nice job!',
  ],

  'cupcake.pour.intro': "Now let's pour the batter... into the cups!",
  'cupcake.pour.hint': [
    'Pour the batter... into a cup!',
    'Drag the bowl... over a cup!',
    'Fill up the cups... with batter!',
  ],
  'cupcake.pour.done': [
    'All the cups are full!',
    'Full, full, full! Great pouring!',
    'Look! Every cup is full!',
  ],

  'cupcake.bake.intro': 'Into the oven they go!',
  'cupcake.bake.hint': [
    'Slide the cupcakes... into the oven!',
    'Push the cupcakes... into the oven!',
    'In they go... slide them in!',
  ],
  'cupcake.bake.baking': "Ooh, they're getting warm! Let's watch them rise.",
  'cupcake.bake.done': [
    'Ding! Golden cupcakes!',
    'Ding! Look how they grew!',
    'Ding! Warm and golden!',
  ],

  'cupcake.frost.intro': 'Pick a frosting color!',
  'cupcake.frost.hint': [
    'Drag a color... onto a cupcake!',
    'Pick a color... and drag it to a cupcake!',
    'Which color? Drag it... onto a cupcake!',
  ],
  'cupcake.frost.done': [
    'Ooh, so many colors!',
    'So pretty!',
    'What pretty frosting!',
  ],

  'color.pink': 'Pink!',
  'color.blue': 'Blue!',
  'color.yellow': 'Yellow!',
  'color.purple': 'Purple!',
  'color.green': 'Green!',
  'color.chocolate': 'Chocolate!',

  'cupcake.sprinkles.intro': 'Time for sprinkles!',
  'cupcake.sprinkles.hint': [
    'Shake, shake, shake the sprinkles!',
    'Wiggle your finger... to shake the sprinkles!',
    'Sprinkle, sprinkle... all over!',
  ],
  'cupcake.sprinkles.done': [
    'Wow! Rainbow sprinkles!',
    'So many sprinkles!',
    'Sparkly sprinkles! Great job, {name}!',
  ],

  'cupcake.treats.intro': "Let's add some treats on top!",
  'cupcake.treats.hint': [
    'Put a treat... on a cupcake!',
    'Pick a treat... and put it on top!',
    'Drag a treat... onto a cupcake!',
  ],
  'cupcake.treats.done': [
    'Wow! What yummy cupcakes!',
    'What fancy cupcakes, {name}!',
    'Ooh, so many treats!',
  ],

  'treat.cherry': 'Cherry!',
  'treat.strawberry': 'Strawberry!',
  'treat.blueberry': 'Blueberry!',
  'treat.chip': 'Chocolate chip!',
  'treat.heart': 'Candy heart!',
  'treat.gummy': 'Gummy bear!',
  'treat.marshmallow': 'Marshmallow!',
  'treat.star': 'Candy star!',

  'cupcake.serve.intro': 'Bear is hungry! Which cupcake will you give him?',
  'cupcake.serve.hint': [
    "Put a cupcake... on Bear's plate!",
    'Bear is waiting... give Bear a cupcake!',
    "Drag a cupcake... to Bear's plate!",
  ],
  'cupcake.serve.yum': [
    'Yummy! Thank you, {name}!',
    'Delicious! Thank you, {name}!',
    'Yummy, yummy cupcake! Thank you, {name}!',
  ],

  'cupcake.again': [
    'Should we bake more cupcakes?',
    'Want to bake more cupcakes?',
    'Should we make more cupcakes?',
  ],
};
