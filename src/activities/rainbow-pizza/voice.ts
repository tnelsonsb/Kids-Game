/**
 * Everything the rainbow sparkle pizza says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/rainbow.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const RAINBOW_VOICE: Record<string, string | string[]> = {
  'rainbow.name': 'Rainbow pizza!',
  'rainbow.intro': ["Let's make a rainbow sparkle pizza!", "Ready for some magic, {name}? Let's make a rainbow sparkle pizza!"],

  'rainbow.dough.intro': "Let's rub the rainbow dough... to make it big!",
  'rainbow.dough.hint': [
    'Rub, rub, rub the rainbow dough!',
    'Use your finger... rub the rainbow dough!',
    'Rub it all around... to make it bigger!',
  ],
  'rainbow.dough.done': [
    'Ooh! A big rainbow pizza!',
    'So big and so colorful!',
    'Nice and big! Great rubbing, {name}!',
  ],

  'rainbow.sauce.intro': 'Now... the pink unicorn sauce!',
  'rainbow.sauce.hint': [
    'Swirl, swirl, swirl the unicorn sauce... all around!',
    'Paint the unicorn sauce... with your finger!',
    'Round and round... with the pink sauce!',
  ],
  'rainbow.sauce.done': [
    'Ooh, sparkly unicorn sauce!',
    'Look at all that sparkle sauce, {name}!',
    'So pink and so sparkly!',
  ],

  'rainbow.cheese.intro': "Now let's sprinkle the stardust cheese!",
  'rainbow.cheese.hint': [
    'Shake, shake, shake the stardust!',
    'Sprinkle the stardust... all over!',
    'Wiggle your finger... to shake the stardust!',
  ],
  'rainbow.cheese.done': [
    'So much stardust!',
    'Twinkle, twinkle! So much stardust!',
    'Ooh, look at it sparkle!',
  ],

  'rainbow.toppings.intro': "Let's add some magic toppings!",
  'rainbow.toppings.hint': [
    'Put the magic toppings... on the pizza!',
    'Pick a magic topping... and put it on!',
    'Drag a magic topping... onto the pizza!',
  ],
  'rainbow.toppings.done': [
    'Wow! What a magical pizza, {name}!',
    'What a sparkly pizza!',
    'Ooh, so much magic!',
  ],

  'magic.star': 'Twinkle star!',
  'magic.moon': 'Moon slice!',
  'magic.heart': 'Heart gummy!',
  'magic.drop': 'Rainbow drop!',
  'magic.cloud': 'Cloud puff!',
  'magic.gem': 'Gem berry!',
  'magic.mushroom': 'Fairy mushroom!',
  'magic.comet': 'Comet candy!',

  'rainbow.bake.intro': 'Into the magic oven it goes!',
  'rainbow.bake.hint': [
    'Slide the pizza... into the magic oven!',
    'Push the pizza... into the magic oven!',
    'In it goes... slide it in!',
  ],
  'rainbow.bake.baking': "Ooh, it's sparkling! Let's watch the magic.",
  'rainbow.bake.done': 'Ding! The rainbow pizza is ready!',

  'rainbow.slice.intro': "Now let's cut the rainbow pizza!",
  'rainbow.slice.hint': [
    'Swipe across the pizza... to cut it!',
    'Swipe your finger... across the pizza!',
    'Slice, slice! Swipe across!',
  ],
  'rainbow.slice.halves': 'Two halves! One, two!',
  'rainbow.slice.quarters': 'Four sparkly slices! One, two, three, four!',

  'rainbow.serve.intro': 'Bear wants to try the rainbow pizza! Can you give Bear a slice?',
  'rainbow.serve.hint': [
    "Put a slice... on Bear's plate!",
    'Bear is waiting... give Bear a slice!',
    "Drag a slice... to Bear's plate!",
  ],
  'rainbow.serve.yum': [
    'Magical! Thank you, {name}!',
    'Sparkly and yummy! Thank you, {name}!',
    'Delicious magic! Thank you, {name}!',
  ],

  'rainbow.sticker': [
    'You got a sparkly sticker!',
    'A sparkly sticker for you, {name}!',
    'Look! A brand new sticker!',
  ],
  'rainbow.again': [
    'Should we make another rainbow pizza?',
    'Want to make another rainbow pizza?',
    'Should we make more magic pizza?',
  ],
};
