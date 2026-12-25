/**
 * Everything the "Magic drawings" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/magic.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const MAGIC_VOICE: Record<string, string | string[]> = {
  'magic.name': 'Magic drawings!',
  'magic.intro': ['Magic drawings! What you draw... comes alive!', 'Hello, {name}! Let\'s make some magic drawings!'],
  'magic.again': ['More magic drawings!', "Let's draw more magic!"],

  'magic.road.intro': ['Draw a road... and the car will drive on it!', 'The car needs a road! Draw one with your finger!'],
  'magic.road.hint': ['Draw a long road... from the car!', 'Slide your finger... to draw a road!'],
  'magic.road.again': ['Vroom! Draw another road!', 'Again! Make a twisty road!', 'Beep, beep! One more road!'],
  'magic.road.done': ['What great roads! The car loved it!', 'Vroom, vroom! Super roads, {name}!'],
  'magic.rain.intro': ['The flowers are thirsty! Draw a cloud in the sky!', "Let's make it rain! Scribble a cloud!"],
  'magic.rain.hint': ['Scribble in the sky... to make a rain cloud!', 'Draw a cloud... swirl, swirl!'],
  'magic.rain.again': ['Pitter-patter! Draw another cloud!', 'More flowers need rain!'],
  'magic.rain.done': ['All the flowers are blooming!', 'What a beautiful garden, {name}!'],
  'magic.fireworks.intro': ["It's night time! Draw in the sky... for fireworks!", 'Ooh, the night sky! Draw a line... and watch!'],
  'magic.fireworks.hint': ['Draw in the sky... boom, boom!', 'Slide your finger in the sky!'],
  'magic.fireworks.again': ['Ooh! Ahh! Draw some more!', 'Again! More fireworks!'],
  'magic.fireworks.done': ['What a fireworks show, {name}!', 'Ooh, ahh! Beautiful fireworks!'],
};
