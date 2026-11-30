/**
 * Everything the pizza game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/pizza.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 */
export const PIZZA_VOICE: Record<string, string> = {
  'pizza.name': 'Pizza!',
  'pizza.intro': "Let's make a pizza! Yay!",

  'pizza.dough.intro': "Let's rub the dough... to make it big!",
  'pizza.dough.hint': 'Rub, rub, rub the dough!',
  'pizza.dough.done': 'Wow! Look how big!',

  'pizza.sauce.intro': 'Now... the red sauce!',
  'pizza.sauce.hint': 'Swirl, swirl, swirl the sauce... all around!',
  'pizza.sauce.done': 'Ooh, yummy red sauce!',

  'pizza.cheese.intro': "Now let's sprinkle the cheese!",
  'pizza.cheese.hint': 'Shake, shake, shake the cheese!',
  'pizza.cheese.done': 'So much cheese!',

  'pizza.toppings.intro': "Let's add some toppings!",
  'pizza.toppings.hint': 'Put the toppings... on the pizza!',
  'pizza.toppings.doneHint': 'All done? Tap the green check!',
  'pizza.toppings.done': 'Wow! What a pizza!',

  'topping.pepperoni': 'Ooh... red pepperoni!',
  'topping.mushroom': 'A brown mushroom!',
  'topping.olive': 'A black olive!',
  'topping.pepper-green': 'Green pepper!',
  'topping.pineapple': 'Yellow pineapple!',
  'topping.tomato': 'A red tomato!',
  'topping.onion': 'Purple onion!',
  'topping.basil': 'Green basil!',

  'pizza.bake.intro': 'Into the oven it goes!',
  'pizza.bake.hint': 'Slide the pizza... into the oven!',
  'pizza.bake.baking': "Ooh, it's getting hot! Let's watch it bake.",
  'pizza.bake.done': 'Ding! The pizza is ready!',

  'pizza.slice.intro': "Now let's cut the pizza!",
  'pizza.slice.hint': 'Swipe across the pizza... to cut it!',
  'pizza.slice.halves': 'Two halves! One, two!',
  'pizza.slice.quarters': 'Four slices! One, two, three, four!',

  'pizza.serve.intro': 'Bear is hungry! Can you give Bear a slice?',
  'pizza.serve.hint': "Put a slice... on Bear's plate!",
  'pizza.serve.yum': 'Mmm, yummy! Thank you, {name}!',

  'pizza.sticker': 'You got a sticker! Yay!',
  'pizza.again': 'Should we make another pizza?',
};
