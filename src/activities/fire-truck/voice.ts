/**
 * Everything the fire truck game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/firetruck.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const FIRE_TRUCK_VOICE: Record<string, string | string[]> = {
  'firetruck.name': 'Fire truck!',
  'firetruck.intro': "Let's build a fire truck!",

  'firetruck.build.intro': 'Put the parts... on the fire truck!',
  'firetruck.build.hint': ['Drag the part... onto the truck!', 'Where does it go? Put it on the truck!'],
  'firetruck.build.done': ['Ta-da! We built a fire truck!', 'Look! A fire truck!'],
  'firetruck.part.body': 'The truck!',
  'firetruck.part.wheel': ['A wheel!', 'Round and round!'],
  'firetruck.part.ladder': 'The ladder!',

  'firetruck.paint.intro': "Let's paint the fire truck! Pick a color!",
  'firetruck.paint.hint': ['Drag a paint can... onto the truck!', 'Which color? Drag it onto the truck!'],
  'firetruck.paint.doneHint': 'All done? Tap the green check!',
  'firetruck.paint.done': ['What a beautiful truck!', 'Ooh, so shiny!'],
  'firetruck.paint.red': 'Red!',
  'firetruck.paint.orange': 'Orange!',
  'firetruck.paint.yellow': 'Yellow!',
  'firetruck.paint.green': 'Green!',
  'firetruck.paint.blue': 'Blue!',
  'firetruck.paint.purple': 'Purple!',
  'firetruck.paint.pink': 'Pink!',
  'firetruck.paint.white': 'White!',

  'firetruck.acc.intro': "Now let's add some fun things!",
  'firetruck.acc.hint': ['Put a sticker... on the truck!', 'Drag something fun... onto the truck!'],
  'firetruck.acc.doneHint': 'All done? Tap the green check!',
  'firetruck.acc.done': ['What a cool fire truck!', 'So fancy!'],
  'firetruck.acc.star': 'Star!',
  'firetruck.acc.heart': 'Heart!',
  'firetruck.acc.flame': 'Flames!',
  'firetruck.acc.bolt': 'Lightning!',
  'firetruck.acc.smiley': 'Smiley face!',
  'firetruck.acc.flag': 'Flag!',
  'firetruck.acc.horn': 'Horn!',
  'firetruck.acc.light': 'Light!',

  'firetruck.drive.intro': ['Bear wants to drive! Hop in, Bear!', "Here comes Bear! Let's go!"],
  'firetruck.drive.hint': ['Tap the truck... for the siren!', 'Wee-woo! Tap the truck!'],
  'firetruck.drive.special': ['Oh! A little fire! Tap to spray the water!', 'Quick! Tap to spray the fire!'],
  'firetruck.drive.cheer': ['You did it! The fire is out!', 'Splash! The fire is all gone! Thank you, {name}!'],

  'firetruck.sticker': ['You got a sticker!', 'A sticker for you!'],
  'firetruck.again': ['Should we build another fire truck?', 'Want to build one more?'],
};
