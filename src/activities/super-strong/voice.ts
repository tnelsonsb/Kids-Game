/**
 * Everything the "Super strong" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/strong.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SUPER_STRONG_VOICE: Record<string, string | string[]> = {
  'strong.name': 'Super strong!',
  'strong.intro': ['This is Tug! He is super strong!', "Hello, {name}! Tug needs a strong helper!"],
  'strong.again': ["Let's lift some more!", 'Big muscles ready? Play again?'],

  'strong.suit.intro': "Let's get Tug ready!",
  'strong.suit.hint': ['Drag it... onto Tug!', 'What does Tug need? Put it on him!'],
  'strong.suit.mitts': 'His big, soft mitts!',
  'strong.suit.cape': 'A cape for Tug! Swoosh!',
  'strong.suit.boots': 'Stomp, stomp! Boots on!',
  'strong.suit.done': ['Tug is ready! Show us your muscles!', 'So strong! Great job, {name}!'],

  'strong.bus.intro': 'Uh oh! The bus is stuck in a puddle! Hold the button... to lift it!',
  'strong.bus.hint': ['Press the button... and hold it!', 'Help Tug lift! Hold the big button!'],
  'strong.bus.lift': ['Heave... ho!', 'Oof! So heavy! Keep holding!'],
  'strong.bus.done': ['Up goes the bus! Tug is so strong!', 'You did it, {name}! Beep, beep, says the bus!'],

  'strong.road.intro': "The road is full! Let's move everything out of the way!",
  'strong.road.hint': ['Drag it... off the road!', 'What should Tug move next? Drag it away!'],
  'strong.road.tree': 'A big, heavy tree!',
  'strong.road.rock': 'A round, heavy rock!',
  'strong.road.pumpkin': 'A giant pumpkin!',
  'strong.road.feather': 'And... a feather! Ooh, so light!',
  'strong.road.done': ['The road is clear! Beep, beep!', 'So tidy! You are strong, {name}!'],

  'strong.donut.intro': 'Oh my! A giant donut is rolling down the hill! Tap to push!',
  'strong.donut.hint': ['Tap, tap! Push the donut!', 'Push it back up! Tap the donut!'],
  'strong.donut.push': ['Push!', 'And... push!', 'Roll, roll, roll!'],
  'strong.donut.done': ['Back on the roof! What a yummy donut!', 'You stopped the donut, {name}!'],

  'strong.bridge.intro': 'Hold the bridge... here come the ducks!',
  'strong.bridge.hint': ['Press... and hold! The ducks want to cross!', 'Hold the button... and count the ducks!'],
  'strong.bridge.wait': ['The ducks are waiting! Hold the button!', 'Quack? Hold it up again!'],
  'strong.bridge.done': ['Five little ducks went over the bridge!', 'All five ducks! Great holding, {name}!'],

  'strong.jam.intro': 'Phew! Time for a snack! Tap the jam jar!',
  'strong.jam.hint': 'Tap the jar! Can Tug open it?',
  'strong.jam.stuck': ['Oh no! The jam jar is stuck!', 'Mmmf! It will not open!'],
  'strong.jam.duck': 'Look! A tiny duck wants to help!',
  'strong.jam.pop': 'Pop! The little duck did it!',
  'strong.jam.done': ['Jam for everyone! Little helpers are strong too!', 'You are a super helper, {name}!'],
};
