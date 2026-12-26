/**
 * Everything the "Rainbow Painter" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const RAINBOW_PAINTER_VOICE: Record<string, string | string[]> = {
  'painter.name': 'Rainbow Painter!',
  'painter.intro': ['Oh no! The rainbow lost its colors!', 'Hello, {name}! The rainbow needs a painter!'],
  'painter.again': ['Shall we paint another rainbow?', 'The rainbow wants fresh paint! Again?'],

  'painter.go.intro': ['Fly through a cloud to color the ribbon!', 'Tap a colorful cloud! Splash!'],
  'painter.go.next': ['More stripes to paint!', 'The rainbow is still a little empty! Keep painting!'],
  'painter.go.hint': ['Look at the paint. Which cloud do we need?', 'Which color comes next? Tap a cloud!'],
  'painter.go.more': ['One more color to mix in!', 'Now swirl in another cloud!'],
  'painter.go.same': 'That is the same color again! Try a different cloud!',
  'painter.go.other': ['That makes a funny cloud! Try again!', 'Oh, a silly cloud! What else could we mix?', 'Hee hee! Not that color. Have another go!'],
  'painter.go.glow': ['See the shiny cloud?', 'That cloud is glowing! Fly there!'],
  'painter.go.show': ['Tap this cloud!', 'Kite needs this one!'],
  'painter.go.auto': 'Kite will help! Splash!',
  'painter.go.ready': ['The perfect color! Now slide along the rainbow!', 'That is it! Hold your finger down and paint!'],
  'painter.go.paint': ['Hold your finger on the rainbow!', 'Slide along the stripe to paint it!'],
  'painter.go.stripe': ['What a beautiful stripe!', 'Swoosh! All painted!'],
  'painter.go.done': ['The rainbow is coming back!', 'You are a wonderful painter, {name}!', 'You tried and tried, and look at it now!'],

  'painter.want.red': 'This stripe wants to be red!',
  'painter.want.orange': 'This stripe wants to be orange!',
  'painter.want.yellow': 'This stripe wants to be yellow!',
  'painter.want.green': 'This stripe wants to be green!',
  'painter.want.blue': 'This stripe wants to be blue!',
  'painter.want.purple': 'This stripe wants to be purple!',

  'painter.need.orange': 'We need red... and yellow!',
  'painter.need.green': 'We need yellow... and blue!',
  'painter.need.purple': 'We need red... and blue!',

  'painter.dip.red': 'Splash! Red!',
  'painter.dip.orange': 'Splash! Orange!',
  'painter.dip.yellow': 'Splash! Yellow!',
  'painter.dip.green': 'Splash! Green!',
  'painter.dip.blue': 'Splash! Blue!',
  'painter.dip.purple': 'Splash! Purple!',

  'painter.mix.orange': 'Red and yellow make orange!',
  'painter.mix.green': 'Yellow and blue make green!',
  'painter.mix.purple': 'Red and blue make purple!',

  'painter.sneeze.intro': 'The whole rainbow is back! But this cloud has a tickly nose...',
  'painter.sneeze.hint': ['Tap the tickly cloud!', 'Tickle, tickle! Tap his nose!'],
  'painter.sneeze.ah': ['Ah... ah...', 'Uh oh! Ah... ahhh...'],
  'painter.sneeze.choo': 'Ah... choo!',
  'painter.sneeze.duck': 'A purple duck! Where did you come from?',
  'painter.sneeze.done': ['Bless you, cloud! What a colorful day!', 'Quack! A purple duck and a rainbow! Thank you, {name}!'],
};
