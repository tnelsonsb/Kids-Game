/**
 * Everything the pizza game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/pizza.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 */
export const PIZZA_VOICE: Record<string, string> = {
  'pizza.name': 'Pizza!',
  'pizza.intro': "Let's make a pizza!",

  'pizza.dough.intro': 'Rub the dough to make it big!',
  'pizza.dough.hint': 'Rub, rub, rub the dough!',
  'pizza.dough.done': 'Wow! A big pizza!',

  'pizza.sauce.intro': 'Now the red sauce!',
  'pizza.sauce.hint': 'Swirl the sauce all around!',
  'pizza.sauce.done': 'Yummy red sauce!',

  'pizza.cheese.intro': 'Sprinkle the cheese!',
  'pizza.cheese.hint': 'Shake the cheese over the pizza!',
  'pizza.cheese.done': 'So much cheese!',

  'pizza.toppings.intro': 'Add some toppings!',
  'pizza.toppings.hint': 'Put toppings on the pizza!',
  'pizza.toppings.doneHint': 'All done? Tap the green check!',
  'pizza.toppings.done': 'What a pizza!',

  'topping.pepperoni': 'Red pepperoni!',
  'topping.mushroom': 'Brown mushroom!',
  'topping.olive': 'Black olive!',
  'topping.pepper-green': 'Green pepper!',
  'topping.pineapple': 'Yellow pineapple!',
  'topping.tomato': 'Red tomato!',
  'topping.onion': 'Purple onion!',
  'topping.basil': 'Green basil!',

  'pizza.bake.intro': 'Into the oven!',
  'pizza.bake.hint': 'Slide the pizza into the oven!',
  'pizza.bake.baking': "It's getting hot! Watch it bake!",
  'pizza.bake.done': 'Ding! The pizza is ready!',

  'pizza.slice.intro': "Let's cut the pizza!",
  'pizza.slice.hint': 'Swipe across the pizza to cut it!',
  'pizza.slice.halves': 'Two halves!',
  'pizza.slice.quarters': 'Four slices! Four quarters!',

  'pizza.serve.intro': 'Bear is hungry! Give Bear a slice!',
  'pizza.serve.hint': "Put a slice on Bear's plate!",
  'pizza.serve.yum': 'Yummy! Thank you, {name}!',

  'pizza.sticker': 'You got a sticker!',
  'pizza.again': 'Make another pizza?',
};
