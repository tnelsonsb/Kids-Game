/**
 * Everything the "Egg hunt" game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/eggs.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Counting the eggs uses the shared lines common.count.* (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const EGGS_VOICE: Record<string, string | string[]> = {
  'eggs.name': 'Egg hunt!',
  'eggs.intro': ["The hens hid their eggs! Let's find them!", "Hello, {name}! Can you find the eggs?"],
  'eggs.again': ['Hunt for more eggs!', "Let's find more eggs!"],

  'eggs.hunt.intro': 'Where are the eggs? Tap where they hide!',
  'eggs.hunt.hint': ['Look! An egg is peeking out! Tap it!', 'Where is the egg hiding, {name}? Tap!'],
  'eggs.hunt.done': ['Five eggs! You found them all, {name}!', 'All the eggs are in the basket!'],
  'eggs.hunt2.intro': ['Oh! More eggs are hiding! Can you find them?', 'There are more eggs! Let\'s look!'],
  'eggs.hunt2.done': ['You found every egg! Great hunting, {name}!', 'What a full basket! Great job!'],

  'eggs.hatch.intro': "The hen is sitting on her nest. Let's see what's under her!",
  'eggs.hatch.hint': ['Tap an egg... knock, knock!', 'Tap the egg! Something is inside!'],
  'eggs.hatch.crack': ['Crack! Keep tapping!', 'Knock, knock! Who is in there?'],
  'eggs.peep': ['Peep, peep!', 'Peep!', 'Peep, peep, peep!'],
  'eggs.hatch.done': ['Baby chicks! Hello, little chicks!', 'Three little chicks, {name}! The hen is so happy!'],
};
