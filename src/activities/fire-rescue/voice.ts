/**
 * Everything the "Fire rescue" game says. To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/rescue.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (The game itself isn't built yet: the words come first, so they can be recorded together.
 * Plain data with no imports, so the voice scripts can read it.)
 */
export const FIRE_RESCUE_VOICE: Record<string, string | string[]> = {
  'rescue.name': 'Fire rescue!',
  'rescue.intro': ['Ding, ding, ding! Someone needs help!', 'Ding, ding! Bear needs a helper! Is that you, {name}?'],
  'rescue.again': ["Let's go help again!", 'Ding, ding! Ready for another rescue?'],

  'rescue.ready.intro': "Let's get Bear ready! Put his helmet on!",
  'rescue.ready.hint': ['Drag the helmet... onto Bear!', "Where does the helmet go? On Bear's head!"],
  'rescue.ready.helmet': ['Helmet on, Bear!', 'Ooh, what a shiny helmet!'],
  'rescue.ready.pack': 'Now pack the fire truck!',
  'rescue.ready.packHint': ['Drag it... onto the fire truck!', 'Put it on the truck!'],
  'rescue.ready.hose': 'The hose!',
  'rescue.ready.ladder': 'The ladder!',
  'rescue.ready.done': ["All ready! Let's go, go, go!", 'Great packing! Hop in, Bear!'],

  'rescue.drive.intro': 'Here we go! Tap for the siren!',
  'rescue.drive.hint': ['Tap the truck... wee-woo, wee-woo!', 'Can you make the siren sing? Tap the truck!'],
  'rescue.drive.done': ['We made it! Good driving, Bear!', "Here we are! Let's help!"],

  'rescue.ladder.intro': 'Meow! A kitty is up in the tree!',
  'rescue.ladder.hint': ['Slide your finger... up, up, up goes the ladder!', 'Slide up! Make the ladder tall!'],
  'rescue.ladder.kitty': ['You saved the kitty!', 'Hello, little kitty! Purr, purr!'],
  'rescue.ladder.kite': 'Look! A kite, way up high!',
  'rescue.ladder.kiteHint': ['Higher... higher... all the way up!', 'Slide up, up, up! Reach the kite!'],
  'rescue.ladder.done': ['You got the kite! So high!', 'Hooray! Down comes the kite!'],

  'rescue.spray.intro': "Three little campfires! Let's splash them out!",
  'rescue.spray.hint': ['Point the water... at the campfire!', 'Slide your finger... and spray! Pshhh!'],
  'rescue.spray.out': ['Poof! All out!', 'Psssh! Bye-bye, fire!', 'Splash! You did it!'],
  'rescue.spray.bear': ['Splash! Bear is all wet!', 'Oh! Bear got a shower! Shake, shake, shake!'],
  'rescue.spray.done': ['All the fires are out! Thank you, {name}!', 'Everyone is safe! What a great helper!'],
};
