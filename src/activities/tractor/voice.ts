/**
 * Everything the "Tractor day" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/tractor.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Counting the bales uses the shared lines common.count.* (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const TRACTOR_VOICE: Record<string, string | string[]> = {
  'tractor.name': 'Tractor day!',
  'tractor.intro': ["It's tractor day! Bear is driving his big red tractor!", "Hello, {name}! Let's drive the tractor!"],
  'tractor.again': ['Drive the tractor again!', "Let's go again! Vroom, vroom!"],

  'tractor.plow.intro': "First, let's plow the field! Drive the tractor all the way across!",
  'tractor.plow.hint': ['Slide your finger... and drive the tractor!', 'Vroom, vroom! Plow the field!'],
  'tractor.plow.done': ['The whole field is plowed! Great driving, {name}!', 'Look at all that dirt! All done!'],

  'tractor.sow.intro': "Now let's plant the seeds! Drive across the field again!",
  'tractor.sow.hint': ['Drive the tractor... and plant the seeds!', 'Seeds, seeds, seeds! Keep going!'],
  'tractor.sow.done': ['All the seeds are planted!', 'Great planting, {name}!'],
  'tractor.sow.grow': ['Look! The wheat is growing! Taller and taller!', 'Grow, grow, grow! Look at the wheat!'],

  'tractor.bale.intro': "The wheat is ready! Let's make hay bales!",
  'tractor.bale.hint': ['Drive the tractor... and cut the wheat!', 'Make some hay! Keep driving!'],
  'tractor.bale.done': ['Look at all the hay bales!', 'Hay, hay, hay! Great job, {name}!'],

  'tractor.load.intro': "Let's put the hay on the trailer! Tap a hay bale!",
  'tractor.load.hint': ['Tap a hay bale... up it goes!', 'Put the hay on the trailer!'],
  'tractor.load.done': ['All the hay is on the trailer!', 'A big load of hay! Great job!'],

  'tractor.deliver.intro': "The animals are hungry! Let's bring them some hay!",
  'tractor.deliver.hint': ['Tap to give the hay!', 'Tap! Give some hay!'],
  'tractor.deliver.done': ['Everybody has hay! Thank you, {name}!', 'All the animals are happy! Great job!'],
};
