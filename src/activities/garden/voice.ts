/**
 * Everything the "Grow a garden" game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/garden.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const GARDEN_VOICE: Record<string, string | string[]> = {
  'garden.name': 'Grow a garden!',
  'garden.intro': ["Let's grow a garden! First, we dig!", "Hello, {name}! Let's grow some yummy vegetables!"],
  'garden.again': ['Grow another garden!', "Let's plant some more!"],

  'garden.veg.carrot': 'A carrot!',
  'garden.veg.radish': 'A radish!',
  'garden.veg.beet': 'A beet!',
  'garden.veg.potato': 'A potato!',

  'garden.dig.intro': 'Tap the dirt to dig a hole!',
  'garden.dig.hint': ['Tap the dirt... dig, dig, dig!', 'Dig a hole right here!'],
  'garden.dig.done': ['Four little holes! Great digging, {name}!', 'Dig, dig, dig! All done!'],

  'garden.plant.intro': 'Now pick some seeds... and put them in a hole!',
  'garden.plant.hint': ['Bring the seeds to a hole!', 'Pick a seed packet... and plant it!'],
  'garden.plant.done': ['All the seeds are planted! Night-night, little seeds!', 'Great planting, {name}!'],

  'garden.water.intro': 'Seeds are thirsty! Give them some water!',
  'garden.water.hint': ['Pick up the watering can... and water the seeds!', 'Sprinkle, sprinkle, sprinkle!'],
  'garden.water.sprout': ['A sprout!', 'Look! It is growing!', 'A little green sprout!'],
  'garden.water.done': ['Every seed has a drink! Look at the sprouts!', 'Sprinkle, sprinkle! All done!'],

  'garden.grow.intro': 'Plants need sunshine! Tap the sun!',
  'garden.grow.hint': ['Tap the sun... to help them grow!', 'Shine, sun, shine!'],
  'garden.grow.more': ['Grow, grow, grow!', 'Bigger and bigger!', 'Shine, sun, shine!'],
  'garden.grow.done': ['Look, {name}! The vegetables are ready!', 'Wow! Everything grew!'],

  'garden.pick.intro': "Let's pick the vegetables! Tap a plant and pull it out!",
  'garden.pick.hint': ['Tap a plant... and pull it up!', 'Pull, pull, pull!'],
  'garden.pick.done': ['A whole basket of vegetables! Thank you, {name}!', 'What a big harvest! Great job!'],
};
