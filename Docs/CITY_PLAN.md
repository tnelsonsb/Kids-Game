# Theo’s Game: Bear City implementation plan

Dec 23, 2026 · @Tim

## The plan in brief

Train Yard, Garbage Truck, Fire Rescue and Airport become **Bear City**, the seventh world on the home screen. This plan was checked against the `Kids-Game` code on Dec 23, 2026.

- **Starting point:** 3D is on in every game and menu, and was merged into `main` on Dec 22. There are six worlds, 26 games and 1,153 recorded voice clips.
- **How it’s built:** one new `core/city` engine that plays four recipes, the same pattern as the Farm and Winter worlds.
- **Build order:** launch sound, City world plus Garbage Truck, voice batch, Fire Rescue, Train Yard, Airport, then icon and polish.
- **Launch sound is a small job.** The iPad app already allows sound without a tap. Only the game’s own wait-for-a-tap code is in the way.
- **Same rules as every game:** no reading, one finger, nothing is ever wrong, fully offline, and smooth on the iPad 8.

## City world and engine

Bear City uses the standard mini-hub: a 3D town backdrop with four bouncing game tiles. The hub, loader, sticker book and home screen pick up a new world by themselves, so this costs little. A tappable toy town can come later.

| Part | What already exists | What’s new |
| --- | --- | --- |
| World and hub | `registerWorld`, `HubScene`, “coming soon” tiles with cones | `city` entry, `ui.world-city` tile, town backdrop |
| Engine | `ActivityScene` runs steps, hints, stickers and the finale | `CityScene`, `CityRecipe`, step list |
| Driving under a finger | `RoadVehicle`, `RollStep`, the farm’s `TillStep` | One shared drive step with stops along the way |
| Hold to lift or tip | `HoldButton`, `DumpTruck`, `DumpStep` | Bin lift arm, raising ladder |
| Pulling things behind | The tractor’s hitched trailer | Several train cars in a row |
| Loading and counting | `LoadStep`, `common.count.1` to `5` | Cargo and passengers |
| Drag to the right place | `makeDraggable`, `DropZone` magnets | Sort step, size-matching step |
| Flying | Scrolling scenery in `DriveStep` | Fly step with height control |

**Every new object needs two things under the same picture key:** a flat drawing in `art/flat/<group>/`, which sets its size and is the 2D fallback, and a 3D model from `scripts/models/`. Tiles, stickers and step icons also need `npm run make-pictures`.

**Speed limits:** hold 55 to 60 frames per second on the iPad 8, and stay under the 72 MB of model photos the heaviest kitchen game uses now. Prefer photos to live models, and use the small Bear in cabs.

## The four games

Each game is a recipe with four or five steps and four stickers. Bear acts but never talks; the narrator does the speaking, as in every other game.

### Garbage Truck

**Learns:** sorting, cause and effect, counting to 3.

1. **Collect:** slide a finger to drive down the street. At each of three houses, hold the big button and the arm tips the bin in. Each bin is counted.
2. **Crush:** pull the lever and the load squishes into the truck.
3. **Tip out:** hold the button at the recycling center, and the bed tips.
4. **Sort:** drag six items into two bins, one for paper and one for bottles and cans. Each bin has its own color and picture.

- **Reuses:** the dump truck’s tipping bed, `HoldButton`, garage houses and trees, and the beep, lift, churn and clunk sounds.
- **New 3D:** garbage truck with arm, street bin, two sorting bins, six items, recycling center.
- **Silly moment:** the wrong bin burps and gently hands the item back.
- **Done when:** Theo finishes a round without help.

### Fire Rescue

**Learns:** up and down, high and low, helping.

The Garage already has a game where he builds a fire truck and taps to spray a campfire. This one is about using the truck.

1. **Get ready:** put Bear’s helmet on him, then drag the hose and ladder onto the truck.
2. **Drive:** tap for the siren on the way.
3. **Rescue:** drag to raise the ladder, first to a kitten on a low branch, then to a kite up high.
4. **Spray:** aim the water with a finger at three small campfires until they puff out.

- **Reuses:** the finished 3D fire truck, siren, spray and splash sounds, campfire, trees and Bear’s hat system.
- **New 3D:** a ladder that lifts and extends, helmet, kitten, kite, fire station.
- **Silly moment:** the last splash lands on Bear, and he giggles and shakes.
- **Keep it gentle:** fires stay on the grass, never near a house, matching the rule already used in the Garage.
- **Skip for now:** a coat and boots for Bear. Hats work today, but clothes would be new modeling on Bear himself.
- **Done when:** both rescues work, and nothing scares him.

### Train Yard

**Learns:** first and last, counting to 5, colors.

1. **Hitch:** drag three colored cars behind the engine. They click on with a clunk.
2. **Load:** drag or tap animals and cargo aboard, counted aloud.
3. **Ride:** slide to drive over a bridge and through a tunnel. Tap for the whistle.
4. **Arrive:** tap each car, and its passenger hops off at the station.

- **Reuses:** the tractor’s hitching and loading, plus the farm’s animals and their voices.
- **New 3D:** engine, train car in several colors, track, bridge, tunnel, station.
- **New sounds:** whistle, chug.
- **Silly moment:** the chicken comes out of the tunnel sitting on the roof.
- **Later:** a pattern round, where he adds the next car to red, blue, red.
- **Check early:** the animals live in the farm’s model file (3.6 MB). Measure memory before loading all of it here.
- **Done when:** the spoken count always matches what’s on the train.

### Airport

**Learns:** small, medium and big; the order of steps.

1. **Bags:** match three bags to the small, medium and big spots on the cart.
2. **Board:** tap each passenger, and they hop up the stairs.
3. **Take off:** slide along the runway, and the plane lifts by itself at the end.
4. **Fly:** drag up and down through puffy clouds, and catch stars.
5. **Land:** the plane always lands softly, wherever he left it.

- **Reuses:** driving under a finger, scrolling scenery, animals and the star art.
- **New 3D:** plane, bag cart, three bags, stairs, control tower, runway, clouds.
- **New sounds:** jet, seat-belt ding.
- **Silly moment:** one suitcase quacks.
- **Done when:** flying stays smooth on the iPad 8.

Airport comes last because the fly step is the only movement the game doesn’t have yet.

## Voice lines

Plan on about 160 new clips, roughly 40 per game, which is in line with the existing vehicle and construction games. At the list price in the project’s voice script and the current average line length, that’s well under $1.

Record all four games’ lines while the subscription is active, even for games not built yet. ElevenLabs says audio made on a paid plan [can be used commercially indefinitely](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform); audio made outside one can’t.

**Already recorded, so don’t buy again:** numbers 1 to 10, colors, animal sounds, sticker cheers, “All done? Tap the green check!” and the home screen hello.

**Starter lines, in the game’s style:**

| Where | Lines |
| --- | --- |
| City | “The city!” · “Beep, beep! Welcome to Bear City!” · “Who needs our help today? Tap a picture!” |
| Garbage Truck | “Trash day! Here comes the garbage truck!” · “Hold the button... up goes the bin!” · “Pull the lever... squish!” · “Where does this one go?” · “Burp! Oh, excuse me! Try the other one!” |
| Fire Rescue | “Ding, ding, ding! Someone needs help!” · “Helmet on, Bear!” · “Slide your finger... up, up, up goes the ladder!” · “You saved the kitty!” · “Splash! Bear is all wet!” |
| Train Yard | “All aboard! Let’s build a train!” · “This car goes first!” · “And this one is last!” · “Choo, choo! Tap for the whistle!” · “Is that... a chicken on the roof?” |
| Airport | “Welcome to the airport!” · “Find the big bag!” · “Now the little bag!” · “Ready for takeoff? Here we go!” · “Up and down... through the clouds!” · “Quack? Did that bag just quack?” |

Each step also needs an intro, two hints and two cheers.

**Workflow, using the tools already in the project:**

1. Write each game’s lines in its `voice.ts`, and the shared city lines in `manifests/voiceLines.ts`.
2. Read them through and approve them before spending anything.
3. Run `npm run make-voice -- --dry-run` to see the clip count and credits.
4. Run `npm run make-voice`, then `npm run make-voice -- --check`.
5. Listen to the results, and redo any odd ones with `--only <id>`.
6. Run `npm run voice-list` to refresh the list.

Before the games exist, add the city voice files without registering the games, and confirm that the voice script finds them.

## Quality-of-life updates

### Sound at launch

In the iPad app, title music fades in and the narrator says hello with no tap. The website keeps the first tap, because Safari requires it.

**What’s true today:** Capacitor, which wraps the game as an app, already turns off the tap requirement. The game still waits because `main.ts` only starts audio from `installFirstTapUnlock`, and `HomeScene` holds the hello until a tap when audio isn’t running.

**The change:**

1. In the app only, start audio right after the saved settings load. Put it in `platform/`, behind the existing `Capacitor.isNativePlatform()` check.
2. In `HomeScene`, wait briefly for audio to be running, then say `home.hello`. If it isn’t running after about a second, fall back to today’s tap.
3. Keep the tap listener. iPads can lock audio again after a call or Siri.

**Watch for:** a [WebKit bug report](https://bugs.webkit.org/show_bug.cgi?id=240646) describes no sound after an app is suspended and reopened, even though audio reports it is running. Test that case, and rebuild the audio on return if it happens.

**Silent mode:** the game deliberately plays even when the iPad is muted. Change that for launch only: stay quiet on a muted iPad until his first tap, then allow sound as it does today.

### New app icon

The current icon is still the flat 2D drawing of a pizza, a crane and a fire truck.

**Recommended design:** Bear’s 3D face, large and centered, peeking over the front of the red fire truck, on a plain sky-blue background. Both models already exist. Render two alternates beside it: Bear in his hard hat, and Bear in a train window.

- Add the icon scene to `scripts/pictures/`, which already renders the 3D menu tiles.
- Change `make-icons.mjs` to read that render instead of `art/icon.svg`. It then updates the app icon, website icons and launch screen together.
- Keep it a square 1024 × 1024 PNG with no transparency, text or rounded corners. [Apple rounds the corners and favors simple shapes](https://developer.apple.com/design/human-interface-guidelines/app-icons.md).
- A flat PNG is accepted. Apple’s layered format needs its Icon Composer tool on a Mac, so skip it for now.
- Check it on the iPad in default, dark and tinted modes.

### Home screen with seven worlds

Today’s layout code would put seven tiles in rows of 3, 3 and 1, and shrink each from about 368 to 294 stage pixels. Use rows of 4 and 3 instead, so no tile sits alone. Then check for overlap with Chef and the sticker book, on iPad and iPhone.

### Smaller fixes found in the code

- **Old name:** the website still installs as “Kids Kitchen”. Change it to “Theo’s Game” in `index.html` and `vite.config.ts`.
- **Store description:** `APP_STORE.md` describes only the Kitchen, Garage and Building Site. Add Farm, Art Studio, Winter and Bear City.
- **Screenshots:** the home screenshot shows six worlds and needs retaking.
- **Later:** picking up a half-finished game after the app closes. Only stickers and counters are saved now, so this touches every engine.

## Build phases

Do all of this on a new branch called `city`. Every push to `main` publishes the public website, so merge only finished work. Stop for your OK after each phase, as with the 3D upgrade.

| Phase | What gets built | Check before moving on |
| --- | --- | --- |
| 1. Sound at launch | Music and hello with no tap, in the app | On a TestFlight build: cold start, after 5 minutes in the background, and in airplane mode; the website still works with a tap |
| 2. City world and Garbage Truck | Engine, hub, home tile and first game; the other three show as coming soon | Theo plays a full round alone; 55 to 60 frames per second on the iPad 8 |
| 3. Voice batch | Lines for the city and the other three games | You approve the words first, then listen to every clip |
| 4. Fire Rescue | Second game | It feels different from the Garage fire truck |
| 5. Train Yard | Third game | Counting is right for every load; memory stays under the limit |
| 6. Airport | Fourth game | Flying stays smooth on the iPad 8 |
| 7. Icon and release | Icon, launch screen, home layout, name fixes, store text, screenshots | Full play-through of all seven worlds in airplane mode |

Finish Phase 3 by mid-January, before the ElevenLabs subscription ends. If Phase 2 runs long, do Phase 3 first. Phase 1 can go out by itself as a quick update.

## Decisions to make

**Decided:**

- **Silent mode:** on a muted iPad, the game stays quiet at launch. Sound can play after his first tap.
- **Voice timing:** the ElevenLabs subscription runs until about late January 2027, so the voice batch stays in Phase 3. Finish it by mid-January.

**Still open:**

- [ ] **Name:** Bear City is a working title. Settle it before recording the city lines.
- [ ] **Release:** one update with all four games, or one game at a time? Recommended: launch sound now, then the city with all four.

## First prompt for Claude Code

Export this doc as Markdown, save it as `Docs/CITY_PLAN.md` in the project, then paste:

```text
Read CLAUDE.md and Docs/CITY_PLAN.md. Create a branch called city from main.
Don't push anything to main.

Do Phase 1 only (sound at launch):
1. In the iPad app only, start audio after the settings load, without a tap.
   Keep platform code in platform/ or services/.
2. Make HomeScene wait briefly for audio, then say home.hello, and fall back to
   today's first tap if audio isn't running.
3. Keep the website's behavior and the existing tap listener unchanged.
4. On a muted iPad, stay quiet at launch, then allow sound after the first tap.
5. Handle coming back from the background with no sound.
6. Run the type check, tell me in plain language what changed, and give me the
   steps to test it on the iPad through TestFlight.

Then stop for my OK before Phase 2.
```
