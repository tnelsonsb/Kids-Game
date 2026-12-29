/**
 * Everything the "Zip line" game says (Whoosh Squad world). To use your own voice, record a clip and save it as
 * src/assets/voice/<id>.m4a, e.g. src/assets/voice/zipline.intro.m4a
 * (A list = a few ways of saying it; one is picked at random. {name} = the child's name.)
 * (Plain data with no imports, so the voice scripts can read it.)
 */
export const ZIP_LINE_VOICE: Record<string, string | string[]> = {
  'zipline.name': 'Zip line!',
  'zipline.intro': ['Oh no! The teddies are stuck way over there!', 'Zip needs your help, {name}! The teddies want to come home!'],
  'zipline.again': ['More teddies are waiting! Ride again?', "Let's draw another zip line!"],

  'zipline.go.intro': ['Draw a line from Zip... all the way to the teddy!', 'Can you draw a way around? Start at Zip!'],
  'zipline.go.next': ['Here is another one! Which way will you go?', 'Hmm! Look first... and then draw!', 'What a tricky sky! Where can the line go?'],
  'zipline.go.tricky': ['Look carefully! One way is closed. Which way is open?', 'Hmm! Two ways to go... but only one gets there!'],
  'zipline.go.hint': ['Put your finger on the light... and draw!', 'Take your time! Where can the line go?'],
  'zipline.go.bump': ['Boing! Bouncy! Hmm, try another way!', 'Oops, boing! Can you go around it?'],
  'zipline.go.back': ['Boing! This way is closed. Go back... and try the other one!', 'Hmm, no way through! Is there another way?'],
  'zipline.go.glow': ['See the little stars? Follow them!', 'Ooh, little stars! They know the way!'],
  'zipline.go.show': ['Look! Zip can go this way!', 'Watch the hand... and then you try!'],
  'zipline.go.auto': ['Zip can help! Here comes more rope!', 'A little more rope... there! Now you!'],
  'zipline.go.ride': ['It works! Wheee!', 'Hold on tight! Zzzzip!', 'What a line! Here goes Zip!'],
  'zipline.go.loop': ['Whoa! Upside down!', 'Loop-the-loop! Hee hee!'],
  'zipline.go.teddy': ['Hop on, little teddy!', 'Come along, teddy! Hold on!', 'Hello, teddy! Want a ride home?'],
  'zipline.go.done': ['You kept looking, and you found the way!', 'You did it, {name}! Teddy is home!', 'What good thinking! Teddy is safe!'],

  'zipline.loop.intro': 'One last ride, for everybody! Draw a silly, loopy line!',
  'zipline.loop.hint': ['Round and round! Draw a great big loop!', 'Any line you like! Up, down, all around!'],
  'zipline.loop.done': ['What a silly ride! Now everybody is dizzy!', 'Wheee! Your line was the silliest, {name}!'],
};
