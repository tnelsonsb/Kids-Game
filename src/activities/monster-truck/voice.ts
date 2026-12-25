/**
 * Everything the monster truck game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/monstertruck.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Colors, stickers and "All done?" are shared by every vehicle (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const MONSTER_TRUCK_VOICE: Record<string, string | string[]> = {
  'monstertruck.name': 'Monster truck!',
  'monstertruck.intro': ["Let's build a big monster truck!", "Ready for something big, {name}? Let's build a monster truck!"],
  'monstertruck.build.intro': 'Put the parts... on the monster truck!',
  'monstertruck.build.hint': ['Drag the part... onto the truck!', 'Where does it go? Put it on the truck!'],
  'monstertruck.build.done': ['Ta-da! A monster truck!', 'Wow! Look at those big wheels, {name}!'],
  'monstertruck.part.body': 'The truck!',
  'monstertruck.part.wheel': ['A giant wheel!', 'Big, bouncy wheel!'],
  'monstertruck.part.lights': 'The lights!',
  'monstertruck.paint.intro': "Let's paint the monster truck! Pick a color!",
  'monstertruck.paint.hint': ['Drag a paint can... onto the truck!', 'Which color, {name}? Drag it onto the truck!'],
  'monstertruck.paint.done': ['What a cool color!', 'Ooh, so shiny!'],
  'monstertruck.acc.intro': "Now let's add some fun things!",
  'monstertruck.acc.hint': ['Put a sticker... on the truck!', 'Drag something fun... onto the truck!'],
  'monstertruck.acc.done': ['What a wild monster truck, {name}!', 'So cool!'],
  'monstertruck.drive.intro': ['Bear wants to drive! Hop in, Bear!', 'Here comes Bear! Vroom, vroom!'],
  'monstertruck.drive.hint': ['Tap the truck... to honk the horn!', 'Beep, beep! Tap the truck!'],
  'monstertruck.drive.special': ['A big ramp! Tap to jump!', 'Ready? Tap to jump over the cars!'],
  'monstertruck.drive.cheer': ['Whoa! What a big jump!', 'Boing! We jumped over the cars! Thank you, {name}!'],
  'monstertruck.again': ['Should we build another monster truck?', 'Want to build one more?'],
};
