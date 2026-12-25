/**
 * Everything the "Coloring pages" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/coloring.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const COLORING_VOICE: Record<string, string | string[]> = {
  'coloring.name': 'Coloring!',
  'coloring.intro': ["Let's color some pictures!", 'Hello, {name}! Time to color!'],
  'coloring.again': ['Color them again!', "Let's color some more!"],
  'coloring.hint': ['Pick a color... then tap the picture!', 'Tap a part of the picture... to color it!', 'Which color, {name}? Tap one... then tap the picture!'],

  'coloring.bear.intro': ["It's Bear! Let's color him, {name}!", 'Look, it\'s Bear in his beret! What colors should he be?'],
  'coloring.bear.done': ['Bear looks wonderful!', 'What a colorful Bear! He loves it!'],
  'coloring.truck.intro': ['A fire truck! Nee-naw! Color it in!', "It's a fire truck! Let's color it!"],
  'coloring.truck.done': ['What a great fire truck, {name}!', 'Nee-naw! What a beautiful fire truck!'],
  'coloring.cupcake.intro': ['A yummy cupcake! What colors will it be?', "Now a cupcake! Let's color it!"],
  'coloring.cupcake.done': ['That looks so yummy!', 'The most beautiful cupcake ever, {name}!'],
};
