/**
 * Everything the "Rooftop swing" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/swing.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const ROOFTOP_SWING_VOICE: Record<string, string | string[]> = {
  'swing.name': 'Rooftop swing!',
  'swing.intro': ["This is Zip! Let's go swinging!", "Hello, {name}! Zip wants to swing across the city!"],
  'swing.again': ["Let's swing again!", 'Zip is ready! One more time?'],

  'swing.suit.intro': "Let's get Zip ready!",
  'swing.suit.hint': ['Drag it... onto Zip!', 'What does Zip need? Put it on him!'],
  'swing.suit.goggles': 'Goggles on!',
  'swing.suit.cape': 'Cape on! Whoosh!',
  'swing.suit.reel': 'And his stretchy rope!',
  'swing.suit.done': ['Zip is ready! Hooray!', 'Looking good, Zip! Thank you, {name}!'],

  'swing.go.intro': 'Tap... and swing!',
  'swing.go.hint': ['Tap anywhere... and Zip will swing!', 'Zip is ready when you are! Tap!'],
  'swing.go.wheee': ['Wheee! All the way over!', 'Whoosh! What a swing!', 'Wheee! Look at him go!'],
  'swing.go.land': ['Ta-da! He made it!', 'Whoa... whoa... Zip is a little bit dizzy!', 'What a good landing!'],
  'swing.go.boing': ['Boing! What a bouncy landing!', 'Boing, boing! That tickles his tummy!'],
  'swing.go.done': ['You swung so far, {name}!', 'Swish, swoosh! Great swinging!'],

  'swing.stars.intro': 'Ooh, stars! Hold your finger down... to swing up high!',
  'swing.stars.hint': ['Hold your finger down... hold... wheee!', 'Want to go higher? Press... and hold!'],
  'swing.stars.high': ['So high!', 'Higher and higher!'],
  'swing.stars.done': ['Look at all those shiny stars!', 'You caught the stars, {name}!'],

  'swing.teddy.intro': 'Oh no! The teddies are floating away! Can Zip catch them?',
  'swing.teddy.hint': ['Tap... and swing to the teddy!', 'Who is holding that balloon? Swing over and see!'],
  'swing.teddy.got': ['Got you, little teddy!', 'A big hug for teddy!', 'Hello, teddy! You are safe now!'],
  'swing.teddy.done': ['All the teddies are safe!', 'You saved the teddies, {name}! Hooray!'],

  'swing.lights.intro': 'The sun is going to bed! Tap the houses... and turn on the lights!',
  'swing.lights.hint': ['Tap a dark house... and make it glow!', 'Which house is still dark? Tap it!'],
  'swing.lights.on': ['Blink! Lights on!', 'Ooh, so cozy!', 'Good evening, little house!'],
  'swing.lights.done': ['Look, {name}! You lit up the whole city!', 'The whole city is glowing! So pretty!'],
};
