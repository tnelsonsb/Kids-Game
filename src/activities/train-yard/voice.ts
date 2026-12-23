/**
 * Everything the "Train yard" game says. To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/train.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (The game itself isn't built yet: the words come first, so they can be recorded together.
 * Plain data with no imports, so the voice scripts can read it.)
 */
export const TRAIN_YARD_VOICE: Record<string, string | string[]> = {
  'train.name': 'The train!',
  'train.intro': ["All aboard! Let's build a train!", "Choo, choo! Hello, {name}! Let's build a train!"],
  'train.again': ["Choo, choo! Let's ride again!", 'All aboard! Another train ride?'],

  'train.hitch.intro': 'The engine needs some cars! Hook them on!',
  'train.hitch.hint': ['Drag a car... behind the train!', 'Which car is next? Drag it to the train!'],
  'train.hitch.first': 'This car goes first!',
  'train.hitch.next': 'Click! One more car!',
  'train.hitch.last': 'And this one is last!',
  'train.car.red': 'The red car!',
  'train.car.yellow': 'The yellow car!',
  'train.car.blue': 'The blue car!',
  'train.hitch.done': ['What a long train!', 'Clickety-clack! The train is ready!'],

  'train.load.intro': "Who wants a ride? Let's count them!",
  'train.load.hint': ['Drag a friend... onto the train!', 'Who is next? Tap to help them hop on!'],
  'train.load.cow': 'The cow!',
  'train.load.pig': 'The pig!',
  'train.load.hen': 'The chicken!',
  'train.load.bunny': 'The bunny!',
  'train.load.apples': 'A box of apples!',
  'train.load.done': ['Everyone is on! All aboard!', 'Five on the train! Great counting!'],

  'train.ride.intro': "Slide your finger... and let's go! Chugga, chugga!",
  'train.ride.hint': ['Slide your finger... to drive the train!', 'Choo, choo! Tap for the whistle!'],
  'train.ride.bridge': 'Over the bridge we go!',
  'train.ride.tunnel': 'Into the tunnel! Ooh, so dark!',
  'train.ride.chicken': ['Is that... a chicken on the roof?', 'Wait... how did the chicken get up there?'],
  'train.ride.done': ['We are here! Good driving, {name}!', 'Chugga, chugga... stop! What a fun ride!'],

  'train.arrive.intro': 'Here is the station! Time to hop off!',
  'train.arrive.hint': ['Tap a train car... and hop, off they go!', 'Who is still on the train? Tap the car!'],
  'train.arrive.off': ['Bye-bye! See you soon!', 'Hop! Watch your step!', 'Thank you for the ride!'],
  'train.arrive.done': ['Everyone is here! Choo, choo, hooray!', 'What a great train ride! Good job, {name}!'],
};
