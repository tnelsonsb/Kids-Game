/**
 * Everything the "Bubble Pop" game says (Whoosh Squad world, Scoot's easygoing game). To use your own voice, record a
 * clip and save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/bubblepop.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const BUBBLE_POP_VOICE: Record<string, string | string[]> = {
  'bubblepop.name': 'Bubble Pop!',
  'bubblepop.intro': ['Scoot has her bubble wand! Bubble time!', 'Hello, {name}! Do you like bubbles?'],
  'bubblepop.again': ['More bubbles? Yes, please!', 'Should we blow some more bubbles?'],

  'bubblepop.blow.intro': 'Hold the big button... and blow!',
  'bubblepop.blow.hint': ['Press the button... and hold it! Then let go!', 'Hold it long for a big, big bubble!'],
  'bubblepop.blow.small': ['Aww! A teeny tiny bubble!', 'So little! Hold it longer for a big one!'],
  'bubblepop.blow.middle': ['A round, wobbly bubble!', 'Ooh, pretty bubble!'],
  'bubblepop.blow.big': ['Wow! What a big, big bubble!', 'Huge! That one is enormous!'],
  'bubblepop.blow.pop': 'Look, there are toys inside! Tap the bubbles!',
  'bubblepop.blow.tap': ['Tap a bubble to pop it!', 'Who is stuck in there? Pop!'],
  'bubblepop.blow.free': ['Pop! It is free!', 'Pop! Down it comes!', 'Splish! Got it!'],
  'bubblepop.blow.done': ['All the toys are free!', 'Pop, pop, pop! Good popping, {name}!'],

  'bubblepop.lots.intro': 'Oh my! Bubbles everywhere! Pop them all!',
  'bubblepop.lots.hint': ['Tap the bubbles! Pop, pop, pop!', 'Slide your finger through them!'],
  'bubblepop.lots.more': ['Pop! Pop! Pop!', 'So many bubbles! Keep popping!'],
  'bubblepop.lots.done': ['Not one bubble left!', 'You popped them all, {name}!'],

  'bubblepop.giant.intro': 'One more! The biggest bubble in the world!',
  'bubblepop.giant.hint': ['Hold the button! Bigger, bigger, bigger!', "Don't let go! Keep blowing!"],
  'bubblepop.giant.up': 'Uh oh! Scoot is inside! Up, up, and away!',
  'bubblepop.giant.tap': ['Tap the giant bubble to let her out!', 'Help! Pop it, pop it!'],
  'bubblepop.giant.done': ['Pop! Down she comes! Hee hee!', 'Bubble rides are the best!'],
};
