/**
 * Everything the "Garbage truck" game says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/garbage.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Counting the bins uses the shared lines common.count.* (manifests/voiceLines.ts).
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const GARBAGE_VOICE: Record<string, string | string[]> = {
  'garbage.name': 'Garbage truck!',
  'garbage.intro': ['Trash day! Here comes the garbage truck!', 'Hello, {name}! Beep, beep! Here comes the garbage truck!'],
  'garbage.again': ['Drive the garbage truck again!', "Let's go again! Beep, beep!"],

  'garbage.collect.intro': "Let's pick up the bins! Slide your finger... and drive!",
  'garbage.collect.hint': ['Slide your finger... and drive the truck!', 'Down the street we go! Keep driving!'],
  'garbage.collect.lift': ['Hold the button... up goes the bin!', 'Here is a bin! Hold the button!', 'Up, up, up! Hold the button!'],
  'garbage.collect.liftHint': ['Hold the big green button!', 'Press the button... and hold it!'],
  'garbage.collect.done': ['All the bins are empty! Great driving!', 'The truck is full! Good job, {name}!'],

  'garbage.crush.intro': "The truck is so full! Let's squish it! Pull the lever!",
  'garbage.crush.hint': ['Pull the lever... squish!', 'Pull the big red lever!'],
  'garbage.crush.done': ['Squish, squash! Now it is teeny tiny!', 'Squished flat! Great pulling, {name}!'],

  'garbage.tip.intro': "Here is the recycling center! Let's tip it all out!",
  'garbage.tip.hint': ['Hold the button... and tip it out!', 'Press the orange button... and hold it!'],
  'garbage.tip.done': ['Whoosh! Out it all comes!', 'What a big pile! Good job, {name}!'],

  'garbage.sort.intro': "These bins are hungry! Blue eats paper. Yellow eats bottles and cans!",
  'garbage.sort.hint': ['Where does this one go, {name}?', 'Drag it to a hungry bin!'],
  'garbage.sort.yum': ['Yum!', 'Yum, yum! Thank you!', 'Chomp! Delicious!', 'Yes! That goes there!'],
  'garbage.sort.burp': ['Burp! Oh, excuse me! Try the other one!', 'Burp! Not for me! Try the other bin!'],
  'garbage.sort.done': ['Everything is sorted! The city is so clean!', 'Hooray, {name}! You helped the whole city!'],

  'garbage.item.newspaper': 'A newspaper!',
  'garbage.item.box': 'A box!',
  'garbage.item.letter': 'A letter!',
  'garbage.item.bottle': 'A bottle!',
  'garbage.item.can': 'A can!',
  'garbage.item.jar': 'A jar!',
};
