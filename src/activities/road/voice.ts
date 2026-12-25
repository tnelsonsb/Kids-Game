/**
 * Everything the "Build a road" job says. To use your own voice, record a clip and save
 * it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/road.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * Some lines are borrowed from Bear's house (house.*): dumping, flowers.
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const ROAD_VOICE: Record<string, string | string[]> = {
  'road.name': 'The road!',
  'road.intro': ["Let's build a road, {name}! Vroom, vroom!", 'Hard hats on! We are building a brand new road!'],

  'road.dump.intro': 'Here comes the dump truck... full of gravel!',
  'road.dump.hint': ['Push the big green button... and hold it!', 'Hold the button... out comes the gravel!'],
  'road.dump.done': ['Crunch, crunch! A big pile of gravel!', 'All the gravel is out! Great job, {name}!'],

  'road.roll.intro': 'Here comes the steamroller! Squish the gravel... nice and flat!',
  'road.roll.hint': ['Slide your finger... and roll, roll, roll!', 'Roll the steamroller... all the way along!'],
  'road.roll.done': ['So smooth and flat! Super rolling!', 'What a smooth road, {name}!'],

  'road.lines.intro': "Now let's paint the lines! Here comes the line painter!",
  'road.lines.hint': ['Slide your finger... paint the lines!', 'Drive along... and paint, paint, paint!'],
  'road.lines.done': ['Look at those yellow lines!', 'The lines are painted! Great job, {name}!'],

  'road.deco.intro': "Let's make the road pretty! Signs, trees, lamps, and more!",
  'road.deco.hint': ['Drag a tree... next to the road!', 'Put a sign by the road!'],
  'road.deco.done': ['What a beautiful road!', 'The road is ready! Super job, {name}!'],
  'road.deco.cone': 'A cone!',
  'road.deco.sign': 'A sign!',
  'road.deco.tree': 'A tree!',
  'road.deco.lamp': 'A street lamp!',
  'road.deco.light': ['A traffic light! Red, yellow, green!', 'A traffic light!'],
  'road.deco.bench': 'A bench!',

  'road.drive.intro': 'The road is open! Here comes Bear... beep, beep!',
  'road.drive.hint': ['Tap the road... here comes another car!', 'Tap a car... and it goes beep, beep!'],
  'road.drive.done': ['What a busy road! Beep, beep!', 'Bear loves the new road! Great job, {name}!'],

  'road.again': ['Build another road?', "Let's build it again!"],
};
