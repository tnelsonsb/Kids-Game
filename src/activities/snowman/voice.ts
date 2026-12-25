/**
 * Everything the "Build a snowman" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/snowman.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SNOWMAN_VOICE: Record<string, string | string[]> = {
  'snowman.name': 'Build a snowman!',
  'snowman.intro': ["Look at all the snow! Let's build a snowman!", "Hello, {name}! Let's build a snowman together!"],
  'snowman.again': ['Build another snowman!', "Let's build one more!"],

  'snowman.roll.intro': 'Roll the snowball around in the snow... and watch it grow!',
  'snowman.roll.hint': ['Push the snowball... roll, roll, roll!', 'Roll it around... bigger and bigger!'],
  'snowman.roll.done': ['Three big snowballs! Look, a snowman!', 'We made a snowman, {name}!'],

  'snowman.dress.intro': "Now let's give our snowman a face, and some warm clothes!",
  'snowman.dress.hint': ['Take something... and put it on the snowman!', 'What should he wear, {name}?'],
  'snowman.dress.done': ['What a handsome snowman, {name}!', 'He looks so happy!'],
  'snowman.thing.coal': 'Coal!',
  'snowman.thing.carrot': 'A carrot nose!',
  'snowman.thing.button': 'A button!',
  'snowman.thing.tophat': 'A top hat!',
  'snowman.thing.scarf': 'A cozy scarf!',
  'snowman.thing.arm': 'A stick arm!',

  'snowman.play.intro': 'Look! The snowman wants to play! Tap him!',
  'snowman.play.hint': ['Tap the snowman!', 'Tickle the snowman!'],
  'snowman.play.done': ['The snowman is so happy! Thank you, {name}!', 'Hello, snowman! What a great friend!'],
};
