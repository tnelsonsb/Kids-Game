/**
 * Everything the police car game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/policecar.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Colors, stickers and "All done?" are shared by every vehicle (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const POLICE_CAR_VOICE: Record<string, string | string[]> = {
  'policecar.name': 'Police car!',
  'policecar.intro': ["Let's build a police car!", "Wee-woo! Let's build a police car, {name}!"],
  'policecar.build.intro': 'Put the parts... on the police car!',
  'policecar.build.hint': ['Drag the part... onto the car!', 'Where does it go? Put it on the car!'],
  'policecar.build.done': ['Ta-da! A police car!', 'Look! We built a police car, {name}!'],
  'policecar.part.body': 'The car!',
  'policecar.part.wheel': ['A wheel!', 'Round and round!'],
  'policecar.part.lights': 'The lights!',
  'policecar.paint.intro': "Let's paint the police car! Pick a color!",
  'policecar.paint.hint': ['Drag a paint can... onto the car!', 'Which color, {name}? Drag it onto the car!'],
  'policecar.paint.done': ['What a great color!', 'Ooh, so shiny!'],
  'policecar.acc.intro': "Now let's add some fun things!",
  'policecar.acc.hint': ['Put a sticker... on the car!', 'Drag something fun... onto the car!'],
  'policecar.acc.done': ['What a super police car, {name}!', 'So cool!'],
  'policecar.drive.intro': ['Bear is on patrol! Hop in, Bear!', 'Here comes Officer Bear!'],
  'policecar.drive.hint': ['Tap the car... for the lights!', 'Wee-woo! Tap the car!'],
  'policecar.drive.special': ['Oh! Ducks want to cross! Tap to turn on the lights!', 'Quack, quack! Tap to help the ducks!'],
  'policecar.drive.cheer': ['The ducks are safe! You did it!', 'Quack, quack! Thank you, {name}!'],
  'policecar.again': ['Should we build another police car?', 'Want to build one more?'],
};
