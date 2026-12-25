/**
 * Everything the "Scratch pictures" game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/scratch.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SCRATCH_VOICE: Record<string, string | string[]> = {
  'scratch.name': 'Magic scratch!',
  'scratch.intro': ['A picture is hiding! Rub, rub, rub to find it!', 'Hello, {name}! What is hiding under there?'],
  'scratch.again': ['Find more hidden pictures!', "Let's find more pictures!"],
  'scratch.hint': ['Rub the paper with your finger... rub, rub, rub!', 'Slide your finger back and forth... what is under there, {name}?'],

  'scratch.space.intro': 'Something is hiding in the stars... rub, rub, rub!',
  'scratch.space.done': ['A rocket! Three, two, one... blast off!', 'Whoosh! The rocket flies to the stars!'],
  'scratch.sea.intro': 'What is hiding under the water? Rub, rub!',
  'scratch.sea.done': ['Fishies! Swim, swim, swim!', 'Look, {name}! Fish... and a crab! Hello!'],
  'scratch.sky.intro': 'Something is up in the sky... rub to find it!',
  'scratch.sky.done': ['A hot air balloon! Up, up, up!', 'Up it floats! Wave bye-bye, {name}!'],
};
