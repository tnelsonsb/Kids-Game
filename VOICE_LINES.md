# Voice Lines

Everything the game says out loud. To replace the robot voice with yours:

1. Record the line (the iPhone **Voice Memos** app is perfect). Speak slowly and cheerfully,
   leave a tiny pause at the start and end.
2. Save/share it as **exactly** the file name shown (e.g. `pizza.intro.m4a`).
3. Put it in `src/assets/voice/`. That's it. The game uses it automatically.

Some lines have a few ways of saying them (`id.m4a`, `id~2.m4a`, ...): the game picks one at
random each time, so it doesn't sound the same over and over. Record as many as you like.

`{name}` = your child's name (set in the parent settings). When you record those lines, just
say the name, or leave it out to keep them usable for any child.

Lines without your own recording use the generated voice (`npm run make-voice`).
🎙 = your recording, 🤖 = generated voice, blank = device's built-in voice.

Recorded by you so far: **0** of 2155.
(Refresh this list with `npm run voice-list`.)

## Shared (every activity)

| Voice | File name | Words |
|---|---|---|
| 🤖 | `common.breakTime.m4a` | Time for a little rest now, {name}! You played so much today! |
| 🤖 | `common.sleepy.m4a` | Shhh... Chef is sleeping. |
| 🤖 | `common.sticker.m4a` | You got a sticker! |
| 🤖 | `common.sticker~2.m4a` | A sticker for you, {name}! |
| 🤖 | `common.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `common.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `common.count.1.m4a` | One! |
| 🤖 | `common.count.2.m4a` | Two! |
| 🤖 | `common.count.3.m4a` | Three! |
| 🤖 | `common.count.4.m4a` | Four! |
| 🤖 | `common.count.5.m4a` | Five! |
| 🤖 | `baking.flour.m4a` | Flour! |
| 🤖 | `baking.egg.m4a` | Crack! An egg! |
| 🤖 | `baking.milk.m4a` | Milk! Glug, glug! |
| 🤖 | `baking.sugar.m4a` | Sugar! |
| 🤖 | `baking.butter.m4a` | Butter! |
| 🤖 | `bear.surprise.hat.m4a` | Ooh! A party hat for Bear! |
| 🤖 | `bear.surprise.hat~2.m4a` | Look! Bear has a party hat! |
| 🤖 | `bear.surprise.hiccups.m4a` | Hic! Hic! Oh my... Bear has the hiccups! |
| 🤖 | `bear.surprise.hiccups~2.m4a` | Uh oh... Bear has the hiccups! Hic! |
| 🤖 | `bear.surprise.dance.m4a` | Bear is doing a happy dance! |
| 🤖 | `bear.surprise.dance~2.m4a` | Dance, Bear, dance! Wiggle, wiggle! |
| 🤖 | `bear.surprise.butterfly.m4a` | Look! A butterfly... on Bear's nose! |
| 🤖 | `bear.surprise.butterfly~2.m4a` | Hello, butterfly! It landed on Bear's nose! |
| 🤖 | `bear.surprise.balloon.m4a` | A balloon! Up, up, up it goes! |
| 🤖 | `bear.surprise.balloon~2.m4a` | Look, a balloon! Bye-bye, balloon! |
| 🤖 | `stickers.pageDone.m4a` | You found all the stickers on this page! |
| 🤖 | `stickers.pageDone~2.m4a` | A whole page of stickers! Super job, {name}! |
| 🤖 | `home.hello.m4a` | Hi, {name}! Where should we play today? |
| 🤖 | `home.hello~2.m4a` | Hello, {name}! Where should we go today? |
| 🤖 | `home.pick.m4a` | Tap a picture... to pick a place to play! |
| 🤖 | `home.pick~2.m4a` | Where should we go, {name}? Tap a picture! |
| 🤖 | `world.kitchen.m4a` | The kitchen! |
| 🤖 | `world.garage.m4a` | The garage! |
| 🤖 | `world.construction.m4a` | The construction site! |
| 🤖 | `garage.hello.m4a` | Vroom, vroom! Welcome to the garage! |
| 🤖 | `garage.hello~2.m4a` | Beep, beep! Welcome to the garage, {name}! |
| 🤖 | `construction.hello.m4a` | Beep, beep! Welcome to the construction site! |
| 🤖 | `construction.hello~2.m4a` | Hard hats on! Welcome to the construction site, {name}! |
| 🤖 | `construction.pick.m4a` | What should we build, {name}? Tap a picture! |
| 🤖 | `construction.pick~2.m4a` | Let's build something! Tap a picture! |
| 🤖 | `world.farm.m4a` | The farm! |
| 🤖 | `farm.hello.m4a` | Welcome to the farm! Moo! |
| 🤖 | `farm.hello~2.m4a` | Hello, {name}! Welcome to the farm! |
| 🤖 | `farm.pick.m4a` | What should we do on the farm, {name}? Tap a picture! |
| 🤖 | `farm.pick~2.m4a` | Tap a picture... to play on the farm! |
| 🤖 | `world.studio.m4a` | The art studio! |
| 🤖 | `studio.hello.m4a` | Welcome to the art studio! Let's make something beautiful! |
| 🤖 | `studio.hello~2.m4a` | Hello, {name}! Welcome to the art studio! |
| 🤖 | `studio.pick.m4a` | What should we make, {name}? Tap a picture! |
| 🤖 | `studio.pick~2.m4a` | Tap a picture... to make some art! |
| 🤖 | `world.city.m4a` | The city! |
| 🤖 | `city.hello.m4a` | Beep, beep! Welcome to Bear City! |
| 🤖 | `city.hello~2.m4a` | Hello, {name}! Welcome to Bear City! |
| 🤖 | `city.pick.m4a` | Who needs our help today, {name}? Tap a picture! |
| 🤖 | `city.pick~2.m4a` | Tap a picture... and help the city! |
| 🤖 | `city.soon.m4a` | Bear is still building this one! It's coming soon! |
| 🤖 | `city.soon~2.m4a` | Not ready yet... but soon! Try another picture! |
| 🤖 | `world.hero.m4a` | Superheroes! |
| 🤖 | `hero.hello.m4a` | The Whoosh Squad needs a helper! Is that you, {name}? |
| 🤖 | `hero.hello~2.m4a` | Whoosh! Welcome to the Whoosh Squad! |
| 🤖 | `hero.pick.m4a` | Which hero should we help, {name}? Tap a picture! |
| 🤖 | `hero.pick~2.m4a` | Tap a picture... and help a hero! |
| 🤖 | `hero.zip.name.m4a` | Zip! |
| 🤖 | `hero.zip.hello.m4a` | Swish, swoosh! Zip wants to play! |
| 🤖 | `hero.zip.hello~2.m4a` | Zip is so happy to see you, {name}! |
| 🤖 | `hero.scoot.name.m4a` | Scoot! |
| 🤖 | `hero.scoot.hello.m4a` | Zoom, zoom! Scoot wants to play! |
| 🤖 | `hero.scoot.hello~2.m4a` | Scoot rolled right over to see you, {name}! |
| 🤖 | `hero.kite.name.m4a` | Kite! |
| 🤖 | `hero.kite.hello.m4a` | Flap, flap! Kite wants to play! |
| 🤖 | `hero.kite.hello~2.m4a` | Kite flew all the way here to see you, {name}! |
| 🤖 | `hero.tug.name.m4a` | Tug! |
| 🤖 | `hero.tug.hello.m4a` | Big muscles! Tug wants to play! |
| 🤖 | `hero.tug.hello~2.m4a` | Tug saved you a great big hug, {name}! |
| 🤖 | `hero.pickGame.m4a` | What should we play? Tap a picture! |
| 🤖 | `hero.pickGame~2.m4a` | You pick the game, {name}! |
| 🤖 | `hero.soon.m4a` | We are still building this game! Coming soon! |
| 🤖 | `hero.soon~2.m4a` | Not ready yet... but soon! Pick another one! |
| 🤖 | `hero.color.m4a` | Which color cape today? |
| 🤖 | `hero.color~2.m4a` | Pick a color... for the cape! |
| 🤖 | `hero.cape.red.m4a` | Red! |
| 🤖 | `hero.cape.yellow.m4a` | Yellow! |
| 🤖 | `hero.cape.green.m4a` | Green! |
| 🤖 | `hero.cape.blue.m4a` | Blue! |
| 🤖 | `hero.cape.purple.m4a` | Purple! |
| 🤖 | `hero.cape.pink.m4a` | Pink! |
| 🤖 | `hero.count.1.m4a` | One! |
| 🤖 | `hero.count.2.m4a` | Two! |
| 🤖 | `hero.count.3.m4a` | Three! |
| 🤖 | `hero.count.4.m4a` | Four! |
| 🤖 | `hero.count.5.m4a` | Five! |
| 🤖 | `hero.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `hero.sticker.m4a` | You got a sticker! |
| 🤖 | `hero.sticker~2.m4a` | A sticker for you, {name}! |
| 🤖 | `hero.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `hero.friends.m4a` | Look! All the heroes came to cheer! |
| 🤖 | `hero.friends~2.m4a` | Hooray! The whole Whoosh Squad is cheering for you, {name}! |
| 🤖 | `world.winter.m4a` | Winter! |
| 🤖 | `winter.hello.m4a` | Brrr! Welcome to winter! Look at all the snow! |
| 🤖 | `winter.hello~2.m4a` | Hello, {name}! Welcome to winter! |
| 🤖 | `winter.pick.m4a` | What should we do in the snow, {name}? Tap a picture! |
| 🤖 | `winter.pick~2.m4a` | Tap a picture... to play in the snow! |
| 🤖 | `studio.color.brown.m4a` | Brown! |
| 🤖 | `studio.tool.crayon.m4a` | Crayon! |
| 🤖 | `studio.tool.rainbow.m4a` | Rainbow brush! |
| 🤖 | `studio.tool.sparkle.m4a` | Sparkle wand! |
| 🤖 | `studio.tool.star.m4a` | Stars! |
| 🤖 | `studio.tool.heart.m4a` | Hearts! |
| 🤖 | `studio.tool.flower.m4a` | Flowers! |
| 🤖 | `studio.tool.paw.m4a` | Paw prints! |
| 🤖 | `farm.say.cow.m4a` | Moo! Moo! |
| 🤖 | `farm.say.cow~2.m4a` | Mooooo! |
| 🤖 | `farm.say.pig.m4a` | Oink, oink! |
| 🤖 | `farm.say.pig~2.m4a` | Oink, oink, oink! |
| 🤖 | `farm.say.chicken.m4a` | Cluck, cluck! |
| 🤖 | `farm.say.chicken~2.m4a` | Cluck, cluck, cluck! |
| 🤖 | `farm.say.bunny.m4a` | Hop, hop! Sniff, sniff! |
| 🤖 | `farm.say.bunny~2.m4a` | Hop, hop, hop! |
| 🤖 | `garage.pick.m4a` | Which one should we build, {name}? Tap a picture! |
| 🤖 | `garage.pick~2.m4a` | Tap a truck... or a car! |
| 🤖 | `garage.paint.red.m4a` | Red! |
| 🤖 | `garage.paint.orange.m4a` | Orange! |
| 🤖 | `garage.paint.yellow.m4a` | Yellow! |
| 🤖 | `garage.paint.green.m4a` | Green! |
| 🤖 | `garage.paint.blue.m4a` | Blue! |
| 🤖 | `garage.paint.purple.m4a` | Purple! |
| 🤖 | `garage.paint.pink.m4a` | Pink! |
| 🤖 | `garage.paint.white.m4a` | White! |
| 🤖 | `garage.acc.star.m4a` | Star! |
| 🤖 | `garage.acc.heart.m4a` | Heart! |
| 🤖 | `garage.acc.flame.m4a` | Flames! |
| 🤖 | `garage.acc.bolt.m4a` | Lightning! |
| 🤖 | `garage.acc.smiley.m4a` | Smiley face! |
| 🤖 | `garage.acc.flag.m4a` | Flag! |
| 🤖 | `garage.acc.horn.m4a` | Horn! |
| 🤖 | `garage.acc.light.m4a` | Light! |
| 🤖 | `hub.hello.m4a` | Hi, {name}! What should we make today? |
| 🤖 | `hub.hello~2.m4a` | Welcome to the kitchen! What should we make today? |
| 🤖 | `hub.pick.m4a` | Tap a picture... to start cooking! |
| 🤖 | `hub.pick~2.m4a` | Which one should we make, {name}? Tap a picture! |
| 🤖 | `hub.stickers.m4a` | Ooh, look at all your stickers, {name}! |
| 🤖 | `chef.hello.m4a` | Hi, {name}! I'm Chef! Let's cook! |
| 🤖 | `chef.giggle.m4a` | Hee hee hee! That tickles! |
| 🤖 | `number.1.m4a` | One! |
| 🤖 | `number.2.m4a` | Two! |
| 🤖 | `number.3.m4a` | Three! |
| 🤖 | `number.4.m4a` | Four! |
| 🤖 | `number.5.m4a` | Five! |
| 🤖 | `number.6.m4a` | Six! |
| 🤖 | `number.7.m4a` | Seven! |
| 🤖 | `number.8.m4a` | Eight! |
| 🤖 | `number.9.m4a` | Nine! |
| 🤖 | `number.10.m4a` | Ten! |

## Airport

| Voice | File name | Words |
|---|---|---|
| 🤖 | `airport.name.m4a` | The airport! |
| 🤖 | `airport.intro.m4a` | Welcome to the airport! |
| 🤖 | `airport.intro~2.m4a` | Hello, {name}! Let's fly in a plane! |
| 🤖 | `airport.again.m4a` | Let's fly again! Up, up, up! |
| 🤖 | `airport.again~2.m4a` | Ready for another plane ride? |
| 🤖 | `airport.bags.intro.m4a` | The bags go on the cart! Little, middle, and big! |
| 🤖 | `airport.bags.hint.m4a` | Drag the bag... to the spot that fits! |
| 🤖 | `airport.bags.hint~2.m4a` | Which spot is just the right size? |
| 🤖 | `airport.bags.big.m4a` | Find the big bag! |
| 🤖 | `airport.bags.big~2.m4a` | Where is the big, big bag? |
| 🤖 | `airport.bags.middle.m4a` | Now the middle bag! |
| 🤖 | `airport.bags.middle~2.m4a` | Not too big, not too small... the middle bag! |
| 🤖 | `airport.bags.small.m4a` | Now the little bag! |
| 🤖 | `airport.bags.small~2.m4a` | Where is the teeny tiny bag? |
| 🤖 | `airport.bags.fits.m4a` | It fits! |
| 🤖 | `airport.bags.fits~2.m4a` | Just right! |
| 🤖 | `airport.bags.other.m4a` | Hmm, a different spot fits better! |
| 🤖 | `airport.bags.other~2.m4a` | Good try! Try another spot! |
| 🤖 | `airport.bags.quack.m4a` | Quack? Did that bag just quack? |
| 🤖 | `airport.bags.quack~2.m4a` | Quack, quack! Is there a duck in there? |
| 🤖 | `airport.bags.done.m4a` | All the bags are on! Great job, {name}! |
| 🤖 | `airport.bags.done~2.m4a` | Little, middle, big! You did it! |
| 🤖 | `airport.board.intro.m4a` | Time to get on the plane! Who goes first? |
| 🤖 | `airport.board.hint.m4a` | Tap a friend... and up the stairs they go! |
| 🤖 | `airport.board.hint~2.m4a` | Who is next? Tap to help them hop on! |
| 🤖 | `airport.board.up.m4a` | Hop, hop, hop! Up the stairs! |
| 🤖 | `airport.board.up~2.m4a` | Welcome aboard! |
| 🤖 | `airport.board.up~3.m4a` | Find your seat! |
| 🤖 | `airport.board.done.m4a` | Everyone is on! Seat belts... click! |
| 🤖 | `airport.board.done~2.m4a` | All aboard the plane! Buckle up! |
| 🤖 | `airport.takeoff.intro.m4a` | Ready for takeoff, {name}? Here we go! |
| 🤖 | `airport.takeoff.hint.m4a` | Slide your finger... down the runway! |
| 🤖 | `airport.takeoff.hint~2.m4a` | Faster, faster! Slide your finger! |
| 🤖 | `airport.takeoff.done.m4a` | Up, up, and away! |
| 🤖 | `airport.takeoff.done~2.m4a` | Wheee! We are flying! |
| 🤖 | `airport.fly.intro.m4a` | Up and down... through the clouds! |
| 🤖 | `airport.fly.hint.m4a` | Slide up... slide down! Fly the plane! |
| 🤖 | `airport.fly.hint~2.m4a` | Can you catch the stars, {name}? Slide up and down! |
| 🤖 | `airport.fly.star.m4a` | A star! |
| 🤖 | `airport.fly.star~2.m4a` | Ooh, twinkle! |
| 🤖 | `airport.fly.star~3.m4a` | You caught it! |
| 🤖 | `airport.fly.cloud.m4a` | Poof! Right through a cloud! |
| 🤖 | `airport.fly.cloud~2.m4a` | So soft and fluffy! |
| 🤖 | `airport.fly.done.m4a` | So many stars! What a good pilot! |
| 🤖 | `airport.fly.done~2.m4a` | Wonderful flying, {name}! |
| 🤖 | `airport.land.intro.m4a` | Time to land! Down, down, down we go! |
| 🤖 | `airport.land.hint.m4a` | Slide down... nice and slow! |
| 🤖 | `airport.land.hint~2.m4a` | Down to the runway! Slide your finger down! |
| 🤖 | `airport.land.done.m4a` | Bump, bump... we landed! So soft! |
| 🤖 | `airport.land.done~2.m4a` | We are here! Thank you, pilot {name}! |

## Baby birds

| Voice | File name | Words |
|---|---|---|
| 🤖 | `birds.name.m4a` | Baby Birds! |
| 🤖 | `birds.intro.m4a` | Tweet, tweet! The baby birds are lost! |
| 🤖 | `birds.intro~2.m4a` | Hello, {name}! Some baby birds need a ride home! |
| 🤖 | `birds.again.m4a` | The baby birds want another ride! |
| 🤖 | `birds.again~2.m4a` | Tweet! Shall we fly them home again? |
| 🤖 | `birds.pick.intro.m4a` | Fly to the baby birds! They want a ride! |
| 🤖 | `birds.pick.hint.m4a` | Tap a baby bird! |
| 🤖 | `birds.pick.hint~2.m4a` | Slide your finger over to the little bird! |
| 🤖 | `birds.pick.got.m4a` | Tweet! Hop on! |
| 🤖 | `birds.pick.got~2.m4a` | Hello, little fluffy one! |
| 🤖 | `birds.pick.got~3.m4a` | Hold on tight, little bird! |
| 🤖 | `birds.pick.done.m4a` | All aboard! Time to fly home! |
| 🤖 | `birds.pick.done~2.m4a` | Three baby birds on her wings! Lovely, {name}! |
| 🤖 | `birds.nest.intro.m4a` | Here is their tree! Look, three nests! |
| 🤖 | `birds.nest.high.m4a` | This bird lives up high! Fly up, up, up! |
| 🤖 | `birds.nest.middle.m4a` | This bird lives in the middle! |
| 🤖 | `birds.nest.low.m4a` | This bird lives down low! Fly down, down, down! |
| 🤖 | `birds.nest.hint.m4a` | Look for the bow in the same color! |
| 🤖 | `birds.nest.hint~2.m4a` | Which nest is it? Tap it! |
| 🤖 | `birds.nest.other.m4a` | That is another bird's nest! |
| 🤖 | `birds.nest.other~2.m4a` | Not this one! Look at the bows! |
| 🤖 | `birds.nest.home.m4a` | Plop! Home again! |
| 🤖 | `birds.nest.home~2.m4a` | Snug in the nest! |
| 🤖 | `birds.nest.home~3.m4a` | Tweet, tweet! Thank you! |
| 🤖 | `birds.nest.done.m4a` | Every little bird is home! |
| 🤖 | `birds.nest.done~2.m4a` | High, middle and low! Well flown, {name}! |
| 🤖 | `birds.big.intro.m4a` | Wait! Here comes one more baby bird! Oh my, he is so big! |
| 🤖 | `birds.big.want.m4a` | He wants the littlest nest! Tap to help him squeeze in! |
| 🤖 | `birds.big.hint.m4a` | Push him in! Tap, tap! |
| 🤖 | `birds.big.hint~2.m4a` | Tap the big, big bird! |
| 🤖 | `birds.big.push.m4a` | Squeeze! |
| 🤖 | `birds.big.push~2.m4a` | Oof! A little bit more! |
| 🤖 | `birds.big.push~3.m4a` | Wiggle, wiggle, squish! |
| 🤖 | `birds.big.done.m4a` | He fits! Well... almost! Hee hee! |
| 🤖 | `birds.big.done~2.m4a` | What a squishy, squashy nest! |
| 🤖 | `birds.feed.intro.m4a` | Night is coming, and the birds are hungry! Feed them some berries! |
| 🤖 | `birds.feed.hint.m4a` | Give a berry to a hungry bird! |
| 🤖 | `birds.feed.hint~2.m4a` | Look, an open beak! Bring a berry! |
| 🤖 | `birds.feed.yum.m4a` | Yum, yum! Berry nice! |
| 🤖 | `birds.feed.yum~2.m4a` | Gulp! One more? |
| 🤖 | `birds.feed.yum~3.m4a` | Mmm! Juicy! |
| 🤖 | `birds.feed.sleep.m4a` | Shh... a sleepy little bird! |
| 🤖 | `birds.feed.sleep~2.m4a` | Yawn... good night, birdie! |
| 🤖 | `birds.feed.sleep~3.m4a` | A full tummy, and off to sleep! |
| 🤖 | `birds.feed.done.m4a` | All the birds are asleep! Sleep tight! |
| 🤖 | `birds.feed.done~2.m4a` | Shh! You took such good care of them, {name}! |

## Bear house

| Voice | File name | Words |
|---|---|---|
| 🤖 | `house.name.m4a` | Bear's house! |
| 🤖 | `house.intro.m4a` | Bear needs a new house! Let's build it together, {name}! |
| 🤖 | `house.intro~2.m4a` | Hard hats on! Let's build a house for Bear! |
| 🤖 | `house.dig.intro.m4a` | First, we dig! Move the bucket... over the dirt! |
| 🤖 | `house.dig.hint.m4a` | Scoop, scoop, scoop! Slide the bucket over the dirt! |
| 🤖 | `house.dig.hint~2.m4a` | Dig, dig, dig! Move your finger on the dirt! |
| 🤖 | `house.dig.done.m4a` | What a great big hole! Super digging! |
| 🤖 | `house.dig.done~2.m4a` | All dug out! Great job, {name}! |
| 🤖 | `house.load.intro.m4a` | Here comes the dump truck! Beep, beep, beep! |
| 🤖 | `house.load.arrive.m4a` | Let's fill the truck with dirt! Tap the dirt pile! |
| 🤖 | `house.load.hint.m4a` | Scoop the dirt... into the truck! |
| 🤖 | `house.load.hint~2.m4a` | Tap the dirt pile... and fill the truck! |
| 🤖 | `house.load.done.m4a` | The truck is full! Great scooping, {name}! |
| 🤖 | `house.load.done~2.m4a` | All full! What a strong digger! |
| 🤖 | `house.dump.intro.m4a` | Bye bye, digger! Bear hops in the dump truck... |
| 🤖 | `house.dump.hint.m4a` | Push the big green button... and hold it! |
| 🤖 | `house.dump.hint~2.m4a` | Hold the button... up goes the dirt! |
| 🤖 | `house.dump.done.m4a` | Whoosh! All the dirt slid out! |
| 🤖 | `house.dump.done~2.m4a` | Dump, dump, dump! Great job, {name}! |
| 🤖 | `house.mix.intro.m4a` | Here comes the cement mixer! Beep, beep, beep! |
| 🤖 | `house.mix.arrive.m4a` | Spin the drum! Swirl your finger round and round! |
| 🤖 | `house.mix.hint.m4a` | Round and round and round... spin the drum! |
| 🤖 | `house.mix.hint~2.m4a` | Swirl, swirl, swirl the cement! |
| 🤖 | `house.mix.done.m4a` | The cement is all mixed! Super spinning, {name}! |
| 🤖 | `house.mix.done~2.m4a` | Mixed and ready! Great job! |
| 🤖 | `house.pour.intro.m4a` | Now let's pour the cement... into the hole! |
| 🤖 | `house.pour.hint.m4a` | Touch the hole... and pour the cement! |
| 🤖 | `house.pour.hint~2.m4a` | Slide your finger... to fill the hole! |
| 🤖 | `house.pour.done.m4a` | All smooth and flat! Now we can build! |
| 🤖 | `house.pour.done~2.m4a` | What a perfect floor for Bear's house! |
| 🤖 | `house.crane.intro.m4a` | Up goes the big crane! Bear is driving it! |
| 🤖 | `house.crane.hint.m4a` | Move the block... onto its shadow! |
| 🤖 | `house.crane.hint~2.m4a` | Slide your finger... and build the house! |
| 🤖 | `house.crane.wall.m4a` | A wall! |
| 🤖 | `house.crane.wall~2.m4a` | Clunk! A big wall! |
| 🤖 | `house.crane.window.m4a` | A window! |
| 🤖 | `house.crane.window~2.m4a` | Peekaboo window! |
| 🤖 | `house.crane.roof.m4a` | And the roof on top! |
| 🤖 | `house.crane.done.m4a` | We built a house! Wow! |
| 🤖 | `house.crane.done~2.m4a` | What a super house, {name}! |
| 🤖 | `house.paint.intro.m4a` | Let's paint Bear's house! Pick a color! |
| 🤖 | `house.paint.hint.m4a` | Drag a paint can... onto the house! |
| 🤖 | `house.paint.hint~2.m4a` | Which color do you like, {name}? Paint the house! |
| 🤖 | `house.paint.done.m4a` | What a beautiful color! |
| 🤖 | `house.paint.done~2.m4a` | So pretty! Bear loves it! |
| 🤖 | `house.deco.intro.m4a` | Now let's make it cozy! A door, flowers, and more! |
| 🤖 | `house.deco.hint.m4a` | Drag a flower... onto the house! |
| 🤖 | `house.deco.hint~2.m4a` | Put a door on the house! |
| 🤖 | `house.deco.door.m4a` | A door! |
| 🤖 | `house.deco.tulip.m4a` | A tulip! |
| 🤖 | `house.deco.sunflower.m4a` | A sunflower! |
| 🤖 | `house.deco.bush.m4a` | A bush! |
| 🤖 | `house.deco.chimney.m4a` | A chimney! |
| 🤖 | `house.deco.mailbox.m4a` | A mailbox! |
| 🤖 | `house.deco.heart.m4a` | A heart! |
| 🤖 | `house.deco.star.m4a` | A star! |
| 🤖 | `house.deco.done.m4a` | What a cozy house, {name}! |
| 🤖 | `house.deco.done~2.m4a` | It looks wonderful! |
| 🤖 | `house.movein.intro.m4a` | Bear, come and see your new house! |
| 🤖 | `house.movein.welcome.m4a` | Welcome home, Bear! |
| 🤖 | `house.movein.welcome~2.m4a` | Bear loves his new house! Thank you, {name}! |
| 🤖 | `house.again.m4a` | Should we build another house? |
| 🤖 | `house.again~2.m4a` | Want to build one more? |

## Bubble pop

| Voice | File name | Words |
|---|---|---|
| 🤖 | `bubblepop.name.m4a` | Bubble Pop! |
| 🤖 | `bubblepop.intro.m4a` | Scoot has her bubble wand! Bubble time! |
| 🤖 | `bubblepop.intro~2.m4a` | Hello, {name}! Do you like bubbles? |
| 🤖 | `bubblepop.again.m4a` | More bubbles? Yes, please! |
| 🤖 | `bubblepop.again~2.m4a` | Should we blow some more bubbles? |
| 🤖 | `bubblepop.blow.intro.m4a` | Hold the big button... and blow! |
| 🤖 | `bubblepop.blow.hint.m4a` | Press the button... and hold it! Then let go! |
| 🤖 | `bubblepop.blow.hint~2.m4a` | Hold it long for a big, big bubble! |
| 🤖 | `bubblepop.blow.small.m4a` | Aww! A teeny tiny bubble! |
| 🤖 | `bubblepop.blow.small~2.m4a` | So little! Hold it longer for a big one! |
| 🤖 | `bubblepop.blow.middle.m4a` | A round, wobbly bubble! |
| 🤖 | `bubblepop.blow.middle~2.m4a` | Ooh, pretty bubble! |
| 🤖 | `bubblepop.blow.big.m4a` | Wow! What a big, big bubble! |
| 🤖 | `bubblepop.blow.big~2.m4a` | Huge! That one is enormous! |
| 🤖 | `bubblepop.blow.pop.m4a` | Look, there are toys inside! Tap the bubbles! |
| 🤖 | `bubblepop.blow.tap.m4a` | Tap a bubble to pop it! |
| 🤖 | `bubblepop.blow.tap~2.m4a` | Who is stuck in there? Pop! |
| 🤖 | `bubblepop.blow.free.m4a` | Pop! It is free! |
| 🤖 | `bubblepop.blow.free~2.m4a` | Pop! Down it comes! |
| 🤖 | `bubblepop.blow.free~3.m4a` | Splish! Got it! |
| 🤖 | `bubblepop.blow.done.m4a` | All the toys are free! |
| 🤖 | `bubblepop.blow.done~2.m4a` | Pop, pop, pop! Good popping, {name}! |
| 🤖 | `bubblepop.lots.intro.m4a` | Oh my! Bubbles everywhere! Pop them all! |
| 🤖 | `bubblepop.lots.hint.m4a` | Tap the bubbles! Pop, pop, pop! |
| 🤖 | `bubblepop.lots.hint~2.m4a` | Slide your finger through them! |
| 🤖 | `bubblepop.lots.more.m4a` | Pop! Pop! Pop! |
| 🤖 | `bubblepop.lots.more~2.m4a` | So many bubbles! Keep popping! |
| 🤖 | `bubblepop.lots.done.m4a` | Not one bubble left! |
| 🤖 | `bubblepop.lots.done~2.m4a` | You popped them all, {name}! |
| 🤖 | `bubblepop.giant.intro.m4a` | One more! The biggest bubble in the world! |
| 🤖 | `bubblepop.giant.hint.m4a` | Hold the button! Bigger, bigger, bigger! |
| 🤖 | `bubblepop.giant.hint~2.m4a` | Don't let go! Keep blowing! |
| 🤖 | `bubblepop.giant.up.m4a` | Uh oh! Scoot is inside! Up, up, and away! |
| 🤖 | `bubblepop.giant.tap.m4a` | Tap the giant bubble to let her out! |
| 🤖 | `bubblepop.giant.tap~2.m4a` | Help! Pop it, pop it! |
| 🤖 | `bubblepop.giant.done.m4a` | Pop! Down she comes! Hee hee! |
| 🤖 | `bubblepop.giant.done~2.m4a` | Bubble rides are the best! |

## Coloring

| Voice | File name | Words |
|---|---|---|
| 🤖 | `coloring.name.m4a` | Coloring! |
| 🤖 | `coloring.intro.m4a` | Let's color some pictures! |
| 🤖 | `coloring.intro~2.m4a` | Hello, {name}! Time to color! |
| 🤖 | `coloring.again.m4a` | Color them again! |
| 🤖 | `coloring.again~2.m4a` | Let's color some more! |
| 🤖 | `coloring.hint.m4a` | Pick a color... then tap the picture! |
| 🤖 | `coloring.hint~2.m4a` | Tap a part of the picture... to color it! |
| 🤖 | `coloring.hint~3.m4a` | Which color, {name}? Tap one... then tap the picture! |
| 🤖 | `coloring.bear.intro.m4a` | It's Bear! Let's color him, {name}! |
| 🤖 | `coloring.bear.intro~2.m4a` | Look, it's Bear in his beret! What colors should he be? |
| 🤖 | `coloring.bear.done.m4a` | Bear looks wonderful! |
| 🤖 | `coloring.bear.done~2.m4a` | What a colorful Bear! He loves it! |
| 🤖 | `coloring.truck.intro.m4a` | A fire truck! Nee-naw! Color it in! |
| 🤖 | `coloring.truck.intro~2.m4a` | It's a fire truck! Let's color it! |
| 🤖 | `coloring.truck.done.m4a` | What a great fire truck, {name}! |
| 🤖 | `coloring.truck.done~2.m4a` | Nee-naw! What a beautiful fire truck! |
| 🤖 | `coloring.cupcake.intro.m4a` | A yummy cupcake! What colors will it be? |
| 🤖 | `coloring.cupcake.intro~2.m4a` | Now a cupcake! Let's color it! |
| 🤖 | `coloring.cupcake.done.m4a` | That looks so yummy! |
| 🤖 | `coloring.cupcake.done~2.m4a` | The most beautiful cupcake ever, {name}! |

## Cupcake

| Voice | File name | Words |
|---|---|---|
| 🤖 | `cupcake.name.m4a` | Cupcake! |
| 🤖 | `cupcake.intro.m4a` | Let's bake some cupcakes! |
| 🤖 | `cupcake.intro~2.m4a` | Hello, {name}! Let's bake some yummy cupcakes! |
| 🤖 | `cupcake.ingredients.intro.m4a` | Let's make cupcake batter! Put everything... in the bowl! |
| 🤖 | `cupcake.ingredients.hint.m4a` | Drag it... into the bowl! |
| 🤖 | `cupcake.ingredients.hint~2.m4a` | Put it in the bowl... plop! |
| 🤖 | `cupcake.ingredients.hint~3.m4a` | What goes in next? Tap it! |
| 🤖 | `cupcake.ingredients.done.m4a` | Everything is in the bowl! |
| 🤖 | `cupcake.ingredients.done~2.m4a` | All in! Great job, {name}! |
| 🤖 | `cupcake.mix.intro.m4a` | Let's stir the batter... round and round! |
| 🤖 | `cupcake.mix.hint.m4a` | Stir, stir, stir with the spoon! |
| 🤖 | `cupcake.mix.hint~2.m4a` | Round and round... stir the batter! |
| 🤖 | `cupcake.mix.hint~3.m4a` | Use your finger... to stir with the spoon! |
| 🤖 | `cupcake.mix.done.m4a` | Ooh, nice and smooth! |
| 🤖 | `cupcake.mix.done~2.m4a` | Great stirring, {name}! |
| 🤖 | `cupcake.mix.done~3.m4a` | All mixed up! Nice job! |
| 🤖 | `cupcake.pour.intro.m4a` | Now let's pour the batter... into the cups! |
| 🤖 | `cupcake.pour.hint.m4a` | Pour the batter... into a cup! |
| 🤖 | `cupcake.pour.hint~2.m4a` | Drag the bowl... over a cup! |
| 🤖 | `cupcake.pour.hint~3.m4a` | Fill up the cups... with batter! |
| 🤖 | `cupcake.pour.done.m4a` | All the cups are full! |
| 🤖 | `cupcake.pour.done~2.m4a` | Full, full, full! Great pouring! |
| 🤖 | `cupcake.pour.done~3.m4a` | Look! Every cup is full! |
| 🤖 | `cupcake.bake.intro.m4a` | Into the oven they go! |
| 🤖 | `cupcake.bake.hint.m4a` | Slide the cupcakes... into the oven! |
| 🤖 | `cupcake.bake.hint~2.m4a` | Push the cupcakes... into the oven! |
| 🤖 | `cupcake.bake.hint~3.m4a` | In they go... slide them in! |
| 🤖 | `cupcake.bake.baking.m4a` | Ooh, they're getting warm! Let's watch them rise. |
| 🤖 | `cupcake.bake.done.m4a` | Ding! Golden cupcakes! |
| 🤖 | `cupcake.bake.done~2.m4a` | Ding! Look how they grew! |
| 🤖 | `cupcake.bake.done~3.m4a` | Ding! Warm and golden! |
| 🤖 | `cupcake.frost.intro.m4a` | Pick a frosting color! |
| 🤖 | `cupcake.frost.hint.m4a` | Drag a color... onto a cupcake! |
| 🤖 | `cupcake.frost.hint~2.m4a` | Pick a color... and drag it to a cupcake! |
| 🤖 | `cupcake.frost.hint~3.m4a` | Which color? Drag it... onto a cupcake! |
| 🤖 | `cupcake.frost.done.m4a` | Ooh, so many colors! |
| 🤖 | `cupcake.frost.done~2.m4a` | So pretty! |
| 🤖 | `cupcake.frost.done~3.m4a` | What pretty frosting! |
| 🤖 | `color.pink.m4a` | Pink! |
| 🤖 | `color.blue.m4a` | Blue! |
| 🤖 | `color.yellow.m4a` | Yellow! |
| 🤖 | `color.purple.m4a` | Purple! |
| 🤖 | `color.green.m4a` | Green! |
| 🤖 | `color.chocolate.m4a` | Chocolate! |
| 🤖 | `cupcake.sprinkles.intro.m4a` | Time for sprinkles! |
| 🤖 | `cupcake.sprinkles.hint.m4a` | Shake, shake, shake the sprinkles! |
| 🤖 | `cupcake.sprinkles.hint~2.m4a` | Wiggle your finger... to shake the sprinkles! |
| 🤖 | `cupcake.sprinkles.hint~3.m4a` | Sprinkle, sprinkle... all over! |
| 🤖 | `cupcake.sprinkles.done.m4a` | Wow! Rainbow sprinkles! |
| 🤖 | `cupcake.sprinkles.done~2.m4a` | So many sprinkles! |
| 🤖 | `cupcake.sprinkles.done~3.m4a` | Sparkly sprinkles! Great job, {name}! |
| 🤖 | `cupcake.treats.intro.m4a` | Let's add some treats on top! |
| 🤖 | `cupcake.treats.hint.m4a` | Put a treat... on a cupcake! |
| 🤖 | `cupcake.treats.hint~2.m4a` | Pick a treat... and put it on top! |
| 🤖 | `cupcake.treats.hint~3.m4a` | Drag a treat... onto a cupcake! |
| 🤖 | `cupcake.treats.done.m4a` | Wow! What yummy cupcakes! |
| 🤖 | `cupcake.treats.done~2.m4a` | What fancy cupcakes, {name}! |
| 🤖 | `cupcake.treats.done~3.m4a` | Ooh, so many treats! |
| 🤖 | `treat.cherry.m4a` | Cherry! |
| 🤖 | `treat.strawberry.m4a` | Strawberry! |
| 🤖 | `treat.blueberry.m4a` | Blueberry! |
| 🤖 | `treat.chip.m4a` | Chocolate chip! |
| 🤖 | `treat.heart.m4a` | Candy heart! |
| 🤖 | `treat.gummy.m4a` | Gummy bear! |
| 🤖 | `treat.marshmallow.m4a` | Marshmallow! |
| 🤖 | `treat.star.m4a` | Candy star! |
| 🤖 | `cupcake.serve.intro.m4a` | Bear is hungry! Which cupcake will you give him? |
| 🤖 | `cupcake.serve.hint.m4a` | Put a cupcake... on Bear's plate! |
| 🤖 | `cupcake.serve.hint~2.m4a` | Bear is waiting... give Bear a cupcake! |
| 🤖 | `cupcake.serve.hint~3.m4a` | Drag a cupcake... to Bear's plate! |
| 🤖 | `cupcake.serve.yum.m4a` | Yummy! Thank you, {name}! |
| 🤖 | `cupcake.serve.yum~2.m4a` | Delicious! Thank you, {name}! |
| 🤖 | `cupcake.serve.yum~3.m4a` | Yummy, yummy cupcake! Thank you, {name}! |
| 🤖 | `cupcake.again.m4a` | Should we bake more cupcakes? |
| 🤖 | `cupcake.again~2.m4a` | Want to bake more cupcakes? |
| 🤖 | `cupcake.again~3.m4a` | Should we make more cupcakes? |

## Doodle

| Voice | File name | Words |
|---|---|---|
| 🤖 | `doodle.name.m4a` | Drawing! |
| 🤖 | `doodle.intro.m4a` | Let's draw a picture together! |
| 🤖 | `doodle.intro~2.m4a` | Hello, {name}! Time to draw! |
| 🤖 | `doodle.again.m4a` | Draw another picture! |
| 🤖 | `doodle.again~2.m4a` | Let's draw again! |
| 🤖 | `doodle.crayon.intro.m4a` | Pick a color... and draw with your finger! |
| 🤖 | `doodle.crayon.hint.m4a` | Draw with your finger... swirl, swirl, swirl! |
| 🤖 | `doodle.crayon.hint~2.m4a` | Pick a color, then draw on the paper! |
| 🤖 | `doodle.crayon.done.m4a` | What lovely lines! |
| 🤖 | `doodle.crayon.done~2.m4a` | Beautiful drawing, {name}! |
| 🤖 | `doodle.magic.intro.m4a` | Now... magic brushes! Rainbow... and sparkles! |
| 🤖 | `doodle.magic.intro~2.m4a` | Ooh, magic brushes! Try the rainbow! |
| 🤖 | `doodle.magic.hint.m4a` | Draw a rainbow line... all around! |
| 🤖 | `doodle.magic.hint~2.m4a` | Tap the sparkle wand... and draw! |
| 🤖 | `doodle.magic.done.m4a` | So sparkly! So colorful! |
| 🤖 | `doodle.magic.done~2.m4a` | Magic! What a rainbow, {name}! |
| 🤖 | `doodle.stamp.intro.m4a` | Stamps! Tap the paper... stamp, stamp, stamp! |
| 🤖 | `doodle.stamp.intro~2.m4a` | Let's add stamps! Stars, hearts, flowers! |
| 🤖 | `doodle.stamp.hint.m4a` | Tap the paper to stamp! |
| 🤖 | `doodle.stamp.hint~2.m4a` | Stamp, stamp! Tap anywhere on the paper! |
| 🤖 | `doodle.stamp.done.m4a` | Stamp-tastic! |
| 🤖 | `doodle.stamp.done~2.m4a` | What pretty stamps, {name}! |
| 🤖 | `doodle.show.m4a` | A golden frame for your picture! You are a real artist, {name}! |
| 🤖 | `doodle.show~2.m4a` | Look at your picture! It belongs in a museum! |

## Eggs

| Voice | File name | Words |
|---|---|---|
| 🤖 | `eggs.name.m4a` | Egg hunt! |
| 🤖 | `eggs.intro.m4a` | The hens hid their eggs! Let's find them! |
| 🤖 | `eggs.intro~2.m4a` | Hello, {name}! Can you find the eggs? |
| 🤖 | `eggs.again.m4a` | Hunt for more eggs! |
| 🤖 | `eggs.again~2.m4a` | Let's find more eggs! |
| 🤖 | `eggs.hunt.intro.m4a` | Where are the eggs? Tap where they hide! |
| 🤖 | `eggs.hunt.hint.m4a` | Look! An egg is peeking out! Tap it! |
| 🤖 | `eggs.hunt.hint~2.m4a` | Where is the egg hiding, {name}? Tap! |
| 🤖 | `eggs.hunt.done.m4a` | Five eggs! You found them all, {name}! |
| 🤖 | `eggs.hunt.done~2.m4a` | All the eggs are in the basket! |
| 🤖 | `eggs.hunt2.intro.m4a` | Oh! More eggs are hiding! Can you find them? |
| 🤖 | `eggs.hunt2.intro~2.m4a` | There are more eggs! Let's look! |
| 🤖 | `eggs.hunt2.done.m4a` | You found every egg! Great hunting, {name}! |
| 🤖 | `eggs.hunt2.done~2.m4a` | What a full basket! Great job! |
| 🤖 | `eggs.hatch.intro.m4a` | The hen is sitting on her nest. Let's see what's under her! |
| 🤖 | `eggs.hatch.hint.m4a` | Tap an egg... knock, knock! |
| 🤖 | `eggs.hatch.hint~2.m4a` | Tap the egg! Something is inside! |
| 🤖 | `eggs.hatch.crack.m4a` | Crack! Keep tapping! |
| 🤖 | `eggs.hatch.crack~2.m4a` | Knock, knock! Who is in there? |
| 🤖 | `eggs.peep.m4a` | Peep, peep! |
| 🤖 | `eggs.peep~2.m4a` | Peep! |
| 🤖 | `eggs.peep~3.m4a` | Peep, peep, peep! |
| 🤖 | `eggs.hatch.done.m4a` | Baby chicks! Hello, little chicks! |
| 🤖 | `eggs.hatch.done~2.m4a` | Three little chicks, {name}! The hen is so happy! |

## Feed

| Voice | File name | Words |
|---|---|---|
| 🤖 | `feed.name.m4a` | Feed the animals! |
| 🤖 | `feed.intro.m4a` | Let's feed the animals! They are so hungry! |
| 🤖 | `feed.intro~2.m4a` | Hello, {name}! The animals are hungry! Let's feed them! |
| 🤖 | `feed.food.hay.m4a` | Hay! |
| 🤖 | `feed.food.apple.m4a` | An apple! |
| 🤖 | `feed.food.corn.m4a` | Corn! |
| 🤖 | `feed.food.carrot.m4a` | A carrot! |
| 🤖 | `feed.cow.intro.m4a` | Here comes the cow! What does the cow like to eat? |
| 🤖 | `feed.cow.hint.m4a` | Pick a food... and give it to the cow! |
| 🤖 | `feed.cow.hint~2.m4a` | The cow is hungry! Give her some hay! |
| 🤖 | `feed.cow.favorite.m4a` | Hay! The cow loves hay! |
| 🤖 | `feed.cow.favorite~2.m4a` | Munch, munch! Yummy hay! |
| 🤖 | `feed.cow.other.m4a` | Crunch, crunch! The cow likes that too! |
| 🤖 | `feed.cow.other~2.m4a` | Munch, munch! Thank you! |
| 🤖 | `feed.cow.done.m4a` | The cow is all full! Thank you, {name}! |
| 🤖 | `feed.cow.done~2.m4a` | What a happy cow! Bye-bye, cow! |
| 🤖 | `feed.pig.intro.m4a` | Here comes the pig! What does the pig like to eat? |
| 🤖 | `feed.pig.hint.m4a` | Pick a food... and give it to the pig! |
| 🤖 | `feed.pig.hint~2.m4a` | The pig is hungry! Give him an apple! |
| 🤖 | `feed.pig.favorite.m4a` | An apple! The pig loves apples! |
| 🤖 | `feed.pig.favorite~2.m4a` | Crunch, crunch! Yummy apple! |
| 🤖 | `feed.pig.other.m4a` | Gobble, gobble! The pig likes that too! |
| 🤖 | `feed.pig.other~2.m4a` | Munch, munch! Thank you! |
| 🤖 | `feed.pig.done.m4a` | The pig is all full! Thank you! |
| 🤖 | `feed.pig.done~2.m4a` | What a happy pig! Bye-bye, pig! |
| 🤖 | `feed.chicken.intro.m4a` | Here comes the hen! What does the hen like to eat? |
| 🤖 | `feed.chicken.hint.m4a` | Pick a food... and give it to the hen! |
| 🤖 | `feed.chicken.hint~2.m4a` | The hen is hungry! Give her some corn! |
| 🤖 | `feed.chicken.favorite.m4a` | Corn! The hen loves corn! |
| 🤖 | `feed.chicken.favorite~2.m4a` | Peck, peck, peck! Yummy corn! |
| 🤖 | `feed.chicken.other.m4a` | Peck, peck! The hen likes that too! |
| 🤖 | `feed.chicken.other~2.m4a` | Peck, peck! Thank you! |
| 🤖 | `feed.chicken.done.m4a` | The hen is all full! Thank you! |
| 🤖 | `feed.chicken.done~2.m4a` | What a happy hen! Bye-bye, hen! |
| 🤖 | `feed.bunny.intro.m4a` | Here comes the bunny! What does the bunny like to eat? |
| 🤖 | `feed.bunny.hint.m4a` | Pick a food... and give it to the bunny! |
| 🤖 | `feed.bunny.hint~2.m4a` | The bunny is hungry! Give her a carrot! |
| 🤖 | `feed.bunny.favorite.m4a` | A carrot! The bunny loves carrots! |
| 🤖 | `feed.bunny.favorite~2.m4a` | Nibble, nibble! Yummy carrot! |
| 🤖 | `feed.bunny.other.m4a` | Nibble, nibble! The bunny likes that too! |
| 🤖 | `feed.bunny.other~2.m4a` | Nibble, nibble! Thank you! |
| 🤖 | `feed.bunny.done.m4a` | The bunny is all full! Thank you, {name}! |
| 🤖 | `feed.bunny.done~2.m4a` | What a happy bunny! Bye-bye, bunny! |
| 🤖 | `feed.parade.intro.m4a` | Everybody, come out and say hello! |
| 🤖 | `feed.parade.hint.m4a` | Tap an animal... and hear what it says! |
| 🤖 | `feed.parade.hint~2.m4a` | Who says moo? Tap the animals! |
| 🤖 | `feed.parade.done.m4a` | All the animals are happy! Great job, {name}! |
| 🤖 | `feed.parade.done~2.m4a` | You fed all the animals! Thank you, farmer {name}! |
| 🤖 | `feed.again.m4a` | Should we feed them again? |
| 🤖 | `feed.again~2.m4a` | Want to feed the animals again? |

## Fire rescue

| Voice | File name | Words |
|---|---|---|
| 🤖 | `rescue.name.m4a` | Fire rescue! |
| 🤖 | `rescue.intro.m4a` | Ding, ding, ding! Someone needs help! |
| 🤖 | `rescue.intro~2.m4a` | Ding, ding! Bear needs a helper! Is that you, {name}? |
| 🤖 | `rescue.again.m4a` | Let's go help again! |
| 🤖 | `rescue.again~2.m4a` | Ding, ding! Ready for another rescue? |
| 🤖 | `rescue.ready.intro.m4a` | Let's get Bear ready! Put his helmet on! |
| 🤖 | `rescue.ready.hint.m4a` | Drag the helmet... onto Bear! |
| 🤖 | `rescue.ready.hint~2.m4a` | Where does the helmet go? On Bear's head! |
| 🤖 | `rescue.ready.helmet.m4a` | Helmet on, Bear! |
| 🤖 | `rescue.ready.helmet~2.m4a` | Ooh, what a shiny helmet! |
| 🤖 | `rescue.ready.pack.m4a` | Now pack the fire truck! |
| 🤖 | `rescue.ready.packHint.m4a` | Drag it... onto the fire truck! |
| 🤖 | `rescue.ready.packHint~2.m4a` | Put it on the truck! |
| 🤖 | `rescue.ready.hose.m4a` | The hose! |
| 🤖 | `rescue.ready.ladder.m4a` | The ladder! |
| 🤖 | `rescue.ready.done.m4a` | All ready! Let's go, go, go! |
| 🤖 | `rescue.ready.done~2.m4a` | Great packing, {name}! Hop in, Bear! |
| 🤖 | `rescue.drive.intro.m4a` | Here we go! Tap for the siren! |
| 🤖 | `rescue.drive.hint.m4a` | Tap the truck... wee-woo, wee-woo! |
| 🤖 | `rescue.drive.hint~2.m4a` | Can you make the siren sing, {name}? Tap the truck! |
| 🤖 | `rescue.drive.done.m4a` | We made it! Good driving, Bear! |
| 🤖 | `rescue.drive.done~2.m4a` | Here we are! Let's help! |
| 🤖 | `rescue.ladder.intro.m4a` | Meow! A kitty is up in the tree! |
| 🤖 | `rescue.ladder.hint.m4a` | Slide your finger... up, up, up goes the ladder! |
| 🤖 | `rescue.ladder.hint~2.m4a` | Slide up! Make the ladder tall! |
| 🤖 | `rescue.ladder.kitty.m4a` | You saved the kitty, {name}! |
| 🤖 | `rescue.ladder.kitty~2.m4a` | Hello, little kitty! Purr, purr! |
| 🤖 | `rescue.ladder.kite.m4a` | Look! A kite, way up high! |
| 🤖 | `rescue.ladder.kiteHint.m4a` | Higher... higher... all the way up! |
| 🤖 | `rescue.ladder.kiteHint~2.m4a` | Slide up, up, up! Reach the kite! |
| 🤖 | `rescue.ladder.done.m4a` | You got the kite, {name}! So high! |
| 🤖 | `rescue.ladder.done~2.m4a` | Hooray! Down comes the kite! |
| 🤖 | `rescue.spray.intro.m4a` | Three little campfires! Let's splash them out! |
| 🤖 | `rescue.spray.hint.m4a` | Point the water... at the campfire! |
| 🤖 | `rescue.spray.hint~2.m4a` | Slide your finger... and spray! Pshhh! |
| 🤖 | `rescue.spray.out.m4a` | Poof! All out! |
| 🤖 | `rescue.spray.out~2.m4a` | Psssh! Bye-bye, fire! |
| 🤖 | `rescue.spray.out~3.m4a` | Splash! You did it! |
| 🤖 | `rescue.spray.bear.m4a` | Splash! Bear is all wet! |
| 🤖 | `rescue.spray.bear~2.m4a` | Oh! Bear got a shower! Shake, shake, shake! |
| 🤖 | `rescue.spray.done.m4a` | All the fires are out! Thank you, {name}! |
| 🤖 | `rescue.spray.done~2.m4a` | Everyone is safe! What a great helper! |

## Fire truck

| Voice | File name | Words |
|---|---|---|
| 🤖 | `firetruck.name.m4a` | Fire truck! |
| 🤖 | `firetruck.intro.m4a` | Let's build a fire truck! |
| 🤖 | `firetruck.intro~2.m4a` | Wee-woo! Hello, {name}! Let's build a fire truck! |
| 🤖 | `firetruck.build.intro.m4a` | Put the parts... on the fire truck! |
| 🤖 | `firetruck.build.hint.m4a` | Drag the part... onto the truck! |
| 🤖 | `firetruck.build.hint~2.m4a` | Where does it go? Put it on the truck! |
| 🤖 | `firetruck.build.done.m4a` | Ta-da! We built a fire truck, {name}! |
| 🤖 | `firetruck.build.done~2.m4a` | Look! A fire truck! |
| 🤖 | `firetruck.part.body.m4a` | The truck! |
| 🤖 | `firetruck.part.wheel.m4a` | A wheel! |
| 🤖 | `firetruck.part.wheel~2.m4a` | Round and round! |
| 🤖 | `firetruck.part.ladder.m4a` | The ladder! |
| 🤖 | `firetruck.paint.intro.m4a` | Let's paint the fire truck! Pick a color! |
| 🤖 | `firetruck.paint.hint.m4a` | Drag a paint can... onto the truck! |
| 🤖 | `firetruck.paint.hint~2.m4a` | Which color, {name}? Drag it onto the truck! |
| 🤖 | `firetruck.paint.done.m4a` | What a beautiful truck! |
| 🤖 | `firetruck.paint.done~2.m4a` | Ooh, so shiny! |
| 🤖 | `firetruck.acc.intro.m4a` | Now let's add some fun things! |
| 🤖 | `firetruck.acc.hint.m4a` | Put a sticker... on the truck! |
| 🤖 | `firetruck.acc.hint~2.m4a` | Drag something fun... onto the truck! |
| 🤖 | `firetruck.acc.done.m4a` | What a cool fire truck, {name}! |
| 🤖 | `firetruck.acc.done~2.m4a` | So fancy! |
| 🤖 | `firetruck.drive.intro.m4a` | Bear wants to drive! Hop in, Bear! |
| 🤖 | `firetruck.drive.intro~2.m4a` | Here comes Bear! Let's go! |
| 🤖 | `firetruck.drive.hint.m4a` | Tap the truck... for the siren! |
| 🤖 | `firetruck.drive.hint~2.m4a` | Wee-woo! Tap the truck! |
| 🤖 | `firetruck.drive.special.m4a` | Oh! A little fire! Tap to spray the water! |
| 🤖 | `firetruck.drive.special~2.m4a` | Quick! Tap to spray the fire! |
| 🤖 | `firetruck.drive.cheer.m4a` | You did it! The fire is out! |
| 🤖 | `firetruck.drive.cheer~2.m4a` | Splash! The fire is all gone! Thank you, {name}! |
| 🤖 | `firetruck.again.m4a` | Should we build another fire truck? |
| 🤖 | `firetruck.again~2.m4a` | Want to build one more? |

## Garbage truck

| Voice | File name | Words |
|---|---|---|
| 🤖 | `garbage.name.m4a` | Garbage truck! |
| 🤖 | `garbage.intro.m4a` | Trash day! Here comes the garbage truck! |
| 🤖 | `garbage.intro~2.m4a` | Hello, {name}! Beep, beep! Here comes the garbage truck! |
| 🤖 | `garbage.again.m4a` | Drive the garbage truck again! |
| 🤖 | `garbage.again~2.m4a` | Let's go again! Beep, beep! |
| 🤖 | `garbage.collect.intro.m4a` | Let's pick up the bins! Slide your finger... and drive! |
| 🤖 | `garbage.collect.hint.m4a` | Slide your finger... and drive the truck! |
| 🤖 | `garbage.collect.hint~2.m4a` | Down the street we go! Keep driving! |
| 🤖 | `garbage.collect.lift.m4a` | Hold the button... up goes the bin! |
| 🤖 | `garbage.collect.lift~2.m4a` | Here is a bin! Hold the button! |
| 🤖 | `garbage.collect.lift~3.m4a` | Up, up, up! Hold the button! |
| 🤖 | `garbage.collect.liftHint.m4a` | Hold the big green button! |
| 🤖 | `garbage.collect.liftHint~2.m4a` | Press the button... and hold it! |
| 🤖 | `garbage.collect.done.m4a` | All the bins are empty! Great driving! |
| 🤖 | `garbage.collect.done~2.m4a` | The truck is full! Good job, {name}! |
| 🤖 | `garbage.crush.intro.m4a` | The truck is so full! Let's squish it! Pull the lever! |
| 🤖 | `garbage.crush.hint.m4a` | Pull the lever... squish! |
| 🤖 | `garbage.crush.hint~2.m4a` | Pull the big red lever! |
| 🤖 | `garbage.crush.done.m4a` | Squish, squash! Now it is teeny tiny! |
| 🤖 | `garbage.crush.done~2.m4a` | Squished flat! Great pulling, {name}! |
| 🤖 | `garbage.tip.intro.m4a` | Here is the recycling center! Let's tip it all out! |
| 🤖 | `garbage.tip.hint.m4a` | Hold the button... and tip it out! |
| 🤖 | `garbage.tip.hint~2.m4a` | Press the orange button... and hold it! |
| 🤖 | `garbage.tip.done.m4a` | Whoosh! Out it all comes! |
| 🤖 | `garbage.tip.done~2.m4a` | What a big pile! Good job, {name}! |
| 🤖 | `garbage.sort.intro.m4a` | These bins are hungry! Blue eats paper. Yellow eats bottles and cans! |
| 🤖 | `garbage.sort.hint.m4a` | Where does this one go, {name}? |
| 🤖 | `garbage.sort.hint~2.m4a` | Drag it to a hungry bin! |
| 🤖 | `garbage.sort.yum.m4a` | Yum! |
| 🤖 | `garbage.sort.yum~2.m4a` | Yum, yum! Thank you! |
| 🤖 | `garbage.sort.yum~3.m4a` | Chomp! Delicious! |
| 🤖 | `garbage.sort.yum~4.m4a` | Yes! That goes there! |
| 🤖 | `garbage.sort.burp.m4a` | Burp! Oh, excuse me! Try the other one! |
| 🤖 | `garbage.sort.burp~2.m4a` | Burp! Not for me! Try the other bin! |
| 🤖 | `garbage.sort.done.m4a` | Everything is sorted! The city is so clean! |
| 🤖 | `garbage.sort.done~2.m4a` | Hooray, {name}! You helped the whole city! |
| 🤖 | `garbage.item.newspaper.m4a` | A newspaper! |
| 🤖 | `garbage.item.box.m4a` | A box! |
| 🤖 | `garbage.item.letter.m4a` | A letter! |
| 🤖 | `garbage.item.bottle.m4a` | A bottle! |
| 🤖 | `garbage.item.can.m4a` | A can! |
| 🤖 | `garbage.item.jar.m4a` | A jar! |

## Garden

| Voice | File name | Words |
|---|---|---|
| 🤖 | `garden.name.m4a` | Grow a garden! |
| 🤖 | `garden.intro.m4a` | Let's grow a garden! First, we dig! |
| 🤖 | `garden.intro~2.m4a` | Hello, {name}! Let's grow some yummy vegetables! |
| 🤖 | `garden.again.m4a` | Grow another garden! |
| 🤖 | `garden.again~2.m4a` | Let's plant some more! |
| 🤖 | `garden.veg.carrot.m4a` | A carrot! |
| 🤖 | `garden.veg.radish.m4a` | A radish! |
| 🤖 | `garden.veg.beet.m4a` | A beet! |
| 🤖 | `garden.veg.potato.m4a` | A potato! |
| 🤖 | `garden.dig.intro.m4a` | Tap the dirt to dig a hole! |
| 🤖 | `garden.dig.hint.m4a` | Tap the dirt... dig, dig, dig! |
| 🤖 | `garden.dig.hint~2.m4a` | Dig a hole right here! |
| 🤖 | `garden.dig.done.m4a` | Four little holes! Great digging, {name}! |
| 🤖 | `garden.dig.done~2.m4a` | Dig, dig, dig! All done! |
| 🤖 | `garden.plant.intro.m4a` | Now pick some seeds... and put them in a hole! |
| 🤖 | `garden.plant.hint.m4a` | Bring the seeds to a hole! |
| 🤖 | `garden.plant.hint~2.m4a` | Pick a seed packet... and plant it! |
| 🤖 | `garden.plant.done.m4a` | All the seeds are planted! Night-night, little seeds! |
| 🤖 | `garden.plant.done~2.m4a` | Great planting, {name}! |
| 🤖 | `garden.water.intro.m4a` | Seeds are thirsty! Give them some water! |
| 🤖 | `garden.water.hint.m4a` | Pick up the watering can... and water the seeds! |
| 🤖 | `garden.water.hint~2.m4a` | Sprinkle, sprinkle, sprinkle! |
| 🤖 | `garden.water.sprout.m4a` | A sprout! |
| 🤖 | `garden.water.sprout~2.m4a` | Look! It is growing! |
| 🤖 | `garden.water.sprout~3.m4a` | A little green sprout! |
| 🤖 | `garden.water.done.m4a` | Every seed has a drink! Look at the sprouts! |
| 🤖 | `garden.water.done~2.m4a` | Sprinkle, sprinkle! All done! |
| 🤖 | `garden.grow.intro.m4a` | Plants need sunshine! Tap the sun! |
| 🤖 | `garden.grow.hint.m4a` | Tap the sun... to help them grow! |
| 🤖 | `garden.grow.hint~2.m4a` | Shine, sun, shine! |
| 🤖 | `garden.grow.more.m4a` | Grow, grow, grow! |
| 🤖 | `garden.grow.more~2.m4a` | Bigger and bigger! |
| 🤖 | `garden.grow.more~3.m4a` | Shine, sun, shine! |
| 🤖 | `garden.grow.done.m4a` | Look, {name}! The vegetables are ready! |
| 🤖 | `garden.grow.done~2.m4a` | Wow! Everything grew! |
| 🤖 | `garden.pick.intro.m4a` | Let's pick the vegetables! Tap a plant and pull it out! |
| 🤖 | `garden.pick.hint.m4a` | Tap a plant... and pull it up! |
| 🤖 | `garden.pick.hint~2.m4a` | Pull, pull, pull! |
| 🤖 | `garden.pick.done.m4a` | A whole basket of vegetables! Thank you, {name}! |
| 🤖 | `garden.pick.done~2.m4a` | What a big harvest! Great job! |

## Giggle gang

| Voice | File name | Words |
|---|---|---|
| 🤖 | `giggle.name.m4a` | Catch the Giggle Gang! |
| 🤖 | `giggle.intro.m4a` | This is Scoot! She is so fast! |
| 🤖 | `giggle.intro~2.m4a` | Zoom, zoom! Hello, {name}! Scoot is ready to roll! |
| 🤖 | `giggle.again.m4a` | Uh oh... I hear giggling! Play again? |
| 🤖 | `giggle.again~2.m4a` | Zoom, zoom! Let's catch them again! |
| 🤖 | `giggle.suit.intro.m4a` | Let's get Scoot ready! |
| 🤖 | `giggle.suit.hint.m4a` | Drag it... onto Scoot! |
| 🤖 | `giggle.suit.hint~2.m4a` | What does Scoot need? Put it on her! |
| 🤖 | `giggle.suit.helmet.m4a` | Helmet on! |
| 🤖 | `giggle.suit.cape.m4a` | Swish! What a pretty cape! |
| 🤖 | `giggle.suit.bubbles.m4a` | And her bubble blower! |
| 🤖 | `giggle.suit.done.m4a` | Scoot is ready to roll! |
| 🤖 | `giggle.suit.done~2.m4a` | Roll, roll, roll! Great job, {name}! |
| 🤖 | `giggle.phone.intro.m4a` | Ring, ring! The hero phone! Tap it! |
| 🤖 | `giggle.phone.hint.m4a` | Ring, ring! Who could it be? Tap the phone! |
| 🤖 | `giggle.phone.hint~2.m4a` | The phone is hopping! Tap it! |
| 🤖 | `giggle.phone.news.m4a` | Someone took the birthday cake! And a ball! And... one sock? |
| 🤖 | `giggle.phone.moles.m4a` | Hee hee! It was the Giggle Gang! Those silly moles! |
| 🤖 | `giggle.chase.intro.m4a` | After those moles! Tap... to hop! |
| 🤖 | `giggle.chase.hint.m4a` | Here comes a puddle! Tap to hop! |
| 🤖 | `giggle.chase.hint~2.m4a` | Tap... and hop right over! |
| 🤖 | `giggle.chase.hop.m4a` | Hop! |
| 🤖 | `giggle.chase.hop~2.m4a` | Boing! Right over! |
| 🤖 | `giggle.chase.hop~3.m4a` | Wheee! Good hop! |
| 🤖 | `giggle.chase.splash.m4a` | Splish, splash! That was fun! |
| 🤖 | `giggle.chase.splash~2.m4a` | Bonk! Silly cone! |
| 🤖 | `giggle.chase.moles.m4a` | Hee hee hee! Can't catch us! |
| 🤖 | `giggle.chase.moles~2.m4a` | Look at them go! Wiggle, wiggle! |
| 🤖 | `giggle.chase.done.m4a` | Whoa! Scoot forgot how to stop! |
| 🤖 | `giggle.chase.done~2.m4a` | So fast! Where did the moles go, {name}? |
| 🤖 | `giggle.peek.intro.m4a` | Peekaboo! The moles are hiding! Tap one when it pops up! |
| 🤖 | `giggle.peek.hint.m4a` | Where is that mole? Tap it! |
| 🤖 | `giggle.peek.hint~2.m4a` | Pop! There it is! Tap the mole! |
| 🤖 | `giggle.peek.catch.m4a` | Pop! A mole in a bubble! |
| 🤖 | `giggle.peek.catch~2.m4a` | Got you, giggly mole! |
| 🤖 | `giggle.peek.catch~3.m4a` | Up it floats! Hee hee! |
| 🤖 | `giggle.peek.away.m4a` | Oops! It popped back down! |
| 🤖 | `giggle.peek.away~2.m4a` | Peekaboo! Try again! |
| 🤖 | `giggle.peek.sock.m4a` | Is that... a sock on your head? |
| 🤖 | `giggle.peek.sock~2.m4a` | Wait... that is not a hat! That is a sock! |
| 🤖 | `giggle.peek.done.m4a` | Three moles in three bubbles! |
| 🤖 | `giggle.peek.done~2.m4a` | You found them all, {name}! |
| 🤖 | `giggle.give.intro.m4a` | Let's give everything back! |
| 🤖 | `giggle.give.hint.m4a` | Whose is this? Drag it back! |
| 🤖 | `giggle.give.hint~2.m4a` | Who is missing something? Take it over! |
| 🤖 | `giggle.give.cake.m4a` | The birthday cake! |
| 🤖 | `giggle.give.ball.m4a` | The ball! |
| 🤖 | `giggle.give.sock.m4a` | The sock! Ooh, a bit stinky! |
| 🤖 | `giggle.give.thanks.m4a` | Thank you! Thank you! |
| 🤖 | `giggle.give.thanks~2.m4a` | Hooray! I missed that! |
| 🤖 | `giggle.give.thanks~3.m4a` | You found it! Thank you! |
| 🤖 | `giggle.give.other.m4a` | Hmm, not mine! Who else could it be? |
| 🤖 | `giggle.give.other~2.m4a` | That is not mine! Try a friend! |
| 🤖 | `giggle.give.done.m4a` | Everything is back! That was so kind! |
| 🤖 | `giggle.give.done~2.m4a` | You gave it all back, {name}! Good job! |
| 🤖 | `giggle.party.intro.m4a` | The moles are sorry! Who wants cake? |
| 🤖 | `giggle.party.hint.m4a` | Tap a friend... and give them some cake! |
| 🤖 | `giggle.party.hint~2.m4a` | Who is still hungry? Tap them! |
| 🤖 | `giggle.party.yum.m4a` | Yum! Birthday cake! |
| 🤖 | `giggle.party.yum~2.m4a` | Nom, nom, nom! |
| 🤖 | `giggle.party.yum~3.m4a` | Mmm! So good! |
| 🤖 | `giggle.party.done.m4a` | Cake for everyone! Best party ever! |
| 🤖 | `giggle.party.done~2.m4a` | Friends again! What a party, {name}! |

## Hide seek

| Voice | File name | Words |
|---|---|---|
| 🤖 | `hideseek.name.m4a` | Hide and Seek! |
| 🤖 | `hideseek.intro.m4a` | The moles want to play hide and seek! |
| 🤖 | `hideseek.intro~2.m4a` | Hello, {name}! Will you help Scoot find the moles? |
| 🤖 | `hideseek.again.m4a` | Hide and seek! One more time? |
| 🤖 | `hideseek.again~2.m4a` | The moles want to hide again! |
| 🤖 | `hideseek.go.watch.m4a` | Watch closely! Where do they hide? |
| 🤖 | `hideseek.go.watch~2.m4a` | Look, look! Remember where they go! |
| 🤖 | `hideseek.go.count.m4a` | Scoot covers her eyes... and counts! |
| 🤖 | `hideseek.go.swap.m4a` | Hee hee! Look! One of them is sneaking to a new spot! |
| 🤖 | `hideseek.go.seek.m4a` | Ready or not, here we come! Where are they? |
| 🤖 | `hideseek.go.seek~2.m4a` | Where did they go? Tap a hiding spot! |
| 🤖 | `hideseek.go.blue.m4a` | First, find the mole with the blue hat! |
| 🤖 | `hideseek.go.rest.m4a` | You found the blue hat! Now find the others! |
| 🤖 | `hideseek.go.notblue.m4a` | That mole has a different hat! Where is the blue one? |
| 🤖 | `hideseek.go.notblue~2.m4a` | Not yet! We want the blue hat first! |
| 🤖 | `hideseek.go.hint.m4a` | Do you remember? Tap where a mole is hiding! |
| 🤖 | `hideseek.go.hint~2.m4a` | Think, think... where did they run? |
| 🤖 | `hideseek.go.empty.m4a` | Nobody here! Try another spot! |
| 🤖 | `hideseek.go.empty~2.m4a` | Empty! Hmm, where else? |
| 🤖 | `hideseek.go.empty~3.m4a` | No mole in there! Keep looking! |
| 🤖 | `hideseek.go.glow.m4a` | Shh! I hear giggling over there! |
| 🤖 | `hideseek.go.glow~2.m4a` | Look, something is shining! |
| 🤖 | `hideseek.go.show.m4a` | Tap right here! |
| 🤖 | `hideseek.go.show~2.m4a` | I think there is a mole behind this one! |
| 🤖 | `hideseek.go.auto.m4a` | Peekaboo! Here I am! |
| 🤖 | `hideseek.go.found.m4a` | There you are! |
| 🤖 | `hideseek.go.found~2.m4a` | Peekaboo! You found one! |
| 🤖 | `hideseek.go.found~3.m4a` | Hee hee! You got me! |
| 🤖 | `hideseek.go.done.m4a` | You found every mole! |
| 🤖 | `hideseek.go.done~2.m4a` | What a good memory, {name}! |
| 🤖 | `hideseek.go.done~3.m4a` | You looked, and you remembered! |
| 🤖 | `hideseek.leaf.intro.m4a` | One more mole wants to hide! No peeking! |
| 🤖 | `hideseek.leaf.seek.m4a` | Hmm... where could that mole be? |
| 🤖 | `hideseek.leaf.hint.m4a` | Is that a tree? Or is it a mole? |
| 🤖 | `hideseek.leaf.hint~2.m4a` | That is a funny little tree! Tap it! |
| 🤖 | `hideseek.leaf.empty.m4a` | Not in there! Look all around! |
| 🤖 | `hideseek.leaf.empty~2.m4a` | Hmm! Nobody! What about that funny tree? |
| 🤖 | `hideseek.leaf.found.m4a` | A leaf on his head! Silly mole, we can see you! |
| 🤖 | `hideseek.leaf.done.m4a` | Best hiding spot ever! Hee hee hee! |
| 🤖 | `hideseek.leaf.done~2.m4a` | You found him, {name}! What a silly mole! |

## Lights

| Voice | File name | Words |
|---|---|---|
| 🤖 | `lights.name.m4a` | Twinkly lights! |
| 🤖 | `lights.intro.m4a` | It's nighttime, and the houses are dark. Let's light them up! |
| 🤖 | `lights.intro~2.m4a` | Hello, {name}! Let's light up the houses! |
| 🤖 | `lights.again.m4a` | Light them up again! |
| 🤖 | `lights.again~2.m4a` | Let's do the lights again! |
| 🤖 | `lights.houses.intro.m4a` | Tap a house... and watch the lights come on! |
| 🤖 | `lights.houses.hint.m4a` | Tap a dark house! |
| 🤖 | `lights.houses.hint~2.m4a` | Which house is still dark? Tap it! |
| 🤖 | `lights.houses.done.m4a` | Every house is shining! |
| 🤖 | `lights.houses.done~2.m4a` | Look at all the twinkly houses, {name}! |
| 🤖 | `lights.tree.intro.m4a` | Now the big tree! Tap the tree to add the lights! |
| 🤖 | `lights.tree.hint.m4a` | Tap the tree... more lights! |
| 🤖 | `lights.tree.hint~2.m4a` | Tap, tap, tap the tree! |
| 🤖 | `lights.tree.done.m4a` | And the star on top! What a beautiful tree, {name}! |
| 🤖 | `lights.tree.done~2.m4a` | The big tree is shining! |
| 🤖 | `lights.show.intro.m4a` | Let's have a light show! Tap anywhere and the colors change! |
| 🤖 | `lights.show.hint.m4a` | Tap anywhere! |
| 🤖 | `lights.show.hint~2.m4a` | Tap! Change the colors! |
| 🤖 | `lights.show.done.m4a` | What a beautiful light show, {name}! |
| 🤖 | `lights.show.done~2.m4a` | Twinkle, twinkle! So pretty! |

## Magic

| Voice | File name | Words |
|---|---|---|
| 🤖 | `magic.name.m4a` | Magic drawings! |
| 🤖 | `magic.intro.m4a` | Magic drawings! What you draw... comes alive! |
| 🤖 | `magic.intro~2.m4a` | Hello, {name}! Let's make some magic drawings! |
| 🤖 | `magic.again.m4a` | More magic drawings! |
| 🤖 | `magic.again~2.m4a` | Let's draw more magic! |
| 🤖 | `magic.road.intro.m4a` | Draw a road... and the car will drive on it! |
| 🤖 | `magic.road.intro~2.m4a` | The car needs a road! Draw one with your finger! |
| 🤖 | `magic.road.hint.m4a` | Draw a long road... from the car! |
| 🤖 | `magic.road.hint~2.m4a` | Slide your finger... to draw a road! |
| 🤖 | `magic.road.again.m4a` | Vroom! Draw another road! |
| 🤖 | `magic.road.again~2.m4a` | Again! Make a twisty road! |
| 🤖 | `magic.road.again~3.m4a` | Beep, beep! One more road! |
| 🤖 | `magic.road.done.m4a` | What great roads! The car loved it! |
| 🤖 | `magic.road.done~2.m4a` | Vroom, vroom! Super roads, {name}! |
| 🤖 | `magic.rain.intro.m4a` | The flowers are thirsty! Draw a cloud in the sky! |
| 🤖 | `magic.rain.intro~2.m4a` | Let's make it rain! Scribble a cloud! |
| 🤖 | `magic.rain.hint.m4a` | Scribble in the sky... to make a rain cloud! |
| 🤖 | `magic.rain.hint~2.m4a` | Draw a cloud... swirl, swirl! |
| 🤖 | `magic.rain.again.m4a` | Pitter-patter! Draw another cloud! |
| 🤖 | `magic.rain.again~2.m4a` | More flowers need rain! |
| 🤖 | `magic.rain.done.m4a` | All the flowers are blooming! |
| 🤖 | `magic.rain.done~2.m4a` | What a beautiful garden, {name}! |
| 🤖 | `magic.fireworks.intro.m4a` | It's night time! Draw in the sky... for fireworks! |
| 🤖 | `magic.fireworks.intro~2.m4a` | Ooh, the night sky! Draw a line... and watch! |
| 🤖 | `magic.fireworks.hint.m4a` | Draw in the sky... boom, boom! |
| 🤖 | `magic.fireworks.hint~2.m4a` | Slide your finger in the sky! |
| 🤖 | `magic.fireworks.again.m4a` | Ooh! Ahh! Draw some more! |
| 🤖 | `magic.fireworks.again~2.m4a` | Again! More fireworks! |
| 🤖 | `magic.fireworks.done.m4a` | What a fireworks show, {name}! |
| 🤖 | `magic.fireworks.done~2.m4a` | Ooh, ahh! Beautiful fireworks! |

## Monster truck

| Voice | File name | Words |
|---|---|---|
| 🤖 | `monstertruck.name.m4a` | Monster truck! |
| 🤖 | `monstertruck.intro.m4a` | Let's build a big monster truck! |
| 🤖 | `monstertruck.intro~2.m4a` | Ready for something big, {name}? Let's build a monster truck! |
| 🤖 | `monstertruck.build.intro.m4a` | Put the parts... on the monster truck! |
| 🤖 | `monstertruck.build.hint.m4a` | Drag the part... onto the truck! |
| 🤖 | `monstertruck.build.hint~2.m4a` | Where does it go? Put it on the truck! |
| 🤖 | `monstertruck.build.done.m4a` | Ta-da! A monster truck! |
| 🤖 | `monstertruck.build.done~2.m4a` | Wow! Look at those big wheels, {name}! |
| 🤖 | `monstertruck.part.body.m4a` | The truck! |
| 🤖 | `monstertruck.part.wheel.m4a` | A giant wheel! |
| 🤖 | `monstertruck.part.wheel~2.m4a` | Big, bouncy wheel! |
| 🤖 | `monstertruck.part.lights.m4a` | The lights! |
| 🤖 | `monstertruck.paint.intro.m4a` | Let's paint the monster truck! Pick a color! |
| 🤖 | `monstertruck.paint.hint.m4a` | Drag a paint can... onto the truck! |
| 🤖 | `monstertruck.paint.hint~2.m4a` | Which color, {name}? Drag it onto the truck! |
| 🤖 | `monstertruck.paint.done.m4a` | What a cool color! |
| 🤖 | `monstertruck.paint.done~2.m4a` | Ooh, so shiny! |
| 🤖 | `monstertruck.acc.intro.m4a` | Now let's add some fun things! |
| 🤖 | `monstertruck.acc.hint.m4a` | Put a sticker... on the truck! |
| 🤖 | `monstertruck.acc.hint~2.m4a` | Drag something fun... onto the truck! |
| 🤖 | `monstertruck.acc.done.m4a` | What a wild monster truck, {name}! |
| 🤖 | `monstertruck.acc.done~2.m4a` | So cool! |
| 🤖 | `monstertruck.drive.intro.m4a` | Bear wants to drive! Hop in, Bear! |
| 🤖 | `monstertruck.drive.intro~2.m4a` | Here comes Bear! Vroom, vroom! |
| 🤖 | `monstertruck.drive.hint.m4a` | Tap the truck... to honk the horn! |
| 🤖 | `monstertruck.drive.hint~2.m4a` | Beep, beep! Tap the truck! |
| 🤖 | `monstertruck.drive.special.m4a` | A big ramp! Tap to jump! |
| 🤖 | `monstertruck.drive.special~2.m4a` | Ready? Tap to jump over the cars! |
| 🤖 | `monstertruck.drive.cheer.m4a` | Whoa! What a big jump! |
| 🤖 | `monstertruck.drive.cheer~2.m4a` | Boing! We jumped over the cars! Thank you, {name}! |
| 🤖 | `monstertruck.again.m4a` | Should we build another monster truck? |
| 🤖 | `monstertruck.again~2.m4a` | Want to build one more? |

## Moving day

| Voice | File name | Words |
|---|---|---|
| 🤖 | `moving.name.m4a` | Moving Day! |
| 🤖 | `moving.intro.m4a` | It's moving day! Everything goes into the big truck! |
| 🤖 | `moving.intro~2.m4a` | Hello, {name}! Will you help Tug pack the truck? |
| 🤖 | `moving.again.m4a` | Shall we pack the truck again? |
| 🤖 | `moving.again~2.m4a` | There is more to move! One more time? |
| 🤖 | `moving.pack.intro.m4a` | Put everything on its own shadow! |
| 🤖 | `moving.pack.intro~2.m4a` | Look at the shapes in the truck! What fits where? |
| 🤖 | `moving.pack.free.m4a` | No shadows this time! Can you make it all fit? |
| 🤖 | `moving.pack.free~2.m4a` | Fill up the whole truck! You choose where! |
| 🤖 | `moving.pack.next.m4a` | Beep, beep! Here is another truck! |
| 🤖 | `moving.pack.next~2.m4a` | The next truck is waiting! Load it up! |
| 🤖 | `moving.pack.hint.m4a` | Drag something into the truck! |
| 🤖 | `moving.pack.hint~2.m4a` | What could go in next? |
| 🤖 | `moving.pack.other.m4a` | Hmm, it doesn't fit there! Try another spot! |
| 🤖 | `moving.pack.other~2.m4a` | Almost! Is there a better place for it? |
| 🤖 | `moving.pack.glow.m4a` | See that spot? It is glowing! |
| 🤖 | `moving.pack.glow~2.m4a` | Look, a shiny spot in the truck! |
| 🤖 | `moving.pack.show.m4a` | Slide it right in here! |
| 🤖 | `moving.pack.show~2.m4a` | This is the perfect spot! |
| 🤖 | `moving.pack.auto.m4a` | Tug knows! Up it goes! |
| 🤖 | `moving.pack.in.m4a` | Snug as a bug! |
| 🤖 | `moving.pack.in~2.m4a` | Clunk! That fits! |
| 🤖 | `moving.pack.in~3.m4a` | In it goes! |
| 🤖 | `moving.pack.done.m4a` | All packed! Off you go, truck! |
| 🤖 | `moving.pack.done~2.m4a` | Not one hole left! Great packing, {name}! |
| 🤖 | `moving.pack.done~3.m4a` | You tried here and there, and now it all fits! |
| 🤖 | `moving.item.fridge.m4a` | The tall fridge! |
| 🤖 | `moving.item.lamp.m4a` | The tall, tall lamp! |
| 🤖 | `moving.item.sofa.m4a` | The soft sofa! |
| 🤖 | `moving.item.bed.m4a` | The cozy bed! |
| 🤖 | `moving.item.tub.m4a` | The bathtub! |
| 🤖 | `moving.item.table.m4a` | The kitchen table! |
| 🤖 | `moving.item.plant.m4a` | A little plant! |
| 🤖 | `moving.item.drum.m4a` | Tug's little drum! |
| 🤖 | `moving.rooms.intro.m4a` | Here is the new house! Where does everything go? |
| 🤖 | `moving.rooms.hint.m4a` | Which room is it for? Drag it in! |
| 🤖 | `moving.rooms.hint~2.m4a` | Look at the rooms! Where does it belong? |
| 🤖 | `moving.rooms.other.m4a` | Hee hee! In that room? Try another one! |
| 🤖 | `moving.rooms.other~2.m4a` | That would be silly! Look for a better room! |
| 🤖 | `moving.rooms.bed.m4a` | The bed goes in the bedroom! Good night! |
| 🤖 | `moving.rooms.tub.m4a` | The bathtub goes in the bathroom! Splish, splash! |
| 🤖 | `moving.rooms.table.m4a` | The table goes in the kitchen! Yum! |
| 🤖 | `moving.rooms.sofa.m4a` | The sofa goes in the living room! So cozy! |
| 🤖 | `moving.sofa.intro.m4a` | Phew! Tug wants to sit down... |
| 🤖 | `moving.sofa.quack.m4a` | Did the sofa just quack? |
| 🤖 | `moving.sofa.quack~2.m4a` | Quack! What a silly sofa! |
| 🤖 | `moving.sofa.quack~3.m4a` | Is there a duck in there? |
| 🤖 | `moving.sofa.hint.m4a` | Tap Tug! Bounce on the sofa! |
| 🤖 | `moving.sofa.hint~2.m4a` | Tap the squeaky sofa! |
| 🤖 | `moving.sofa.done.m4a` | A new house, and a sofa that quacks! |
| 🤖 | `moving.sofa.done~2.m4a` | You moved the whole house, {name}! |

## Pancake

| Voice | File name | Words |
|---|---|---|
| 🤖 | `pancake.name.m4a` | Pancakes! |
| 🤖 | `pancake.intro.m4a` | Let's make pancakes! |
| 🤖 | `pancake.intro~2.m4a` | Pancake time, {name}! Let's get cooking! |
| 🤖 | `pancake.ingredients.intro.m4a` | First, let's make the batter! Put everything... in the bowl! |
| 🤖 | `pancake.ingredients.hint.m4a` | Drag it... into the bowl! |
| 🤖 | `pancake.ingredients.hint~2.m4a` | Put it in the bowl... plop! |
| 🤖 | `pancake.ingredients.hint~3.m4a` | What goes in next? Tap it! |
| 🤖 | `pancake.ingredients.done.m4a` | Everything is in the bowl! |
| 🤖 | `pancake.ingredients.done~2.m4a` | All in! Great job, {name}! |
| 🤖 | `pancake.stir.intro.m4a` | Now let's stir... round and round! |
| 🤖 | `pancake.stir.hint.m4a` | Stir, stir, stir the batter! |
| 🤖 | `pancake.stir.hint~2.m4a` | Round and round... with the spoon! |
| 🤖 | `pancake.stir.hint~3.m4a` | Use your finger... to stir! |
| 🤖 | `pancake.stir.done.m4a` | Nice and smooth! |
| 🤖 | `pancake.stir.done~2.m4a` | Super stirring, {name}! The batter is ready! |
| 🤖 | `pancake.batter.intro.m4a` | Pour the batter on the hot pan... and swirl it round and round! |
| 🤖 | `pancake.batter.hint.m4a` | Swirl, swirl, swirl the batter! |
| 🤖 | `pancake.batter.hint~2.m4a` | Round and round... make it big! |
| 🤖 | `pancake.batter.hint~3.m4a` | Use your finger... swirl the batter! |
| 🤖 | `pancake.batter.done.m4a` | Wow! A big round pancake! |
| 🤖 | `pancake.batter.done~2.m4a` | Look how big and round! |
| 🤖 | `pancake.batter.done~3.m4a` | Nice swirling! What a big pancake! |
| 🤖 | `pancake.flip.intro.m4a` | Sizzle, sizzle... Look at the little bubbles! |
| 🤖 | `pancake.flip.ready.m4a` | Pop, pop, pop! It is ready... time to flip! |
| 🤖 | `pancake.flip.hint.m4a` | Tap the pancake... to flip it! |
| 🤖 | `pancake.flip.hint~2.m4a` | Flip it over! Tap the pancake! |
| 🤖 | `pancake.flip.hint~3.m4a` | Ready, set... flip! |
| 🤖 | `pancake.flip.done.m4a` | Flip! Up, up... and down! Golden and yummy! |
| 🤖 | `pancake.flip.done~2.m4a` | Wow, what a flip, {name}! Look, it is golden! |
| 🤖 | `pancake.flip.done~3.m4a` | Whee! Flip! Nice and golden! |
| 🤖 | `pancake.syrup.intro.m4a` | Now... the sweet syrup! |
| 🤖 | `pancake.syrup.hint.m4a` | Drizzle, drizzle... the syrup goes all around! |
| 🤖 | `pancake.syrup.hint~2.m4a` | Squeeze the syrup... onto the pancake! |
| 🤖 | `pancake.syrup.hint~3.m4a` | Round and round... with the syrup! |
| 🤖 | `pancake.syrup.done.m4a` | Ooh, sticky and sweet! |
| 🤖 | `pancake.syrup.done~2.m4a` | Look at all that syrup! |
| 🤖 | `pancake.syrup.done~3.m4a` | Drippy, drippy syrup! Great job! |
| 🤖 | `pancake.toppings.intro.m4a` | Let's put yummy things on top! |
| 🤖 | `pancake.toppings.hint.m4a` | Pick a topping... and put it on the pancake! |
| 🤖 | `pancake.toppings.hint~2.m4a` | Drag a topping... onto the pancake! |
| 🤖 | `pancake.toppings.hint~3.m4a` | What should go on top, {name}? You pick! |
| 🤖 | `pancake.toppings.done.m4a` | Wow! What a pancake! |
| 🤖 | `pancake.toppings.done~2.m4a` | So many yummy toppings! |
| 🤖 | `pancake.toppings.done~3.m4a` | What a beautiful pancake, {name}! |
| 🤖 | `pancake.topping.strawberry.m4a` | Strawberry! |
| 🤖 | `pancake.topping.blueberry.m4a` | Blueberry! |
| 🤖 | `pancake.topping.banana.m4a` | Banana! |
| 🤖 | `pancake.topping.cream.m4a` | Whipped cream! |
| 🤖 | `pancake.topping.butter.m4a` | Butter! |
| 🤖 | `pancake.topping.raspberry.m4a` | Raspberry! |
| 🤖 | `pancake.topping.chip.m4a` | Chocolate chip! |
| 🤖 | `pancake.topping.peach.m4a` | Peach! |
| 🤖 | `pancake.serve.intro.m4a` | Bear is hungry for breakfast! Can you give Bear the pancake? |
| 🤖 | `pancake.serve.hint.m4a` | Put the pancake... on Bear's plate! |
| 🤖 | `pancake.serve.hint~2.m4a` | Bear is waiting... give Bear the pancake! |
| 🤖 | `pancake.serve.hint~3.m4a` | Drag the pancake... to Bear's plate! |
| 🤖 | `pancake.serve.yum.m4a` | Yummy! Thank you, {name}! |
| 🤖 | `pancake.serve.yum~2.m4a` | Delicious pancake! Thank you, {name}! |
| 🤖 | `pancake.serve.yum~3.m4a` | What a yummy breakfast! Thank you, {name}! |
| 🤖 | `pancake.again.m4a` | Should we make more pancakes? |
| 🤖 | `pancake.again~2.m4a` | Want to make another pancake? |
| 🤖 | `pancake.again~3.m4a` | Should we flip one more pancake? |

## Pizza

| Voice | File name | Words |
|---|---|---|
| 🤖 | `pizza.name.m4a` | Pizza! |
| 🤖 | `pizza.intro.m4a` | Let's make a pizza! |
| 🤖 | `pizza.intro~2.m4a` | Pizza time, {name}! Let's make a big one! |
| 🤖 | `pizza.dough.intro.m4a` | Let's rub the dough... to make it big! |
| 🤖 | `pizza.dough.hint.m4a` | Rub, rub, rub the dough! |
| 🤖 | `pizza.dough.hint~2.m4a` | Use your finger... rub the dough! |
| 🤖 | `pizza.dough.hint~3.m4a` | Rub it all around... to make it bigger! |
| 🤖 | `pizza.dough.done.m4a` | Wow! Look how big! |
| 🤖 | `pizza.dough.done~2.m4a` | Ooh, a big flat pizza! |
| 🤖 | `pizza.dough.done~3.m4a` | Nice and big! Great rubbing, {name}! |
| 🤖 | `pizza.sauce.intro.m4a` | Now... the red sauce! |
| 🤖 | `pizza.sauce.hint.m4a` | Swirl, swirl, swirl the sauce... all around! |
| 🤖 | `pizza.sauce.hint~2.m4a` | Paint the sauce... with your finger! |
| 🤖 | `pizza.sauce.hint~3.m4a` | Round and round... with the red sauce! |
| 🤖 | `pizza.sauce.done.m4a` | Ooh, yummy red sauce! |
| 🤖 | `pizza.sauce.done~2.m4a` | Look at all that sauce! |
| 🤖 | `pizza.sauce.done~3.m4a` | Saucy, saucy! Great job, {name}! |
| 🤖 | `pizza.cheese.intro.m4a` | Now let's sprinkle the cheese! |
| 🤖 | `pizza.cheese.hint.m4a` | Shake, shake, shake the cheese! |
| 🤖 | `pizza.cheese.hint~2.m4a` | Sprinkle the cheese... all over! |
| 🤖 | `pizza.cheese.hint~3.m4a` | Wiggle your finger... to shake the cheese! |
| 🤖 | `pizza.cheese.done.m4a` | So much cheese! |
| 🤖 | `pizza.cheese.done~2.m4a` | Cheesy, cheesy pizza! |
| 🤖 | `pizza.cheese.done~3.m4a` | Ooh, look at all that cheese! |
| 🤖 | `pizza.toppings.intro.m4a` | Let's add some toppings! |
| 🤖 | `pizza.toppings.hint.m4a` | Put the toppings... on the pizza! |
| 🤖 | `pizza.toppings.hint~2.m4a` | Pick a topping... and put it on! |
| 🤖 | `pizza.toppings.hint~3.m4a` | Drag a topping... onto the pizza! |
| 🤖 | `pizza.toppings.done.m4a` | Wow! What a pizza, {name}! |
| 🤖 | `pizza.toppings.done~2.m4a` | What a yummy pizza! |
| 🤖 | `pizza.toppings.done~3.m4a` | Ooh, so many toppings! |
| 🤖 | `topping.pepperoni.m4a` | Pepperoni! |
| 🤖 | `topping.mushroom.m4a` | Mushroom! |
| 🤖 | `topping.olive.m4a` | Olive! |
| 🤖 | `topping.pepper-green.m4a` | Green pepper! |
| 🤖 | `topping.pineapple.m4a` | Pineapple! |
| 🤖 | `topping.tomato.m4a` | Tomato! |
| 🤖 | `topping.onion.m4a` | Onion! |
| 🤖 | `topping.basil.m4a` | Basil! |
| 🤖 | `pizza.bake.intro.m4a` | Into the oven it goes! |
| 🤖 | `pizza.bake.hint.m4a` | Slide the pizza... into the oven! |
| 🤖 | `pizza.bake.hint~2.m4a` | Push the pizza... into the oven! |
| 🤖 | `pizza.bake.hint~3.m4a` | In it goes... slide it in! |
| 🤖 | `pizza.bake.baking.m4a` | Ooh, it's getting hot! Let's watch it bake. |
| 🤖 | `pizza.bake.done.m4a` | Ding! The pizza is ready! |
| 🤖 | `pizza.slice.intro.m4a` | Now let's cut the pizza! |
| 🤖 | `pizza.slice.hint.m4a` | Swipe across the pizza... to cut it! |
| 🤖 | `pizza.slice.hint~2.m4a` | Swipe your finger... across the pizza! |
| 🤖 | `pizza.slice.hint~3.m4a` | Slice, slice! Swipe across! |
| 🤖 | `pizza.slice.halves.m4a` | Two halves! One, two! |
| 🤖 | `pizza.slice.quarters.m4a` | Four slices! One, two, three, four! |
| 🤖 | `pizza.serve.intro.m4a` | Bear is hungry! Can you give Bear a slice? |
| 🤖 | `pizza.serve.hint.m4a` | Put a slice... on Bear's plate! |
| 🤖 | `pizza.serve.hint~2.m4a` | Bear is waiting... give Bear a slice! |
| 🤖 | `pizza.serve.hint~3.m4a` | Drag a slice... to Bear's plate! |
| 🤖 | `pizza.serve.yum.m4a` | Yummy! Thank you, {name}! |
| 🤖 | `pizza.serve.yum~2.m4a` | Delicious! Thank you, {name}! |
| 🤖 | `pizza.serve.yum~3.m4a` | Yummy, yummy pizza! Thank you, {name}! |
| 🤖 | `pizza.again.m4a` | Should we make another pizza? |
| 🤖 | `pizza.again~2.m4a` | Want to make another pizza? |
| 🤖 | `pizza.again~3.m4a` | Should we make one more pizza? |

## Playground

| Voice | File name | Words |
|---|---|---|
| 🤖 | `park.name.m4a` | The playground! |
| 🤖 | `park.intro.m4a` | Let's build a playground for Bear, {name}! |
| 🤖 | `park.intro~2.m4a` | Hard hats on! We are building a playground! |
| 🤖 | `park.dig.intro.m4a` | First, we dig! Move the bucket... over the dirt! |
| 🤖 | `park.dig.done.m4a` | All flat and ready! Super digging! |
| 🤖 | `park.dig.done~2.m4a` | Great digging, {name}! |
| 🤖 | `park.mix.intro.m4a` | Bye bye, digger! Here comes the cement mixer! |
| 🤖 | `park.pour.done.m4a` | A nice flat floor for the playground! |
| 🤖 | `park.pour.done~2.m4a` | All smooth! Now we can build! |
| 🤖 | `park.crane.hint.m4a` | Move it... onto its shadow! |
| 🤖 | `park.crane.hint~2.m4a` | Slide your finger... and build the playground! |
| 🤖 | `park.crane.swings.m4a` | The swing set! |
| 🤖 | `park.crane.seat.m4a` | A swing! |
| 🤖 | `park.crane.seat~2.m4a` | Swing, swing, swing! |
| 🤖 | `park.crane.slide.m4a` | A big slide! |
| 🤖 | `park.crane.slide~2.m4a` | Wheee! A slide! |
| 🤖 | `park.crane.sandbox.m4a` | A sandbox! |
| 🤖 | `park.crane.sandbox~2.m4a` | Sand to dig in! |
| 🤖 | `park.crane.done.m4a` | We built a playground! Wow! |
| 🤖 | `park.crane.done~2.m4a` | What a super playground, {name}! |
| 🤖 | `park.paint.intro.m4a` | Let's paint the playground! Pick a color! |
| 🤖 | `park.paint.hint.m4a` | Drag a paint can... onto the slide! |
| 🤖 | `park.paint.hint~2.m4a` | Which color do you like, {name}? Paint the swings! |
| 🤖 | `park.paint.done.m4a` | What a bright playground! |
| 🤖 | `park.paint.done~2.m4a` | So colorful! Bear loves it! |
| 🤖 | `park.deco.intro.m4a` | Let's make it fun! Balloons, flags, and more! |
| 🤖 | `park.deco.hint.m4a` | Drag a balloon... onto the playground! |
| 🤖 | `park.deco.hint~2.m4a` | Put a flag on the slide! |
| 🤖 | `park.deco.balloon.m4a` | A balloon! |
| 🤖 | `park.deco.flag.m4a` | A flag! |
| 🤖 | `park.deco.ball.m4a` | A ball! |
| 🤖 | `park.deco.bucket.m4a` | A bucket! |
| 🤖 | `park.deco.done.m4a` | What a fun playground, {name}! |
| 🤖 | `park.deco.done~2.m4a` | It looks wonderful! |
| 🤖 | `park.play.intro.m4a` | Bear, come and play! |
| 🤖 | `park.play.hint.m4a` | Tap the slide... or the swing! |
| 🤖 | `park.play.hint~2.m4a` | Where should Bear play, {name}? Tap it! |
| 🤖 | `park.play.slide.m4a` | Up, up, up... and wheee! |
| 🤖 | `park.play.slide~2.m4a` | Down the slide, Bear! |
| 🤖 | `park.play.swing.m4a` | Swing high, Bear! |
| 🤖 | `park.play.swing~2.m4a` | Back and forth... and back and forth! |
| 🤖 | `park.play.sand.m4a` | Dig, dig, dig in the sand! |
| 🤖 | `park.play.sand~2.m4a` | Sandy paws! Dig, dig, dig! |
| 🤖 | `park.play.cheer.m4a` | Bear loves his playground! |
| 🤖 | `park.play.cheer~2.m4a` | What a happy Bear! Great building, {name}! |
| 🤖 | `park.again.m4a` | Should we build another playground? |
| 🤖 | `park.again~2.m4a` | Want to build one more? |

## Police car

| Voice | File name | Words |
|---|---|---|
| 🤖 | `policecar.name.m4a` | Police car! |
| 🤖 | `policecar.intro.m4a` | Let's build a police car! |
| 🤖 | `policecar.intro~2.m4a` | Wee-woo! Let's build a police car, {name}! |
| 🤖 | `policecar.build.intro.m4a` | Put the parts... on the police car! |
| 🤖 | `policecar.build.hint.m4a` | Drag the part... onto the car! |
| 🤖 | `policecar.build.hint~2.m4a` | Where does it go? Put it on the car! |
| 🤖 | `policecar.build.done.m4a` | Ta-da! A police car! |
| 🤖 | `policecar.build.done~2.m4a` | Look! We built a police car, {name}! |
| 🤖 | `policecar.part.body.m4a` | The car! |
| 🤖 | `policecar.part.wheel.m4a` | A wheel! |
| 🤖 | `policecar.part.wheel~2.m4a` | Round and round! |
| 🤖 | `policecar.part.lights.m4a` | The lights! |
| 🤖 | `policecar.paint.intro.m4a` | Let's paint the police car! Pick a color! |
| 🤖 | `policecar.paint.hint.m4a` | Drag a paint can... onto the car! |
| 🤖 | `policecar.paint.hint~2.m4a` | Which color, {name}? Drag it onto the car! |
| 🤖 | `policecar.paint.done.m4a` | What a great color! |
| 🤖 | `policecar.paint.done~2.m4a` | Ooh, so shiny! |
| 🤖 | `policecar.acc.intro.m4a` | Now let's add some fun things! |
| 🤖 | `policecar.acc.hint.m4a` | Put a sticker... on the car! |
| 🤖 | `policecar.acc.hint~2.m4a` | Drag something fun... onto the car! |
| 🤖 | `policecar.acc.done.m4a` | What a super police car, {name}! |
| 🤖 | `policecar.acc.done~2.m4a` | So cool! |
| 🤖 | `policecar.drive.intro.m4a` | Bear is on patrol! Hop in, Bear! |
| 🤖 | `policecar.drive.intro~2.m4a` | Here comes Officer Bear! |
| 🤖 | `policecar.drive.hint.m4a` | Tap the car... for the lights! |
| 🤖 | `policecar.drive.hint~2.m4a` | Wee-woo! Tap the car! |
| 🤖 | `policecar.drive.special.m4a` | Oh! Ducks want to cross! Tap to turn on the lights! |
| 🤖 | `policecar.drive.special~2.m4a` | Quack, quack! Tap to help the ducks! |
| 🤖 | `policecar.drive.cheer.m4a` | The ducks are safe! You did it! |
| 🤖 | `policecar.drive.cheer~2.m4a` | Quack, quack! Thank you, {name}! |
| 🤖 | `policecar.again.m4a` | Should we build another police car? |
| 🤖 | `policecar.again~2.m4a` | Want to build one more? |

## Pool

| Voice | File name | Words |
|---|---|---|
| 🤖 | `pool.name.m4a` | The swimming pool! |
| 🤖 | `pool.intro.m4a` | Let's build a swimming pool for Bear, {name}! |
| 🤖 | `pool.intro~2.m4a` | Hard hats on! We are building a pool! Splash, splash! |
| 🤖 | `pool.dig.intro.m4a` | First, we dig a big hole! Move the bucket... over the dirt! |
| 🤖 | `pool.dig.done.m4a` | What a big hole! Just right for a pool! |
| 🤖 | `pool.dig.done~2.m4a` | Super digging, {name}! |
| 🤖 | `pool.pour.intro.m4a` | Now let's pour the cement... into the hole! |
| 🤖 | `pool.pour.done.m4a` | Look! A real swimming pool! |
| 🤖 | `pool.pour.done~2.m4a` | All smooth! Now it needs water! |
| 🤖 | `pool.fill.intro.m4a` | Let's fill it up with water! Here comes the hose! |
| 🤖 | `pool.fill.hint.m4a` | Touch the pool... and splash in the water! |
| 🤖 | `pool.fill.hint~2.m4a` | Slide your finger... fill it up, up, up! |
| 🤖 | `pool.fill.done.m4a` | The pool is full of water! Splash! |
| 🤖 | `pool.fill.done~2.m4a` | All full! Great job, {name}! |
| 🤖 | `pool.crane.intro.m4a` | Up goes the crane! Lift it... onto its shadow! |
| 🤖 | `pool.crane.hint.m4a` | Move it... onto its shadow! |
| 🤖 | `pool.crane.hint~2.m4a` | Slide your finger... and build the pool! |
| 🤖 | `pool.crane.board.m4a` | A diving board! Boing, boing! |
| 🤖 | `pool.crane.board~2.m4a` | A diving board! |
| 🤖 | `pool.crane.ladder.m4a` | A ladder! |
| 🤖 | `pool.crane.ladder~2.m4a` | A ladder, to climb out! |
| 🤖 | `pool.crane.umbrella.m4a` | A big umbrella! |
| 🤖 | `pool.crane.umbrella~2.m4a` | An umbrella, for the shade! |
| 🤖 | `pool.crane.done.m4a` | What a super swimming pool, {name}! |
| 🤖 | `pool.crane.done~2.m4a` | We built a pool! Wow! |
| 🤖 | `pool.paint.intro.m4a` | Let's paint the pool! Pick a color! |
| 🤖 | `pool.paint.hint.m4a` | Drag a paint can... onto the diving board! |
| 🤖 | `pool.paint.hint~2.m4a` | Which color do you like, {name}? Paint the umbrella! |
| 🤖 | `pool.paint.done.m4a` | So bright and pretty! |
| 🤖 | `pool.paint.done~2.m4a` | What lovely colors! Bear loves it! |
| 🤖 | `pool.deco.intro.m4a` | Let's make it fun! A duck, a beach ball, and more! |
| 🤖 | `pool.deco.hint.m4a` | Drag the duck... into the pool! |
| 🤖 | `pool.deco.hint~2.m4a` | Put a beach ball by the pool! |
| 🤖 | `pool.deco.done.m4a` | What a beautiful pool! |
| 🤖 | `pool.deco.done~2.m4a` | All ready for swimming! Great job, {name}! |
| 🤖 | `pool.deco.duck.m4a` | A little duck! Quack, quack! |
| 🤖 | `pool.deco.duck~2.m4a` | A rubber duck! |
| 🤖 | `pool.deco.beachball.m4a` | A beach ball! |
| 🤖 | `pool.deco.palm.m4a` | A palm tree! |
| 🤖 | `pool.deco.lifering.m4a` | A swim ring! |
| 🤖 | `pool.deco.starfish.m4a` | A starfish! |
| 🤖 | `pool.deco.shell.m4a` | A seashell! |
| 🤖 | `pool.play.intro.m4a` | Bear wants to swim! Where should he go? |
| 🤖 | `pool.play.hint.m4a` | Tap the diving board... or the water! |
| 🤖 | `pool.play.hint~2.m4a` | Where should Bear swim, {name}? Tap it! |
| 🤖 | `pool.play.dive.m4a` | Boing, boing... SPLASH! |
| 🤖 | `pool.play.dive~2.m4a` | Up on the diving board! |
| 🤖 | `pool.play.float.m4a` | Floating in the water! Splish, splash! |
| 🤖 | `pool.play.float~2.m4a` | In he goes! |
| 🤖 | `pool.play.rest.m4a` | A little rest in the shade! |
| 🤖 | `pool.play.rest~2.m4a` | Ahh, nice and cool! |
| 🤖 | `pool.play.cheer.m4a` | Bear loves his swimming pool! |
| 🤖 | `pool.play.cheer~2.m4a` | What a splashy day! Great job, {name}! |
| 🤖 | `pool.again.m4a` | Should we build another pool? |
| 🤖 | `pool.again~2.m4a` | Want to build one more? |

## Race car

| Voice | File name | Words |
|---|---|---|
| 🤖 | `racecar.name.m4a` | Race car! |
| 🤖 | `racecar.intro.m4a` | Let's build a race car! |
| 🤖 | `racecar.intro~2.m4a` | Hello, {name}! Let's build a super fast race car! |
| 🤖 | `racecar.build.intro.m4a` | Put the parts... on the race car! |
| 🤖 | `racecar.build.hint.m4a` | Drag the part... onto the car! |
| 🤖 | `racecar.build.hint~2.m4a` | Where does it go? Put it on the car! |
| 🤖 | `racecar.build.done.m4a` | Ta-da! A race car! |
| 🤖 | `racecar.build.done~2.m4a` | Zoom! We built a race car, {name}! |
| 🤖 | `racecar.part.body.m4a` | The car! |
| 🤖 | `racecar.part.wheel.m4a` | A wheel! |
| 🤖 | `racecar.part.wheel~2.m4a` | Round and round! |
| 🤖 | `racecar.part.wing.m4a` | The wing! |
| 🤖 | `racecar.paint.intro.m4a` | Let's paint the race car! Pick a color! |
| 🤖 | `racecar.paint.hint.m4a` | Drag a paint can... onto the car! |
| 🤖 | `racecar.paint.hint~2.m4a` | Which color, {name}? Drag it onto the car! |
| 🤖 | `racecar.paint.done.m4a` | What a speedy color! |
| 🤖 | `racecar.paint.done~2.m4a` | Ooh, so shiny! |
| 🤖 | `racecar.acc.intro.m4a` | Now let's add some fun things! |
| 🤖 | `racecar.acc.hint.m4a` | Put a sticker... on the car! |
| 🤖 | `racecar.acc.hint~2.m4a` | Drag something fun... onto the car! |
| 🤖 | `racecar.acc.done.m4a` | What a fast-looking car, {name}! |
| 🤖 | `racecar.acc.done~2.m4a` | So cool! |
| 🤖 | `racecar.drive.intro.m4a` | Bear wants to race! Hop in, Bear! |
| 🤖 | `racecar.drive.intro~2.m4a` | Here comes Bear! Ready, set... |
| 🤖 | `racecar.drive.hint.m4a` | Tap the car... to rev the engine! |
| 🤖 | `racecar.drive.hint~2.m4a` | Vroom, vroom! Tap the car! |
| 🤖 | `racecar.drive.special.m4a` | The finish line! Tap to zoom! |
| 🤖 | `racecar.drive.special~2.m4a` | Ready, set... tap to go! |
| 🤖 | `racecar.drive.cheer.m4a` | We won the race! You did it! |
| 🤖 | `racecar.drive.cheer~2.m4a` | Zoom! First place! Thank you, {name}! |
| 🤖 | `racecar.again.m4a` | Should we build another race car? |
| 🤖 | `racecar.again~2.m4a` | Want to build one more? |

## Rainbow painter

| Voice | File name | Words |
|---|---|---|
| 🤖 | `painter.name.m4a` | Rainbow Painter! |
| 🤖 | `painter.intro.m4a` | Oh no! The rainbow lost its colors! |
| 🤖 | `painter.intro~2.m4a` | Hello, {name}! The rainbow needs a painter! |
| 🤖 | `painter.again.m4a` | Shall we paint another rainbow? |
| 🤖 | `painter.again~2.m4a` | The rainbow wants fresh paint! Again? |
| 🤖 | `painter.go.intro.m4a` | Fly through a cloud to color the ribbon! |
| 🤖 | `painter.go.intro~2.m4a` | Tap a colorful cloud! Splash! |
| 🤖 | `painter.go.next.m4a` | More stripes to paint! |
| 🤖 | `painter.go.next~2.m4a` | The rainbow is still a little empty! Keep painting! |
| 🤖 | `painter.go.hint.m4a` | Look at the paint. Which cloud do we need? |
| 🤖 | `painter.go.hint~2.m4a` | Which color comes next? Tap a cloud! |
| 🤖 | `painter.go.more.m4a` | One more color to mix in! |
| 🤖 | `painter.go.more~2.m4a` | Now swirl in another cloud! |
| 🤖 | `painter.go.same.m4a` | That is the same color again! Try a different cloud! |
| 🤖 | `painter.go.other.m4a` | That makes a funny cloud! Try again! |
| 🤖 | `painter.go.other~2.m4a` | Oh, a silly cloud! What else could we mix? |
| 🤖 | `painter.go.other~3.m4a` | Hee hee! Not that color. Have another go! |
| 🤖 | `painter.go.glow.m4a` | See the shiny cloud? |
| 🤖 | `painter.go.glow~2.m4a` | That cloud is glowing! Fly there! |
| 🤖 | `painter.go.show.m4a` | Tap this cloud! |
| 🤖 | `painter.go.show~2.m4a` | Kite needs this one! |
| 🤖 | `painter.go.auto.m4a` | Kite will help! Splash! |
| 🤖 | `painter.go.ready.m4a` | The perfect color! Now slide along the rainbow! |
| 🤖 | `painter.go.ready~2.m4a` | That is it! Hold your finger down and paint! |
| 🤖 | `painter.go.paint.m4a` | Hold your finger on the rainbow! |
| 🤖 | `painter.go.paint~2.m4a` | Slide along the stripe to paint it! |
| 🤖 | `painter.go.stripe.m4a` | What a beautiful stripe! |
| 🤖 | `painter.go.stripe~2.m4a` | Swoosh! All painted! |
| 🤖 | `painter.go.done.m4a` | The rainbow is coming back! |
| 🤖 | `painter.go.done~2.m4a` | You are a wonderful painter, {name}! |
| 🤖 | `painter.go.done~3.m4a` | You tried and tried, and look at it now! |
| 🤖 | `painter.want.red.m4a` | This stripe wants to be red! |
| 🤖 | `painter.want.orange.m4a` | This stripe wants to be orange! |
| 🤖 | `painter.want.yellow.m4a` | This stripe wants to be yellow! |
| 🤖 | `painter.want.green.m4a` | This stripe wants to be green! |
| 🤖 | `painter.want.blue.m4a` | This stripe wants to be blue! |
| 🤖 | `painter.want.purple.m4a` | This stripe wants to be purple! |
| 🤖 | `painter.need.orange.m4a` | We need red... and yellow! |
| 🤖 | `painter.need.green.m4a` | We need yellow... and blue! |
| 🤖 | `painter.need.purple.m4a` | We need red... and blue! |
| 🤖 | `painter.dip.red.m4a` | Splash! Red! |
| 🤖 | `painter.dip.orange.m4a` | Splash! Orange! |
| 🤖 | `painter.dip.yellow.m4a` | Splash! Yellow! |
| 🤖 | `painter.dip.green.m4a` | Splash! Green! |
| 🤖 | `painter.dip.blue.m4a` | Splash! Blue! |
| 🤖 | `painter.dip.purple.m4a` | Splash! Purple! |
| 🤖 | `painter.mix.orange.m4a` | Red and yellow make orange! |
| 🤖 | `painter.mix.green.m4a` | Yellow and blue make green! |
| 🤖 | `painter.mix.purple.m4a` | Red and blue make purple! |
| 🤖 | `painter.sneeze.intro.m4a` | The whole rainbow is back! But this cloud has a tickly nose... |
| 🤖 | `painter.sneeze.hint.m4a` | Tap the tickly cloud! |
| 🤖 | `painter.sneeze.hint~2.m4a` | Tickle, tickle! Tap his nose! |
| 🤖 | `painter.sneeze.ah.m4a` | Ah... ah... |
| 🤖 | `painter.sneeze.ah~2.m4a` | Uh oh! Ah... ahhh... |
| 🤖 | `painter.sneeze.choo.m4a` | Ah... choo! |
| 🤖 | `painter.sneeze.duck.m4a` | A purple duck! Where did you come from? |
| 🤖 | `painter.sneeze.done.m4a` | Bless you, cloud! What a colorful day! |
| 🤖 | `painter.sneeze.done~2.m4a` | Quack! A purple duck and a rainbow! Thank you, {name}! |

## Rainbow pizza

| Voice | File name | Words |
|---|---|---|
| 🤖 | `rainbow.name.m4a` | Rainbow pizza! |
| 🤖 | `rainbow.intro.m4a` | Let's make a rainbow sparkle pizza! |
| 🤖 | `rainbow.intro~2.m4a` | Ready for some magic, {name}? Let's make a rainbow sparkle pizza! |
| 🤖 | `rainbow.dough.intro.m4a` | Let's rub the rainbow dough... to make it big! |
| 🤖 | `rainbow.dough.hint.m4a` | Rub, rub, rub the rainbow dough! |
| 🤖 | `rainbow.dough.hint~2.m4a` | Use your finger... rub the rainbow dough! |
| 🤖 | `rainbow.dough.hint~3.m4a` | Rub it all around... to make it bigger! |
| 🤖 | `rainbow.dough.done.m4a` | Ooh! A big rainbow pizza! |
| 🤖 | `rainbow.dough.done~2.m4a` | So big and so colorful! |
| 🤖 | `rainbow.dough.done~3.m4a` | Nice and big! Great rubbing, {name}! |
| 🤖 | `rainbow.sauce.intro.m4a` | Now... the pink unicorn sauce! |
| 🤖 | `rainbow.sauce.hint.m4a` | Swirl, swirl, swirl the unicorn sauce... all around! |
| 🤖 | `rainbow.sauce.hint~2.m4a` | Paint the unicorn sauce... with your finger! |
| 🤖 | `rainbow.sauce.hint~3.m4a` | Round and round... with the pink sauce! |
| 🤖 | `rainbow.sauce.done.m4a` | Ooh, sparkly unicorn sauce! |
| 🤖 | `rainbow.sauce.done~2.m4a` | Look at all that sparkle sauce, {name}! |
| 🤖 | `rainbow.sauce.done~3.m4a` | So pink and so sparkly! |
| 🤖 | `rainbow.cheese.intro.m4a` | Now let's sprinkle the stardust cheese! |
| 🤖 | `rainbow.cheese.hint.m4a` | Shake, shake, shake the stardust! |
| 🤖 | `rainbow.cheese.hint~2.m4a` | Sprinkle the stardust... all over! |
| 🤖 | `rainbow.cheese.hint~3.m4a` | Wiggle your finger... to shake the stardust! |
| 🤖 | `rainbow.cheese.done.m4a` | So much stardust! |
| 🤖 | `rainbow.cheese.done~2.m4a` | Twinkle, twinkle! So much stardust! |
| 🤖 | `rainbow.cheese.done~3.m4a` | Ooh, look at it sparkle! |
| 🤖 | `rainbow.toppings.intro.m4a` | Let's add some magic toppings! |
| 🤖 | `rainbow.toppings.hint.m4a` | Put the magic toppings... on the pizza! |
| 🤖 | `rainbow.toppings.hint~2.m4a` | Pick a magic topping... and put it on! |
| 🤖 | `rainbow.toppings.hint~3.m4a` | Drag a magic topping... onto the pizza! |
| 🤖 | `rainbow.toppings.done.m4a` | Wow! What a magical pizza, {name}! |
| 🤖 | `rainbow.toppings.done~2.m4a` | What a sparkly pizza! |
| 🤖 | `rainbow.toppings.done~3.m4a` | Ooh, so much magic! |
| 🤖 | `magic.star.m4a` | Twinkle star! |
| 🤖 | `magic.moon.m4a` | Moon slice! |
| 🤖 | `magic.heart.m4a` | Heart gummy! |
| 🤖 | `magic.drop.m4a` | Rainbow drop! |
| 🤖 | `magic.cloud.m4a` | Cloud puff! |
| 🤖 | `magic.gem.m4a` | Gem berry! |
| 🤖 | `magic.mushroom.m4a` | Fairy mushroom! |
| 🤖 | `magic.comet.m4a` | Comet candy! |
| 🤖 | `rainbow.bake.intro.m4a` | Into the magic oven it goes! |
| 🤖 | `rainbow.bake.hint.m4a` | Slide the pizza... into the magic oven! |
| 🤖 | `rainbow.bake.hint~2.m4a` | Push the pizza... into the magic oven! |
| 🤖 | `rainbow.bake.hint~3.m4a` | In it goes... slide it in! |
| 🤖 | `rainbow.bake.baking.m4a` | Ooh, it's sparkling! Let's watch the magic. |
| 🤖 | `rainbow.bake.done.m4a` | Ding! The rainbow pizza is ready! |
| 🤖 | `rainbow.slice.intro.m4a` | Now let's cut the rainbow pizza! |
| 🤖 | `rainbow.slice.hint.m4a` | Swipe across the pizza... to cut it! |
| 🤖 | `rainbow.slice.hint~2.m4a` | Swipe your finger... across the pizza! |
| 🤖 | `rainbow.slice.hint~3.m4a` | Slice, slice! Swipe across! |
| 🤖 | `rainbow.slice.halves.m4a` | Two halves! One, two! |
| 🤖 | `rainbow.slice.quarters.m4a` | Four sparkly slices! One, two, three, four! |
| 🤖 | `rainbow.serve.intro.m4a` | Bear wants to try the rainbow pizza! Can you give Bear a slice? |
| 🤖 | `rainbow.serve.hint.m4a` | Put a slice... on Bear's plate! |
| 🤖 | `rainbow.serve.hint~2.m4a` | Bear is waiting... give Bear a slice! |
| 🤖 | `rainbow.serve.hint~3.m4a` | Drag a slice... to Bear's plate! |
| 🤖 | `rainbow.serve.yum.m4a` | Magical! Thank you, {name}! |
| 🤖 | `rainbow.serve.yum~2.m4a` | Sparkly and yummy! Thank you, {name}! |
| 🤖 | `rainbow.serve.yum~3.m4a` | Delicious magic! Thank you, {name}! |
| 🤖 | `rainbow.sticker.m4a` | You got a sparkly sticker! |
| 🤖 | `rainbow.sticker~2.m4a` | A sparkly sticker for you, {name}! |
| 🤖 | `rainbow.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `rainbow.again.m4a` | Should we make another rainbow pizza? |
| 🤖 | `rainbow.again~2.m4a` | Want to make another rainbow pizza? |
| 🤖 | `rainbow.again~3.m4a` | Should we make more magic pizza? |

## Road

| Voice | File name | Words |
|---|---|---|
| 🤖 | `road.name.m4a` | The road! |
| 🤖 | `road.intro.m4a` | Let's build a road, {name}! Vroom, vroom! |
| 🤖 | `road.intro~2.m4a` | Hard hats on! We are building a brand new road! |
| 🤖 | `road.dump.intro.m4a` | Here comes the dump truck... full of gravel! |
| 🤖 | `road.dump.hint.m4a` | Push the big green button... and hold it! |
| 🤖 | `road.dump.hint~2.m4a` | Hold the button... out comes the gravel! |
| 🤖 | `road.dump.done.m4a` | Crunch, crunch! A big pile of gravel! |
| 🤖 | `road.dump.done~2.m4a` | All the gravel is out! Great job, {name}! |
| 🤖 | `road.roll.intro.m4a` | Here comes the steamroller! Squish the gravel... nice and flat! |
| 🤖 | `road.roll.hint.m4a` | Slide your finger... and roll, roll, roll! |
| 🤖 | `road.roll.hint~2.m4a` | Roll the steamroller... all the way along! |
| 🤖 | `road.roll.done.m4a` | So smooth and flat! Super rolling! |
| 🤖 | `road.roll.done~2.m4a` | What a smooth road, {name}! |
| 🤖 | `road.lines.intro.m4a` | Now let's paint the lines! Here comes the line painter! |
| 🤖 | `road.lines.hint.m4a` | Slide your finger... paint the lines! |
| 🤖 | `road.lines.hint~2.m4a` | Drive along... and paint, paint, paint! |
| 🤖 | `road.lines.done.m4a` | Look at those yellow lines! |
| 🤖 | `road.lines.done~2.m4a` | The lines are painted! Great job, {name}! |
| 🤖 | `road.deco.intro.m4a` | Let's make the road pretty! Signs, trees, lamps, and more! |
| 🤖 | `road.deco.hint.m4a` | Drag a tree... next to the road! |
| 🤖 | `road.deco.hint~2.m4a` | Put a sign by the road! |
| 🤖 | `road.deco.done.m4a` | What a beautiful road! |
| 🤖 | `road.deco.done~2.m4a` | The road is ready! Super job, {name}! |
| 🤖 | `road.deco.cone.m4a` | A cone! |
| 🤖 | `road.deco.sign.m4a` | A sign! |
| 🤖 | `road.deco.tree.m4a` | A tree! |
| 🤖 | `road.deco.lamp.m4a` | A street lamp! |
| 🤖 | `road.deco.light.m4a` | A traffic light! Red, yellow, green! |
| 🤖 | `road.deco.light~2.m4a` | A traffic light! |
| 🤖 | `road.deco.bench.m4a` | A bench! |
| 🤖 | `road.drive.intro.m4a` | The road is open! Here comes Bear... beep, beep! |
| 🤖 | `road.drive.hint.m4a` | Tap the road... here comes another car! |
| 🤖 | `road.drive.hint~2.m4a` | Tap a car... and it goes beep, beep! |
| 🤖 | `road.drive.done.m4a` | What a busy road! Beep, beep! |
| 🤖 | `road.drive.done~2.m4a` | Bear loves the new road! Great job, {name}! |
| 🤖 | `road.again.m4a` | Build another road? |
| 🤖 | `road.again~2.m4a` | Let's build it again! |

## Rooftop swing

| Voice | File name | Words |
|---|---|---|
| 🤖 | `swing.name.m4a` | Rooftop swing! |
| 🤖 | `swing.intro.m4a` | This is Zip! Let's go swinging! |
| 🤖 | `swing.intro~2.m4a` | Hello, {name}! Zip wants to swing across the city! |
| 🤖 | `swing.again.m4a` | Let's swing again! |
| 🤖 | `swing.again~2.m4a` | Zip is ready! One more time? |
| 🤖 | `swing.suit.intro.m4a` | Let's get Zip ready! |
| 🤖 | `swing.suit.hint.m4a` | Drag it... onto Zip! |
| 🤖 | `swing.suit.hint~2.m4a` | What does Zip need? Put it on him! |
| 🤖 | `swing.suit.goggles.m4a` | Goggles on! |
| 🤖 | `swing.suit.cape.m4a` | Cape on! Whoosh! |
| 🤖 | `swing.suit.reel.m4a` | And his stretchy rope! |
| 🤖 | `swing.suit.done.m4a` | Zip is ready! Hooray! |
| 🤖 | `swing.suit.done~2.m4a` | Looking good, Zip! Thank you, {name}! |
| 🤖 | `swing.go.intro.m4a` | Tap... and swing! |
| 🤖 | `swing.go.hint.m4a` | Tap anywhere... and Zip will swing! |
| 🤖 | `swing.go.hint~2.m4a` | Zip is ready when you are! Tap! |
| 🤖 | `swing.go.wheee.m4a` | Wheee! All the way over! |
| 🤖 | `swing.go.wheee~2.m4a` | Whoosh! What a swing! |
| 🤖 | `swing.go.wheee~3.m4a` | Wheee! Look at him go! |
| 🤖 | `swing.go.land.m4a` | Ta-da! He made it! |
| 🤖 | `swing.go.land~2.m4a` | Whoa... whoa... Zip is a little bit dizzy! |
| 🤖 | `swing.go.land~3.m4a` | What a good landing! |
| 🤖 | `swing.go.boing.m4a` | Boing! What a bouncy landing! |
| 🤖 | `swing.go.boing~2.m4a` | Boing, boing! That tickles his tummy! |
| 🤖 | `swing.go.done.m4a` | You swung so far, {name}! |
| 🤖 | `swing.go.done~2.m4a` | Swish, swoosh! Great swinging! |
| 🤖 | `swing.stars.intro.m4a` | Ooh, stars! Hold your finger down... to swing up high! |
| 🤖 | `swing.stars.hint.m4a` | Hold your finger down... hold... wheee! |
| 🤖 | `swing.stars.hint~2.m4a` | Want to go higher? Press... and hold! |
| 🤖 | `swing.stars.high.m4a` | So high! |
| 🤖 | `swing.stars.high~2.m4a` | Higher and higher! |
| 🤖 | `swing.stars.done.m4a` | Look at all those shiny stars! |
| 🤖 | `swing.stars.done~2.m4a` | You caught the stars, {name}! |
| 🤖 | `swing.teddy.intro.m4a` | Oh no! The teddies are floating away! Can Zip catch them? |
| 🤖 | `swing.teddy.hint.m4a` | Tap... and swing to the teddy! |
| 🤖 | `swing.teddy.hint~2.m4a` | Who is holding that balloon? Swing over and see! |
| 🤖 | `swing.teddy.got.m4a` | Got you, little teddy! |
| 🤖 | `swing.teddy.got~2.m4a` | A big hug for teddy! |
| 🤖 | `swing.teddy.got~3.m4a` | Hello, teddy! You are safe now! |
| 🤖 | `swing.teddy.done.m4a` | All the teddies are safe! |
| 🤖 | `swing.teddy.done~2.m4a` | You saved the teddies, {name}! Hooray! |
| 🤖 | `swing.lights.intro.m4a` | The sun is going to bed! Tap the houses... and turn on the lights! |
| 🤖 | `swing.lights.hint.m4a` | Tap a dark house... and make it glow! |
| 🤖 | `swing.lights.hint~2.m4a` | Which house is still dark? Tap it! |
| 🤖 | `swing.lights.on.m4a` | Blink! Lights on! |
| 🤖 | `swing.lights.on~2.m4a` | Ooh, so cozy! |
| 🤖 | `swing.lights.on~3.m4a` | Good evening, little house! |
| 🤖 | `swing.lights.done.m4a` | Look, {name}! You lit up the whole city! |
| 🤖 | `swing.lights.done~2.m4a` | The whole city is glowing! So pretty! |

## Sandwich

| Voice | File name | Words |
|---|---|---|
| 🤖 | `sandwich.name.m4a` | Sandwich! |
| 🤖 | `sandwich.intro.m4a` | Let's make a sandwich! |
| 🤖 | `sandwich.intro~2.m4a` | Lunch time, {name}! Let's make a sandwich! |
| 🤖 | `sandwich.spread.intro.m4a` | First, let's spread the butter... on the bread! |
| 🤖 | `sandwich.spread.hint.m4a` | Spread, spread, spread the butter! |
| 🤖 | `sandwich.spread.hint~2.m4a` | Use the knife... spread it all around! |
| 🤖 | `sandwich.spread.hint~3.m4a` | Swish, swish... spread the butter! |
| 🤖 | `sandwich.spread.done.m4a` | Ooh, nice and buttery! |
| 🤖 | `sandwich.spread.done~2.m4a` | Great spreading, {name}! |
| 🤖 | `sandwich.spread.done~3.m4a` | Look at all that butter! |
| 🤖 | `sandwich.fillings.intro.m4a` | What goes in our sandwich? You pick! |
| 🤖 | `sandwich.fillings.hint.m4a` | Put something yummy... on the bread! |
| 🤖 | `sandwich.fillings.hint~2.m4a` | Pick a filling... and put it on! |
| 🤖 | `sandwich.fillings.hint~3.m4a` | Drag it... onto the bread! |
| 🤖 | `sandwich.fillings.done.m4a` | Wow! What a big sandwich! |
| 🤖 | `sandwich.fillings.done~2.m4a` | So many yummy things! |
| 🤖 | `sandwich.fillings.done~3.m4a` | What a super sandwich, {name}! |
| 🤖 | `sandwich.fill.cheese.m4a` | Cheese! |
| 🤖 | `sandwich.fill.ham.m4a` | Ham! |
| 🤖 | `sandwich.fill.lettuce.m4a` | Lettuce! |
| 🤖 | `sandwich.fill.tomato.m4a` | Tomato! |
| 🤖 | `sandwich.fill.cucumber.m4a` | Cucumber! |
| 🤖 | `sandwich.fill.egg.m4a` | Egg! |
| 🤖 | `sandwich.fill.pickle.m4a` | Pickle! |
| 🤖 | `sandwich.fill.avocado.m4a` | Avocado! |
| 🤖 | `sandwich.lid.intro.m4a` | Now the top bread... to close it up! |
| 🤖 | `sandwich.lid.hint.m4a` | Put the bread... on top! |
| 🤖 | `sandwich.lid.hint~2.m4a` | Tap the bread... to put it on top! |
| 🤖 | `sandwich.lid.hint~3.m4a` | Drag the bread... onto the sandwich! |
| 🤖 | `sandwich.lid.done.m4a` | Squish! A sandwich! |
| 🤖 | `sandwich.lid.done~2.m4a` | Squish, squish! All closed up! |
| 🤖 | `sandwich.lid.done~3.m4a` | Squish! What a sandwich, {name}! |
| 🤖 | `sandwich.cut.intro.m4a` | Now let's cut the sandwich! |
| 🤖 | `sandwich.cut.hint.m4a` | Swipe across the sandwich... to cut it! |
| 🤖 | `sandwich.cut.hint~2.m4a` | Swipe your finger... across the sandwich! |
| 🤖 | `sandwich.cut.hint~3.m4a` | Cut, cut! Swipe across! |
| 🤖 | `sandwich.cut.halves.m4a` | Two halves! One, two! |
| 🤖 | `sandwich.cut.quarters.m4a` | Four little squares! One, two, three, four! |
| 🤖 | `sandwich.serve.intro.m4a` | Bear is hungry for lunch! Can you give Bear a piece? |
| 🤖 | `sandwich.serve.hint.m4a` | Put a piece... on Bear's plate! |
| 🤖 | `sandwich.serve.hint~2.m4a` | Bear is waiting... give Bear a piece! |
| 🤖 | `sandwich.serve.hint~3.m4a` | Drag a piece... to Bear's plate! |
| 🤖 | `sandwich.serve.yum.m4a` | Yummy! Thank you, {name}! |
| 🤖 | `sandwich.serve.yum~2.m4a` | Delicious sandwich! Thank you, {name}! |
| 🤖 | `sandwich.serve.yum~3.m4a` | What a yummy lunch! Thank you, {name}! |
| 🤖 | `sandwich.again.m4a` | Should we make another sandwich? |
| 🤖 | `sandwich.again~2.m4a` | Want to make one more sandwich? |
| 🤖 | `sandwich.again~3.m4a` | Should we make a new sandwich? |

## Scratch

| Voice | File name | Words |
|---|---|---|
| 🤖 | `scratch.name.m4a` | Magic scratch! |
| 🤖 | `scratch.intro.m4a` | A picture is hiding! Rub, rub, rub to find it! |
| 🤖 | `scratch.intro~2.m4a` | Hello, {name}! What is hiding under there? |
| 🤖 | `scratch.again.m4a` | Find more hidden pictures! |
| 🤖 | `scratch.again~2.m4a` | Let's find more pictures! |
| 🤖 | `scratch.hint.m4a` | Rub the paper with your finger... rub, rub, rub! |
| 🤖 | `scratch.hint~2.m4a` | Slide your finger back and forth... what is under there, {name}? |
| 🤖 | `scratch.space.intro.m4a` | Something is hiding in the stars... rub, rub, rub! |
| 🤖 | `scratch.space.done.m4a` | A rocket! Three, two, one... blast off! |
| 🤖 | `scratch.space.done~2.m4a` | Whoosh! The rocket flies to the stars! |
| 🤖 | `scratch.sea.intro.m4a` | What is hiding under the water? Rub, rub! |
| 🤖 | `scratch.sea.done.m4a` | Fishies! Swim, swim, swim! |
| 🤖 | `scratch.sea.done~2.m4a` | Look, {name}! Fish... and a crab! Hello! |
| 🤖 | `scratch.sky.intro.m4a` | Something is up in the sky... rub to find it! |
| 🤖 | `scratch.sky.done.m4a` | A hot air balloon! Up, up, up! |
| 🤖 | `scratch.sky.done~2.m4a` | Up it floats! Wave bye-bye, {name}! |

## Skate park

| Voice | File name | Words |
|---|---|---|
| 🤖 | `skatepark.name.m4a` | Skate Park! |
| 🤖 | `skatepark.intro.m4a` | Uh oh! Scoot's skate path has a hole in it! |
| 🤖 | `skatepark.intro~2.m4a` | Hello, {name}! Can you help Scoot fix her skate park? |
| 🤖 | `skatepark.again.m4a` | Zoom! Should we build another path? |
| 🤖 | `skatepark.again~2.m4a` | Scoot wants to skate again! |
| 🤖 | `skatepark.go.intro.m4a` | Which piece fits? Drag it into the hole! |
| 🤖 | `skatepark.go.intro~2.m4a` | Something is missing! Find the piece that fits! |
| 🤖 | `skatepark.go.next.m4a` | Look at the path! What is missing now? |
| 🤖 | `skatepark.go.next~2.m4a` | More holes to fix! Which piece goes where? |
| 🤖 | `skatepark.go.extra.m4a` | Careful! One of these does not fit anywhere! |
| 🤖 | `skatepark.go.hint.m4a` | Look at the shape of the hole. Which piece looks the same? |
| 🤖 | `skatepark.go.hint~2.m4a` | Pick up a piece... and try it! |
| 🤖 | `skatepark.go.other.m4a` | Hmm, not that one. Try another piece! |
| 🤖 | `skatepark.go.other~2.m4a` | Oops, a different shape! Keep looking! |
| 🤖 | `skatepark.go.other~3.m4a` | Good try! Which other one could it be? |
| 🤖 | `skatepark.go.glow.m4a` | See the shiny one? That piece fits! |
| 🤖 | `skatepark.go.glow~2.m4a` | Look, one piece is sparkling! |
| 🤖 | `skatepark.go.show.m4a` | Slide it over here! |
| 🤖 | `skatepark.go.show~2.m4a` | Follow the hand... right into the hole! |
| 🤖 | `skatepark.go.auto.m4a` | Here it goes! Click! |
| 🤖 | `skatepark.go.fits.m4a` | Click! It fits! |
| 🤖 | `skatepark.go.fits~2.m4a` | Yes! Just the right shape! |
| 🤖 | `skatepark.go.fits~3.m4a` | Snap! That is the one! |
| 🤖 | `skatepark.go.ride.m4a` | The path is fixed! Tap for a trick! |
| 🤖 | `skatepark.go.ride~2.m4a` | Here she goes! Tap, tap, tap! |
| 🤖 | `skatepark.go.trick.m4a` | Woo hoo! What a trick! |
| 🤖 | `skatepark.go.trick~2.m4a` | Spin, Scoot, spin! |
| 🤖 | `skatepark.go.trick~3.m4a` | Up and over! |
| 🤖 | `skatepark.go.done.m4a` | You kept trying, and it fits! |
| 🤖 | `skatepark.go.done~2.m4a` | What a ride! You fixed the path, {name}! |
| 🤖 | `skatepark.go.done~3.m4a` | Smooth as butter! Good thinking! |
| 🤖 | `skatepark.piece.ramp.m4a` | The ramp! |
| 🤖 | `skatepark.piece.hill.m4a` | The bumpy hill! |
| 🤖 | `skatepark.piece.dip.m4a` | The dip! |
| 🤖 | `skatepark.piece.bridge.m4a` | The bridge! |
| 🤖 | `skatepark.piece.tramp.m4a` | A trampoline? |
| 🤖 | `skatepark.bounce.intro.m4a` | Last hole! Ooh... what is this bouncy thing? |
| 🤖 | `skatepark.bounce.up.m4a` | Boing! Whoa! Where did she go? |
| 🤖 | `skatepark.bounce.down.m4a` | There she is! Floating down like a feather! |
| 🤖 | `skatepark.bounce.done.m4a` | Again, again! That was so silly! |
| 🤖 | `skatepark.bounce.done~2.m4a` | Scoot touched the clouds! Hee hee! |

## Sky rescue

| Voice | File name | Words |
|---|---|---|
| 🤖 | `sky.name.m4a` | Fly with Kite! |
| 🤖 | `sky.intro.m4a` | This is Kite! She can fly! |
| 🤖 | `sky.intro~2.m4a` | Hello, {name}! Let's fly with Kite! |
| 🤖 | `sky.again.m4a` | Let's fly again! |
| 🤖 | `sky.again~2.m4a` | The clouds are waving at us! Fly again? |
| 🤖 | `sky.suit.intro.m4a` | Let's get Kite ready to fly! |
| 🤖 | `sky.suit.hint.m4a` | Drag it... onto Kite! |
| 🤖 | `sky.suit.hint~2.m4a` | What does Kite need? Put it on her! |
| 🤖 | `sky.suit.mask.m4a` | Her mask! |
| 🤖 | `sky.suit.wings.m4a` | Wings on! Flap, flap! |
| 🤖 | `sky.suit.ribbon.m4a` | And her long, long ribbon! |
| 🤖 | `sky.suit.color.m4a` | Which color wings today? |
| 🤖 | `sky.suit.done.m4a` | Kite is ready to fly! |
| 🤖 | `sky.suit.done~2.m4a` | What beautiful wings, {name}! |
| 🤖 | `sky.takeoff.intro.m4a` | Press the button... and hold! |
| 🤖 | `sky.takeoff.hint.m4a` | Press... hold... and let go! |
| 🤖 | `sky.takeoff.hint~2.m4a` | Hold the big button! Then let go! |
| 🤖 | `sky.takeoff.hold.m4a` | Hold... hold... |
| 🤖 | `sky.takeoff.hold~2.m4a` | Down she goes... ready... |
| 🤖 | `sky.takeoff.done.m4a` | And... whoosh! We are flying! |
| 🤖 | `sky.takeoff.done~2.m4a` | Whoosh! Look at you, {name}! So high! |
| 🤖 | `sky.fly.intro.m4a` | Move your finger up... and down! Kite will follow you! |
| 🤖 | `sky.fly.hint.m4a` | Slide your finger up... and down! |
| 🤖 | `sky.fly.hint~2.m4a` | Where should Kite fly? Show her! |
| 🤖 | `sky.fly.star.m4a` | A star! |
| 🤖 | `sky.fly.star~2.m4a` | Twinkle! Got it! |
| 🤖 | `sky.fly.cloud.m4a` | Hello, cloud! You are so fluffy! |
| 🤖 | `sky.fly.cloud~2.m4a` | Poof! Right through the cloud! |
| 🤖 | `sky.fly.done.m4a` | What lovely flying! |
| 🤖 | `sky.fly.done~2.m4a` | You fly so well, {name}! |
| 🤖 | `sky.ducks.intro.m4a` | Look! Baby ducks with little umbrellas! Fly over and catch them! |
| 🤖 | `sky.ducks.hint.m4a` | Fly to the baby duck! |
| 🤖 | `sky.ducks.hint~2.m4a` | Where is the little duck? Slide your finger over there! |
| 🤖 | `sky.ducks.got.m4a` | Got you, little duck! |
| 🤖 | `sky.ducks.got~2.m4a` | Quack! What a soft landing! |
| 🤖 | `sky.ducks.got~3.m4a` | Hop on, little one! |
| 🤖 | `sky.ducks.mask.m4a` | Hey! Who is wearing Kite's mask? |
| 🤖 | `sky.ducks.mask~2.m4a` | Look, a super duck! Quack, quack! |
| 🤖 | `sky.ducks.done.m4a` | All the baby ducks are on board! |
| 🤖 | `sky.ducks.done~2.m4a` | You caught them all, {name}! |
| 🤖 | `sky.rain.intro.m4a` | Oh, those flowers are so thirsty! Push the cloud... over the garden! |
| 🤖 | `sky.rain.hint.m4a` | Push the cloud... over the thirsty flowers! |
| 🤖 | `sky.rain.hint~2.m4a` | Drag the fluffy cloud over here! |
| 🤖 | `sky.rain.tap.m4a` | Now tap the cloud... to make it rain! |
| 🤖 | `sky.rain.tapHint.m4a` | Tap, tap, tap the cloud! |
| 🤖 | `sky.rain.tapHint~2.m4a` | Tickle the cloud! Tap it! |
| 🤖 | `sky.rain.drops.m4a` | Drip, drop! Drip, drop! |
| 🤖 | `sky.rain.drops~2.m4a` | Pitter, patter! Glug, glug, glug! |
| 🤖 | `sky.rain.done.m4a` | Look! The flowers are smiling! |
| 🤖 | `sky.rain.done~2.m4a` | So many flowers! Thank you, {name}! |
| 🤖 | `sky.home.intro.m4a` | There is the pond! Slide down... nice and slow! |
| 🤖 | `sky.home.hint.m4a` | Slide your finger down... down... down! |
| 🤖 | `sky.home.hint~2.m4a` | Mama duck is waiting! Fly down to the pond! |
| 🤖 | `sky.home.hop.m4a` | Hop! Splash! |
| 🤖 | `sky.home.hop~2.m4a` | Quack, quack! Hello, Mama! |
| 🤖 | `sky.home.hop~3.m4a` | Plop! Into the water! |
| 🤖 | `sky.home.done.m4a` | Everyone is home with Mama! |
| 🤖 | `sky.home.done~2.m4a` | The ducks are home! You are so kind, {name}! |

## Sledding

| Voice | File name | Words |
|---|---|---|
| 🤖 | `sledding.name.m4a` | Sledding! |
| 🤖 | `sledding.intro.m4a` | Bear has his sled! Let's go sledding! |
| 🤖 | `sledding.intro~2.m4a` | Hello, {name}! Let's go sledding with Bear! |
| 🤖 | `sledding.again.m4a` | Go sledding again! |
| 🤖 | `sledding.again~2.m4a` | Let's slide again! Whee! |
| 🤖 | `sledding.hill.intro.m4a` | Draw a snowy hill... and Bear will slide down it! |
| 🤖 | `sledding.hill.hint.m4a` | Draw a hill with your finger! |
| 🤖 | `sledding.hill.hint~2.m4a` | Slide your finger... make a hill! |
| 🤖 | `sledding.hill.again.m4a` | Whee! Draw another hill! |
| 🤖 | `sledding.hill.again~2.m4a` | Again, {name}! Make a new hill! |
| 🤖 | `sledding.hill.again~3.m4a` | That was fun! One more hill! |
| 🤖 | `sledding.hill.done.m4a` | What a great ride, {name}! |
| 🤖 | `sledding.hill.done~2.m4a` | Bear loves sledding! |
| 🤖 | `sledding.jump.intro.m4a` | Now let's make a big jump! Bear will land in the soft snow! |
| 🤖 | `sledding.jump.hint.m4a` | Draw a hill... for a big jump! |
| 🤖 | `sledding.jump.hint~2.m4a` | Make a hill with your finger! |
| 🤖 | `sledding.jump.again.m4a` | Whoosh! Into the snow! Another one! |
| 🤖 | `sledding.jump.again~2.m4a` | What a jump! Again! |
| 🤖 | `sledding.jump.again~3.m4a` | Plop! Soft snow! One more! |
| 🤖 | `sledding.jump.done.m4a` | Bear is all snowy! Great sledding, {name}! |
| 🤖 | `sledding.jump.done~2.m4a` | What a fun day of sledding! |

## Smoothie

| Voice | File name | Words |
|---|---|---|
| 🤖 | `smoothie.name.m4a` | Smoothie! |
| 🤖 | `smoothie.intro.m4a` | Let's make a smoothie! |
| 🤖 | `smoothie.intro~2.m4a` | Hello, {name}! Let's blend a yummy smoothie! |
| 🤖 | `smoothie.fruits.intro.m4a` | Put some fruit... in the blender! |
| 🤖 | `smoothie.fruits.hint.m4a` | Drag a fruit... into the blender! |
| 🤖 | `smoothie.fruits.hint~2.m4a` | Pick a fruit... and put it in the blender! |
| 🤖 | `smoothie.fruits.hint~3.m4a` | Which fruit? Drag it... into the blender! |
| 🤖 | `smoothie.fruits.done.m4a` | Ooh, yummy fruit! |
| 🤖 | `smoothie.fruits.done~2.m4a` | So much fruit! |
| 🤖 | `smoothie.fruits.done~3.m4a` | Fruity, fruity! Great job, {name}! |
| 🤖 | `fruit.banana.m4a` | Banana! |
| 🤖 | `fruit.strawberry.m4a` | Strawberry! |
| 🤖 | `fruit.blueberry.m4a` | Blueberry! |
| 🤖 | `fruit.mango.m4a` | Mango! |
| 🤖 | `fruit.kiwi.m4a` | Kiwi! |
| 🤖 | `fruit.peach.m4a` | Peach! |
| 🤖 | `fruit.watermelon.m4a` | Watermelon! |
| 🤖 | `fruit.pineapple.m4a` | Pineapple! |
| 🤖 | `smoothie.milk.intro.m4a` | Now pour in the milk! |
| 🤖 | `smoothie.milk.hint.m4a` | Pour the milk... into the blender! |
| 🤖 | `smoothie.milk.hint~2.m4a` | Tip the milk... over the blender! |
| 🤖 | `smoothie.milk.hint~3.m4a` | Drag the milk... to the blender! |
| 🤖 | `smoothie.milk.done.m4a` | Splish, splash! Milk! |
| 🤖 | `smoothie.milk.done~2.m4a` | Glug, glug! Great pouring, {name}! |
| 🤖 | `smoothie.milk.done~3.m4a` | Nice and milky! |
| 🤖 | `smoothie.blend.intro.m4a` | Press the green button... to blend! |
| 🤖 | `smoothie.blend.hint.m4a` | Hold the button... whirr, whirr, whirr! |
| 🤖 | `smoothie.blend.hint~2.m4a` | Keep holding the button... whirr! |
| 🤖 | `smoothie.blend.hint~3.m4a` | Press and hold... the green button! |
| 🤖 | `smoothie.blend.done.m4a` | Wow! Look at that color! |
| 🤖 | `smoothie.blend.done~2.m4a` | Ooh! What a pretty color! |
| 🤖 | `smoothie.blend.done~3.m4a` | All blended up! Great job, {name}! |
| 🤖 | `smoothie.pour.intro.m4a` | Let's pour it... into the glass! |
| 🤖 | `smoothie.pour.hint.m4a` | Tip the blender... over the glass! |
| 🤖 | `smoothie.pour.hint~2.m4a` | Drag the blender... to the glass! |
| 🤖 | `smoothie.pour.hint~3.m4a` | Pour it in... over the glass! |
| 🤖 | `smoothie.pour.done.m4a` | A yummy smoothie! |
| 🤖 | `smoothie.pour.done~2.m4a` | Look at that smoothie! |
| 🤖 | `smoothie.pour.done~3.m4a` | Great pouring! |
| 🤖 | `smoothie.decorate.intro.m4a` | Let's make it pretty! |
| 🤖 | `smoothie.decorate.hint.m4a` | Put something fun... on the smoothie! |
| 🤖 | `smoothie.decorate.hint~2.m4a` | Pick something fun... and put it on top! |
| 🤖 | `smoothie.decorate.hint~3.m4a` | Drag a treat... onto the smoothie! |
| 🤖 | `smoothie.decorate.done.m4a` | So fancy! |
| 🤖 | `smoothie.decorate.done~2.m4a` | So pretty! |
| 🤖 | `smoothie.decorate.done~3.m4a` | What a fancy smoothie, {name}! |
| 🤖 | `deco.straw.m4a` | Straw! |
| 🤖 | `deco.umbrella.m4a` | Umbrella! |
| 🤖 | `deco.cream.m4a` | Whipped cream! |
| 🤖 | `deco.cherry.m4a` | Cherry! |
| 🤖 | `deco.orange-slice.m4a` | Orange! |
| 🤖 | `deco.strawberry-slice.m4a` | Strawberry! |
| 🤖 | `deco.mint.m4a` | Mint! |
| 🤖 | `deco.sprinkle-dots.m4a` | Sprinkles! |
| 🤖 | `smoothie.serve.intro.m4a` | Bear is thirsty! Give Bear the smoothie! |
| 🤖 | `smoothie.serve.hint.m4a` | Put the smoothie... in front of Bear! |
| 🤖 | `smoothie.serve.hint~2.m4a` | Bear is waiting... give Bear the smoothie! |
| 🤖 | `smoothie.serve.hint~3.m4a` | Drag the smoothie... to Bear! |
| 🤖 | `smoothie.serve.yum.m4a` | Yummy! Thank you, {name}! |
| 🤖 | `smoothie.serve.yum~2.m4a` | Delicious! Thank you, {name}! |
| 🤖 | `smoothie.serve.yum~3.m4a` | Yummy, yummy smoothie! Thank you, {name}! |
| 🤖 | `smoothie.again.m4a` | Should we make another smoothie? |
| 🤖 | `smoothie.again~2.m4a` | Want to make another smoothie? |
| 🤖 | `smoothie.again~3.m4a` | Should we make one more smoothie? |

## Snowman

| Voice | File name | Words |
|---|---|---|
| 🤖 | `snowman.name.m4a` | Build a snowman! |
| 🤖 | `snowman.intro.m4a` | Look at all the snow! Let's build a snowman! |
| 🤖 | `snowman.intro~2.m4a` | Hello, {name}! Let's build a snowman together! |
| 🤖 | `snowman.again.m4a` | Build another snowman! |
| 🤖 | `snowman.again~2.m4a` | Let's build one more! |
| 🤖 | `snowman.roll.intro.m4a` | Roll the snowball around in the snow... and watch it grow! |
| 🤖 | `snowman.roll.hint.m4a` | Push the snowball... roll, roll, roll! |
| 🤖 | `snowman.roll.hint~2.m4a` | Roll it around... bigger and bigger! |
| 🤖 | `snowman.roll.done.m4a` | Three big snowballs! Look, a snowman! |
| 🤖 | `snowman.roll.done~2.m4a` | We made a snowman, {name}! |
| 🤖 | `snowman.dress.intro.m4a` | Now let's give our snowman a face, and some warm clothes! |
| 🤖 | `snowman.dress.hint.m4a` | Take something... and put it on the snowman! |
| 🤖 | `snowman.dress.hint~2.m4a` | What should he wear, {name}? |
| 🤖 | `snowman.dress.done.m4a` | What a handsome snowman, {name}! |
| 🤖 | `snowman.dress.done~2.m4a` | He looks so happy! |
| 🤖 | `snowman.thing.coal.m4a` | Coal! |
| 🤖 | `snowman.thing.carrot.m4a` | A carrot nose! |
| 🤖 | `snowman.thing.button.m4a` | A button! |
| 🤖 | `snowman.thing.tophat.m4a` | A top hat! |
| 🤖 | `snowman.thing.scarf.m4a` | A cozy scarf! |
| 🤖 | `snowman.thing.arm.m4a` | A stick arm! |
| 🤖 | `snowman.play.intro.m4a` | Look! The snowman wants to play! Tap him! |
| 🤖 | `snowman.play.hint.m4a` | Tap the snowman! |
| 🤖 | `snowman.play.hint~2.m4a` | Tickle the snowman! |
| 🤖 | `snowman.play.done.m4a` | The snowman is so happy! Thank you, {name}! |
| 🤖 | `snowman.play.done~2.m4a` | Hello, snowman! What a great friend! |

## Special delivery

| Voice | File name | Words |
|---|---|---|
| 🤖 | `delivery.name.m4a` | Special delivery! |
| 🤖 | `delivery.intro.m4a` | Special delivery! Zip has presents for everybody! |
| 🤖 | `delivery.intro~2.m4a` | Look at all these parcels, {name}! Can you help Zip? |
| 🤖 | `delivery.again.m4a` | More parcels are here! Deliver again? |
| 🤖 | `delivery.again~2.m4a` | Knock, knock! Who gets the next one? |
| 🤖 | `delivery.go.intro.m4a` | Look at the picture! Which door is it? |
| 🤖 | `delivery.go.intro~2.m4a` | Where does this one go? Find the door! |
| 🤖 | `delivery.go.next.m4a` | Here comes the next one! |
| 🤖 | `delivery.go.next~2.m4a` | One more parcel! Where does it go? |
| 🤖 | `delivery.go.look.m4a` | Look closely... the picture is going to hide! |
| 🤖 | `delivery.go.look~2.m4a` | Take a good look! Can you remember it? |
| 🤖 | `delivery.go.hidden.m4a` | Now it is hiding! Which door was it? |
| 🤖 | `delivery.go.hidden~2.m4a` | Where did it go? Do you remember the door? |
| 🤖 | `delivery.go.hint.m4a` | Take your time! Look at the color! |
| 🤖 | `delivery.go.hint~2.m4a` | Which door looks just like the picture? |
| 🤖 | `delivery.go.other.m4a` | Knock, knock! Hmm, not this one. Try another door! |
| 🤖 | `delivery.go.other~2.m4a` | Nobody home! Is there a different door? |
| 🤖 | `delivery.go.other~3.m4a` | Ooh, close! Look at the picture again! |
| 🤖 | `delivery.go.glow.m4a` | See that door shining? What is on it? |
| 🤖 | `delivery.go.glow~2.m4a` | Ooh, one door is all sparkly! |
| 🤖 | `delivery.go.show.m4a` | Here it is! Tap this door! |
| 🤖 | `delivery.go.show~2.m4a` | Look where the hand goes! That is the one! |
| 🤖 | `delivery.go.auto.m4a` | Zip knows the way! Here he goes! |
| 🤖 | `delivery.go.fly.m4a` | Yes! Hold on tight, parcel! |
| 🤖 | `delivery.go.fly~2.m4a` | That is the one! Whoosh! |
| 🤖 | `delivery.go.fly~3.m4a` | You found it! Here comes Zip! |
| 🤖 | `delivery.go.thanks.m4a` | A present? For me? Thank you! |
| 🤖 | `delivery.go.thanks~2.m4a` | Yay! Just what I wanted! |
| 🤖 | `delivery.go.thanks~3.m4a` | Ooh, what could it be? |
| 🤖 | `delivery.go.done.m4a` | You looked so carefully! Every parcel is home! |
| 🤖 | `delivery.go.done~2.m4a` | Great looking, {name}! All delivered! |
| 🤖 | `delivery.go.done~3.m4a` | What good remembering! Well done! |
| 🤖 | `delivery.door.red.m4a` | The red door! |
| 🤖 | `delivery.door.blue.m4a` | The blue door! |
| 🤖 | `delivery.door.yellow.m4a` | The yellow door! |
| 🤖 | `delivery.door.green.m4a` | The green door! |
| 🤖 | `delivery.door.red-star.m4a` | The red door... with a star! |
| 🤖 | `delivery.door.red-heart.m4a` | The red door... with a heart! |
| 🤖 | `delivery.door.red-moon.m4a` | The red door... with a moon! |
| 🤖 | `delivery.door.red-flower.m4a` | The red door... with a flower! |
| 🤖 | `delivery.door.blue-star.m4a` | The blue door... with a star! |
| 🤖 | `delivery.door.blue-heart.m4a` | The blue door... with a heart! |
| 🤖 | `delivery.door.blue-moon.m4a` | The blue door... with a moon! |
| 🤖 | `delivery.door.blue-flower.m4a` | The blue door... with a flower! |
| 🤖 | `delivery.door.yellow-star.m4a` | The yellow door... with a star! |
| 🤖 | `delivery.door.yellow-heart.m4a` | The yellow door... with a heart! |
| 🤖 | `delivery.door.yellow-moon.m4a` | The yellow door... with a moon! |
| 🤖 | `delivery.door.yellow-flower.m4a` | The yellow door... with a flower! |
| 🤖 | `delivery.door.green-star.m4a` | The green door... with a star! |
| 🤖 | `delivery.door.green-heart.m4a` | The green door... with a heart! |
| 🤖 | `delivery.door.green-moon.m4a` | The green door... with a moon! |
| 🤖 | `delivery.door.green-flower.m4a` | The green door... with a flower! |
| 🤖 | `delivery.frogs.intro.m4a` | Wait... that parcel is hopping! Catch it! |
| 🤖 | `delivery.frogs.hint.m4a` | Boing, boing! Tap the hopping parcel! |
| 🤖 | `delivery.frogs.hint~2.m4a` | It wants to get out! Tap it! |
| 🤖 | `delivery.frogs.hop.m4a` | Hee hee! It got away! |
| 🤖 | `delivery.frogs.hop~2.m4a` | Boing! Come back, parcel! |
| 🤖 | `delivery.frogs.pop.m4a` | Frogs! It was full of frogs! |
| 🤖 | `delivery.frogs.pop~2.m4a` | Ribbit, ribbit! So many frogs! |
| 🤖 | `delivery.frogs.done.m4a` | Frogs everywhere! What a silly parcel, {name}! |
| 🤖 | `delivery.frogs.done~2.m4a` | Ribbit! The frogs say thank you! |

## Stack smash

| Voice | File name | Words |
|---|---|---|
| 🤖 | `stack.name.m4a` | Stack and Smash! |
| 🤖 | `stack.intro.m4a` | Tug wants to build a tall tower! And then... crash! |
| 🤖 | `stack.intro~2.m4a` | Hello, {name}! Tug needs blocks, lots of blocks! |
| 🤖 | `stack.again.m4a` | Shall we build another tower? |
| 🤖 | `stack.again~2.m4a` | More towers to knock down! Again? |
| 🤖 | `stack.go.copy.m4a` | Look at the picture! Let's build the same tower! |
| 🤖 | `stack.go.size.m4a` | This tower starts with the biggest block! Then smaller, and smaller! |
| 🤖 | `stack.go.pattern.m4a` | Look at the tower from the bottom up! What comes next? |
| 🤖 | `stack.go.copyHint.m4a` | Which color comes next? Look at the picture! |
| 🤖 | `stack.go.copyHint~2.m4a` | Give Tug the same block as in the picture! |
| 🤖 | `stack.go.sizeHint.m4a` | Which block is the biggest one now? |
| 🤖 | `stack.go.sizeHint~2.m4a` | Big ones at the bottom, little ones on top! |
| 🤖 | `stack.go.patternHint.m4a` | Say it with me, from the bottom to the top! |
| 🤖 | `stack.go.patternHint~2.m4a` | It goes on and on! What comes next? |
| 🤖 | `stack.go.other.m4a` | Wobble, wobble! Try another one! |
| 🤖 | `stack.go.other~2.m4a` | Hmm, Tug thinks a different one comes first! |
| 🤖 | `stack.go.glow.m4a` | Psst! This block is glowing! |
| 🤖 | `stack.go.glow~2.m4a` | Do you see the shiny one? |
| 🤖 | `stack.go.show.m4a` | Give this one to Tug! |
| 🤖 | `stack.go.show~2.m4a` | Tug needs this block! |
| 🤖 | `stack.go.auto.m4a` | Tug takes this one! Hup! |
| 🤖 | `stack.add.red.m4a` | The red block! |
| 🤖 | `stack.add.yellow.m4a` | The yellow block! |
| 🤖 | `stack.add.blue.m4a` | The blue block! |
| 🤖 | `stack.add.green.m4a` | The green block! |
| 🤖 | `stack.add.1.m4a` | The very biggest! |
| 🤖 | `stack.add.2.m4a` | A little smaller! |
| 🤖 | `stack.add.3.m4a` | Smaller again! |
| 🤖 | `stack.add.4.m4a` | And the teeny tiny one! |
| 🤖 | `stack.add.pumpkin.m4a` | Pumpkin! |
| 🤖 | `stack.add.donut.m4a` | Donut! |
| 🤖 | `stack.add.cheese.m4a` | A wheel of cheese! |
| 🤖 | `stack.poke.ready.m4a` | What a tower! Now tap it... for one gentle poke! |
| 🤖 | `stack.poke.ready~2.m4a` | So tall! Tap, and Tug gives it a tiny poke! |
| 🤖 | `stack.poke.hint.m4a` | Tap the tower! Just a little poke! |
| 🤖 | `stack.poke.wobble.m4a` | Boop! |
| 🤖 | `stack.poke.wobble~2.m4a` | Just one finger... |
| 🤖 | `stack.poke.crash.m4a` | Crash! Hee hee! |
| 🤖 | `stack.poke.crash~2.m4a` | Boom! Tumble, tumble! |
| 🤖 | `stack.poke.crash~3.m4a` | Oopsie! All fall down! |
| 🤖 | `stack.poke.done.m4a` | You built it, {name}! And Tug knocked it down! |
| 🤖 | `stack.poke.done~2.m4a` | Great building! Great crashing! |
| 🤖 | `stack.poke.done~3.m4a` | You looked so carefully! |
| 🤖 | `stack.box.intro.m4a` | Here is one more tower! But listen... what is that noise? |
| 🤖 | `stack.box.hint.m4a` | Tap the tower! |
| 🤖 | `stack.box.hint~2.m4a` | Poke, poke! What is in there? |
| 🤖 | `stack.box.snore.m4a` | Somebody is snoring! |
| 🤖 | `stack.box.snore~2.m4a` | Zzz... it comes from the box! |
| 🤖 | `stack.box.knock.m4a` | Knock, knock! Tap the box! |
| 🤖 | `stack.box.awake.m4a` | Oh! A sleepy mole was in the box! |
| 🤖 | `stack.box.done.m4a` | Good morning, little mole! What a silly bed! |
| 🤖 | `stack.box.done~2.m4a` | Sorry, mole! Tug gives you a big hug! Bye-bye, {name}! |

## Starry night

| Voice | File name | Words |
|---|---|---|
| 🤖 | `starry.name.m4a` | Starry Night! |
| 🤖 | `starry.intro.m4a` | The stars are hiding a picture! Shall we find it? |
| 🤖 | `starry.intro~2.m4a` | Good evening, {name}! Come fly in the starry sky! |
| 🤖 | `starry.again.m4a` | More star pictures? Let us fly up again! |
| 🤖 | `starry.again~2.m4a` | The stars have more secrets! One more time? |
| 🤖 | `starry.go.intro.m4a` | Tap the star with one dot! Then two, then three! |
| 🤖 | `starry.go.intro~2.m4a` | Count the dots, and tap the stars in order! |
| 🤖 | `starry.go.next.m4a` | New stars! What could this one be? |
| 🤖 | `starry.go.next~2.m4a` | Another secret picture! Start with one dot! |
| 🤖 | `starry.go.glow.m4a` | Look, that star is glowing! |
| 🤖 | `starry.go.glow~2.m4a` | One star is winking at you! |
| 🤖 | `starry.go.show.m4a` | Tap this star! |
| 🤖 | `starry.go.show~2.m4a` | Kite wants to fly right here! |
| 🤖 | `starry.go.auto.m4a` | Kite knows! Whoosh, over there! |
| 🤖 | `starry.go.done.m4a` | You joined all the stars! |
| 🤖 | `starry.go.done~2.m4a` | One star after the other! Well counted, {name}! |
| 🤖 | `starry.go.done~3.m4a` | You kept counting, and there it is! |
| 🤖 | `starry.find.1.m4a` | Where is the star with one dot? |
| 🤖 | `starry.find.2.m4a` | Now find two dots! |
| 🤖 | `starry.find.3.m4a` | Three dots! Can you see them? |
| 🤖 | `starry.find.4.m4a` | Which star has four dots? |
| 🤖 | `starry.find.5.m4a` | Look for five dots! |
| 🤖 | `starry.find.6.m4a` | Six dots now! Where are they? |
| 🤖 | `starry.find.7.m4a` | Seven dots! Count them! |
| 🤖 | `starry.find.8.m4a` | The last one! Eight dots! |
| 🤖 | `starry.count.6.m4a` | And six! |
| 🤖 | `starry.count.7.m4a` | And seven! |
| 🤖 | `starry.count.8.m4a` | And eight! |
| 🤖 | `starry.guess.intro.m4a` | Stop! Can you guess what it will be? |
| 🤖 | `starry.guess.hint.m4a` | Look at the lines. Which picture is it? |
| 🤖 | `starry.guess.hint~2.m4a` | What do you think? Tap a picture! |
| 🤖 | `starry.guess.other.m4a` | Hmm, look at the lines again! |
| 🤖 | `starry.guess.other~2.m4a` | Good guess! But look at the shape! |
| 🤖 | `starry.guess.yes.m4a` | Yes! You guessed it! Let's finish it! |
| 🤖 | `starry.guess.yes~2.m4a` | Clever eyes! Now the last stars! |
| 🤖 | `starry.pic.hat.m4a` | A party hat! |
| 🤖 | `starry.pic.melon.m4a` | Yum! A slice of watermelon! |
| 🤖 | `starry.pic.sail.m4a` | A sailboat! Ahoy! |
| 🤖 | `starry.pic.house.m4a` | A cozy little house! |
| 🤖 | `starry.pic.cat.m4a` | Meow! A kitty cat! |
| 🤖 | `starry.pic.gem.m4a` | Ooh! A sparkly jewel! |
| 🤖 | `starry.pic.fish.m4a` | Blub, blub! A fish! |
| 🤖 | `starry.pic.rocket.m4a` | Three, two, one... a rocket! |
| 🤖 | `starry.pic.butterfly.m4a` | Flutter, flutter! A butterfly! |
| 🤖 | `starry.moon.intro.m4a` | Shh! The moon is fast asleep! Do you want to tickle him? |
| 🤖 | `starry.moon.hint.m4a` | Tap the sleepy moon! |
| 🤖 | `starry.moon.hint~2.m4a` | Tickle his round tummy! |
| 🤖 | `starry.moon.snore.m4a` | Honk... shoo! What a snore! |
| 🤖 | `starry.moon.snore~2.m4a` | Hee hee! The moon is snoring! |
| 🤖 | `starry.moon.snore~3.m4a` | Whoa! He blew Kite away! |
| 🤖 | `starry.moon.awake.m4a` | Oh! He woke up! Hello, Moon! |
| 🤖 | `starry.moon.done.m4a` | Good night, Moon! Good night, stars! |
| 🤖 | `starry.moon.done~2.m4a` | Sweet dreams, silly Moon! Good night, {name}! |

## Super strong

| Voice | File name | Words |
|---|---|---|
| 🤖 | `strong.name.m4a` | Super strong! |
| 🤖 | `strong.intro.m4a` | This is Tug! He is super strong! |
| 🤖 | `strong.intro~2.m4a` | Hello, {name}! Tug needs a strong helper! |
| 🤖 | `strong.again.m4a` | Let's lift some more! |
| 🤖 | `strong.again~2.m4a` | Big muscles ready? Play again? |
| 🤖 | `strong.suit.intro.m4a` | Let's get Tug ready! |
| 🤖 | `strong.suit.hint.m4a` | Drag it... onto Tug! |
| 🤖 | `strong.suit.hint~2.m4a` | What does Tug need? Put it on him! |
| 🤖 | `strong.suit.mitts.m4a` | His big, soft mitts! |
| 🤖 | `strong.suit.cape.m4a` | A cape for Tug! Swoosh! |
| 🤖 | `strong.suit.boots.m4a` | Stomp, stomp! Boots on! |
| 🤖 | `strong.suit.done.m4a` | Tug is ready! Show us your muscles! |
| 🤖 | `strong.suit.done~2.m4a` | So strong! Great job, {name}! |
| 🤖 | `strong.bus.intro.m4a` | Uh oh! The bus is stuck in a puddle! Hold the button... to lift it! |
| 🤖 | `strong.bus.hint.m4a` | Press the button... and hold it! |
| 🤖 | `strong.bus.hint~2.m4a` | Help Tug lift! Hold the big button! |
| 🤖 | `strong.bus.lift.m4a` | Heave... ho! |
| 🤖 | `strong.bus.lift~2.m4a` | Oof! So heavy! Keep holding! |
| 🤖 | `strong.bus.done.m4a` | Up goes the bus! Tug is so strong! |
| 🤖 | `strong.bus.done~2.m4a` | You did it, {name}! Beep, beep, says the bus! |
| 🤖 | `strong.road.intro.m4a` | The road is full! Let's move everything out of the way! |
| 🤖 | `strong.road.hint.m4a` | Drag it... off the road! |
| 🤖 | `strong.road.hint~2.m4a` | What should Tug move next? Drag it away! |
| 🤖 | `strong.road.tree.m4a` | A big, heavy tree! |
| 🤖 | `strong.road.rock.m4a` | A round, heavy rock! |
| 🤖 | `strong.road.pumpkin.m4a` | A giant pumpkin! |
| 🤖 | `strong.road.feather.m4a` | And... a feather! Ooh, so light! |
| 🤖 | `strong.road.done.m4a` | The road is clear! Beep, beep! |
| 🤖 | `strong.road.done~2.m4a` | So tidy! You are strong, {name}! |
| 🤖 | `strong.donut.intro.m4a` | Oh my! A giant donut is rolling down the hill! Tap to push! |
| 🤖 | `strong.donut.hint.m4a` | Tap, tap! Push the donut! |
| 🤖 | `strong.donut.hint~2.m4a` | Push it back up! Tap the donut! |
| 🤖 | `strong.donut.push.m4a` | Push! |
| 🤖 | `strong.donut.push~2.m4a` | And... push! |
| 🤖 | `strong.donut.push~3.m4a` | Roll, roll, roll! |
| 🤖 | `strong.donut.done.m4a` | Back on the roof! What a yummy donut! |
| 🤖 | `strong.donut.done~2.m4a` | You stopped the donut, {name}! |
| 🤖 | `strong.bridge.intro.m4a` | Hold the bridge... here come the ducks! |
| 🤖 | `strong.bridge.hint.m4a` | Press... and hold! The ducks want to cross! |
| 🤖 | `strong.bridge.hint~2.m4a` | Hold the button... and count the ducks! |
| 🤖 | `strong.bridge.wait.m4a` | The ducks are waiting! Hold the button! |
| 🤖 | `strong.bridge.wait~2.m4a` | Quack? Hold it up again! |
| 🤖 | `strong.bridge.done.m4a` | Five little ducks went over the bridge! |
| 🤖 | `strong.bridge.done~2.m4a` | All five ducks! Great holding, {name}! |
| 🤖 | `strong.jam.intro.m4a` | Phew! Time for a snack! Tap the jam jar! |
| 🤖 | `strong.jam.hint.m4a` | Tap the jar! Can Tug open it? |
| 🤖 | `strong.jam.stuck.m4a` | Oh no! The jam jar is stuck! |
| 🤖 | `strong.jam.stuck~2.m4a` | Mmmf! It will not open! |
| 🤖 | `strong.jam.duck.m4a` | Look! A tiny duck wants to help! |
| 🤖 | `strong.jam.pop.m4a` | Pop! The little duck did it! |
| 🤖 | `strong.jam.done.m4a` | Jam for everyone! Little helpers are strong too! |
| 🤖 | `strong.jam.done~2.m4a` | You are a super helper, {name}! |

## Tractor

| Voice | File name | Words |
|---|---|---|
| 🤖 | `tractor.name.m4a` | Tractor day! |
| 🤖 | `tractor.intro.m4a` | It's tractor day! Bear is driving his big red tractor! |
| 🤖 | `tractor.intro~2.m4a` | Hello, {name}! Let's drive the tractor! |
| 🤖 | `tractor.again.m4a` | Drive the tractor again! |
| 🤖 | `tractor.again~2.m4a` | Let's go again! Vroom, vroom! |
| 🤖 | `tractor.plow.intro.m4a` | First, let's plow the field! Drive the tractor all the way across! |
| 🤖 | `tractor.plow.hint.m4a` | Slide your finger... and drive the tractor! |
| 🤖 | `tractor.plow.hint~2.m4a` | Vroom, vroom! Plow the field! |
| 🤖 | `tractor.plow.done.m4a` | The whole field is plowed! Great driving, {name}! |
| 🤖 | `tractor.plow.done~2.m4a` | Look at all that dirt! All done! |
| 🤖 | `tractor.sow.intro.m4a` | Now let's plant the seeds! Drive across the field again! |
| 🤖 | `tractor.sow.hint.m4a` | Drive the tractor... and plant the seeds! |
| 🤖 | `tractor.sow.hint~2.m4a` | Seeds, seeds, seeds! Keep going! |
| 🤖 | `tractor.sow.done.m4a` | All the seeds are planted! |
| 🤖 | `tractor.sow.done~2.m4a` | Great planting, {name}! |
| 🤖 | `tractor.sow.grow.m4a` | Look! The wheat is growing! Taller and taller! |
| 🤖 | `tractor.sow.grow~2.m4a` | Grow, grow, grow! Look at the wheat! |
| 🤖 | `tractor.bale.intro.m4a` | The wheat is ready! Let's make hay bales! |
| 🤖 | `tractor.bale.hint.m4a` | Drive the tractor... and cut the wheat! |
| 🤖 | `tractor.bale.hint~2.m4a` | Make some hay! Keep driving! |
| 🤖 | `tractor.bale.done.m4a` | Look at all the hay bales! |
| 🤖 | `tractor.bale.done~2.m4a` | Hay, hay, hay! Great job, {name}! |
| 🤖 | `tractor.load.intro.m4a` | Let's put the hay on the trailer! Tap a hay bale! |
| 🤖 | `tractor.load.hint.m4a` | Tap a hay bale... up it goes! |
| 🤖 | `tractor.load.hint~2.m4a` | Put the hay on the trailer! |
| 🤖 | `tractor.load.done.m4a` | All the hay is on the trailer! |
| 🤖 | `tractor.load.done~2.m4a` | A big load of hay! Great job! |
| 🤖 | `tractor.deliver.intro.m4a` | The animals are hungry! Let's bring them some hay! |
| 🤖 | `tractor.deliver.hint.m4a` | Tap to give the hay! |
| 🤖 | `tractor.deliver.hint~2.m4a` | Tap! Give some hay! |
| 🤖 | `tractor.deliver.done.m4a` | Everybody has hay! Thank you, {name}! |
| 🤖 | `tractor.deliver.done~2.m4a` | All the animals are happy! Great job! |

## Train yard

| Voice | File name | Words |
|---|---|---|
| 🤖 | `train.name.m4a` | The train! |
| 🤖 | `train.intro.m4a` | All aboard! Let's build a train! |
| 🤖 | `train.intro~2.m4a` | Choo, choo! Hello, {name}! Let's build a train! |
| 🤖 | `train.again.m4a` | Choo, choo! Let's ride again! |
| 🤖 | `train.again~2.m4a` | All aboard! Another train ride? |
| 🤖 | `train.hitch.intro.m4a` | The engine needs some cars! Hook them on! |
| 🤖 | `train.hitch.hint.m4a` | Drag a car... behind the train! |
| 🤖 | `train.hitch.hint~2.m4a` | Which car is next? Drag it to the train! |
| 🤖 | `train.hitch.first.m4a` | This car goes first! |
| 🤖 | `train.hitch.next.m4a` | Click! One more car! |
| 🤖 | `train.hitch.last.m4a` | And this one is last! |
| 🤖 | `train.car.red.m4a` | The red car! |
| 🤖 | `train.car.yellow.m4a` | The yellow car! |
| 🤖 | `train.car.blue.m4a` | The blue car! |
| 🤖 | `train.hitch.done.m4a` | What a long train, {name}! |
| 🤖 | `train.hitch.done~2.m4a` | Clickety-clack! The train is ready! |
| 🤖 | `train.load.intro.m4a` | Who wants a ride? Let's count them! |
| 🤖 | `train.load.hint.m4a` | Drag a friend... onto the train! |
| 🤖 | `train.load.hint~2.m4a` | Who is next? Tap to help them hop on! |
| 🤖 | `train.load.cow.m4a` | The cow! |
| 🤖 | `train.load.pig.m4a` | The pig! |
| 🤖 | `train.load.hen.m4a` | The chicken! |
| 🤖 | `train.load.bunny.m4a` | The bunny! |
| 🤖 | `train.load.apples.m4a` | A box of apples! |
| 🤖 | `train.load.done.m4a` | Everyone is on! All aboard! |
| 🤖 | `train.load.done~2.m4a` | Five on the train! Great counting, {name}! |
| 🤖 | `train.ride.intro.m4a` | Slide your finger... and let's go! Chugga, chugga! |
| 🤖 | `train.ride.hint.m4a` | Slide your finger... to drive the train! |
| 🤖 | `train.ride.hint~2.m4a` | Choo, choo! Tap for the whistle! |
| 🤖 | `train.ride.bridge.m4a` | Over the bridge we go! |
| 🤖 | `train.ride.tunnel.m4a` | Into the tunnel! Ooh, so dark! |
| 🤖 | `train.ride.chicken.m4a` | Is that... a chicken on the roof? |
| 🤖 | `train.ride.chicken~2.m4a` | Wait... how did the chicken get up there, {name}? |
| 🤖 | `train.ride.done.m4a` | We are here! Good driving, {name}! |
| 🤖 | `train.ride.done~2.m4a` | Chugga, chugga... stop! What a fun ride! |
| 🤖 | `train.arrive.intro.m4a` | Here is the station! Time to hop off! |
| 🤖 | `train.arrive.hint.m4a` | Tap a train car... and hop, off they go! |
| 🤖 | `train.arrive.hint~2.m4a` | Who is still on the train? Tap the car! |
| 🤖 | `train.arrive.off.m4a` | Bye-bye! See you soon! |
| 🤖 | `train.arrive.off~2.m4a` | Hop! Watch your step! |
| 🤖 | `train.arrive.off~3.m4a` | Thank you for the ride! |
| 🤖 | `train.arrive.done.m4a` | Everyone is here! Choo, choo, hooray! |
| 🤖 | `train.arrive.done~2.m4a` | What a great train ride! Good job, {name}! |

## Tree

| Voice | File name | Words |
|---|---|---|
| 🤖 | `tree.name.m4a` | Bear's Christmas tree! |
| 🤖 | `tree.intro.m4a` | Let's find a Christmas tree for Bear's house! |
| 🤖 | `tree.intro~2.m4a` | Hello, {name}! Let's go and get a Christmas tree! |
| 🤖 | `tree.again.m4a` | Get another tree! |
| 🤖 | `tree.again~2.m4a` | Let's do it again! |
| 🤖 | `tree.pick.intro.m4a` | Look at all the trees! Which one do you like? Tap a tree! |
| 🤖 | `tree.pick.hint.m4a` | Tap a tree... pick your favorite! |
| 🤖 | `tree.pick.hint~2.m4a` | Which tree? Tap one! |
| 🤖 | `tree.pick.done.m4a` | This one! What a beautiful tree! |
| 🤖 | `tree.pick.done~2.m4a` | Great choice, {name}! That is the perfect tree! |
| 🤖 | `tree.saw.intro.m4a` | Let's saw the tree! Rub back and forth, back and forth! |
| 🤖 | `tree.saw.hint.m4a` | Back and forth... saw, saw, saw! |
| 🤖 | `tree.saw.hint~2.m4a` | Rub your finger back and forth! |
| 🤖 | `tree.saw.done.m4a` | Timber! Down it goes, into the soft snow! |
| 🤖 | `tree.saw.done~2.m4a` | The tree is down! Great sawing, {name}! |
| 🤖 | `tree.haul.intro.m4a` | Let's take the tree home on the sled! Slide it along! |
| 🤖 | `tree.haul.hint.m4a` | Push the sled... all the way home! |
| 🤖 | `tree.haul.hint~2.m4a` | Slide your finger... push, push, push! |
| 🤖 | `tree.haul.done.m4a` | Home we go! Whee! |
| 🤖 | `tree.haul.done~2.m4a` | Off to Bear's house! |
| 🤖 | `tree.stand.intro.m4a` | We're home! Let's stand the tree up. Tap the tree! |
| 🤖 | `tree.stand.hint.m4a` | Tap the tree... up it goes! |
| 🤖 | `tree.stand.hint~2.m4a` | Put the tree in its stand! |
| 🤖 | `tree.stand.done.m4a` | There! Our tree is standing tall! |
| 🤖 | `tree.stand.done~2.m4a` | Look how tall it is! |
| 🤖 | `tree.lights.intro.m4a` | Let's put on the lights! Draw across the tree! |
| 🤖 | `tree.lights.hint.m4a` | Slide your finger across the tree... lights, lights, lights! |
| 🤖 | `tree.lights.hint~2.m4a` | Draw on the tree to add more lights! |
| 🤖 | `tree.lights.done.m4a` | So many twinkly lights! |
| 🤖 | `tree.lights.done~2.m4a` | Look at the lights twinkle! |
| 🤖 | `tree.orn.intro.m4a` | Now let's hang the ornaments! Put them on the tree! |
| 🤖 | `tree.orn.hint.m4a` | Take an ornament... and put it on the tree! |
| 🤖 | `tree.orn.hint~2.m4a` | Hang it on a branch! |
| 🤖 | `tree.orn.done.m4a` | What a pretty tree! |
| 🤖 | `tree.orn.done~2.m4a` | Beautiful decorating, {name}! |
| 🤖 | `tree.orn.red.m4a` | A red ball! |
| 🤖 | `tree.orn.blue.m4a` | A blue ball! |
| 🤖 | `tree.orn.cane.m4a` | A candy cane! |
| 🤖 | `tree.orn.bell.m4a` | A jingle bell! |
| 🤖 | `tree.orn.gingerbread.m4a` | A gingerbread man! |
| 🤖 | `tree.orn.snowflake.m4a` | A snowflake! |
| 🤖 | `tree.star.intro.m4a` | One more thing... the star! Put the star on top of the tree! |
| 🤖 | `tree.star.hint.m4a` | Take the star... all the way to the top! |
| 🤖 | `tree.star.hint~2.m4a` | Tap the star! |
| 🤖 | `tree.star.done.m4a` | Ooh, look! The tree is shining! And presents! |
| 🤖 | `tree.star.done~2.m4a` | Wow, {name}! Our Christmas tree is all lit up! |

## Tug of war

| Voice | File name | Words |
|---|---|---|
| 🤖 | `rope.name.m4a` | Tug of War! |
| 🤖 | `rope.intro.m4a` | The Giggle Gang has a long rope! Who is stronger? |
| 🤖 | `rope.intro~2.m4a` | Hello, {name}! Tug and the moles want to play with a rope! |
| 🤖 | `rope.again.m4a` | Shall we pull the rope again? |
| 🤖 | `rope.again~2.m4a` | The moles want another go! Ready? |
| 🤖 | `rope.pull.intro.m4a` | Help Tug pull! Slide your finger back! |
| 🤖 | `rope.pull.hint.m4a` | Slide back... and pull the rope! |
| 🤖 | `rope.pull.hint~2.m4a` | Tap, tap! Every tap is a pull! |
| 🤖 | `rope.pull.heave.m4a` | Heave! |
| 🤖 | `rope.pull.heave~2.m4a` | And pull, Tug, pull! |
| 🤖 | `rope.pull.heave~3.m4a` | Oof! Those moles are strong! |
| 🤖 | `rope.pull.stuck.m4a` | Three moles are too strong for Tug! Who can help? |
| 🤖 | `rope.pull.stuck~2.m4a` | Whoa! The moles pull back! We need more friends! |
| 🤖 | `rope.call.intro.m4a` | Look, there are friends! Tap them, and they come to help! |
| 🤖 | `rope.call.hint.m4a` | Call a friend! Tap! |
| 🤖 | `rope.call.hint~2.m4a` | Who else can help Tug pull? |
| 🤖 | `rope.call.zip.m4a` | Zip is coming! Swoosh! |
| 🤖 | `rope.call.scoot.m4a` | Here comes Scoot! |
| 🤖 | `rope.call.kite.m4a` | Kite flies over to help! |
| 🤖 | `rope.call.done.m4a` | Three friends! Now we are strong together! |
| 🤖 | `rope.call.done~2.m4a` | Everyone holds on tight! |
| 🤖 | `rope.war.intro.m4a` | All together now! One, two, three... pull! |
| 🤖 | `rope.war.hint.m4a` | One, two, three! Tap to pull! |
| 🤖 | `rope.war.hint~2.m4a` | Pull the rope back with your finger! |
| 🤖 | `rope.war.heave.m4a` | And pull! |
| 🤖 | `rope.war.heave~2.m4a` | All together! |
| 🤖 | `rope.war.heave~3.m4a` | Heave ho, everyone! |
| 🤖 | `rope.war.ah.m4a` | Oh no... Tug has to sneeze... |
| 🤖 | `rope.war.choo.m4a` | Achoo! There goes the rope! |
| 🤖 | `rope.war.again.m4a` | Bless you, Tug! Once more, all together! |
| 🤖 | `rope.war.again~2.m4a` | Hee hee! Pull it back again! |
| 🤖 | `rope.war.win.m4a` | Splash! The moles are in the mud! |
| 🤖 | `rope.war.win~2.m4a` | Whee! Right into the mud! |
| 🤖 | `rope.mud.intro.m4a` | Mud is fun! Everybody jumps in! |
| 🤖 | `rope.mud.hint.m4a` | Tap the mud! Splat! |
| 🤖 | `rope.mud.hint~2.m4a` | Splash some more! Tap! |
| 🤖 | `rope.mud.splat.m4a` | Splat! |
| 🤖 | `rope.mud.splat~2.m4a` | Squish, squash! |
| 🤖 | `rope.mud.splat~3.m4a` | So muddy! |
| 🤖 | `rope.mud.done.m4a` | Everybody is muddy, and everybody won! |
| 🤖 | `rope.mud.done~2.m4a` | What a team! Hooray for {name}! |

## Window wash

| Voice | File name | Words |
|---|---|---|
| 🤖 | `wash.name.m4a` | Window wash! |
| 🤖 | `wash.intro.m4a` | Oh my, what muddy windows! Zip brought a sponge! |
| 🤖 | `wash.intro~2.m4a` | Splat! Mud everywhere! Shall we wash it off, {name}? |
| 🤖 | `wash.again.m4a` | The windows are muddy again! Wash some more? |
| 🤖 | `wash.again~2.m4a` | Splish, splash! More windows? |
| 🤖 | `wash.go.intro.m4a` | Rub, rub, rub the mud away! Who is inside? |
| 🤖 | `wash.go.intro~2.m4a` | Somebody is in there! Rub the window! |
| 🤖 | `wash.go.up.m4a` | Up we go! More muddy windows! |
| 🤖 | `wash.go.up~2.m4a` | Higher and higher! Who lives up here? |
| 🤖 | `wash.go.hint.m4a` | Rub with your finger, back and forth! |
| 🤖 | `wash.go.hint~2.m4a` | Scrub-a-dub! There is still some mud! |
| 🤖 | `wash.go.rub.m4a` | Squeaky, squeaky clean! |
| 🤖 | `wash.go.rub~2.m4a` | Scrub-a-dub-dub! |
| 🤖 | `wash.go.rub~3.m4a` | Look at those bubbles! |
| 🤖 | `wash.go.done.m4a` | So shiny! Everybody can see out! |
| 🤖 | `wash.go.done~2.m4a` | Sparkling clean! Great scrubbing, {name}! |
| 🤖 | `wash.guest.cat.m4a` | Meow! Hello, kitty! |
| 🤖 | `wash.guest.grandma.m4a` | It is Grandma! Hello, Grandma! |
| 🤖 | `wash.guest.fish.m4a` | Blub, blub! A little fish in a bowl! |
| 🤖 | `wash.guest.tug.m4a` | It is Tug! Hi, Tug! |
| 🤖 | `wash.bath.intro.m4a` | The very last window! Do you hear splashing? |
| 🤖 | `wash.bath.mole.m4a` | Eek! A mole! He is taking a bath! |
| 🤖 | `wash.bath.mole~2.m4a` | Oops! Hello, mole! Bath time! |
| 🤖 | `wash.bath.done.m4a` | Splash! Now Zip is all wet too! Hee hee! |
| 🤖 | `wash.bath.done~2.m4a` | What a silly bath, {name}! Every window is shiny! |

## Zip line

| Voice | File name | Words |
|---|---|---|
| 🤖 | `zipline.name.m4a` | Zip line! |
| 🤖 | `zipline.intro.m4a` | Oh no! The teddies are stuck way over there! |
| 🤖 | `zipline.intro~2.m4a` | Zip needs your help, {name}! The teddies want to come home! |
| 🤖 | `zipline.again.m4a` | More teddies are waiting! Ride again? |
| 🤖 | `zipline.again~2.m4a` | Let's draw another zip line! |
| 🤖 | `zipline.go.intro.m4a` | Draw a line from Zip... all the way to the teddy! |
| 🤖 | `zipline.go.intro~2.m4a` | Can you draw a way around? Start at Zip! |
| 🤖 | `zipline.go.next.m4a` | Here is another one! Which way will you go? |
| 🤖 | `zipline.go.next~2.m4a` | Hmm! Look first... and then draw! |
| 🤖 | `zipline.go.next~3.m4a` | What a tricky sky! Where can the line go? |
| 🤖 | `zipline.go.tricky.m4a` | Look carefully! One way is closed. Which way is open? |
| 🤖 | `zipline.go.tricky~2.m4a` | Hmm! Two ways to go... but only one gets there! |
| 🤖 | `zipline.go.hint.m4a` | Put your finger on the light... and draw! |
| 🤖 | `zipline.go.hint~2.m4a` | Take your time! Where can the line go? |
| 🤖 | `zipline.go.bump.m4a` | Boing! Bouncy! Hmm, try another way! |
| 🤖 | `zipline.go.bump~2.m4a` | Oops, boing! Can you go around it? |
| 🤖 | `zipline.go.back.m4a` | Boing! This way is closed. Go back... and try the other one! |
| 🤖 | `zipline.go.back~2.m4a` | Hmm, no way through! Is there another way? |
| 🤖 | `zipline.go.glow.m4a` | See the little stars? Follow them! |
| 🤖 | `zipline.go.glow~2.m4a` | Ooh, little stars! They know the way! |
| 🤖 | `zipline.go.show.m4a` | Look! Zip can go this way! |
| 🤖 | `zipline.go.show~2.m4a` | Watch the hand... and then you try! |
| 🤖 | `zipline.go.auto.m4a` | Zip can help! Here comes more rope! |
| 🤖 | `zipline.go.auto~2.m4a` | A little more rope... there! Now you! |
| 🤖 | `zipline.go.ride.m4a` | It works! Wheee! |
| 🤖 | `zipline.go.ride~2.m4a` | Hold on tight! Zzzzip! |
| 🤖 | `zipline.go.ride~3.m4a` | What a line! Here goes Zip! |
| 🤖 | `zipline.go.loop.m4a` | Whoa! Upside down! |
| 🤖 | `zipline.go.loop~2.m4a` | Loop-the-loop! Hee hee! |
| 🤖 | `zipline.go.teddy.m4a` | Hop on, little teddy! |
| 🤖 | `zipline.go.teddy~2.m4a` | Come along, teddy! Hold on! |
| 🤖 | `zipline.go.teddy~3.m4a` | Hello, teddy! Want a ride home? |
| 🤖 | `zipline.go.done.m4a` | You kept looking, and you found the way! |
| 🤖 | `zipline.go.done~2.m4a` | You did it, {name}! Teddy is home! |
| 🤖 | `zipline.go.done~3.m4a` | What good thinking! Teddy is safe! |
| 🤖 | `zipline.loop.intro.m4a` | One last ride, for everybody! Draw a silly, loopy line! |
| 🤖 | `zipline.loop.hint.m4a` | Round and round! Draw a great big loop! |
| 🤖 | `zipline.loop.hint~2.m4a` | Any line you like! Up, down, all around! |
| 🤖 | `zipline.loop.done.m4a` | What a silly ride! Now everybody is dizzy! |
| 🤖 | `zipline.loop.done~2.m4a` | Wheee! Your line was the silliest, {name}! |

## Test kitchen

| Voice | File name | Words |
|---|---|---|
| 🤖 | `test.dragTomato.m4a` | Put the tomatoes on the plate! |
| 🤖 | `test.tomato.m4a` | Tomato! |
| 🤖 | `test.allDone.m4a` | Three tomatoes! You did it, {name}! |
