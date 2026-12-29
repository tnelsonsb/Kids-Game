/**
 * Everything the "Tug of War" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const TUG_OF_WAR_VOICE: Record<string, string | string[]> = {
  'rope.name': 'Tug of War!',
  'rope.intro': ['The Giggle Gang has a long rope! Who is stronger?', 'Hello, {name}! Tug and the moles want to play with a rope!'],
  'rope.again': ['Shall we pull the rope again?', 'The moles want another go! Ready?'],

  'rope.pull.intro': 'Help Tug pull! Slide your finger back!',
  'rope.pull.hint': ['Slide back... and pull the rope!', 'Tap, tap! Every tap is a pull!'],
  'rope.pull.heave': ['Heave!', 'And pull, Tug, pull!', 'Oof! Those moles are strong!'],
  'rope.pull.stuck': ['Three moles are too strong for Tug! Who can help?', 'Whoa! The moles pull back! We need more friends!'],

  'rope.call.intro': 'Look, there are friends! Tap them, and they come to help!',
  'rope.call.hint': ['Call a friend! Tap!', 'Who else can help Tug pull?'],
  'rope.call.zip': 'Zip is coming! Swoosh!',
  'rope.call.scoot': 'Here comes Scoot!',
  'rope.call.kite': 'Kite flies over to help!',
  'rope.call.done': ['Three friends! Now we are strong together!', 'Everyone holds on tight!'],

  'rope.war.intro': 'All together now! One, two, three... pull!',
  'rope.war.hint': ['One, two, three! Tap to pull!', 'Pull the rope back with your finger!'],
  'rope.war.heave': ['And pull!', 'All together!', 'Heave ho, everyone!'],
  'rope.war.ah': 'Oh no... Tug has to sneeze...',
  'rope.war.choo': 'Achoo! There goes the rope!',
  'rope.war.again': ['Bless you, Tug! Once more, all together!', 'Hee hee! Pull it back again!'],
  'rope.war.win': ['Splash! The moles are in the mud!', 'Whee! Right into the mud!'],

  'rope.mud.intro': 'Mud is fun! Everybody jumps in!',
  'rope.mud.hint': ['Tap the mud! Splat!', 'Splash some more! Tap!'],
  'rope.mud.splat': ['Splat!', 'Squish, squash!', 'So muddy!'],
  'rope.mud.done': ['Everybody is muddy, and everybody won!', 'What a team! Hooray for {name}!'],
};
