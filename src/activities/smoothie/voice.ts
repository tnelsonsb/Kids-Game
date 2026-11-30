/**
 * Everything the smoothie game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/smoothie.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SMOOTHIE_VOICE: Record<string, string> = {
  'smoothie.name': 'Smoothies!',
  'smoothie.intro': "Let's make a smoothie!",

  'smoothie.fruits.intro': 'Put some fruit... in the blender!',
  'smoothie.fruits.hint': 'Drag a fruit... into the blender!',
  'smoothie.fruits.doneHint': 'All done? Tap the green check!',
  'smoothie.fruits.done': 'Ooh, yummy fruit!',

  'fruit.banana': 'A yellow banana!',
  'fruit.strawberry': 'A red strawberry!',
  'fruit.blueberry': 'Blueberries!',
  'fruit.mango': 'An orange mango!',
  'fruit.kiwi': 'A green kiwi!',
  'fruit.peach': 'A soft peach!',
  'fruit.watermelon': 'Watermelon!',
  'fruit.pineapple': 'A pineapple!',

  'smoothie.milk.intro': 'Now pour in the milk!',
  'smoothie.milk.hint': 'Pour the milk... into the blender!',
  'smoothie.milk.done': 'Splish, splash! Milk!',

  'smoothie.blend.intro': 'Press the green button... to blend!',
  'smoothie.blend.hint': 'Hold the button... whirr, whirr, whirr!',
  'smoothie.blend.done': 'Wow! Look at that color!',

  'smoothie.pour.intro': "Let's pour it... into the glass!",
  'smoothie.pour.hint': 'Tip the blender... over the glass!',
  'smoothie.pour.done': 'A yummy smoothie!',

  'smoothie.decorate.intro': "Let's make it pretty!",
  'smoothie.decorate.hint': 'Put something fun... on the smoothie!',
  'smoothie.decorate.doneHint': 'All done? Tap the green check!',
  'smoothie.decorate.done': 'So fancy!',

  'deco.straw': 'A stripy straw!',
  'deco.umbrella': 'A little umbrella!',
  'deco.cream': 'Whipped cream!',
  'deco.cherry': 'A red cherry!',
  'deco.orange-slice': 'An orange slice!',
  'deco.strawberry-slice': 'A strawberry slice!',
  'deco.mint': 'Mint leaves!',
  'deco.sprinkle-dots': 'Sprinkles!',

  'smoothie.serve.intro': 'Bear is thirsty! Give Bear the smoothie!',
  'smoothie.serve.hint': 'Put the smoothie... in front of Bear!',
  'smoothie.serve.yum': 'Slurp! Yummy! Thank you, {name}!',

  'smoothie.sticker': 'You got a sticker!',
  'smoothie.again': 'Should we make another smoothie?',
};
