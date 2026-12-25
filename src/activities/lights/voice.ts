/**
 * Everything the "Lights on the houses" game says. To use your own voice, record a clip and
 * save it as src/assets/voice/<id>.m4a, e.g. src/assets/voice/lights.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const LIGHTS_VOICE: Record<string, string | string[]> = {
  'lights.name': 'Twinkly lights!',
  'lights.intro': ["It's nighttime, and the houses are dark. Let's light them up!", "Hello, {name}! Let's light up the houses!"],
  'lights.again': ['Light them up again!', "Let's do the lights again!"],

  'lights.houses.intro': 'Tap a house... and watch the lights come on!',
  'lights.houses.hint': ['Tap a dark house!', 'Which house is still dark? Tap it!'],
  'lights.houses.done': ['Every house is shining!', 'Look at all the twinkly houses, {name}!'],

  'lights.tree.intro': "Now the big tree! Tap the tree to add the lights!",
  'lights.tree.hint': ['Tap the tree... more lights!', 'Tap, tap, tap the tree!'],
  'lights.tree.done': ['And the star on top! What a beautiful tree, {name}!', 'The big tree is shining!'],

  'lights.show.intro': "Let's have a light show! Tap anywhere and the colors change!",
  'lights.show.hint': ['Tap anywhere!', 'Tap! Change the colors!'],
  'lights.show.done': ['What a beautiful light show, {name}!', 'Twinkle, twinkle! So pretty!'],
};
