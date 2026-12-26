/**
 * Everything the "Giggle Gang" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/giggle.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const GIGGLE_GANG_VOICE: Record<string, string | string[]> = {
  'giggle.name': 'Catch the Giggle Gang!',
  'giggle.intro': ['This is Scoot! She is so fast!', 'Zoom, zoom! Hello, {name}! Scoot is ready to roll!'],
  'giggle.again': ['Uh oh... I hear giggling! Play again?', "Zoom, zoom! Let's catch them again!"],

  'giggle.suit.intro': "Let's get Scoot ready!",
  'giggle.suit.hint': ['Drag it... onto Scoot!', 'What does Scoot need? Put it on her!'],
  'giggle.suit.helmet': 'Helmet on!',
  'giggle.suit.cape': 'Swish! What a pretty cape!',
  'giggle.suit.bubbles': 'And her bubble blower!',
  'giggle.suit.done': ['Scoot is ready to roll!', 'Roll, roll, roll! Great job, {name}!'],

  'giggle.phone.intro': 'Ring, ring! The hero phone! Tap it!',
  'giggle.phone.hint': ['Ring, ring! Who could it be? Tap the phone!', 'The phone is hopping! Tap it!'],
  'giggle.phone.news': 'Someone took the birthday cake! And a ball! And... one sock?',
  'giggle.phone.moles': 'Hee hee! It was the Giggle Gang! Those silly moles!',

  'giggle.chase.intro': 'After those moles! Tap... to hop!',
  'giggle.chase.hint': ['Here comes a puddle! Tap to hop!', 'Tap... and hop right over!'],
  'giggle.chase.hop': ['Hop!', 'Boing! Right over!', 'Wheee! Good hop!'],
  'giggle.chase.splash': ['Splish, splash! That was fun!', 'Bonk! Silly cone!'],
  'giggle.chase.moles': ["Hee hee hee! Can't catch us!", 'Look at them go! Wiggle, wiggle!'],
  'giggle.chase.done': ['Whoa! Scoot forgot how to stop!', 'So fast! Where did the moles go, {name}?'],

  'giggle.peek.intro': 'Peekaboo! The moles are hiding! Tap one when it pops up!',
  'giggle.peek.hint': ['Where is that mole? Tap it!', 'Pop! There it is! Tap the mole!'],
  'giggle.peek.catch': ['Pop! A mole in a bubble!', 'Got you, giggly mole!', 'Up it floats! Hee hee!'],
  'giggle.peek.away': ['Oops! It popped back down!', 'Peekaboo! Try again!'],
  'giggle.peek.sock': ['Is that... a sock on your head?', 'Wait... that is not a hat! That is a sock!'],
  'giggle.peek.done': ['Three moles in three bubbles!', 'You found them all, {name}!'],

  'giggle.give.intro': "Let's give everything back!",
  'giggle.give.hint': ['Whose is this? Drag it back!', 'Who is missing something? Take it over!'],
  'giggle.give.cake': 'The birthday cake!',
  'giggle.give.ball': 'The ball!',
  'giggle.give.sock': 'The sock! Ooh, a bit stinky!',
  'giggle.give.thanks': ['Thank you! Thank you!', 'Hooray! I missed that!', 'You found it! Thank you!'],
  'giggle.give.other': ['Hmm, not mine! Who else could it be?', 'That is not mine! Try a friend!'],
  'giggle.give.done': ['Everything is back! That was so kind!', 'You gave it all back, {name}! Good job!'],

  'giggle.party.intro': 'The moles are sorry! Who wants cake?',
  'giggle.party.hint': ['Tap a friend... and give them some cake!', 'Who is still hungry? Tap them!'],
  'giggle.party.yum': ['Yum! Birthday cake!', 'Nom, nom, nom!', 'Mmm! So good!'],
  'giggle.party.done': ['Cake for everyone! Best party ever!', 'Friends again! What a party, {name}!'],
};
