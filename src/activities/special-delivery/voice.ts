/**
 * Everything the "Special delivery" game says (Whoosh Squad world). To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/delivery.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SPECIAL_DELIVERY_VOICE: Record<string, string | string[]> = {
  'delivery.name': 'Special delivery!',
  'delivery.intro': ['Special delivery! Zip has presents for everybody!', 'Look at all these parcels, {name}! Can you help Zip?'],
  'delivery.again': ['More parcels are here! Deliver again?', 'Knock, knock! Who gets the next one?'],

  'delivery.go.intro': ['Look at the picture! Which door is it?', 'Where does this one go? Find the door!'],
  'delivery.go.next': ['Here comes the next one!', 'One more parcel! Where does it go?'],
  'delivery.go.look': ['Look closely... the picture is going to hide!', 'Take a good look! Can you remember it?'],
  'delivery.go.hidden': ['Now it is hiding! Which door was it?', 'Where did it go? Do you remember the door?'],
  'delivery.go.hint': ['Take your time! Look at the color!', 'Which door looks just like the picture?'],
  'delivery.go.other': ['Knock, knock! Hmm, not this one. Try another door!', 'Nobody home! Is there a different door?', 'Ooh, close! Look at the picture again!'],
  'delivery.go.glow': ['See that door shining? What is on it?', 'Ooh, one door is all sparkly!'],
  'delivery.go.show': ['Here it is! Tap this door!', 'Look where the hand goes! That is the one!'],
  'delivery.go.auto': 'Zip knows the way! Here he goes!',
  'delivery.go.fly': ['Yes! Hold on tight, parcel!', 'That is the one! Whoosh!', 'You found it! Here comes Zip!'],
  'delivery.go.thanks': ['A present? For me? Thank you!', 'Yay! Just what I wanted!', 'Ooh, what could it be?'],
  'delivery.go.done': ['You looked so carefully! Every parcel is home!', 'Great looking, {name}! All delivered!', 'What good remembering! Well done!'],

  'delivery.door.red': 'The red door!',
  'delivery.door.blue': 'The blue door!',
  'delivery.door.yellow': 'The yellow door!',
  'delivery.door.green': 'The green door!',
  'delivery.door.red-star': 'The red door... with a star!',
  'delivery.door.red-heart': 'The red door... with a heart!',
  'delivery.door.red-moon': 'The red door... with a moon!',
  'delivery.door.red-flower': 'The red door... with a flower!',
  'delivery.door.blue-star': 'The blue door... with a star!',
  'delivery.door.blue-heart': 'The blue door... with a heart!',
  'delivery.door.blue-moon': 'The blue door... with a moon!',
  'delivery.door.blue-flower': 'The blue door... with a flower!',
  'delivery.door.yellow-star': 'The yellow door... with a star!',
  'delivery.door.yellow-heart': 'The yellow door... with a heart!',
  'delivery.door.yellow-moon': 'The yellow door... with a moon!',
  'delivery.door.yellow-flower': 'The yellow door... with a flower!',
  'delivery.door.green-star': 'The green door... with a star!',
  'delivery.door.green-heart': 'The green door... with a heart!',
  'delivery.door.green-moon': 'The green door... with a moon!',
  'delivery.door.green-flower': 'The green door... with a flower!',

  'delivery.frogs.intro': 'Wait... that parcel is hopping! Catch it!',
  'delivery.frogs.hint': ['Boing, boing! Tap the hopping parcel!', 'It wants to get out! Tap it!'],
  'delivery.frogs.hop': ['Hee hee! It got away!', 'Boing! Come back, parcel!'],
  'delivery.frogs.pop': ['Frogs! It was full of frogs!', 'Ribbit, ribbit! So many frogs!'],
  'delivery.frogs.done': ['Frogs everywhere! What a silly parcel, {name}!', 'Ribbit! The frogs say thank you!'],
};
