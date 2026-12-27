/**
 * Everything the "Moving Day" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const MOVING_DAY_VOICE: Record<string, string | string[]> = {
  'moving.name': 'Moving Day!',
  'moving.intro': ["It's moving day! Everything goes into the big truck!", 'Hello, {name}! Will you help Tug pack the truck?'],
  'moving.again': ['Shall we pack the truck again?', 'There is more to move! One more time?'],

  'moving.pack.intro': ['Put everything on its own shadow!', 'Look at the shapes in the truck! What fits where?'],
  'moving.pack.free': ['No shadows this time! Can you make it all fit?', 'Fill up the whole truck! You choose where!'],
  'moving.pack.next': ['Beep, beep! Here is another truck!', 'The next truck is waiting! Load it up!'],
  'moving.pack.hint': ['Drag something into the truck!', 'What could go in next?'],
  'moving.pack.other': ["Hmm, it doesn't fit there! Try another spot!", 'Almost! Is there a better place for it?'],
  'moving.pack.glow': ['See that spot? It is glowing!', 'Look, a shiny spot in the truck!'],
  'moving.pack.show': ['Slide it right in here!', 'This is the perfect spot!'],
  'moving.pack.auto': 'Tug knows! Up it goes!',
  'moving.pack.in': ['Snug as a bug!', 'Clunk! That fits!', 'In it goes!'],
  'moving.pack.done': ['All packed! Off you go, truck!', 'Not one hole left! Great packing, {name}!', 'You tried here and there, and now it all fits!'],

  'moving.item.fridge': 'The tall fridge!',
  'moving.item.lamp': 'The tall, tall lamp!',
  'moving.item.sofa': 'The soft sofa!',
  'moving.item.bed': 'The cozy bed!',
  'moving.item.tub': 'The bathtub!',
  'moving.item.table': 'The kitchen table!',
  'moving.item.plant': 'A little plant!',
  'moving.item.drum': "Tug's little drum!",

  'moving.rooms.intro': 'Here is the new house! Where does everything go?',
  'moving.rooms.hint': ['Which room is it for? Drag it in!', 'Look at the rooms! Where does it belong?'],
  'moving.rooms.other': ['Hee hee! In that room? Try another one!', 'That would be silly! Look for a better room!'],
  'moving.rooms.bed': 'The bed goes in the bedroom! Good night!',
  'moving.rooms.tub': 'The bathtub goes in the bathroom! Splish, splash!',
  'moving.rooms.table': 'The table goes in the kitchen! Yum!',
  'moving.rooms.sofa': 'The sofa goes in the living room! So cozy!',

  'moving.sofa.intro': 'Phew! Tug wants to sit down...',
  'moving.sofa.quack': ['Did the sofa just quack?', 'Quack! What a silly sofa!', 'Is there a duck in there?'],
  'moving.sofa.hint': ['Tap Tug! Bounce on the sofa!', 'Tap the squeaky sofa!'],
  'moving.sofa.done': ['A new house, and a sofa that quacks!', 'You moved the whole house, {name}!'],
};
