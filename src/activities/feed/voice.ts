/**
 * Everything the "Feed the animals" game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/feed.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * The animals' own sounds ("Moo!") are shared by every farm game: farm.say.* in
 * manifests/voiceLines.ts.
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const FEED_VOICE: Record<string, string | string[]> = {
  'feed.name': 'Feed the animals!',
  'feed.intro': ["Let's feed the animals! They are so hungry!", 'Hello, {name}! The animals are hungry! Let\'s feed them!'],

  'feed.food.hay': 'Hay!',
  'feed.food.apple': 'An apple!',
  'feed.food.corn': 'Corn!',
  'feed.food.carrot': 'A carrot!',

  'feed.cow.intro': 'Here comes the cow! What does the cow like to eat?',
  'feed.cow.hint': ['Pick a food... and give it to the cow!', 'The cow is hungry! Give her some hay!'],
  'feed.cow.favorite': ['Hay! The cow loves hay!', 'Munch, munch! Yummy hay!'],
  'feed.cow.other': ['Crunch, crunch! The cow likes that too!', 'Munch, munch! Thank you!'],
  'feed.cow.done': ['The cow is all full! Thank you, {name}!', 'What a happy cow! Bye-bye, cow!'],

  'feed.pig.intro': 'Here comes the pig! What does the pig like to eat?',
  'feed.pig.hint': ['Pick a food... and give it to the pig!', 'The pig is hungry! Give him an apple!'],
  'feed.pig.favorite': ['An apple! The pig loves apples!', 'Crunch, crunch! Yummy apple!'],
  'feed.pig.other': ['Gobble, gobble! The pig likes that too!', 'Munch, munch! Thank you!'],
  'feed.pig.done': ['The pig is all full! Thank you!', 'What a happy pig! Bye-bye, pig!'],

  'feed.chicken.intro': 'Here comes the hen! What does the hen like to eat?',
  'feed.chicken.hint': ['Pick a food... and give it to the hen!', 'The hen is hungry! Give her some corn!'],
  'feed.chicken.favorite': ['Corn! The hen loves corn!', 'Peck, peck, peck! Yummy corn!'],
  'feed.chicken.other': ['Peck, peck! The hen likes that too!', 'Peck, peck! Thank you!'],
  'feed.chicken.done': ['The hen is all full! Thank you!', 'What a happy hen! Bye-bye, hen!'],

  'feed.bunny.intro': 'Here comes the bunny! What does the bunny like to eat?',
  'feed.bunny.hint': ['Pick a food... and give it to the bunny!', 'The bunny is hungry! Give her a carrot!'],
  'feed.bunny.favorite': ['A carrot! The bunny loves carrots!', 'Nibble, nibble! Yummy carrot!'],
  'feed.bunny.other': ['Nibble, nibble! The bunny likes that too!', 'Nibble, nibble! Thank you!'],
  'feed.bunny.done': ['The bunny is all full! Thank you, {name}!', 'What a happy bunny! Bye-bye, bunny!'],

  'feed.parade.intro': 'Everybody, come out and say hello!',
  'feed.parade.hint': ['Tap an animal... and hear what it says!', 'Who says moo? Tap the animals!'],
  'feed.parade.done': ['All the animals are happy! Great job, {name}!', 'You fed all the animals! Thank you, farmer {name}!'],

  'feed.again': ['Should we feed them again?', 'Want to feed the animals again?'],
};
