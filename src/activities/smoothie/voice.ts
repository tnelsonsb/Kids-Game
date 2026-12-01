/**
 * Everything the smoothie game says. To use your own voice, record a clip and save it
 * as src/assets/voice/<id>.m4a, e.g. src/assets/voice/smoothie.intro.m4a
 * ({name} = the child's name from parent settings; left out if not set.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const SMOOTHIE_VOICE: Record<string, string | string[]> = {
  'smoothie.name': 'Smoothie!',
  'smoothie.intro': "Let's make a smoothie!",

  'smoothie.fruits.intro': 'Put some fruit... in the blender!',
  'smoothie.fruits.hint': [
    'Drag a fruit... into the blender!',
    'Pick a fruit... and put it in the blender!',
    'Which fruit? Drag it... into the blender!',
  ],
  'smoothie.fruits.doneHint': 'All done? Tap the green check!',
  'smoothie.fruits.done': [
    'Ooh, yummy fruit!',
    'So much fruit!',
    'Fruity, fruity! Great job!',
  ],

  'fruit.banana': 'Banana!',
  'fruit.strawberry': 'Strawberry!',
  'fruit.blueberry': 'Blueberry!',
  'fruit.mango': 'Mango!',
  'fruit.kiwi': 'Kiwi!',
  'fruit.peach': 'Peach!',
  'fruit.watermelon': 'Watermelon!',
  'fruit.pineapple': 'Pineapple!',

  'smoothie.milk.intro': 'Now pour in the milk!',
  'smoothie.milk.hint': [
    'Pour the milk... into the blender!',
    'Tip the milk... over the blender!',
    'Drag the milk... to the blender!',
  ],
  'smoothie.milk.done': [
    'Splish, splash! Milk!',
    'Glug, glug! Great pouring!',
    'Nice and milky!',
  ],

  'smoothie.blend.intro': 'Press the green button... to blend!',
  'smoothie.blend.hint': [
    'Hold the button... whirr, whirr, whirr!',
    'Keep holding the button... whirr!',
    'Press and hold... the green button!',
  ],
  'smoothie.blend.done': [
    'Wow! Look at that color!',
    'Ooh! What a pretty color!',
    'All blended up! Great job!',
  ],

  'smoothie.pour.intro': "Let's pour it... into the glass!",
  'smoothie.pour.hint': [
    'Tip the blender... over the glass!',
    'Drag the blender... to the glass!',
    'Pour it in... over the glass!',
  ],
  'smoothie.pour.done': [
    'A yummy smoothie!',
    'Look at that smoothie!',
    'Great pouring!',
  ],

  'smoothie.decorate.intro': "Let's make it pretty!",
  'smoothie.decorate.hint': [
    'Put something fun... on the smoothie!',
    'Pick something fun... and put it on top!',
    'Drag a treat... onto the smoothie!',
  ],
  'smoothie.decorate.doneHint': 'All done? Tap the green check!',
  'smoothie.decorate.done': [
    'So fancy!',
    'So pretty!',
    'What a fancy smoothie!',
  ],

  'deco.straw': 'Straw!',
  'deco.umbrella': 'Umbrella!',
  'deco.cream': 'Whipped cream!',
  'deco.cherry': 'Cherry!',
  'deco.orange-slice': 'Orange!',
  'deco.strawberry-slice': 'Strawberry!',
  'deco.mint': 'Mint!',
  'deco.sprinkle-dots': 'Sprinkles!',

  'smoothie.serve.intro': 'Bear is thirsty! Give Bear the smoothie!',
  'smoothie.serve.hint': [
    'Put the smoothie... in front of Bear!',
    'Bear is waiting... give Bear the smoothie!',
    'Drag the smoothie... to Bear!',
  ],
  'smoothie.serve.yum': [
    'Yummy! Thank you, {name}!',
    'Delicious! Thank you, {name}!',
    'Yummy, yummy smoothie! Thank you, {name}!',
  ],

  'smoothie.sticker': [
    'You got a sticker!',
    'A sticker for you!',
    'Look! A brand new sticker!',
  ],
  'smoothie.again': [
    'Should we make another smoothie?',
    'Want to make another smoothie?',
    'Should we make one more smoothie?',
  ],
};
