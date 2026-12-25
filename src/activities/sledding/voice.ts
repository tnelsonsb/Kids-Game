/**
 * Everything the "Sledding" game says. To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/sledding.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SLEDDING_VOICE: Record<string, string | string[]> = {
  'sledding.name': 'Sledding!',
  'sledding.intro': ["Bear has his sled! Let's go sledding!", "Hello, {name}! Let's go sledding with Bear!"],
  'sledding.again': ['Go sledding again!', "Let's slide again! Whee!"],

  'sledding.hill.intro': 'Draw a snowy hill... and Bear will slide down it!',
  'sledding.hill.hint': ['Draw a hill with your finger!', 'Slide your finger... make a hill!'],
  'sledding.hill.again': ['Whee! Draw another hill!', 'Again, {name}! Make a new hill!', 'That was fun! One more hill!'],
  'sledding.hill.done': ['What a great ride, {name}!', 'Bear loves sledding!'],

  'sledding.jump.intro': "Now let's make a big jump! Bear will land in the soft snow!",
  'sledding.jump.hint': ['Draw a hill... for a big jump!', 'Make a hill with your finger!'],
  'sledding.jump.again': ['Whoosh! Into the snow! Another one!', 'What a jump! Again!', 'Plop! Soft snow! One more!'],
  'sledding.jump.done': ['Bear is all snowy! Great sledding, {name}!', 'What a fun day of sledding!'],
};
