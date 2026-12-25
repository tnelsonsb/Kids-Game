/**
 * Everything the sandwich game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/sandwich.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 */
export const SANDWICH_VOICE: Record<string, string | string[]> = {
  'sandwich.name': 'Sandwich!',
  'sandwich.intro': ["Let's make a sandwich!", "Lunch time, {name}! Let's make a sandwich!"],

  'sandwich.spread.intro': "First, let's spread the butter... on the bread!",
  'sandwich.spread.hint': [
    'Spread, spread, spread the butter!',
    'Use the knife... spread it all around!',
    'Swish, swish... spread the butter!',
  ],
  'sandwich.spread.done': ['Ooh, nice and buttery!', 'Great spreading, {name}!', 'Look at all that butter!'],

  'sandwich.fillings.intro': 'What goes in our sandwich? You pick!',
  'sandwich.fillings.hint': [
    'Put something yummy... on the bread!',
    'Pick a filling... and put it on!',
    'Drag it... onto the bread!',
  ],
  'sandwich.fillings.done': ['Wow! What a big sandwich!', 'So many yummy things!', 'What a super sandwich, {name}!'],

  'sandwich.fill.cheese': 'Cheese!',
  'sandwich.fill.ham': 'Ham!',
  'sandwich.fill.lettuce': 'Lettuce!',
  'sandwich.fill.tomato': 'Tomato!',
  'sandwich.fill.cucumber': 'Cucumber!',
  'sandwich.fill.egg': 'Egg!',
  'sandwich.fill.pickle': 'Pickle!',
  'sandwich.fill.avocado': 'Avocado!',

  'sandwich.lid.intro': 'Now the top bread... to close it up!',
  'sandwich.lid.hint': ['Put the bread... on top!', 'Tap the bread... to put it on top!', 'Drag the bread... onto the sandwich!'],
  'sandwich.lid.done': ['Squish! A sandwich!', 'Squish, squish! All closed up!', 'Squish! What a sandwich, {name}!'],

  'sandwich.cut.intro': "Now let's cut the sandwich!",
  'sandwich.cut.hint': ['Swipe across the sandwich... to cut it!', 'Swipe your finger... across the sandwich!', 'Cut, cut! Swipe across!'],
  'sandwich.cut.halves': 'Two halves! One, two!',
  'sandwich.cut.quarters': 'Four little squares! One, two, three, four!',

  'sandwich.serve.intro': 'Bear is hungry for lunch! Can you give Bear a piece?',
  'sandwich.serve.hint': ["Put a piece... on Bear's plate!", 'Bear is waiting... give Bear a piece!', "Drag a piece... to Bear's plate!"],
  'sandwich.serve.yum': ['Yummy! Thank you, {name}!', 'Delicious sandwich! Thank you, {name}!', 'What a yummy lunch! Thank you, {name}!'],

  'sandwich.again': ['Should we make another sandwich?', 'Want to make one more sandwich?', 'Should we make a new sandwich?'],
};
