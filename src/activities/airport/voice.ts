/**
 * Everything the "Airport" game says. To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/airport.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (The game itself isn't built yet: the words come first, so they can be recorded together.
 * Plain data with no imports, so the voice scripts can read it.)
 */
export const AIRPORT_VOICE: Record<string, string | string[]> = {
  'airport.name': 'The airport!',
  'airport.intro': ['Welcome to the airport!', "Hello, {name}! Let's fly in a plane!"],
  'airport.again': ["Let's fly again! Up, up, up!", 'Ready for another plane ride?'],

  'airport.bags.intro': 'The bags go on the cart! Little, middle, and big!',
  'airport.bags.hint': ['Drag the bag... to the spot that fits!', 'Which spot is just the right size?'],
  'airport.bags.big': ['Find the big bag!', 'Where is the big, big bag?'],
  'airport.bags.middle': ['Now the middle bag!', 'Not too big, not too small... the middle bag!'],
  'airport.bags.small': ['Now the little bag!', 'Where is the teeny tiny bag?'],
  'airport.bags.fits': ['It fits!', 'Just right!'],
  'airport.bags.other': ['Hmm, a different spot fits better!', 'Good try! Try another spot!'],
  'airport.bags.quack': ['Quack? Did that bag just quack?', 'Quack, quack! Is there a duck in there?'],
  'airport.bags.done': ['All the bags are on! Great job!', 'Little, middle, big! You did it!'],

  'airport.board.intro': 'Time to get on the plane! Who goes first?',
  'airport.board.hint': ['Tap a friend... and up the stairs they go!', 'Who is next? Tap to help them hop on!'],
  'airport.board.up': ['Hop, hop, hop! Up the stairs!', 'Welcome aboard!', 'Find your seat!'],
  'airport.board.done': ['Everyone is on! Seat belts... click!', 'All aboard the plane! Buckle up!'],

  'airport.takeoff.intro': 'Ready for takeoff? Here we go!',
  'airport.takeoff.hint': ['Slide your finger... down the runway!', 'Faster, faster! Slide your finger!'],
  'airport.takeoff.done': ['Up, up, and away!', 'Wheee! We are flying!'],

  'airport.fly.intro': 'Up and down... through the clouds!',
  'airport.fly.hint': ['Slide up... slide down! Fly the plane!', 'Can you catch the stars? Slide up and down!'],
  'airport.fly.star': ['A star!', 'Ooh, twinkle!', 'You caught it!'],
  'airport.fly.cloud': ['Poof! Right through a cloud!', 'So soft and fluffy!'],
  'airport.fly.done': ['So many stars! What a good pilot!', 'Wonderful flying, {name}!'],

  'airport.land.intro': "Time to land! Down, down, down we go!",
  'airport.land.hint': ['Slide down... nice and slow!', 'Down to the runway! Slide your finger down!'],
  'airport.land.done': ['Bump, bump... we landed! So soft!', 'We are here! Thank you, pilot {name}!'],
};
