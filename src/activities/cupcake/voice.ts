/**
 * Everything the cupcake game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/cupcake.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const CUPCAKE_VOICE: Record<string, string> = {
  'cupcake.name': 'Cupcakes!',
  'cupcake.intro': "Let's bake some cupcakes! Yay!",

  'cupcake.mix.intro': "Let's stir the batter... round and round!",
  'cupcake.mix.hint': 'Stir, stir, stir with the spoon!',
  'cupcake.mix.done': 'Ooh, nice and smooth!',

  'cupcake.pour.intro': "Now let's pour the batter... into the cups!",
  'cupcake.pour.hint': 'Pour the batter... into a cup!',
  'cupcake.pour.done': 'All the cups are full!',

  'cupcake.bake.intro': 'Into the oven they go!',
  'cupcake.bake.hint': 'Slide the cupcakes... into the oven!',
  'cupcake.bake.baking': "Ooh, they're getting warm! Let's watch them rise.",
  'cupcake.bake.done': 'Ding! Golden cupcakes!',

  'cupcake.frost.intro': 'Pick a frosting color!',
  'cupcake.frost.hint': 'Tap a color... then frost a cupcake!',
  'cupcake.frost.done': 'Ooh, so many colors!',

  'color.pink': 'Pink!',
  'color.blue': 'Blue!',
  'color.yellow': 'Yellow!',
  'color.purple': 'Purple!',
  'color.green': 'Green!',
  'color.chocolate': 'Chocolate!',

  'cupcake.sprinkles.intro': 'Time for sprinkles!',
  'cupcake.sprinkles.hint': 'Shake, shake, shake the sprinkles!',
  'cupcake.sprinkles.done': 'Wow! Rainbow sprinkles!',

  'cupcake.treats.intro': "Let's add some treats on top!",
  'cupcake.treats.hint': 'Put a treat... on a cupcake!',
  'cupcake.treats.doneHint': 'All done? Tap the green check!',
  'cupcake.treats.done': 'Wow! What yummy cupcakes!',

  'treat.cherry': 'Ooh... a red cherry!',
  'treat.strawberry': 'A strawberry!',
  'treat.blueberry': 'A blueberry!',
  'treat.chip': 'A chocolate chip!',
  'treat.heart': 'A candy heart!',
  'treat.gummy': 'A gummy bear!',
  'treat.marshmallow': 'A soft marshmallow!',
  'treat.star': 'A candy star!',

  'cupcake.serve.intro': 'Bear is hungry! Which cupcake will you give him?',
  'cupcake.serve.hint': "Put a cupcake... on Bear's plate!",
  'cupcake.serve.yum': 'Mmm, yummy! Thank you, {name}!',

  'cupcake.sticker': 'You got a sticker! Yay!',
  'cupcake.again': 'Should we bake more cupcakes?',
};
