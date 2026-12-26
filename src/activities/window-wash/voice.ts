/**
 * Everything the "Window wash" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/wash.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const WINDOW_WASH_VOICE: Record<string, string | string[]> = {
  'wash.name': 'Window wash!',
  'wash.intro': ['Oh my, what muddy windows! Zip brought a sponge!', 'Splat! Mud everywhere! Shall we wash it off, {name}?'],
  'wash.again': ['The windows are muddy again! Wash some more?', 'Splish, splash! More windows?'],

  'wash.go.intro': ['Rub, rub, rub the mud away! Who is inside?', 'Somebody is in there! Rub the window!'],
  'wash.go.up': ['Up we go! More muddy windows!', 'Higher and higher! Who lives up here?'],
  'wash.go.hint': ['Rub with your finger, back and forth!', 'Scrub-a-dub! There is still some mud!'],
  'wash.go.rub': ['Squeaky, squeaky clean!', 'Scrub-a-dub-dub!', 'Look at those bubbles!'],
  'wash.go.done': ['So shiny! Everybody can see out!', 'Sparkling clean! Great scrubbing, {name}!'],
  'wash.guest.cat': 'Meow! Hello, kitty!',
  'wash.guest.grandma': 'It is Grandma! Hello, Grandma!',
  'wash.guest.fish': 'Blub, blub! A little fish in a bowl!',
  'wash.guest.tug': 'It is Tug! Hi, Tug!',

  'wash.bath.intro': 'The very last window! Do you hear splashing?',
  'wash.bath.mole': ['Eek! A mole! He is taking a bath!', 'Oops! Hello, mole! Bath time!'],
  'wash.bath.done': ['Splash! Now Zip is all wet too! Hee hee!', 'What a silly bath, {name}! Every window is shiny!'],
};
