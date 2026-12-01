/**
 * SHARED VOICE LINES: what the game says, by id (used by every activity).
 * Activity-specific lines live with the activity, e.g. src/activities/pizza/voice.ts.
 *
 * - `{name}` is replaced with the child's name from parent settings. If no name
 *   is set, it's left out neatly ("Great job, {name}!" -> "Great job!").
 * - To use YOUR OWN VOICE: record a clip and save it as src/assets/voice/<id>.m4a
 *   (see VOICE_LINES.md for the full list; `npm run voice-list` refreshes it).
 *
 * (This file must stay plain data with no imports, so the voice-list script can read it.)
 */
export const COMMON_VOICE_LINES: Record<string, string | string[]> = {
  'common.breakTime': 'Time for a little rest now. You did so much cooking today, {name}!',
  'common.sleepy': 'Shhh... Chef is sleeping.',
  'home.hello': [
    'Hi, friend! Where should we play today, {name}?',
    'Hello, {name}! Where should we go today?',
  ],
  'home.pick': ['Tap a picture... to pick a place to play!', 'Where should we go? Tap a picture!'],
  'world.kitchen': 'The kitchen!',
  'world.garage': 'The garage!',
  'garage.hello': ['Vroom, vroom! Welcome to the garage!', 'Beep, beep! Welcome to the garage, {name}!'],
  'garage.pick': ['Which one should we build? Tap a picture!', 'Tap a truck... or a car!'],
  // The garage: words every vehicle shares.
  'garage.doneHint': 'All done? Tap the green check!',
  'garage.paint.red': 'Red!',
  'garage.paint.orange': 'Orange!',
  'garage.paint.yellow': 'Yellow!',
  'garage.paint.green': 'Green!',
  'garage.paint.blue': 'Blue!',
  'garage.paint.purple': 'Purple!',
  'garage.paint.pink': 'Pink!',
  'garage.paint.white': 'White!',
  'garage.acc.star': 'Star!',
  'garage.acc.heart': 'Heart!',
  'garage.acc.flame': 'Flames!',
  'garage.acc.bolt': 'Lightning!',
  'garage.acc.smiley': 'Smiley face!',
  'garage.acc.flag': 'Flag!',
  'garage.acc.horn': 'Horn!',
  'garage.acc.light': 'Light!',
  'hub.hello': 'Hi, friend! What should we make today, {name}?',
  'hub.pick': [
    'Tap a picture... to start cooking!',
    'Which one should we make? Tap a picture!',
  ],
  'hub.stickers': 'Ooh, look at all your stickers!',
  'chef.hello': "Hi, friend! I'm Chef! Let's cook!",
  'chef.giggle': 'Hee hee hee! That tickles!',
  'number.1': 'One!',
  'number.2': 'Two!',
  'number.3': 'Three!',
  'number.4': 'Four!',
  'number.5': 'Five!',
  'number.6': 'Six!',
  'number.7': 'Seven!',
  'number.8': 'Eight!',
  'number.9': 'Nine!',
  'number.10': 'Ten!',
};
