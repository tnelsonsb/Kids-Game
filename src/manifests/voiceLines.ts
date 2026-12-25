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
  'common.breakTime': 'Time for a little rest now, {name}! You played so much today!',
  'common.sleepy': 'Shhh... Chef is sleeping.',
  // Said by every game (each game can still use its own words instead, like the rainbow pizza's sparkly sticker).
  'common.sticker': ['You got a sticker!', 'A sticker for you, {name}!', 'Look! A brand new sticker!'],
  'common.doneHint': 'All done? Tap the green check!',
  // Counting out loud (scoops into the truck...): one clip per number.
  'common.count.1': 'One!',
  'common.count.2': 'Two!',
  'common.count.3': 'Three!',
  'common.count.4': 'Four!',
  'common.count.5': 'Five!',
  // Ingredients going into a mixing bowl (pancakes, cupcakes...).
  'baking.flour': 'Flour!',
  'baking.egg': 'Crack! An egg!',
  'baking.milk': 'Milk! Glug, glug!',
  'baking.sugar': 'Sugar!',
  'baking.butter': 'Butter!',
  // Bear's surprises after he eats (core/ui/bearSurprises.ts).
  'bear.surprise.hat': ['Ooh! A party hat for Bear!', 'Look! Bear has a party hat!'],
  'bear.surprise.hiccups': ['Hic! Hic! Oh my... Bear has the hiccups!', 'Uh oh... Bear has the hiccups! Hic!'],
  'bear.surprise.dance': ['Bear is doing a happy dance!', 'Dance, Bear, dance! Wiggle, wiggle!'],
  'bear.surprise.butterfly': ["Look! A butterfly... on Bear's nose!", "Hello, butterfly! It landed on Bear's nose!"],
  'bear.surprise.balloon': ['A balloon! Up, up, up it goes!', 'Look, a balloon! Bye-bye, balloon!'],
  // The sticker book: a whole page of stickers collected.
  'stickers.pageDone': ['You found all the stickers on this page!', 'A whole page of stickers! Super job, {name}!'],
  'home.hello': [
    'Hi, {name}! Where should we play today?',
    'Hello, {name}! Where should we go today?',
  ],
  'home.pick': ['Tap a picture... to pick a place to play!', 'Where should we go, {name}? Tap a picture!'],
  'world.kitchen': 'The kitchen!',
  'world.garage': 'The garage!',
  'world.construction': 'The construction site!',
  'garage.hello': ['Vroom, vroom! Welcome to the garage!', 'Beep, beep! Welcome to the garage, {name}!'],
  'construction.hello': ['Beep, beep! Welcome to the construction site!', 'Hard hats on! Welcome to the construction site, {name}!'],
  'construction.pick': ['What should we build, {name}? Tap a picture!', "Let's build something! Tap a picture!"],
  'world.farm': 'The farm!',
  'farm.hello': ['Welcome to the farm! Moo!', 'Hello, {name}! Welcome to the farm!'],
  'farm.pick': ['What should we do on the farm, {name}? Tap a picture!', 'Tap a picture... to play on the farm!'],
  'world.studio': 'The art studio!',
  'studio.hello': ['Welcome to the art studio! Let\'s make something beautiful!', 'Hello, {name}! Welcome to the art studio!'],
  'studio.pick': ['What should we make, {name}? Tap a picture!', 'Tap a picture... to make some art!'],
  'world.city': 'The city!',
  'city.hello': ['Beep, beep! Welcome to Bear City!', 'Hello, {name}! Welcome to Bear City!'],
  'city.pick': ['Who needs our help today, {name}? Tap a picture!', 'Tap a picture... and help the city!'],
  'city.soon': ["Bear is still building this one! It's coming soon!", 'Not ready yet... but soon! Try another picture!'],
  'world.winter': 'Winter!',
  'winter.hello': ['Brrr! Welcome to winter! Look at all the snow!', 'Hello, {name}! Welcome to winter!'],
  'winter.pick': ['What should we do in the snow, {name}? Tap a picture!', 'Tap a picture... to play in the snow!'],
  // The art studio: words every studio game shares (the other color names are garage.paint.*).
  'studio.color.brown': 'Brown!',
  'studio.tool.crayon': 'Crayon!',
  'studio.tool.rainbow': 'Rainbow brush!',
  'studio.tool.sparkle': 'Sparkle wand!',
  'studio.tool.star': 'Stars!',
  'studio.tool.heart': 'Hearts!',
  'studio.tool.flower': 'Flowers!',
  'studio.tool.paw': 'Paw prints!',
  // The farm animals' sounds (every farm game).
  'farm.say.cow': ['Moo! Moo!', 'Mooooo!'],
  'farm.say.pig': ['Oink, oink!', 'Oink, oink, oink!'],
  'farm.say.chicken': ['Cluck, cluck!', 'Cluck, cluck, cluck!'],
  'farm.say.bunny': ['Hop, hop! Sniff, sniff!', 'Hop, hop, hop!'],
  'garage.pick': ['Which one should we build, {name}? Tap a picture!', 'Tap a truck... or a car!'],
  // The garage: words every vehicle shares.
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
  'hub.hello': ['Hi, {name}! What should we make today?', 'Welcome to the kitchen! What should we make today?'],
  'hub.pick': [
    'Tap a picture... to start cooking!',
    'Which one should we make, {name}? Tap a picture!',
  ],
  'hub.stickers': 'Ooh, look at all your stickers, {name}!',
  'chef.hello': "Hi, {name}! I'm Chef! Let's cook!",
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
