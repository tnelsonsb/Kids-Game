/**
 * Everything the "Baby Birds" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const BABY_BIRDS_VOICE: Record<string, string | string[]> = {
  'birds.name': 'Baby Birds!',
  'birds.intro': ['Tweet, tweet! The baby birds are lost!', 'Hello, {name}! Some baby birds need a ride home!'],
  'birds.again': ['The baby birds want another ride!', 'Tweet! Shall we fly them home again?'],

  'birds.pick.intro': 'Fly to the baby birds! They want a ride!',
  'birds.pick.hint': ['Tap a baby bird!', 'Slide your finger over to the little bird!'],
  'birds.pick.got': ['Tweet! Hop on!', 'Hello, little fluffy one!', 'Hold on tight, little bird!'],
  'birds.pick.done': ['All aboard! Time to fly home!', 'Three baby birds on her wings! Lovely, {name}!'],

  'birds.nest.intro': 'Here is their tree! Look, three nests!',
  'birds.nest.high': 'This bird lives up high! Fly up, up, up!',
  'birds.nest.middle': 'This bird lives in the middle!',
  'birds.nest.low': 'This bird lives down low! Fly down, down, down!',
  'birds.nest.hint': ['Look for the bow in the same color!', 'Which nest is it? Tap it!'],
  'birds.nest.other': ['That is another bird\'s nest!', 'Not this one! Look at the bows!'],
  'birds.nest.home': ['Plop! Home again!', 'Snug in the nest!', 'Tweet, tweet! Thank you!'],
  'birds.nest.done': ['Every little bird is home!', 'High, middle and low! Well flown, {name}!'],

  'birds.big.intro': 'Wait! Here comes one more baby bird! Oh my, he is so big!',
  'birds.big.want': 'He wants the littlest nest! Tap to help him squeeze in!',
  'birds.big.hint': ['Push him in! Tap, tap!', 'Tap the big, big bird!'],
  'birds.big.push': ['Squeeze!', 'Oof! A little bit more!', 'Wiggle, wiggle, squish!'],
  'birds.big.done': ['He fits! Well... almost! Hee hee!', 'What a squishy, squashy nest!'],

  'birds.feed.intro': 'Night is coming, and the birds are hungry! Feed them some berries!',
  'birds.feed.hint': ['Give a berry to a hungry bird!', 'Look, an open beak! Bring a berry!'],
  'birds.feed.yum': ['Yum, yum! Berry nice!', 'Gulp! One more?', 'Mmm! Juicy!'],
  'birds.feed.sleep': ['Shh... a sleepy little bird!', 'Yawn... good night, birdie!', 'A full tummy, and off to sleep!'],
  'birds.feed.done': ['All the birds are asleep! Sleep tight!', 'Shh! You took such good care of them, {name}!'],
};
