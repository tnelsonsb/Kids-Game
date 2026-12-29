/**
 * Everything the "Starry Night" game says (Whoosh Squad world). To use your own voice, record a clip and save it as src/assets/voice/<id>.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const STARRY_NIGHT_VOICE: Record<string, string | string[]> = {
  'starry.name': 'Starry Night!',
  'starry.intro': ['The stars are hiding a picture! Shall we find it?', 'Good evening, {name}! Come fly in the starry sky!'],
  'starry.again': ['More star pictures? Let us fly up again!', 'The stars have more secrets! One more time?'],

  'starry.go.intro': ['Tap the star with one dot! Then two, then three!', 'Count the dots, and tap the stars in order!'],
  'starry.go.next': ['New stars! What could this one be?', 'Another secret picture! Start with one dot!'],
  'starry.go.glow': ['Look, that star is glowing!', 'One star is winking at you!'],
  'starry.go.show': ['Tap this star!', 'Kite wants to fly right here!'],
  'starry.go.auto': 'Kite knows! Whoosh, over there!',
  'starry.go.done': ['You joined all the stars!', 'One star after the other! Well counted, {name}!', 'You kept counting, and there it is!'],

  'starry.find.1': 'Where is the star with one dot?',
  'starry.find.2': 'Now find two dots!',
  'starry.find.3': 'Three dots! Can you see them?',
  'starry.find.4': 'Which star has four dots?',
  'starry.find.5': 'Look for five dots!',
  'starry.find.6': 'Six dots now! Where are they?',
  'starry.find.7': 'Seven dots! Count them!',
  'starry.find.8': 'The last one! Eight dots!',

  'starry.count.6': 'And six!',
  'starry.count.7': 'And seven!',
  'starry.count.8': 'And eight!',

  'starry.guess.intro': 'Stop! Can you guess what it will be?',
  'starry.guess.hint': ['Look at the lines. Which picture is it?', 'What do you think? Tap a picture!'],
  'starry.guess.other': ['Hmm, look at the lines again!', 'Good guess! But look at the shape!'],
  'starry.guess.yes': ["Yes! You guessed it! Let's finish it!", 'Clever eyes! Now the last stars!'],

  'starry.pic.hat': 'A party hat!',
  'starry.pic.melon': 'Yum! A slice of watermelon!',
  'starry.pic.sail': 'A sailboat! Ahoy!',
  'starry.pic.house': 'A cozy little house!',
  'starry.pic.cat': 'Meow! A kitty cat!',
  'starry.pic.gem': 'Ooh! A sparkly jewel!',
  'starry.pic.fish': 'Blub, blub! A fish!',
  'starry.pic.rocket': 'Three, two, one... a rocket!',
  'starry.pic.butterfly': 'Flutter, flutter! A butterfly!',

  'starry.moon.intro': 'Shh! The moon is fast asleep! Do you want to tickle him?',
  'starry.moon.hint': ['Tap the sleepy moon!', 'Tickle his round tummy!'],
  'starry.moon.snore': ['Honk... shoo! What a snore!', 'Hee hee! The moon is snoring!', 'Whoa! He blew Kite away!'],
  'starry.moon.awake': 'Oh! He woke up! Hello, Moon!',
  'starry.moon.done': ['Good night, Moon! Good night, stars!', 'Sweet dreams, silly Moon! Good night, {name}!'],
};
