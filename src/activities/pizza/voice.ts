/**
 * Everything the pizza game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/pizza.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 */
export const PIZZA_VOICE: Record<string, string | string[]> = {
  'pizza.name': 'Pizza!',
  'pizza.intro': "Let's make a pizza!",

  'pizza.dough.intro': "Let's rub the dough... to make it big!",
  'pizza.dough.hint': [
    'Rub, rub, rub the dough!',
    'Use your finger... rub the dough!',
    'Rub it all around... to make it bigger!',
  ],
  'pizza.dough.done': [
    'Wow! Look how big!',
    'Ooh, a big flat pizza!',
    'Nice and big! Great rubbing!',
  ],

  'pizza.sauce.intro': 'Now... the red sauce!',
  'pizza.sauce.hint': [
    'Swirl, swirl, swirl the sauce... all around!',
    'Paint the sauce... with your finger!',
    'Round and round... with the red sauce!',
  ],
  'pizza.sauce.done': [
    'Ooh, yummy red sauce!',
    'Look at all that sauce!',
    'Saucy, saucy! Great job!',
  ],

  'pizza.cheese.intro': "Now let's sprinkle the cheese!",
  'pizza.cheese.hint': [
    'Shake, shake, shake the cheese!',
    'Sprinkle the cheese... all over!',
    'Wiggle your finger... to shake the cheese!',
  ],
  'pizza.cheese.done': [
    'So much cheese!',
    'Cheesy, cheesy pizza!',
    'Ooh, look at all that cheese!',
  ],

  'pizza.toppings.intro': "Let's add some toppings!",
  'pizza.toppings.hint': [
    'Put the toppings... on the pizza!',
    'Pick a topping... and put it on!',
    'Drag a topping... onto the pizza!',
  ],
  'pizza.toppings.doneHint': 'All done? Tap the green check!',
  'pizza.toppings.done': [
    'Wow! What a pizza!',
    'What a yummy pizza!',
    'Ooh, so many toppings!',
  ],

  'topping.pepperoni': 'Pepperoni!',
  'topping.mushroom': 'Mushroom!',
  'topping.olive': 'Olive!',
  'topping.pepper-green': 'Green pepper!',
  'topping.pineapple': 'Pineapple!',
  'topping.tomato': 'Tomato!',
  'topping.onion': 'Onion!',
  'topping.basil': 'Basil!',

  'pizza.bake.intro': 'Into the oven it goes!',
  'pizza.bake.hint': [
    'Slide the pizza... into the oven!',
    'Push the pizza... into the oven!',
    'In it goes... slide it in!',
  ],
  'pizza.bake.baking': "Ooh, it's getting hot! Let's watch it bake.",
  'pizza.bake.done': 'Ding! The pizza is ready!',

  'pizza.slice.intro': "Now let's cut the pizza!",
  'pizza.slice.hint': [
    'Swipe across the pizza... to cut it!',
    'Swipe your finger... across the pizza!',
    'Slice, slice! Swipe across!',
  ],
  'pizza.slice.halves': 'Two halves! One, two!',
  'pizza.slice.quarters': 'Four slices! One, two, three, four!',

  'pizza.serve.intro': 'Bear is hungry! Can you give Bear a slice?',
  'pizza.serve.hint': [
    "Put a slice... on Bear's plate!",
    'Bear is waiting... give Bear a slice!',
    "Drag a slice... to Bear's plate!",
  ],
  'pizza.serve.yum': [
    'Yummy! Thank you, {name}!',
    'Delicious! Thank you, {name}!',
    'Yummy, yummy pizza! Thank you, {name}!',
  ],

  'pizza.sticker': [
    'You got a sticker!',
    'A sticker for you!',
    'Look! A brand new sticker!',
  ],
  'pizza.again': [
    'Should we make another pizza?',
    'Want to make another pizza?',
    'Should we make one more pizza?',
  ],
};
