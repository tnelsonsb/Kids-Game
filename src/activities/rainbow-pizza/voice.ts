/**
 * Everything the rainbow sparkle pizza says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/rainbow.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const RAINBOW_VOICE: Record<string, string> = {
  'rainbow.name': 'Rainbow pizza!',
  'rainbow.intro': "Let's make a rainbow sparkle pizza!",

  'rainbow.dough.intro': 'Rub the rainbow dough to make it big!',
  'rainbow.dough.hint': 'Rub, rub, rub the rainbow dough!',
  'rainbow.dough.done': 'Ooh! A big rainbow pizza!',

  'rainbow.sauce.intro': 'Now the pink unicorn sauce!',
  'rainbow.sauce.hint': 'Swirl the unicorn sauce all around!',
  'rainbow.sauce.done': 'Sparkly unicorn sauce!',

  'rainbow.cheese.intro': 'Sprinkle the stardust cheese!',
  'rainbow.cheese.hint': 'Shake the stardust cheese over the pizza!',
  'rainbow.cheese.done': 'So much stardust!',

  'rainbow.toppings.intro': 'Add some magic toppings!',
  'rainbow.toppings.hint': 'Put magic toppings on the pizza!',
  'rainbow.toppings.doneHint': 'All done? Tap the green check!',
  'rainbow.toppings.done': 'What a magical pizza!',

  'magic.star': 'Twinkle star!',
  'magic.moon': 'Moon slice!',
  'magic.heart': 'Heart gummy!',
  'magic.drop': 'Rainbow drop!',
  'magic.cloud': 'Cloud puff!',
  'magic.gem': 'Gem berry!',
  'magic.mushroom': 'Fairy mushroom!',
  'magic.comet': 'Comet candy!',

  'rainbow.bake.intro': 'Into the magic oven!',
  'rainbow.bake.hint': 'Slide the pizza into the magic oven!',
  'rainbow.bake.baking': "It's sparkling! Watch the magic!",
  'rainbow.bake.done': 'Ding! The rainbow pizza is ready!',

  'rainbow.slice.intro': "Let's cut the rainbow pizza!",
  'rainbow.slice.hint': 'Swipe across the pizza to cut it!',
  'rainbow.slice.halves': 'Two halves!',
  'rainbow.slice.quarters': 'Four sparkly slices!',

  'rainbow.serve.intro': 'Bear wants to try the rainbow pizza! Give Bear a slice!',
  'rainbow.serve.hint': "Put a slice on Bear's plate!",
  'rainbow.serve.yum': 'Magical! Thank you, {name}!',

  'rainbow.sticker': 'You got a sparkly sticker!',
  'rainbow.again': 'Make another rainbow pizza?',
};
