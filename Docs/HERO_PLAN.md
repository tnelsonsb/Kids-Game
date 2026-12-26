# Theo’s Game: superhero world plan

Dec 25, 2026 · @Tim

Four new kid heroes, the **Whoosh Squad**, get their own eighth world with four games: swing between rooftops, chase a silly gang, fly to the rescue, and lift heavy things. Bear isn’t in this world. Build a small test first with one hero swinging, because the new characters and the swing are the two biggest unknowns.

## The heroes and the bad guys

Each hero leads one game and has one power, one main color and one shape, so a three-year-old can tell them apart at a glance.

| Hero | Power | Look | Personality |
| --- | --- | --- | --- |
| **Zip** | Swings on a stretchy rope | Teal suit, big round goggles, a rope reel on his belt | Brave, says yes to everything, gets a bit dizzy |
| **Scoot** | Super fast on roller skates | Raspberry pink suit, round helmet, a bubble blower | Giggly, can never quite stop in time |
| **Kite** | Flies | Sunny yellow suit, striped kite wings, a long ribbon tail | Calm and kind, talks to clouds |
| **Tug** | Super strong | Tangerine suit, short and round, giant soft mitts | Gentle, careful with tiny things |

They are kids with big heads, short legs and friendly open faces, in the same smooth toy style as the rest of the game. Theo picks the color of the cape at the start of each game, or of the wings for Kite. The other three heroes turn up to cheer at the end.

**The Giggle Gang** are the bad guys: three round moles in striped sleeping caps who pop out of manholes and run off with silly things, like a birthday cake, a ball and one sock. They need one 3D model in three colors.

**How bad guys fit “nothing is ever wrong”:** the moles are cheeky, never scary. Nobody hits, shoots or gets hurt. Scoot catches them in big floating bubbles, a mole that gets away pops up again closer, and every chase ends with the things given back and everyone sharing the cake. That also keeps the “no violence” answer in `KIDS_CATEGORY.md` true.

**Steer clear of:** webs, spiders, bats, a sky signal, a big letter or shield on the chest, a famous color combination, and any real hero’s name, catchphrase or music.

**Names:** a quick web search found nothing called the Whoosh Squad, but that isn’t a trademark check. Do one before any name goes in the store listing. The word “superhero” looks fine to use: the US trademark office [canceled the Marvel and DC registrations for “Super Hero”](https://www.womblebonddickinson.com/us/insights/alerts/its-bird-its-plane-its-public-domain-uspto-cancels-marvel-and-dc-comics-trademarks) in September 2024.

## The four games

Each game is a recipe with four or five steps and four stickers, like Bear City. All of them work with one finger, and a plain tap is always enough.

### 1. Zip: Rooftop Swing

**Learns:** timing, cause and effect, high and low.

1. **Suit up:** drag the goggles, cape and rope reel onto Zip, then pick a cape color.
2. **Swing:** tap, and the rope shoots out and carries him to the next roof. Six swings.
3. **Catch stars:** hold for a bigger, higher swing through a row of stars.
4. **Rescue:** swing past three balloons and bring down the teddies tied to them.
5. **Light the city:** the last swing lands on the tallest tower at sunset. Tap the buildings and their windows light up.

- **Silly moment:** Zip lands on a striped awning, and it boings him back up.
- **Done when:** Theo swings across the city without help and wants to go again.

### 2. Scoot: Catch the Giggle Gang

**Learns:** looking, counting to 3, giving back.

1. **Ring, ring:** the hero phone hops up and down. Tap it: someone took the birthday cake!
2. **Chase:** Scoot skates by herself. Tap to hop over puddles and cones. The moles stay just ahead and look back, laughing.
3. **Peekaboo:** moles pop up from three manholes. Tap one and Scoot blows a bubble around it. Each catch is counted.
4. **Give it back:** drag the cake, the ball and the sock to their owners.
5. **Party:** the moles say sorry, and everyone eats cake.

- **Silly moment:** one mole pops up wearing the missing sock as a hat.
- **Done when:** he laughs at the moles and isn’t worried by them.

### 3. Kite: Fly to the Rescue

**Learns:** up and down, helping, weather.

1. **Take off:** hold the button while Kite crouches, let go, and whoosh.
2. **Fly:** she follows the finger up and down through clouds and stars, ribbon tail waving.
3. **Catch:** ducklings float down under little umbrellas. Fly near and they land on her wings.
4. **Rain cloud:** push a cloud over a thirsty garden, then tap it to make it rain.
5. **Home:** land softly by the pond, and the ducklings hop off to their mother.

- **Silly moment:** a duckling ends up wearing Kite’s mask.
- **Done when:** it feels different from the Airport, and stays smooth.

### 4. Tug: Super Strong

**Learns:** heavy and light, counting to 5, waiting.

1. **Lift:** a bus is stuck in a puddle. Hold the button and Tug lifts it over his head.
2. **Clear the road:** drag a fallen tree, a rock and a giant pumpkin out of the way.
3. **Stop the donut:** the giant donut from the bakery roof rolls down the hill. Tap to push it back, a little more each time.
4. **Hold the bridge:** hold the button while five ducks waddle across, counted aloud. If he lets go, the ducks just wait.

- **Silly moment:** after all that, Tug can’t open a jam jar. A tiny duck does it.
- **Done when:** he holds the bridge for all five ducks.

**Later ideas:** a team game where all four heroes help on one big rescue, picking any hero for any game, a hero car in the Garage, and “design your own hero” in the Art Studio.

## How the swing works

![Diagram: One tap always carries Zip to the next roof (One swing, from roof to roof)](images/chart-09b0a4acd1dba4bc.png)

*The text below describes the image above and may be incomplete or inexact.*

+ Glowing hook · The rope finds it by itself
+ 1\. Tap anywhere · Zip waits as long as Theo likes
+ 2\. Swing · Hold to go higher, for the stars
+ 3\. Land and cheer · Every swing gets there
+ Bouncy awning: some swings boing here first

The swing follows a drawn curve instead of real physics. That makes it impossible to fall, easy to tune, and light on the iPad 8. The city slides past while Zip stays near the middle, the same trick the train and the plane use.

## What exists and what’s new

This was checked against the `Kids-Game` code on Dec 25, 2026. Use a new `core/hero` engine built on the same pattern as `core/city`, so the city games stay untouched.

| Part | What already exists | What’s new |
| --- | --- | --- |
| World and hub | `registerWorld`, `HubScene`, “coming soon” tiles | `hero` entry, home tile, rooftop backdrop |
| Playing a game without Bear | `ActivityScene` runs the steps, hints and stickers, and doesn’t need Bear | Nothing |
| The heroes | Chef is a 3D person made of simple pieces; Bear’s springs and bending arms | One shared hero body, four outfits, and new poses |
| Suit up | `ReadyStep`, which puts a helmet on Bear | The same idea for a hero’s gear |
| Remembering the colors he picks | `SaveData.setCount` can store a number | One saved color for each hero |
| Swinging | The crane’s hook and cable; following a curve in `SledStep` | Swing step and rope |
| City going past | `Street` and `Flyby` | Rooftops, awnings, glowing hooks |
| Chasing | Tap-to-hop cars in `SirenStep` | Chase step, mole model, manholes, bubbles |
| Flying | `FlyStep`: height follows the finger, with help after two missed stars | A version that carries a hero, because today’s is written for the plane |
| Lifting and holding | `HoldButton`, the ducks from the police car | Lift step and bridge step |
| Giving things back | `SortStep`, `makeDraggable`, `DropZone` magnets | New pictures only |

### One body, four heroes

Build **one** hero body with one set of moves: stand, wave, cheer, hang, skate, fly and lift. Each hero is that body with its own colors, hair, gear and proportions. Tug is wider and shorter, for example. A new move then works for everyone, and a fifth hero later is mostly an outfit.

### Three things to watch

- **The heroes are the biggest job.** Bear’s model took the first phase of the 3D upgrade, and these need more moves than he has. Get Zip right and approved before making the other three.
- **Eight worlds don’t fit the home screen as it is.** Two rows of four put the lower-left tile on top of Chef and push the lower-right one about 20 px past the edge. Make the tiles a little smaller, and move Chef and the sticker book.
- **Speed on the iPad 8.** Keep 55 to 60 frames per second and stay under 72 MB of model photos. Load only the hero who leads the game. For the cheering at the end, use photos of the other three.

**Each new object still needs** a flat drawing and a 3D model under the same picture key. The heroes also go into the loading rehearsal, or the iPad stalls the first time one appears.

## Voice lines

Plan on about 200 clips: roughly Bear City’s 184, plus the heroes’ names and hellos. Record them by mid-January, before the ElevenLabs month ends around January 23. That means the words need your OK before most of the games are built, as with Bear City.

| Where | Starter lines |
| --- | --- |
| World | “Superheroes!” · “The Whoosh Squad needs a helper! Is that you, {name}?” |
| Heroes | “This is Zip! He swings!” · “This is Scoot! She is so fast!” · “This is Kite! She can fly!” · “This is Tug! He is super strong!” |
| Suit up | “Cape on! Whoosh!” · “Which color cape today?” |
| Rooftop Swing | “Tap... and swing!” · “Wheee! All the way over!” · “Boing! What a bouncy landing!” · “Look, {name}! You lit up the whole city!” |
| Giggle Gang | “Ring, ring! Someone took the birthday cake!” · “After those moles!” · “Pop! A mole in a bubble!” · “Is that... a sock on your head?” |
| Fly to the Rescue | “Hold... hold... and whoosh!” · “Got you, little duck!” · “Push the cloud... over the thirsty flowers!” |
| Super Strong | “Up goes the bus! Tug is so strong!” · “Hold the bridge... here come the ducks!” · “Oh no! The jam jar is stuck!” |

**Already recorded:** counting, colors, sticker cheers and “Tap the green check!” The narrator does all the talking, as in the other worlds, so the heroes don’t need voices of their own.

**New sounds:** rope zip, skates, bubble, phone ring, cape flap. **New music:** one bouncy hero tune, made in code like the others.

## Build phases

Work on a branch called `hero`, made from `main`. Bear City is already merged there, although `CLAUDE.md` still says it isn’t. Every push to `main` publishes the website, so merge only finished work, and stop for your OK after each phase.

| Phase | What gets built | Check before moving on |
| --- | --- | --- |
| 1. Hero drawings | Pictures of all four heroes and a mole, side by side | You and Theo like them, and none looks like a real hero |
| 2. Zip and the swing | Zip in 3D on a hidden test screen, with plain block buildings, tap and hold to swing | Theo gets it without help and asks for more; 55 to 60 frames per second |
| 3. Words and voice | All the lines for four games, approved, then recorded | You read the words first, then listen to every clip |
| 4. World and Rooftop Swing | Engine, home tile, hub, home screen layout, the full first game | He plays a whole round alone; the other three show as coming soon |
| 5. Scoot and the Giggle Gang | Second hero and game | The moles are funny, not scary |
| 6. Kite | Third hero and game | It feels different from the Airport |
| 7. Tug | Fourth hero and game | He holds the bridge for all five ducks |
| 8. Release | Stickers, store text, screenshots, `KIDS_CATEGORY.md` check | Full play-through in airplane mode |

If Phase 2 runs long, do Phase 3 first so the recording deadline is safe. If the swing isn’t fun, change it or lead with Scoot.

## Decisions to make

**Decided:**

- **Names:** the Whoosh Squad, with Zip, Scoot, Kite and Tug.
- **Heroes:** kids, not animals or robots. Bear isn’t in this world.

**Still open:**

- [ ] **Bad guys:** are moles right, or would Theo like another animal better? Settle this before Phase 1, because the mole gets drawn there.
- [ ] **What comes first?** The update to the older games (pouring ingredients, moving stickers, voice lines that don’t cut off) was next in line after Bear City. Recommended: do Phases 1 and 2 now, record the lines for both by mid-January, then choose.
- [ ] **Bear City on the iPad:** its notes say most of it hasn’t been tested there. Recommended: play it on the iPad before Phase 4, because the hero engine copies its pattern.

## First prompt for Claude Code

Export this doc as Markdown, save it as `Docs/HERO_PLAN.md` in the project, then paste:

```text
Read CLAUDE.md and Docs/HERO_PLAN.md. Create a branch called hero from main.
Don't push anything to main.

Do Phase 1 only (the hero drawings):
1. Draw the four heroes (Zip, Scoot, Kite, Tug) and one Giggle Gang mole as
   simple 3D models in the game's smooth toy style. Follow the looks in the plan.
   Bear is not in this world.
2. Use one shared body for the four heroes, with different colors, hair, gear
   and proportions. Look at how scripts/models/chef.ts builds a person.
3. They must be original: follow the "Steer clear of" list in the plan.
4. Give me one picture with all five standing side by side, and one of each
   hero doing their power. Show two options for Zip.
5. Don't build any game or change any existing game yet.
6. Tell me in plain language what you made and how hard it will be to animate.

Then stop for my OK before Phase 2.
```
