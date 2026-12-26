/**
 * Everything the "Sky rescue" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/sky.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SKY_RESCUE_VOICE: Record<string, string | string[]> = {
  'sky.name': 'Fly with Kite!',
  'sky.intro': ["This is Kite! She can fly!", "Hello, {name}! Let's fly with Kite!"],
  'sky.again': ["Let's fly again!", 'The clouds are waving at us! Fly again?'],

  'sky.suit.intro': "Let's get Kite ready to fly!",
  'sky.suit.hint': ['Drag it... onto Kite!', 'What does Kite need? Put it on her!'],
  'sky.suit.mask': 'Her mask!',
  'sky.suit.wings': 'Wings on! Flap, flap!',
  'sky.suit.ribbon': 'And her long, long ribbon!',
  'sky.suit.color': 'Which color wings today?',
  'sky.suit.done': ['Kite is ready to fly!', 'What beautiful wings, {name}!'],

  'sky.takeoff.intro': 'Press the button... and hold!',
  'sky.takeoff.hint': ['Press... hold... and let go!', 'Hold the big button! Then let go!'],
  'sky.takeoff.hold': ['Hold... hold...', 'Down she goes... ready...'],
  'sky.takeoff.done': ['And... whoosh! We are flying!', 'Whoosh! Look at you, {name}! So high!'],

  'sky.fly.intro': 'Move your finger up... and down! Kite will follow you!',
  'sky.fly.hint': ['Slide your finger up... and down!', 'Where should Kite fly? Show her!'],
  'sky.fly.star': ['A star!', 'Twinkle! Got it!'],
  'sky.fly.cloud': ['Hello, cloud! You are so fluffy!', 'Poof! Right through the cloud!'],
  'sky.fly.done': ['What lovely flying!', 'You fly so well, {name}!'],

  'sky.ducks.intro': 'Look! Baby ducks with little umbrellas! Fly over and catch them!',
  'sky.ducks.hint': ['Fly to the baby duck!', 'Where is the little duck? Slide your finger over there!'],
  'sky.ducks.got': ['Got you, little duck!', 'Quack! What a soft landing!', 'Hop on, little one!'],
  'sky.ducks.mask': ["Hey! Who is wearing Kite's mask?", 'Look, a super duck! Quack, quack!'],
  'sky.ducks.done': ['All the baby ducks are on board!', 'You caught them all, {name}!'],

  'sky.rain.intro': 'Oh, those flowers are so thirsty! Push the cloud... over the garden!',
  'sky.rain.hint': ['Push the cloud... over the thirsty flowers!', 'Drag the fluffy cloud over here!'],
  'sky.rain.tap': 'Now tap the cloud... to make it rain!',
  'sky.rain.tapHint': ['Tap, tap, tap the cloud!', 'Tickle the cloud! Tap it!'],
  'sky.rain.drops': ['Drip, drop! Drip, drop!', 'Pitter, patter! Glug, glug, glug!'],
  'sky.rain.done': ['Look! The flowers are smiling!', 'So many flowers! Thank you, {name}!'],

  'sky.home.intro': 'There is the pond! Slide down... nice and slow!',
  'sky.home.hint': ['Slide your finger down... down... down!', 'Mama duck is waiting! Fly down to the pond!'],
  'sky.home.hop': ['Hop! Splash!', 'Quack, quack! Hello, Mama!', 'Plop! Into the water!'],
  'sky.home.done': ['Everyone is home with Mama!', 'The ducks are home! You are so kind, {name}!'],
};
