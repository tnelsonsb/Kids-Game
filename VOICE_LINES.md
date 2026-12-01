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

Lines without your own recording use the generated "teacher" voice (`npm run make-voice`).
🎙 = your recording, 🤖 = generated voice, blank = device's built-in voice.

Recorded by you so far: **0** of 355.
(Refresh this list with `npm run voice-list`.)

## Shared (every activity)

| Voice | File name | Words |
|---|---|---|
| 🤖 | `common.breakTime.m4a` | Time for a little rest now. You did so much cooking today, {name}! |
| 🤖 | `common.sleepy.m4a` | Shhh... Chef is sleeping. |
| 🤖 | `home.hello.m4a` | Hi, friend! Where should we play today, {name}? |
| 🤖 | `home.hello~2.m4a` | Hello, {name}! Where should we go today? |
| 🤖 | `home.pick.m4a` | Tap a picture... to pick a place to play! |
| 🤖 | `home.pick~2.m4a` | Where should we go? Tap a picture! |
| 🤖 | `world.kitchen.m4a` | The kitchen! |
| 🤖 | `world.garage.m4a` | The garage! |
| 🤖 | `garage.hello.m4a` | Vroom, vroom! Welcome to the garage! |
| 🤖 | `garage.hello~2.m4a` | Beep, beep! Welcome to the garage, {name}! |
| 🤖 | `garage.pick.m4a` | Which one should we build? Tap a picture! |
| 🤖 | `garage.pick~2.m4a` | Tap a truck... or a car! |
| 🤖 | `garage.soon.m4a` | Ooh, that one is almost ready... come back soon! |
| 🤖 | `garage.soon~2.m4a` | Beep, beep! We are still building that one! |
| 🤖 | `garage.soon~3.m4a` | Not yet... the garage is getting ready! |
| 🤖 | `hub.hello.m4a` | Hi, friend! What should we make today, {name}? |
| 🤖 | `hub.pick.m4a` | Tap a picture... to start cooking! |
| 🤖 | `hub.pick~2.m4a` | Which one should we make? Tap a picture! |
| 🤖 | `hub.stickers.m4a` | Ooh, look at all your stickers! |
| 🤖 | `chef.hello.m4a` | Hi, friend! I'm Chef! Let's cook! |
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

## Cupcake

| Voice | File name | Words |
|---|---|---|
| 🤖 | `cupcake.name.m4a` | Cupcake! |
| 🤖 | `cupcake.intro.m4a` | Let's bake some cupcakes! |
| 🤖 | `cupcake.mix.intro.m4a` | Let's stir the batter... round and round! |
| 🤖 | `cupcake.mix.hint.m4a` | Stir, stir, stir with the spoon! |
| 🤖 | `cupcake.mix.hint~2.m4a` | Round and round... stir the batter! |
| 🤖 | `cupcake.mix.hint~3.m4a` | Use your finger... to stir with the spoon! |
| 🤖 | `cupcake.mix.done.m4a` | Ooh, nice and smooth! |
| 🤖 | `cupcake.mix.done~2.m4a` | Great stirring! |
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
| 🤖 | `cupcake.sprinkles.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `cupcake.sprinkles.done.m4a` | Wow! Rainbow sprinkles! |
| 🤖 | `cupcake.sprinkles.done~2.m4a` | So many sprinkles! |
| 🤖 | `cupcake.sprinkles.done~3.m4a` | Sparkly sprinkles! Great job! |
| 🤖 | `cupcake.treats.intro.m4a` | Let's add some treats on top! |
| 🤖 | `cupcake.treats.hint.m4a` | Put a treat... on a cupcake! |
| 🤖 | `cupcake.treats.hint~2.m4a` | Pick a treat... and put it on top! |
| 🤖 | `cupcake.treats.hint~3.m4a` | Drag a treat... onto a cupcake! |
| 🤖 | `cupcake.treats.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `cupcake.treats.done.m4a` | Wow! What yummy cupcakes! |
| 🤖 | `cupcake.treats.done~2.m4a` | What fancy cupcakes! |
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
| 🤖 | `cupcake.sticker.m4a` | You got a sticker! |
| 🤖 | `cupcake.sticker~2.m4a` | A sticker for you! |
| 🤖 | `cupcake.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `cupcake.again.m4a` | Should we bake more cupcakes? |
| 🤖 | `cupcake.again~2.m4a` | Want to bake more cupcakes? |
| 🤖 | `cupcake.again~3.m4a` | Should we make more cupcakes? |

## Fire truck

| Voice | File name | Words |
|---|---|---|
| 🤖 | `firetruck.name.m4a` | Fire truck! |
| 🤖 | `firetruck.intro.m4a` | Let's build a fire truck! |
| 🤖 | `firetruck.build.intro.m4a` | Put the parts... on the fire truck! |
| 🤖 | `firetruck.build.hint.m4a` | Drag the part... onto the truck! |
| 🤖 | `firetruck.build.hint~2.m4a` | Where does it go? Put it on the truck! |
| 🤖 | `firetruck.build.done.m4a` | Ta-da! We built a fire truck! |
| 🤖 | `firetruck.build.done~2.m4a` | Look! A fire truck! |
| 🤖 | `firetruck.part.body.m4a` | The truck! |
| 🤖 | `firetruck.part.wheel.m4a` | A wheel! |
| 🤖 | `firetruck.part.wheel~2.m4a` | Round and round! |
| 🤖 | `firetruck.part.ladder.m4a` | The ladder! |
| 🤖 | `firetruck.paint.intro.m4a` | Let's paint the fire truck! Pick a color! |
| 🤖 | `firetruck.paint.hint.m4a` | Drag a paint can... onto the truck! |
| 🤖 | `firetruck.paint.hint~2.m4a` | Which color? Drag it onto the truck! |
| 🤖 | `firetruck.paint.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `firetruck.paint.done.m4a` | What a beautiful truck! |
| 🤖 | `firetruck.paint.done~2.m4a` | Ooh, so shiny! |
| 🤖 | `firetruck.paint.red.m4a` | Red! |
| 🤖 | `firetruck.paint.orange.m4a` | Orange! |
| 🤖 | `firetruck.paint.yellow.m4a` | Yellow! |
| 🤖 | `firetruck.paint.green.m4a` | Green! |
| 🤖 | `firetruck.paint.blue.m4a` | Blue! |
| 🤖 | `firetruck.paint.purple.m4a` | Purple! |
| 🤖 | `firetruck.paint.pink.m4a` | Pink! |
| 🤖 | `firetruck.paint.white.m4a` | White! |
| 🤖 | `firetruck.acc.intro.m4a` | Now let's add some fun things! |
| 🤖 | `firetruck.acc.hint.m4a` | Put a sticker... on the truck! |
| 🤖 | `firetruck.acc.hint~2.m4a` | Drag something fun... onto the truck! |
| 🤖 | `firetruck.acc.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `firetruck.acc.done.m4a` | What a cool fire truck! |
| 🤖 | `firetruck.acc.done~2.m4a` | So fancy! |
| 🤖 | `firetruck.acc.star.m4a` | Star! |
| 🤖 | `firetruck.acc.heart.m4a` | Heart! |
| 🤖 | `firetruck.acc.flame.m4a` | Flames! |
| 🤖 | `firetruck.acc.bolt.m4a` | Lightning! |
| 🤖 | `firetruck.acc.smiley.m4a` | Smiley face! |
| 🤖 | `firetruck.acc.flag.m4a` | Flag! |
| 🤖 | `firetruck.acc.horn.m4a` | Horn! |
| 🤖 | `firetruck.acc.light.m4a` | Light! |
| 🤖 | `firetruck.drive.intro.m4a` | Bear wants to drive! Hop in, Bear! |
| 🤖 | `firetruck.drive.intro~2.m4a` | Here comes Bear! Let's go! |
| 🤖 | `firetruck.drive.hint.m4a` | Tap the truck... for the siren! |
| 🤖 | `firetruck.drive.hint~2.m4a` | Wee-woo! Tap the truck! |
| 🤖 | `firetruck.drive.special.m4a` | Oh! A little fire! Tap to spray the water! |
| 🤖 | `firetruck.drive.special~2.m4a` | Quick! Tap to spray the fire! |
| 🤖 | `firetruck.drive.cheer.m4a` | You did it! The fire is out! |
| 🤖 | `firetruck.drive.cheer~2.m4a` | Splash! The fire is all gone! Thank you, {name}! |
| 🤖 | `firetruck.sticker.m4a` | You got a sticker! |
| 🤖 | `firetruck.sticker~2.m4a` | A sticker for you! |
| 🤖 | `firetruck.again.m4a` | Should we build another fire truck? |
| 🤖 | `firetruck.again~2.m4a` | Want to build one more? |

## Pizza

| Voice | File name | Words |
|---|---|---|
| 🤖 | `pizza.name.m4a` | Pizza! |
| 🤖 | `pizza.intro.m4a` | Let's make a pizza! |
| 🤖 | `pizza.dough.intro.m4a` | Let's rub the dough... to make it big! |
| 🤖 | `pizza.dough.hint.m4a` | Rub, rub, rub the dough! |
| 🤖 | `pizza.dough.hint~2.m4a` | Use your finger... rub the dough! |
| 🤖 | `pizza.dough.hint~3.m4a` | Rub it all around... to make it bigger! |
| 🤖 | `pizza.dough.done.m4a` | Wow! Look how big! |
| 🤖 | `pizza.dough.done~2.m4a` | Ooh, a big flat pizza! |
| 🤖 | `pizza.dough.done~3.m4a` | Nice and big! Great rubbing! |
| 🤖 | `pizza.sauce.intro.m4a` | Now... the red sauce! |
| 🤖 | `pizza.sauce.hint.m4a` | Swirl, swirl, swirl the sauce... all around! |
| 🤖 | `pizza.sauce.hint~2.m4a` | Paint the sauce... with your finger! |
| 🤖 | `pizza.sauce.hint~3.m4a` | Round and round... with the red sauce! |
| 🤖 | `pizza.sauce.done.m4a` | Ooh, yummy red sauce! |
| 🤖 | `pizza.sauce.done~2.m4a` | Look at all that sauce! |
| 🤖 | `pizza.sauce.done~3.m4a` | Saucy, saucy! Great job! |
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
| 🤖 | `pizza.toppings.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `pizza.toppings.done.m4a` | Wow! What a pizza! |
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
| 🤖 | `pizza.sticker.m4a` | You got a sticker! |
| 🤖 | `pizza.sticker~2.m4a` | A sticker for you! |
| 🤖 | `pizza.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `pizza.again.m4a` | Should we make another pizza? |
| 🤖 | `pizza.again~2.m4a` | Want to make another pizza? |
| 🤖 | `pizza.again~3.m4a` | Should we make one more pizza? |

## Rainbow pizza

| Voice | File name | Words |
|---|---|---|
| 🤖 | `rainbow.name.m4a` | Rainbow pizza! |
| 🤖 | `rainbow.intro.m4a` | Let's make a rainbow sparkle pizza! |
| 🤖 | `rainbow.dough.intro.m4a` | Let's rub the rainbow dough... to make it big! |
| 🤖 | `rainbow.dough.hint.m4a` | Rub, rub, rub the rainbow dough! |
| 🤖 | `rainbow.dough.hint~2.m4a` | Use your finger... rub the rainbow dough! |
| 🤖 | `rainbow.dough.hint~3.m4a` | Rub it all around... to make it bigger! |
| 🤖 | `rainbow.dough.done.m4a` | Ooh! A big rainbow pizza! |
| 🤖 | `rainbow.dough.done~2.m4a` | So big and so colorful! |
| 🤖 | `rainbow.dough.done~3.m4a` | Nice and big! Great rubbing! |
| 🤖 | `rainbow.sauce.intro.m4a` | Now... the pink unicorn sauce! |
| 🤖 | `rainbow.sauce.hint.m4a` | Swirl, swirl, swirl the unicorn sauce... all around! |
| 🤖 | `rainbow.sauce.hint~2.m4a` | Paint the unicorn sauce... with your finger! |
| 🤖 | `rainbow.sauce.hint~3.m4a` | Round and round... with the pink sauce! |
| 🤖 | `rainbow.sauce.done.m4a` | Ooh, sparkly unicorn sauce! |
| 🤖 | `rainbow.sauce.done~2.m4a` | Look at all that sparkle sauce! |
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
| 🤖 | `rainbow.toppings.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `rainbow.toppings.done.m4a` | Wow! What a magical pizza! |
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
| 🤖 | `rainbow.sticker~2.m4a` | A sparkly sticker for you! |
| 🤖 | `rainbow.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `rainbow.again.m4a` | Should we make another rainbow pizza? |
| 🤖 | `rainbow.again~2.m4a` | Want to make another rainbow pizza? |
| 🤖 | `rainbow.again~3.m4a` | Should we make more magic pizza? |

## Smoothie

| Voice | File name | Words |
|---|---|---|
| 🤖 | `smoothie.name.m4a` | Smoothie! |
| 🤖 | `smoothie.intro.m4a` | Let's make a smoothie! |
| 🤖 | `smoothie.fruits.intro.m4a` | Put some fruit... in the blender! |
| 🤖 | `smoothie.fruits.hint.m4a` | Drag a fruit... into the blender! |
| 🤖 | `smoothie.fruits.hint~2.m4a` | Pick a fruit... and put it in the blender! |
| 🤖 | `smoothie.fruits.hint~3.m4a` | Which fruit? Drag it... into the blender! |
| 🤖 | `smoothie.fruits.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `smoothie.fruits.done.m4a` | Ooh, yummy fruit! |
| 🤖 | `smoothie.fruits.done~2.m4a` | So much fruit! |
| 🤖 | `smoothie.fruits.done~3.m4a` | Fruity, fruity! Great job! |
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
| 🤖 | `smoothie.milk.done~2.m4a` | Glug, glug! Great pouring! |
| 🤖 | `smoothie.milk.done~3.m4a` | Nice and milky! |
| 🤖 | `smoothie.blend.intro.m4a` | Press the green button... to blend! |
| 🤖 | `smoothie.blend.hint.m4a` | Hold the button... whirr, whirr, whirr! |
| 🤖 | `smoothie.blend.hint~2.m4a` | Keep holding the button... whirr! |
| 🤖 | `smoothie.blend.hint~3.m4a` | Press and hold... the green button! |
| 🤖 | `smoothie.blend.done.m4a` | Wow! Look at that color! |
| 🤖 | `smoothie.blend.done~2.m4a` | Ooh! What a pretty color! |
| 🤖 | `smoothie.blend.done~3.m4a` | All blended up! Great job! |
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
| 🤖 | `smoothie.decorate.doneHint.m4a` | All done? Tap the green check! |
| 🤖 | `smoothie.decorate.done.m4a` | So fancy! |
| 🤖 | `smoothie.decorate.done~2.m4a` | So pretty! |
| 🤖 | `smoothie.decorate.done~3.m4a` | What a fancy smoothie! |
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
| 🤖 | `smoothie.sticker.m4a` | You got a sticker! |
| 🤖 | `smoothie.sticker~2.m4a` | A sticker for you! |
| 🤖 | `smoothie.sticker~3.m4a` | Look! A brand new sticker! |
| 🤖 | `smoothie.again.m4a` | Should we make another smoothie? |
| 🤖 | `smoothie.again~2.m4a` | Want to make another smoothie? |
| 🤖 | `smoothie.again~3.m4a` | Should we make one more smoothie? |

## Test kitchen

| Voice | File name | Words |
|---|---|---|
| 🤖 | `test.dragTomato.m4a` | Put the tomatoes on the plate! |
| 🤖 | `test.tomato.m4a` | Tomato! |
| 🤖 | `test.allDone.m4a` | Three tomatoes! You did it, {name}! |
