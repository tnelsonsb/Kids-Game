/**
 * Everything the "Skate Park" game says (Whoosh Squad world, Scoot's puzzle). To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/skatepark.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SKATE_PARK_VOICE: Record<string, string | string[]> = {
  'skatepark.name': 'Skate Park!',
  'skatepark.intro': ["Uh oh! Scoot's skate path has a hole in it!", 'Hello, {name}! Can you help Scoot fix her skate park?'],
  'skatepark.again': ['Zoom! Should we build another path?', 'Scoot wants to skate again!'],

  'skatepark.go.intro': ['Which piece fits? Drag it into the hole!', 'Something is missing! Find the piece that fits!'],
  'skatepark.go.next': ['Look at the path! What is missing now?', 'More holes to fix! Which piece goes where?'],
  'skatepark.go.extra': 'Careful! One of these does not fit anywhere!',
  'skatepark.go.hint': ['Look at the shape of the hole. Which piece looks the same?', 'Pick up a piece... and try it!'],
  'skatepark.go.other': ['Hmm, not that one. Try another piece!', 'Oops, a different shape! Keep looking!', 'Good try! Which other one could it be?'],
  'skatepark.go.glow': ['See the shiny one? That piece fits!', 'Look, one piece is sparkling!'],
  'skatepark.go.show': ['Slide it over here!', 'Follow the hand... right into the hole!'],
  'skatepark.go.auto': 'Here it goes! Click!',
  'skatepark.go.fits': ['Click! It fits!', 'Yes! Just the right shape!', 'Snap! That is the one!'],
  'skatepark.go.ride': ['The path is fixed! Tap for a trick!', 'Here she goes! Tap, tap, tap!'],
  'skatepark.go.trick': ['Woo hoo! What a trick!', 'Spin, Scoot, spin!', 'Up and over!'],
  'skatepark.go.done': ['You kept trying, and it fits!', 'What a ride! You fixed the path, {name}!', 'Smooth as butter! Good thinking!'],

  'skatepark.piece.ramp': 'The ramp!',
  'skatepark.piece.hill': 'The bumpy hill!',
  'skatepark.piece.dip': 'The dip!',
  'skatepark.piece.bridge': 'The bridge!',
  'skatepark.piece.tramp': 'A trampoline?',

  'skatepark.bounce.intro': 'Last hole! Ooh... what is this bouncy thing?',
  'skatepark.bounce.up': 'Boing! Whoa! Where did she go?',
  'skatepark.bounce.down': 'There she is! Floating down like a feather!',
  'skatepark.bounce.done': ['Again, again! That was so silly!', 'Scoot touched the clouds! Hee hee!'],
};
