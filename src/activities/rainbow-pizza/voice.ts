/**
 * Everything the rainbow sparkle pizza says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/rainbow.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const RAINBOW_VOICE: Record<string, string> = {
  'rainbow.name': 'Rainbow pizza!',
  'rainbow.intro': "Let's make a rainbow sparkle pizza! Yay!",

  'rainbow.dough.intro': "Let's rub the rainbow dough... to make it big!",
  'rainbow.dough.hint': 'Rub, rub, rub the rainbow dough!',
  'rainbow.dough.done': 'Ooh! A big rainbow pizza!',

  'rainbow.sauce.intro': 'Now... the pink unicorn sauce!',
  'rainbow.sauce.hint': 'Swirl, swirl, swirl the unicorn sauce... all around!',
  'rainbow.sauce.done': 'Ooh, sparkly unicorn sauce!',

  'rainbow.cheese.intro': "Now let's sprinkle the stardust cheese!",
  'rainbow.cheese.hint': 'Shake, shake, shake the stardust!',
  'rainbow.cheese.done': 'So much stardust!',

  'rainbow.toppings.intro': "Let's add some magic toppings!",
  'rainbow.toppings.hint': 'Put the magic toppings... on the pizza!',
  'rainbow.toppings.doneHint': 'All done? Tap the green check!',
  'rainbow.toppings.done': 'Wow! What a magical pizza!',

  'magic.star': 'Ooh... a twinkle star!',
  'magic.moon': 'A moon slice!',
  'magic.heart': 'A heart gummy!',
  'magic.drop': 'A rainbow drop!',
  'magic.cloud': 'A fluffy cloud puff!',
  'magic.gem': 'A sparkly gem berry!',
  'magic.mushroom': 'A fairy mushroom!',
  'magic.comet': 'Whoosh! A comet candy!',

  'rainbow.bake.intro': 'Into the magic oven it goes!',
  'rainbow.bake.hint': 'Slide the pizza... into the magic oven!',
  'rainbow.bake.baking': "Ooh, it's sparkling! Let's watch the magic.",
  'rainbow.bake.done': 'Ding! The rainbow pizza is ready!',

  'rainbow.slice.intro': "Now let's cut the rainbow pizza!",
  'rainbow.slice.hint': 'Swipe across the pizza... to cut it!',
  'rainbow.slice.halves': 'Two halves! One, two!',
  'rainbow.slice.quarters': 'Four sparkly slices! One, two, three, four!',

  'rainbow.serve.intro': 'Bear wants to try the rainbow pizza! Can you give Bear a slice?',
  'rainbow.serve.hint': "Put a slice... on Bear's plate!",
  'rainbow.serve.yum': 'Mmm, magical! Thank you, {name}!',

  'rainbow.sticker': 'You got a sparkly sticker! Yay!',
  'rainbow.again': 'Should we make another rainbow pizza?',
};
