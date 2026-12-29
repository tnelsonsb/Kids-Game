/**
 * Everything the "Hide and Seek" game says (Whoosh Squad world, Scoot's memory puzzle). To use your own voice, record a
 * clip and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/hideseek.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const HIDE_SEEK_VOICE: Record<string, string | string[]> = {
  'hideseek.name': 'Hide and Seek!',
  'hideseek.intro': ['The moles want to play hide and seek!', 'Hello, {name}! Will you help Scoot find the moles?'],
  'hideseek.again': ['Hide and seek! One more time?', 'The moles want to hide again!'],

  'hideseek.go.watch': ['Watch closely! Where do they hide?', 'Look, look! Remember where they go!'],
  'hideseek.go.count': "Scoot covers her eyes... and counts!",
  'hideseek.go.swap': 'Hee hee! Look! One of them is sneaking to a new spot!',
  'hideseek.go.seek': ['Ready or not, here we come! Where are they?', 'Where did they go? Tap a hiding spot!'],
  'hideseek.go.blue': 'First, find the mole with the blue hat!',
  'hideseek.go.rest': 'You found the blue hat! Now find the others!',
  'hideseek.go.notblue': ['That mole has a different hat! Where is the blue one?', 'Not yet! We want the blue hat first!'],
  'hideseek.go.hint': ['Do you remember? Tap where a mole is hiding!', 'Think, think... where did they run?'],
  'hideseek.go.empty': ['Nobody here! Try another spot!', 'Empty! Hmm, where else?', 'No mole in there! Keep looking!'],
  'hideseek.go.glow': ['Shh! I hear giggling over there!', 'Look, something is shining!'],
  'hideseek.go.show': ['Tap right here!', 'I think there is a mole behind this one!'],
  'hideseek.go.auto': 'Peekaboo! Here I am!',
  'hideseek.go.found': ['There you are!', 'Peekaboo! You found one!', 'Hee hee! You got me!'],
  'hideseek.go.done': ['You found every mole!', 'What a good memory, {name}!', 'You looked, and you remembered!'],

  'hideseek.leaf.intro': 'One more mole wants to hide! No peeking!',
  'hideseek.leaf.seek': 'Hmm... where could that mole be?',
  'hideseek.leaf.hint': ['Is that a tree? Or is it a mole?', 'That is a funny little tree! Tap it!'],
  'hideseek.leaf.empty': ['Not in there! Look all around!', 'Hmm! Nobody! What about that funny tree?'],
  'hideseek.leaf.found': 'A leaf on his head! Silly mole, we can see you!',
  'hideseek.leaf.done': ['Best hiding spot ever! Hee hee hee!', 'You found him, {name}! What a silly mole!'],
};
