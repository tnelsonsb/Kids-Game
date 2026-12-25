/**
 * Everything the pancake game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/pancake.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 */
export const PANCAKE_VOICE: Record<string, string | string[]> = {
  'pancake.name': 'Pancakes!',
  'pancake.intro': ["Let's make pancakes!", "Pancake time, {name}! Let's get cooking!"],

  'pancake.ingredients.intro': "First, let's make the batter! Put everything... in the bowl!",
  'pancake.ingredients.hint': ['Drag it... into the bowl!', 'Put it in the bowl... plop!', 'What goes in next? Tap it!'],
  'pancake.ingredients.done': ['Everything is in the bowl!', 'All in! Great job, {name}!'],

  'pancake.stir.intro': "Now let's stir... round and round!",
  'pancake.stir.hint': ['Stir, stir, stir the batter!', 'Round and round... with the spoon!', 'Use your finger... to stir!'],
  'pancake.stir.done': ['Nice and smooth!', 'Super stirring, {name}! The batter is ready!'],

  'pancake.batter.intro': "Pour the batter on the hot pan... and swirl it round and round!",
  'pancake.batter.hint': [
    'Swirl, swirl, swirl the batter!',
    'Round and round... make it big!',
    'Use your finger... swirl the batter!',
  ],
  'pancake.batter.done': ['Wow! A big round pancake!', 'Look how big and round!', 'Nice swirling! What a big pancake!'],

  'pancake.flip.intro': 'Sizzle, sizzle... Look at the little bubbles!',
  'pancake.flip.ready': 'Pop, pop, pop! It is ready... time to flip!',
  'pancake.flip.hint': ['Tap the pancake... to flip it!', 'Flip it over! Tap the pancake!', 'Ready, set... flip!'],
  'pancake.flip.done': ['Flip! Up, up... and down! Golden and yummy!', 'Wow, what a flip, {name}! Look, it is golden!', 'Whee! Flip! Nice and golden!'],

  'pancake.syrup.intro': 'Now... the sweet syrup!',
  'pancake.syrup.hint': [
    'Drizzle, drizzle... the syrup goes all around!',
    'Squeeze the syrup... onto the pancake!',
    'Round and round... with the syrup!',
  ],
  'pancake.syrup.done': ['Ooh, sticky and sweet!', 'Look at all that syrup!', 'Drippy, drippy syrup! Great job!'],

  'pancake.toppings.intro': "Let's put yummy things on top!",
  'pancake.toppings.hint': [
    'Pick a topping... and put it on the pancake!',
    'Drag a topping... onto the pancake!',
    'What should go on top, {name}? You pick!',
  ],
  'pancake.toppings.done': ['Wow! What a pancake!', 'So many yummy toppings!', 'What a beautiful pancake, {name}!'],

  'pancake.topping.strawberry': 'Strawberry!',
  'pancake.topping.blueberry': 'Blueberry!',
  'pancake.topping.banana': 'Banana!',
  'pancake.topping.cream': 'Whipped cream!',
  'pancake.topping.butter': 'Butter!',
  'pancake.topping.raspberry': 'Raspberry!',
  'pancake.topping.chip': 'Chocolate chip!',
  'pancake.topping.peach': 'Peach!',

  'pancake.serve.intro': 'Bear is hungry for breakfast! Can you give Bear the pancake?',
  'pancake.serve.hint': ["Put the pancake... on Bear's plate!", 'Bear is waiting... give Bear the pancake!', "Drag the pancake... to Bear's plate!"],
  'pancake.serve.yum': ['Yummy! Thank you, {name}!', 'Delicious pancake! Thank you, {name}!', 'What a yummy breakfast! Thank you, {name}!'],

  'pancake.again': ['Should we make more pancakes?', 'Want to make another pancake?', 'Should we flip one more pancake?'],
};
