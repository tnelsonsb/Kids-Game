/**
 * Everything the race car game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/racecar.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Colors, stickers and "All done?" are shared by every vehicle (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const RACE_CAR_VOICE: Record<string, string | string[]> = {
  'racecar.name': 'Race car!',
  'racecar.intro': ["Let's build a race car!", "Hello, {name}! Let's build a super fast race car!"],
  'racecar.build.intro': 'Put the parts... on the race car!',
  'racecar.build.hint': ['Drag the part... onto the car!', 'Where does it go? Put it on the car!'],
  'racecar.build.done': ['Ta-da! A race car!', 'Zoom! We built a race car, {name}!'],
  'racecar.part.body': 'The car!',
  'racecar.part.wheel': ['A wheel!', 'Round and round!'],
  'racecar.part.wing': 'The wing!',
  'racecar.paint.intro': "Let's paint the race car! Pick a color!",
  'racecar.paint.hint': ['Drag a paint can... onto the car!', 'Which color, {name}? Drag it onto the car!'],
  'racecar.paint.done': ['What a speedy color!', 'Ooh, so shiny!'],
  'racecar.acc.intro': "Now let's add some fun things!",
  'racecar.acc.hint': ['Put a sticker... on the car!', 'Drag something fun... onto the car!'],
  'racecar.acc.done': ['What a fast-looking car, {name}!', 'So cool!'],
  'racecar.drive.intro': ['Bear wants to race! Hop in, Bear!', 'Here comes Bear! Ready, set...'],
  'racecar.drive.hint': ['Tap the car... to rev the engine!', 'Vroom, vroom! Tap the car!'],
  'racecar.drive.special': ['The finish line! Tap to zoom!', 'Ready, set... tap to go!'],
  'racecar.drive.cheer': ['We won the race! You did it!', 'Zoom! First place! Thank you, {name}!'],
  'racecar.again': ['Should we build another race car?', 'Want to build one more?'],
};
