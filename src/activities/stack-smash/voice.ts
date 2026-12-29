/**
 * Everything the "Stack and Smash" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const STACK_SMASH_VOICE: Record<string, string | string[]> = {
  'stack.name': 'Stack and Smash!',
  'stack.intro': ['Tug wants to build a tall tower! And then... crash!', 'Hello, {name}! Tug needs blocks, lots of blocks!'],
  'stack.again': ['Shall we build another tower?', 'More towers to knock down! Again?'],

  'stack.go.copy': "Look at the picture! Let's build the same tower!",
  'stack.go.size': 'This tower starts with the biggest block! Then smaller, and smaller!',
  'stack.go.pattern': 'Look at the tower from the bottom up! What comes next?',
  'stack.go.copyHint': ['Which color comes next? Look at the picture!', 'Give Tug the same block as in the picture!'],
  'stack.go.sizeHint': ['Which block is the biggest one now?', 'Big ones at the bottom, little ones on top!'],
  'stack.go.patternHint': ['Say it with me, from the bottom to the top!', 'It goes on and on! What comes next?'],
  'stack.go.other': ['Wobble, wobble! Try another one!', 'Hmm, Tug thinks a different one comes first!'],
  'stack.go.glow': ['Psst! This block is glowing!', 'Do you see the shiny one?'],
  'stack.go.show': ['Give this one to Tug!', 'Tug needs this block!'],
  'stack.go.auto': 'Tug takes this one! Hup!',

  'stack.add.red': 'The red block!',
  'stack.add.yellow': 'The yellow block!',
  'stack.add.blue': 'The blue block!',
  'stack.add.green': 'The green block!',
  'stack.add.1': 'The very biggest!',
  'stack.add.2': 'A little smaller!',
  'stack.add.3': 'Smaller again!',
  'stack.add.4': 'And the teeny tiny one!',
  'stack.add.pumpkin': 'Pumpkin!',
  'stack.add.donut': 'Donut!',
  'stack.add.cheese': 'A wheel of cheese!',

  'stack.poke.ready': ['What a tower! Now tap it... for one gentle poke!', 'So tall! Tap, and Tug gives it a tiny poke!'],
  'stack.poke.hint': 'Tap the tower! Just a little poke!',
  'stack.poke.wobble': ['Boop!', 'Just one finger...'],
  'stack.poke.crash': ['Crash! Hee hee!', 'Boom! Tumble, tumble!', 'Oopsie! All fall down!'],
  'stack.poke.done': ['You built it, {name}! And Tug knocked it down!', 'Great building! Great crashing!', 'You looked so carefully!'],

  'stack.box.intro': 'Here is one more tower! But listen... what is that noise?',
  'stack.box.hint': ['Tap the tower!', 'Poke, poke! What is in there?'],
  'stack.box.snore': ['Somebody is snoring!', 'Zzz... it comes from the box!'],
  'stack.box.knock': 'Knock, knock! Tap the box!',
  'stack.box.awake': 'Oh! A sleepy mole was in the box!',
  'stack.box.done': ['Good morning, little mole! What a silly bed!', 'Sorry, mole! Tug gives you a big hug! Bye-bye, {name}!'],
};
