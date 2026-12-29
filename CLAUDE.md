# Kids Kitchen: notes for Claude



A toddler play-and-make game (ages 2–5): several WORLDS (the Kitchen with its foods, the

Garage car builder, more later) for iPad, built as an offline PWA, later wrapped

with Capacitor for the App Store (Kids Category). The owner is **not a professional

developer**: explain decisions in plain language, keep things organized, and work in

milestones that can be tested on the real iPad (an **iPad 8**, 2020: plan performance for it).



## Non-negotiables (from the owner's brief)

- **No reading required.** Kids never see text. Guidance = voice, animation, pointing hand.

- **One finger only.** No multi-touch gestures. Huge targets, magnet drop zones.

- **Nothing is ever wrong.** No fail states, lives, or rushing timers. Be generous.

- **Every touch gets feedback** (sound + animation; haptics where supported).

- **Idle hints**: after ~5 s of no touch, show the pointing hand + voice hint.

- **Something always moves** (bobbing, wiggling, drifting background).

- **Offline, private**: no network calls during play, no ads, analytics, external links or

  data collection. A CSP in production enforces `connect-src 'self'`.

- Parent-only things go behind the **parental gate** (3 s hold + adult challenge).



## Stack

TypeScript · Vite 8 · **Phaser 4** (WebGL) · vite-plugin-pwa (Workbox precache) · plain Web Audio.

Phaser 4 is close to Phaser 3 but differs in places (FX/masks → filters, `setTintFill` removed,

etc.). Phaser ships AI-readable guides in `node_modules/phaser/skills/*/SKILL.md`: check

those (especially `v3-to-v4-migration`) before using an unfamiliar API.



## Commands

- `npm run dev`: dev server on the LAN (`--host`), port 5173. No service worker in dev.

- `npm run build`: type-check + production build into `dist/` (with service worker).

- `npm run preview`: serve `dist/` on port 4173 (service worker active on localhost).

- `npm run build:app`: the App Store build (mode `app`: no service worker) into `dist-app/`, then

  `cap sync ios` copies it into the Capacitor iPad project `ios/` (SPM, no CocoaPods). Native saves

  and haptics are picked in services/index.ts with `Capacitor.isNativePlatform()`. The app runs on iPad and

  iPhone (TARGETED_DEVICE_FAMILY "1,2"), landscape-only (ios/App/App/Info.plist). Listing draft + reviewer notes: APP_STORE.md.

  The app is built on a GitHub Actions Mac and uploaded to TestFlight by

  .github/workflows/ios-testflight.yml (manual "Run workflow"; API-key automatic signing,

  build number = run number; secrets + setup in TESTFLIGHT.md). The owner has no Mac.

- `npm run icons`: regenerate home-screen icons from the 3D picture art/icon/<ICON>.png (ICON is set in

  scripts/make-icons.mjs; the pictures come from ICONS in scripts/pictures/list.ts, `npm run make-pictures -- icon.`; also the iOS app icon, RGB with

  no alpha as Apple requires, and the launch screen in ios/App/App/Assets.xcassets).

- `npm run make-voice`: generate voice clips into src/assets/voice/<id>.mp3 for new/changed lines

  (`-- --dry-run` = count clips + credits, `-- --check` = look for missing/silent/odd clips, free, writes

  tools/voicegen/samples/relisten.html; `-- --only <id>` = a new take of single lines, `-- --sample` = 15

  samples, `-- --force` = buy everything again, `-- --voice teacher|heart|kristin|ljspeech`).

  The game's voice is **"elevenlabs"** (Dec 2026, chosen by the owner): model `eleven_v4`, voice + settings at the

  top of scripts/make_voice.py (v4 has stability and similarity only, no speed). Made online and PAID per

  letter, so --dry-run first. The key is ELEVENLABS_API_KEY in the git-ignored `.env`: never print or commit it,

  never a VITE_ name, never in game code (the game only plays the MP3s, offline). Every recording is kept in

  tools/voicegen/elevenlabs-cache/ and reused for the same words, so a stopped run carries on for free.

  Delivery tags ([whispers], [giggles]) go in scripts/voiceTags.json by clip id, sparingly, NEVER in the line's

  words (the device's backup voice would read them aloud). scripts/check_voice.py = the check.

  **"teacher"** = the voice before it, free and offline: Kokoro (Apache-2.0), af_heart + af_sky blended 50/50 at

  0.85 speed. Lines are written for a warm, sing-song preschool teacher ("Swirl, swirl, swirl the

  sauce... all around!"); never clone a real person's voice yourself (the current one is a voice actor's, from the public ElevenLabs Voice Library). Clips are trimmed and loudness-matched.

  Needs the local, git-ignored toolbox tools/voicegen/ (Python venv with kokoro-onnx, piper-tts,

  onnxruntime, lameenc; voices/ holds kokoro-v1.0.onnx + voices-v1.0.bin and the Piper voices); a second

  git worktree borrows the main folder's toolbox. Generated ids are tracked in src/assets/voice/_generated.json;

  parent recordings (.m4a/.wav/.aac, or an .mp3 not in that list) always win and are never overwritten.

  iPadOS Safari exposes only "super-compact" system voices to web pages (no Enhanced/Premium),

  which is why voice lines ship as generated clips; device TTS is only the last fallback.

- `npm run make-models`: the 3D model files in src/assets/models/ (never edit those by hand): Bear
  (scripts/make-bear-model.ts) and the garage (scripts/make-garage-models.ts: one .glb per picture group,
  from scripts/models/garage.ts = shared things + the special moments' props, one file per vehicle
  (firetruck, monstertruck, racecar, policecar) built from vehicle.ts (arches, windows, lights, axles);
  look.ts = shared materials, tools.ts = shape helpers,
  photos.ts = photographed things: cans, bins, places), and the construction world
  (scripts/make-construction-models.ts [group]: construction, road, pool, playground .glb from scripts/models/
  machines.ts = the vehicles, construction.ts, road.ts, pool.ts, playground.ts, dirt.ts = heaps and stones), and the farm
  (scripts/make-farm-models.ts [group]: farm, feed, garden, eggs, tractor .glb from scripts/models/ animals.ts =
  cow, pig, hen, bunny; farm.ts, garden.ts, eggs.ts, tractor.ts; clay.ts = the soft clay shapes Bear and the animals
  are made of; Model.repeat() = the same shape hundreds of times, for photographed things like wheat). The winter world:
  scripts/make-winter-models.ts [group]: winter, tree, snowman, sledding, lights .glb from scripts/models/ winter.ts (shared:
  snow, firs, tree, bulb, sled, gift boxes), xmas.ts, snowplay.ts (snowman + sledding), street.ts. The kitchen:
  scripts/make-kitchen-models.ts [group]: chef, chars, baking, bg, oven, cook, smoothie, sandwich, pancake, pizza, rainbow,
  cupcake .glb from scripts/models/ kitchen.ts (shared: rooms, oven, pots, bowls, crates, plates), food.ts (fruits, treats),
  chef.ts, baking.ts, smoothie.ts, pancake.ts (+ sandwich), pizza.ts (+ rainbow), cupcake.ts. Each model carries the key of the picture it replaces ("garage.wheel").
- `npm run make-pictures [-- words]`: the FINISHED 3D PICTURES for everything that never turns (stickers, step icons,
  buttons, menu tiles, menu + studio backdrops) into src/assets/pictures3d/<group>/<name>.webp (never edit by hand; 2 min for
  all, words = only keys containing them). In 3D, manifests/images.ts uses them instead of the flat drawings. scripts/pictures/:
  relief.ts = clay made from the flat drawing, scenes.ts + list.ts = little scenes of 3D models (tiles), main.ts. Menu things and
  places are modelled in scripts/models/menu.ts + places.ts (scripts/make-menu-models.ts -> scripts/pictures/*.glb, not shipped).
  Run it again after changing a sticker, step icon or tile (new ones: add tiles to list.ts).
- `npm run voice-list`: regenerate VOICE_LINES.md (every voice line + the file name to record it as).

  Voice-line files (`manifests/voiceLines.ts`, `activities/*/voice.ts`) must stay import-free

  plain data so this Node script can read them.

- `npm run play-all [-- worlds]`: plays every game to its sticker with random taps, from the offline copy with the server switched
  off (after `npm run build`). `npm run store-shots`: App Store pictures of home, Zip, train and Tug into art/store/. Both drive an
  invisible Edge through scripts/play/browser.ts; run one at a time, they are heavy.
- `npm run step-pictures -- --to art/after [worlds or games]`: a picture of every step (after `npm run build`), and the photo memory per
  game. art/before/ = the look before the graphics work (tag `before-graphics`): never overwrite it.
- `npm run check-art`: every model against the saved list scripts/art-list.json (keys, photo facts, part and special material names, no
  textures / compression / animation, 8 MB). `-- --prove` = breaks copies to test the check, `-- --save` = new list after an approved change.
- `npm run typecheck`



## Architecture

```

src/

  main.ts            startup: page guards → services → load saves → register worlds + activities → Phaser

  worlds/index.ts    THE WORLDS on the home screen (kitchen, garage): tile, room, music, greeting,

                     companion, art groups, "coming soon" tiles. A new game mode = a new world here

  app/               BootScene (loads only the SHARED pictures), HomeScene (the first screen: one

                     tile per WORLD + the shared sticker book; its hello waits for the first tap,

                     which unlocks iPad audio), HubScene

                     (a world's MINI-HUB: one tile per activity of that world + coming-soon tiles,

                     house → Home; releases the last game's pictures, keeps the world's own),

                     tiles.ts (TileGrid: bouncy tiles + grid layout for both), LoadingScene (loads a food's picture groups, then

                     starts it), StickerBookScene (one page per game, one tab per WORLD along the

                     bottom; opens on the newest sticker, which flies in; a full page gets a gold

                     star; save counter "book.seen"), artLoader.ts (queue/release pictures),

                     context.ts (`app` singleton), registry.ts (worlds + activities; CURRENT_WORLD)

  services/          PLATFORM SERVICES behind interfaces (swap for Capacitor in services/index.ts)

    storage/ settings/ audio/ speech/ haptics/

    audio/synth/     procedural sfx + music placeholders

  core/              shared, activity-agnostic building blocks

    layout.ts        1600x1200 stage + RENDER_SCALE

    art.ts           addArt() + base-scale convention

    fx/              juice.ts (popIn, squash, stretch, wobble, bob, breathe, idleWiggle)

                     particles.ts (confetti, sparkles, puffs, tap ripple)

    input/dragDrop.ts  makeDraggable() + DropZone magnets

    scenes/BaseScene.ts  every scene extends this

    scenes/ActivityScene.ts  SHARED PLAYER for every food: room, step tracker, chef, idle hints,

                     runs steps in order (room/music per step), sticker finale. Engines only say

                     buildWorld(), steps() and makeStep(). scenes/GameStep.ts = shared step base

    ui/              PointingHand, IdleHinter, TapFeedback, HoldButton (press-and-hold progress,

                     used by the blender and the dump truck), Backdrop (switchBackdrop,

                     addTableFront), shared kitchen WIDGETS: DoneButton, Bins (bins of things to

                     drag), Oven (bake animation), ServeTable (BearTable + Feeder: drag OR tap

                     food to Bear; eat / celebrate), bearSurprises.ts (after eating, about every

                     other time: party hat, hiccup bubbles, dance, butterfly, balloon; props in

                     art/flat/chars by scripts/make-surprise-art.py), Finale (sticker + again/home;

                     pickSticker = a random one the child doesn't have yet, then any but the last),

                     HoldHomeButton (small house top-left in every food: hold 1 s to go home; it reads EVERY finger

                     on the screen (platform/touchFilter screenTouches), so a resting thumb can't block it;

                     steps ignore touches on it via ctx.ignoreTouch),

                     Chef.ts (interface + createChef) → PuppetChef, PuppetBear (shaded vector puppet

                     pieces moved by springs every frame; chef's mouth follows VoicePlayer.onSpeaking)

    three/           THE 3D UPGRADE (Docs/3D_PLAN.md; on in every game and menu since Dec 2026).
                     mode.ts = the switch: an activity's `view3d` ('test' = only with ?3d, 'on' =
                     always, left out = 2D); the 3D code loads only when a 3D game opens (LoadingScene),
                     and falls back to 2D if it can't. Layer3D = Three.js canvas behind a see-through
                     Phaser canvas: each frame it walks the scene's display list back to front and shows
                     every picture as a flat card (cards.ts) or, for a container with setModel(), a 3D
                     model at that place; Phaser skips drawing those but keeps touch. Real distance
                     comes from draw order, size is corrected so touch spots match. Depth 600 and up
                     (buttons, stickers, hand), particles, graphics and text stay on the Phaser canvas.
                     MENUS (mode.ts) = the same switch for home, hubs, sticker book, break screen, stickers, icons, buttons.
                     `setupScene({ music, chef: true })` = a menu with the 3D Chef (his models are never freed).
                     Draw3D.ts = the art studio's surface (`layer.makeDrawing`, used by studio/Canvas.ts): color + thickness,
                     lit once per frame only where something changed. light.ts = the light, shared with make-pictures.
                     Pictures repainted during play don't work as cards: food has its own painter instead,
                     Paint3D.ts (`layer.makePaint`, used by Dish and Pan): sauce, butter, syrup build up real
                     thickness and shine, cheese and sprinkles are stamped 3D photos.
                     Liquid3D.ts = the drink in the jar and glass (round, waving top); core/fx/pourStream.ts =
                     the pouring stream every food uses (2D bar or 3D). An activity's `models` (registry) =
                     which model groups to load when that differs from its `art` (e.g. the chef).
                     cards.ts draws neighboring cards in one go (up to 4 different pictures), so a hundred
                     lights with glows cost about as much as one card.
                     Trail3D.ts = a line the child draws as something solid (snowy hill, light wire, groove in
                     the snow): `layerFor(scene)?.makeTrail(scene, look)`, undefined in 2D (then use Canvas).
                     rollBy(img, dx, dy, r) really turns a ball; setToy() also works on a single picture.
                     Bear3D = the 3D Bear: same words as PuppetBear (ui/Bear.ts `Bear`; make him with
                     createBear(), `small: true` in cabs), plus pose('sit' | 'stand' | 'drive').
                     Hats without a 3D model (HATS_3D) are cards on his head.
                     Props.ts = a game's own models, by picture key, loaded by LoadingScene for the activity's
                     `art` groups (a group without a .glb stays flat) and freed at the hub. Two kinds:
                     LIVE (things that turn or change: the truck's pieces, wheels) and PHOTOS (model has
                     `photo` facts: room, road, lift, cans, bins, stickers, trees, campfire): one picture
                     is taken of the 3D model while loading and shown as a card, so it costs almost
                     nothing. Prefer photos. Live ones only show inside a TOY: a container with
                     setToy() (Model3D.ts), whose pictures stand together as one solid thing turned
                     toward us (Vehicle.ts VEHICLE_3D; same angles in scripts/models/look.ts). Material
                     names matter: "paint" and "flash" take the picture's tint, "no-shadow..." throws none,
                     "no-shadow-hole" is invisible ground that hides what's below it (the pit, the pool).
                     A photo pose with `slant` keeps the front exactly the old picture and shows the depth to
                     the right and on top (house blocks, crane: seams still fit). Containers inside a toy
                     (truck bed, digger arm) turn as solid parts; `userData.turns` + setData('turn3d') spins the
                     mixer's drum. Live pieces inside Bear's container (swim ring) are worn by the 3D Bear.
                     `bear.hold?.(food, half)` / `letGo` = the 3D Bear holds a container in both paws (HELD_3D puts it at
                     the depth of his paws); the flat Bear has no hold, so his food stays on the plate (ServeTable, SipStep).
                     `img.setData(AS_3D, name)` = use another 3D model than the picture's own key (each animal's eyes
                     and mouth lie on its own face; the simpler hay bale that rides on the trailer);
                     `container.setData(YAW_3D, angle)` = a part inside a toy looks to the side (animal heads).
                     groundShadow.ts = soft shadow under vehicles and Bear. Live pieces can't fade: shrink them.
                     Bear out of the big serving spots is `small: true` (much cheaper, looks the same).
    voice/VoicePlayer.ts  say(id): name clip (<id>@<name>) → clip → TTS fallback; onSpeaking events

    parental/        ParentLayer (always-on top scene: faint gear, 3 s hold), ParentPanel (DOM

                     gate + settings, parent.css), PlayTimer (session/today minutes, break state

                     persisted), BreakScene (sleeping chef, lullaby)

    save/SaveData.ts  stickers + counters

  manifests/         images.ts, audio.ts, voice.ts: DATA, keyed by id

    decorate/        SHARED DECORATING STEPS (any engine): PaintStep (drag a can: the whole thing

                     recolors) and AccessoryStep (bins; dropped things stick on), working on a

                     `Buildable` (types.ts): the garage's Vehicle and the construction House.

    mixing/          SHARED BATTER STEPS (any engine): IngredientsStep (drag or tap each ingredient

                     into the big bowl; several can pour at once) and StirStep (spoon under the

                     finger, lumpy → smooth). Pictures in the shared "baking" group

                     (scripts/make-baking-art.py: bowl, spoon, batter, flour/egg/milk/sugar/butter).

                     Cooking recipes use them as step types `ingredients` / `stir` (the dish and

                     board stay hidden until a later step); the bakery adds them via

                     recipe.mix (+ mix.ingredients)

    bakery/          BAKERY ENGINE (several treats in a pan): BakeryScene plays a BakeryRecipe

                     (types.ts); Pan/Cupcake (each with its own frosting/sprinkle layers and

                     treats), prepSteps (Mix, Pour, Bake), decorateSteps (Frost, Sprinkle,

                     Treats, BakeryServeStep)

    drinks/          DRINK ENGINE (blender drinks): DrinkScene plays a DrinkRecipe (types.ts);

                     Vessel (see-through jar/glass with a drawn liquid: any level/color, wavy top),

                     steps/ one file per step (DrinkStep base; Fruit, Milk, Blend = hold button, color = mix of fruit colors,

                     PourGlass = very forgiving, Decorate, Sip). Fruit colors mix like paint on a

                     red-yellow-blue wheel (mixFruitColors).

    garage/          GARAGE ENGINE (vehicle builder): GarageScene plays a VehicleRecipe (types.ts);

                     Vehicle (container of pieces: paint = tint of white "paint" pieces, wheels

                     spin, flashers, Bear seated behind the body so he shows through the window

                     hole, accessory layer on top), steps/ AssembleStep (parts one at a time,

                     ghost outline, magnet/tap), PaintStep (drag a can: whole body recolors),

                     AccessoryStep (Bins, stick inside `area`), DriveStep (scrolling road, tap =

                     horn/siren + flash + hop; the vehicle's `special` moment, then drives off),

                     specials.ts (the special moments: fire, jump, finish, ducks; add a kind there

                     + in types.ts DriveSpecialSpec).

    construction/    CONSTRUCTION ENGINE (the child USES vehicles to do a job): ConstructionScene plays

                     a JobRecipe (types.ts: site layout + steps from STEP_TYPES, like cooking).

                     Site = the building lot that persists between steps (plot: mound → pit → ...,

                     dirt pile, vehicles). Excavator (arm = boom + stick + bucket, two-joint reach:

                     say where the bucket goes, the angles follow), DumpTruck (tipping bed, dirt

                     stages), Mixer (striped drum = 4 pictures shown in turn, swinging chute);

                     both extend Truck (driving, wheels, Bear's seat). ONE Bear (Site.bear, hard hat)

                     climbs from vehicle to vehicle off screen. rigs.ts is GENERATED by

                     scripts/make-construction-art.py (piece offsets + joints). steps/ DigStep

                     (bucket follows the finger, scrape the mound), LoadStep (scoops pile → truck,

                     counted aloud with common.count.*), DumpStep (hold the big button or the

                     truck: bed tips, dirt slides into a heap), MixStep (swirl anywhere: drum spins),

                     PourStep (starts pouring by itself right after the mix, then cement lands in the

                     hole under the finger; hole → floor), CraneStep

                     (Crane: tower + jib + trolley + hook on a cable; a block hangs from the hook,

                     follows the finger, snaps onto its ghost on the House; tap = crane takes it

                     there), paint + decorate = the SHARED decorate steps on the House,

                     MoveInStep (Bear jumps down, hops to the door, waves from the window),

                     PlayStep (playground: tap the slide / swing / sandbox and Bear plays on it;

                     spots are recipe data; after his first go the green check appears), bearMoves.ts (Bear's jump + hops, shared). A job

                     without the dump truck: MixStep first sends the digger off with the pile

                     (Site.sendDiggerAway).

                     House (core/construction/House.ts) is a Buildable like the garage's Vehicle.

                     All five engines extend scenes/ActivityScene and use the shared widgets.

    farm/            FARM ENGINE: FarmScene plays a FarmRecipe (types.ts: farmyard layout + steps from

                     STEP_TYPES). Farm = the farmyard that persists (Bear in a straw hat behind his

                     hay bale, the animals, the food baskets). Animal.ts = cow / pig / chicken / bunny:

                     body + head on a neck, shared eye + open-mouth pieces (blink, look, talk, chew,

                     hop, hearts, walk, come out of / go into the barn); animalRigs.ts is GENERATED by

                     scripts/make-farm-art.py. Animal sounds = voice lines farm.say.<animal>.

                     steps/ FeedStep (drag or tap food to the animal; favorite = hearts), ParadeStep

                     (everyone lines up, tap to hear them, check).

                     GARDEN (Garden.ts, recipe.garden): a vegetable bed of spots, each dug → seeds →

                     wet + sprout → leaves → ready (the veg's top above the soil) → picked (the whole

                     veg, lined up at its soilLine, flies to the basket). Garden steps: DigStep (tap a

                     spot, spade), PlantStep (drag or tap a seed packet), WaterStep (drag the can, or

                     tap: it waters by itself), GrowStep (tap the sun, everything grows), PickStep.

                     Basket.ts = the harvest basket (recipe.harvest; vegetables, eggs). EGG steps: HuntStep

                     (tap a hiding place: the egg pops out, counted into the basket), HatchStep (hen on

                     her nest; tap an egg 3x: cracks, chick). TRACTOR (Tractor.ts = a construction

                     RoadVehicle with Bear seated + something hitched behind; recipe.field = a construction

                     Road used as the field's layers): TillStep (drive along, the tool changes the field:

                     plow / sow then wheat grows / baler cuts it and drops bales), LoadStep (tap bales onto

                     the trailer, counted), DeliverStep (the tractor stops by each animal; tap = hay).

    studio/          ART STUDIO ENGINE: StudioScene plays a StudioRecipe (types.ts: paper, colors, steps from

                     STEP_TYPES). Studio = Bear in his beret, the paper on the easel, the color column

                     (Picker: a column of big buttons, also the tools). Canvas = a RenderTexture drawing

                     surface (brush tips drawn in code: crayon, soft, round; stamps; erase; dots stamped

                     along the finger, copied in once per frame). steps/ DrawStep (tools: crayon, rainbow,

                     sparkle, stamps; green check after `ink`), ShowStep (golden frame, Bear cheers),

                     ColorStep (coloring page: each part drawn in code from SVG path data, white + tinted;

                     tap or rub fills, a tap on a line colors the nearest part; all parts = done),

                     AliveStep (draw on the whole screen: road = the car drives the line, rain = the

                     scribble becomes a cloud that rains on a bud, fireworks = bursts along the line),

                     ScratchStep (rub a starry cover off a picture; at 60 % it melts and the actors move).

    city/            CITY ENGINE: CityScene plays a CityRecipe (types.ts: truck, street + steps from STEP_TYPES).
                     City = what persists (Bear in his cap, the truck, the street, the heap), made when first
                     needed. Street.ts = scenery that scrolls past while a vehicle stays in place (houses at
                     stops; reusable). GarbageTruck.ts extends construction's Truck: arm that tips a bin over
                     the cab, load that fills / squeezes, box that tips; rigs.ts is GENERATED by
                     scripts/make-city-art.py. steps/ CollectStep (slide to drive, hold the button per bin,
                     counted), CrushStep (pull or tap the lever), TipStep (hold), SortStep (drag, or tap twice,
                     into hungry bins; the wrong one burps and hands it back, the right one opens wide).
                     RescueTruck.ts = the city's fire truck (the garage fire truck's pictures + a ladder that turns and
                     slides out with a basket; `aim(to)` = how to reach a spot). Fire Rescue steps: ReadyStep (helmet on
                     Bear, hose + ladder on the truck), SirenStep (drives by itself, tap = siren, cars hop aside),
                     LadderStep (slide up, or tap: the ladder reaches the kitten, then the kite), SprayStep (hold or
                     tap: water follows the finger, a fire close by pulls it in; the last splash lands on Bear).
                     TRAIN (recipe.train): Train.ts = the engine (Bear at the lever) + TrainCars, each its own toy, moved as one;
                     two seats per car. Passenger.ts = a farm Animal or the box of apples: jumps, sits in a car (Animal.ride:
                     body turned and pushed back, BACK_3D), hops off. Rails.ts = rails across the screen + things that roll past.
                     Steps: HitchStep (drag or tap the cars, any order), BoardStep (one at a time in a queue, so the spoken
                     count is always right), RideStep (hold or slide = drive, tap = whistle + a push; bridge; in the tunnel's
                     dark the hen climbs onto the roof), ArriveStep (tap a car, its passenger hops off).
                     PLANE (recipe.plane): Plane.ts = Bear's plane (Bear at the front, three Passengers at the windows: only
                     their heads, Passenger.lookOut; door, wheels that fold away, `ground` = where its shadow lies). Flyby.ts =
                     rows of things that slide past and come round again (runway, trees, palms). Steps: BagsStep (each bag to the
                     spot of its size; one quacks), StairsStep (tap a friend, up the stairs), TakeOffStep (hold, slide or tap;
                     lifts by itself), FlyStep (the plane follows the finger up and down; stars, clouds), LandStep (sinks by
                     itself too, the last bit is always soft).
    hero/            WHOOSH SQUAD ENGINE (no Bear here): HeroScene plays a HeroRecipe (types.ts: hero, cape colors, roofs + steps from
                     STEP_TYPES). Hero.ts = a hero for the game (createHero: 3D, or one flat picture in 2D): pose, grab / letGo the rope,
                     wear (goggles, cape, reel), cape(color). Hero3D.ts = one 3D body and one set of moves for every hero
                     (heroRigs.ts = proportions + joints, shared with the drawings; cape.ts = the cape as a rule, asked again every
                     frame). An activity's `hero` (registry) = whose model LoadingScene loads. Rooftops.ts = what persists: endless
                     houses, the camera (`look` = closer / further), the swinging (swingPath.ts: a drawn curve, not physics, so he always
                     lands; tap = swing, hold = higher), stars and teddies along the way (`hang`), awnings that boing him. steps/ SuitStep
                     (drag or tap his things on, then a cape color, saved as counter "hero.<name>.cape", 1 = the first), SwingStep
                     (`swings`, `along`: stars | teddies), LightsStep (last swing at sunset, then tap houses: windows glow, friends pop up).
                     SCOOT'S GAME (recipe.lane instead of recipe.roofs; every step sees both as `place`: the hero + look()): Lane.ts = a
                     street that slides past while she stays on the screen (`target` = speed, `onRoad`, `hop`). Mole.ts = a Giggle Gang
                     mole: a puppet of photos (body, arms, a grinning and a laughing head per cap color) moved by springs; hold, wear, bubble,
                     running, waving, sorry. Steps: PhoneStep (tap the ringing phone), ChaseStep (tap = hop; a hop that starts early gets longer;
                     rolling through a puddle or cone is fun too), PeekStep (tap a mole that peeks out: bubble, counted; after two that
                     got away it stays up), GiveStep (drag, or tap twice, each thing to who thinks of it), PartyStep (tap: a slice of cake).
                     KITE'S GAME (recipe.sky): Sky.ts = she stands on her hill, or flies wherever the finger goes (`takeOff`, `steer`,
                     `touchDown`, `room` = how far she may go); pieces of ground slide in under her (slideIn / slideOut); `riders` = who sits on
                     her (Hero.seat). Her wings and her ribbon (a chain of points the wind pulls along: class Tail) are in Hero3D.ts. Steps
                     (SkyStep = the shared steering): LiftOffStep (hold, let go; a tap works too), FlyStep (rows of stars, clouds that giggle; nobody
                     steers = the stars come where she isn't), DucksStep (fly close or tap; the last one gets her mask), RainStep (push the cloud,
                     then tap: a flower a tap), HomeStep (sinks by herself too; the ducklings hop off, by themselves after a while).
                     TUG'S GAME (recipe.ground = where he stands; the place is only each step's `backdrop`): Ground.ts = he stands or stomps
                     (`walk`, `stand`), `overhead` = where the bottom of a thing is that he holds up. StrongStep = the shared big button.
                     Poses heave / lift / shove in Hero3D.ts; his mitts and boots are pairs of their own. Steps: LiftStep (hold: the bus
                     goes up, never down again), ClearStep (he carries a thing under the finger; `quick` = how light it is; a tap works too),
                     DonutStep (a tap = a push up the hill), BridgeStep (hold: the ducks cross, counted; let go: they wait), JamStep (he
                     can't open the jar, a tiny duck can; toast for all).
                     ZIP LINE (recipe.gap; a PUZZLE): Gap.ts = two roofs far apart, the posts, the hero, the teddies at home. ZipLineStep = draw the
                     rope around what's in the way (boing = stops there and goes on; touch the line further back = on from there), Zip rides
                     exactly that line (zipRide.ts: loops turn him upside down) and brings the teddies home; `silly` = the last ride.
                     SuitStep takes what to put on and where (`things`) from the recipe; each hero's gear = GEAR in Hero3D.ts.
                     SPECIAL DELIVERY (recipe.doors; a PUZZLE): Doors.ts = Zip's roof and a house with a spot for six doors; each round hangs up new
                     ones (white leaf + tint, sign on a dark plate so it shows on every color). DeliverStep = a card shows a door, tap the same
                     one (puzzle/clues.ts: color / color + sign / the card turns around after a look; tapping it = another look, counts as
                     some help); two parcels a round. FrogsStep = the parcel that hops away, then frogs everywhere.
                     WINDOW WASH (recipe.wall; easygoing): Wall.ts = Zip on his rope, watches the finger. WashStep = windows with splats of mud that
                     shrink under the sponge (RUB = how fast; the last bits fall off), a guest inside waves; `bath` = the mole in his tub.
                     SCOOT'S PUZZLES (recipe.lane, with things standing in her street): SKATE PARK: SkateStep = holes in the path, drag in the
                     piece that fits, then she rides it by herself (tap = trick; `silly` = the trampoline). parkShapes.ts = how high the path
                     is over each piece, shared by the 3D models and the ride. HIDE AND SEEK: SeekStep = the moles hide, she counts, tap where
                     they are (tricky: one sneaks to another place, blue hat first; `leaf` = the silly one). BUBBLE POP (easygoing): Blower.ts =
                     the button and the bubble at her wand; BlowStep, LotsStep, GiantStep.
                     KITE'S OTHER GAMES (recipe.sky without a hill = she flies from the start; Sky keeps what steps leave for each other:
                     found, arch, tree, passengers). STARRY NIGHT: StarlineStep = stars with dots, tap them in counting order, the line
                     becomes a picture (starShapes.json = the corners of all nine, shared by game, 3D models and flat art; tricky = guess it
                     after 5 stars), MoonStep. RAINBOW PAINTER: Arch.ts = six stripes from one white picture; ArcsStep = fly through a cloud,
                     the ribbon takes its color (`hero.ribbon`), mix two (`mixes`), then paint the stripe; SneezeStep. BABY BIRDS (easygoing):
                     NestTree.ts = the tree, its nests, BabyBird (sit / open / sleep); GatherStep, NestsStep (high, low, middle), SqueezeStep,
                     BerriesStep. glowAt.ts = the breathing light behind the right thing.
                     TUG'S OTHER GAMES (recipe.ground, like Super Strong). STACK AND SMASH: StackStep = hand Tug what comes next (copy colors /
                     big to small / how does the pattern go on), then a tap = one poke; Tumble.ts = things fall, bounce and roll;
                     WakeStep = a mole asleep in the bottom box. MOVING DAY: PackStep = furniture fills cells (packing.ts: what fits, and
                     can the rest still go in? so it never gets stuck; layouts are recipe data, every cell filled); RoomsStep = each thing into
                     its room, then Tug on the quacking sofa. TUG OF WAR (easygoing): TeamRope.ts = the rope, the moles, the friends, the mud
                     (kept in ground.rope for all steps); PullStep (slide, hold or tap; `alone` = the moles win, `sneezeAt`), CallStep, MudStep.
    puzzle/          FOR EVERY PUZZLE GAME: levels.ts (PuzzleLevels: level 1 to 3 per puzzle, saved as counter "puzzle.<id>.level"; two rounds
                     without help = up, a lot of help = down; the parents' setting `puzzles` easy / auto / tricky), PuzzleHelp.ts (wrong tries:
                     a word → the way glows → the hand shows it → the hero does it), maze.ts (what a line bumps into, the way around).
                     Hints wait `thinkMs` (recipe, 12 s) instead of 5. After changing a maze: `npm run check-mazes` (import-free files, run by Node).
    winter/          WINTER ENGINE: WinterScene plays a WinterRecipe (types.ts: steps from STEP_TYPES).

                     Winter.ts = the snowy scene that persists (Bear in a knit hat, falling snow that

                     stops indoors (step `indoors`), the tree, the snowman, the sled, the street,

                     setDark = night: every light glows brighter). Lights.ts = strings of bulbs with a

                     soft glow (addGlow: a fading dot drawn in code) that twinkle. DecoTree + Snowman are

                     Buildables (the shared AccessoryStep decorates them). steps/ ChooseStep (tap a tree),

                     SawStep (rub the saw), HaulStep (pull the sled home), StandStep (tap: tree up into its

                     stand), LightsStep (draw a string of lights with the finger), StarStep, RollStep (push

                     a snowball: it grows and leaves a track; three stack up), PlayStep, SledStep (draw a

                     hill, Bear sleds down it; `jump` = into a snow pile), HousesStep (tap a house: lights

                     on the roof, windows glow, wreath), BigTreeStep (tap: rows of lights), ShowStep (tap:

                     the colors change in a wave).

    cooking/         REUSABLE COOKING ENGINE: CookingScene plays a Recipe (types.ts);

                     Dish (layers/pieces/flatten), StepTracker, CoverageGrid,

                     steps/ Ingredients + Stir (core/mixing), Stretch, Cover (paint|sprinkle),

                     Place (`pieceScale` = toppings land bigger), Cook, Flip (bubbles, then one

                     touch flips it; pancakes), Lid (top slice on; sandwich), Cut (pizza wheel or

                     knife), Serve. A step's `board` swaps the board from then on (griddle → plate);

                     Dish.addTop() = a lid over the pieces, Dish.setBaseKey() = the cooked side

  activities/<id>/   self-contained activity modules; activities/index.ts imports each one

                     pizza/ = recipe.ts (all tuning + layout as data) + voice.ts + index.ts

                     rainbow-pizza/ = the pizza recipe re-skinned (only differences: art keys

                     rainbow.*, magic toppings, voice, stickers, `twinkle` stars)

                     cupcake/ = a BakeryRecipe played by the bakery engine

                     smoothie/ = a DrinkRecipe played by the drink engine

                     pancake/, sandwich/ = cooking Recipes like the pizza (art by

                     scripts/make-pancake-art.py / make-sandwich-art.py)

                     fire-truck/, monster-truck/, race-car/, police-car/ = VehicleRecipes (world:

                     garage); each layout.ts (where each piece sits) is GENERATED by

                     scripts/make-garage-art.py, which runs scripts/garage_art/ (one file per

                     vehicle + common.py + shared.py). garageShared.ts: makeVehicle(spec) builds a full recipe from what

                     makes a vehicle different (shared paint cans, sticker bins, icons, road);

                     the shared words are "garage.*" in manifests/voiceLines.ts

                     sharedLayout.ts = shared spots (SIDE_BINS, CHEF_SPOT) kitchen + garage use

                     bear-house/ = a JobRecipe (world: construction), "Build Bear a house"

                     feed/ = a FarmRecipe (world: farm): cow, pig, hen, bunny one by one, then the

                     parade. Art: scripts/make-farm-art.py (groups "farm" shared, "feed")

                     garden/ = a FarmRecipe: dig → plant → water → grow → pick (carrot, radish, beet,

                     potato). Art: scripts/make-garden-art.py (group "garden"; harvest basket in "farm")

                     eggs/ = a FarmRecipe: hunt (5 eggs) → hunt again elsewhere → hatch 3 chicks.

                     Art: scripts/make-eggs-art.py (group "eggs"; the egg is white and tinted)

                     tractor/ = a FarmRecipe: plow → sow (wheat grows) → bale → load → deliver hay to

                     cow, pig, hen, bunny. Art: scripts/make-tractor-art.py (group "tractor")

                     playground/ = a JobRecipe: dig → mix → pour → crane (swing set, swing, slide,

                     sandbox) → paint → decorate → play. Art: scripts/make-playground-art.py

                     (group "playground"; vehicles, dirt and cement stay in "construction")

                     road/ = a JobRecipe with NO plot (site.road instead: Road.ts lays layers in

                     pieces, setCrop copies of one long picture): dump gravel → RollStep

                     (steamroller: gravel → smooth) → RollStep (line painter) → decorate →

                     TrafficStep (Bear drives his car round and round; taps send more cars, tap a

                     car = honk). RoadVehicle.ts = roller / painter / car from a RoadVehicleSpec.

                     Art: scripts/make-road-art.py (group "road")

                     pool/ = a JobRecipe: dig → mix → pour (ends as the tiled pool-shell) →

                     FillStep (hose arcs water in, starts by itself, water rises) → crane

                     (diving board, ladder, umbrella) → paint → decorate → play (PlayStep spot

                     kinds dive / float / rest; PuppetBear.swim() hides his legs in the water).

                     Art: scripts/make-pool-art.py (group "pool")

                     tree/, snowman/, sledding/, lights/ = WinterRecipes (world: winter); shared bits

                     (music, hat, light colors) in winterShared.ts. Art: scripts/make-winter-art.py

                     (groups winter shared, tree, snowman, sledding, lights + ui tiles)

                     garbage-truck/ = a CityRecipe (world: city). Art: scripts/make-city-art.py (groups city shared,
                     garbage, ui tiles); 3D: scripts/make-city-models.ts, scripts/models/ city.ts, garbage.ts
                     fire-rescue/ = a CityRecipe. Art: scripts/make-rescue-art.py (group rescue; the truck itself is the
                     garage's "firetruck" group); 3D: scripts/models/rescue.ts
                     train-yard/ = a CityRecipe. Art: scripts/make-train-art.py (group train); 3D: scripts/models/train.ts. It
                     borrows the farm's animals: single pictures with `pictures` (registry) and only their models with
                     `models: ['farm#cow|pig|...']` (Props.ts drops the rest of the farm file while loading)
                     airport/ = a CityRecipe. Art: scripts/make-airport-art.py (group airport); 3D: scripts/models/airport.ts (the
                     plane's windows and door are real holes cut in its skin). Passengers borrowed like the train's
                     rooftop-swing/ = a HeroRecipe (world: hero). Art: scripts/make-hero-art.py (groups squad = the world's own, swing, ui
                     tiles); 3D: scripts/make-hero-models.ts, scripts/models/ heroes.ts, swing.ts, giggle.ts. 
                     super-strong/ = a HeroRecipe with solid ground (Tug). Art group strong; 3D: scripts/models/strong.ts (heroes.ts = his
                     mitts and boots). It borrows Scoot's street and Kite's button and duckling (`pictures` + `models` in index.ts)
                     giggle-gang/ = a HeroRecipe with a street (Scoot). Art group gang; 3D: scripts/models/gang.ts (+ giggle.ts = the mole,
                     heroes.ts = Scoot's helmet and bubble wand)
                     sky-rescue/ = a HeroRecipe with the sky (Kite). Art group sky; 3D: scripts/models/skyrescue.ts (heroes.ts = her mask, wing
                     and bows). `node scripts/make-hero-models.ts sky` = only that file
                     zip-line/ = a HeroRecipe with a gap (world: zip; mazes.ts = four mazes per level). Art group zipline (make-hero-art.py);
                     3D: scripts/models/zipline.ts. Borrows from swing and sky
                     special-delivery/, window-wash/ = HeroRecipes (world: zip). Art groups delivery, wash (make-hero-art.py); 3D:
                     scripts/models/delivery.ts, wash.ts. Friends, kitten and mole are borrowed
                     skate-park/, hide-seek/, bubble-pop/ = HeroRecipes (world: scoot). Art groups skatepark, hideseek, bubblepop
                     (make-hero-art.py); 3D: scripts/models/skatepark.ts, hideseek.ts. Street, moles, bubble and toys are borrowed
                     starry-night/, rainbow-painter/, baby-birds/ = HeroRecipes (world: kite). Art groups starry, painter, birds
                     (make-hero-art.py; draw with <path>, not <polygon>: step icons lose polygons); 3D: scripts/models/starry.ts, painter.ts,
                     birds.ts. Sky, clouds, hill and umbrella are borrowed
                     stack-smash/, moving-day/, tug-of-war/ = HeroRecipes (world: tug). Art groups stack, moving, rope (make-hero-art.py); 3D:
                     scripts/models/stack.ts, moving.ts (150 px = one cell), rope.ts. Street, farm, moles and the friends' pictures are borrowed
                     doodle/, coloring/, magic/, scratch/ = StudioRecipes (world: studio). Shared studio

                     settings (paper, colors, Bear) in studioShared.ts. coloring/pages.ts = the pages as

                     outlines. Art: scripts/make-studio-art.py (groups studio, doodle, coloring, magic,

                     scratch + ui tiles)

  offline/           website only: sw.js = the offline helper (saves 8 files at once, skips what is already saved),

                     keepSaving.ts = starts the saving again when it was cut off (browsers stop it after about 5 min)

  platform/          browser plumbing: page guards, palm filter, safe area, audio unlock, debug overlay

  assets/            images/<group>/<name>.svg|png, audio/sfx, audio/music, voice/

```



### Conventions

- **Scenes** extend `BaseScene` and call `this.setupScene({ music })` first in `create()`.

  Use `this.goTo(key)` to change scenes (fades, stops voice); `this.goToWorld(id?)` opens a

  world's mini-hub (through LoadingScene, so its art is there). Every "home" inside a game

  (finale house, hold-to-quit house) goes back to the CURRENT world's mini-hub. Use `this.useIdleHint(...)` and

  `this.hand.showTap/showDrag` for hints.

- **Coordinates**: always the 1600×1200 design stage (`DESIGN`). Never use screen pixels.

  Keep interactive things well inside the stage; the background bleeds beyond it. Phones

  (about 2.2 : 1) show far more on the sides: `VIEW_EDGE` (layout.ts) is the widest screen's

  edge, so things that enter or leave "off screen" go beyond it; backgrounds get mirrored

  sides there (Backdrop.ts addWings). Keep suns and other one-off details away from the

  outer 320 px of a 2000-wide background, or the mirror doubles them.

- **Art**: always `addArt(scene, x, y, key)` (never `scene.add.image` for manifest art) so sizes

  come from `manifests/images.ts` and juice animations know the base scale.

  New art: add a flat drawing to `art/flat/<group>/` and run `npm run draw-art`; its size comes

  from the drawing's width/height (manifests/artImages.ts + drawnImages.ts are GENERATED; the

  IMAGES list has no hand entries). A `.png/.webp` with the same name overrides the `.svg`.

- **Layout is recipe data**: engines never hard-code where things stand (bowl, bags, pan spots

  live in the recipe), so a second food on the same engine is data only.

- **Memory (iPad 8)**: only shared groups (ui, chef, bear, chars, bg.kitchen, bg.home) load at

  startup. STICKERS are not shared: a game's stickers must live in one of its `art` groups (pizza

  lists "stickers"), and the sticker book loads them one WORLD at a time (the last world's are freed). MENU TILES

  (`ui.world-*`, `ui.tile-*`) aren't shared either: only the open menu's are loaded (images.ts isMenuTile). VOICE CLIPS: only

  the last 20 stay in memory (WebAudioService KEEP_CLIPS). `?debug` shows what pictures and clips take. Each activity lists its picture groups in `art` (registry);

  LoadingScene loads them when its tile is tapped, the hub releases them (and painted dish/cupcake

  textures). Backgrounds load at 1x, not RENDER_SCALE. A food's art must live in its listed groups.

- **ART IS CODE-DRAWN, ONE STYLE** (owner's choice, Nov 2026): `npm run draw-art` runs two steps:

  1. scripts/restyle.ts, the *style pass*: reads the flat drawings in art/flat/<group>/*.svg (the

     editable source) and writes shaded copies to src/assets/images/<group>/ (soft 3D-ish shading:

     dark base + blurred lit copy toward the top-left + shine + outline; backgrounds get a gentler

     version). Never edit the generated SVGs in src/assets/images; edit art/flat and re-run.

  2. scripts/draw-art.ts: the PUPPETS drawn in code: chef pieces → images/chef/, bear pieces →

     images/bear/ (sizes → manifests/drawnImages.ts, joints → core/ui/puppetRigs.ts), plus

     pizza/topping-pepperoni and pizza/dough-flat.

  PuppetChef.ts and PuppetBear.ts animate the pieces with springs (core/ui/spring.ts). Every

  food's serve step uses PuppetBear via ServeTable (watches the food, reaches, chomps, claps).

  Food art scripts (make-rainbow/cupcake/smoothie/pancake/sandwich-art.py) share scripts/artlib.py. `?lab` = puppet test

  bench. Art preview page (dev server): /scripts/art-preview.html?h=200&n=pizza/oven-body,ui/star. Gemini/PNG art still overrides any key (a .png next to the .svg), but isn't the plan.

- **Painted art overrides** (ASSETS.md): a `.png` next to an `.svg` with the same name replaces it.

  `?gallery` opens GalleryScene: every asset at in-game size + checks for fake transparency, wrong

  shape and size; JPGs are ignored and listed.

- **3D Bear test screen**: `?bear3d` = every pose and move, with frames per second, and a
  25-second speed test (rounds A to F leave parts out, to see what costs time on the iPad).
- **Art lab**: `?lab` = LabScene: the chef and bear puppets with buttons for every move.

- **Art style**: warm cartoon, thick `#4a2c1d` outlines (~7–10 px at stage size), soft

  gradient shading, white highlight shapes at ~0.5 opacity, bright warm palette.

- **Sound**: `app.audio.playSfx('id')` / `playMusic('id')`; ids live in `manifests/audio.ts`.

  A file `src/assets/audio/sfx/<id>.mp3` (or music/) overrides the synth automatically.

- **Voice**: `app.voice.say('line.id')`; lines are registered per activity (`voiceLines`).

  Lines every game says live in manifests/voiceLines.ts: `common.sticker`, `common.doneHint`,

  `baking.<ingredient>`, `bear.surprise.*`. Use those instead of copying them per game.

  A line can be a LIST of ways to say it (praise, hints, Bear's thanks...): one is picked at

  random, never the same twice in a row. Their clips are `<id>`, `<id>~2`, `<id>~3`.

  Item lines (fruits, toppings, treats) are just the name ("Blueberry!").

  `{name}` is the child's name (settings.childName; removed neatly when empty).

  It is "Theo" from the start (DEFAULT_SETTINGS); every {name} line has a recording with Theo (`<id>@theo`) and one without.

  Write the name before ! ? or . ("Great job, {name}!") or a line reads badly without it. `--name Theo` is remembered in

  tools/voicegen/names.json, so a plain make-voice run keeps both. About a third of the "done" lines say it, not all.

  `src/assets/voice/<id>.m4a` overrides TTS automatically.

- **Cooking activities** are a `Recipe` (core/cooking/types.ts) played by `CookingScene`.

  A new food = new recipe + voice lines + art; add a new step mechanic in core/cooking/steps/

  only if no existing one fits (register it in `STEP_TYPES` in CookingScene.ts).

  Steps call `beginEnding()` when the child has done enough, celebrate, then `finish()`.

- **Worlds inside worlds**: `parent: '<id>'` puts a world's tile in that world's mini-hub instead of on Home (the four heroes in the
  Whoosh Squad); the house button goes up one level. `companion: { picture }` = a friend who waves there, `pictures` = single
  pictures it borrows (its backdrop). The sticker book keeps one tab per HOME world, pages hero by hero.
- **Worlds**: `registerWorld` in src/worlds/index.ts. Tile art `ui.world-<id>` (460x460), words

  in manifests/voiceLines.ts, art groups loaded when its mini-hub opens. Activities pick a world

  with `world: '<id>'`. Hub tiles listed in `comingSoon` vanish once an activity uses that icon.

- **Activities**: folder `src/activities/<id>/` with `index.ts` calling `registerActivity` (with `world`),

  a `config.ts` for tunable DATA (positions, ingredients, voice text), and scene classes.

  Scene keys should be prefixed/unique. Then add one import to `activities/index.ts` (voice

  files are found automatically by scripts/voiceSources.ts: export `<NAME>_VOICE` from voice.ts).

  Give it `icon` (hub tile art `ui.tile-<id>`, 340x340), `art` (its picture groups), `nameVoice`

  and `stickers` so the hub, loader and sticker book pick it up.

  Cooking content should stay data-driven so a new food = mostly config + art.

- **Grown-up UI** goes in the DOM parent panel (reading allowed there); kid UI stays in Phaser

  with no text.

- **Platform code** (anything touching `window`, `navigator`, storage, audio APIs) belongs in

  `services/` or `platform/`, never in scenes, so the Capacitor port stays a swap.

- Comments are written for a non-developer reader: say *why*, in plain words.



## Testing

- iPad over Wi-Fi: `npm run dev`, open `http://<PC-IP>:5173` in Safari. Add `?debug` for an

  FPS/version/audio/offline box. `?debug` also exposes `window.game` so a whole play-through

  can be scripted from the browser console (dispatch mouse events on `game.canvas`). (Offline/home-screen install needs HTTPS → GitHub Pages.)

- GitHub Pages deploys automatically from `main` via `.github/workflows/deploy.yml`.



## Review checkpoints

At the end of each milestone (e.g. first working food, before adding a new food, before

offline packaging, before going native):

1. Stop and summarize what changed.

2. Review the code for structure, iPad 8 performance, and how easy it is to add new foods

   (foods/ingredients must stay data-driven, not hard-coded).

3. Check kid-friendliness: large touch targets, forgiving drag-and-drop, no crashes from rapid

   tapping, no way to get stuck, no links or purchase paths.

4. Suggest refactors and wait for the owner's OK before making them.

5. Once approved, remind the owner to commit to git.



## Milestones

1. ✅ Scaffold, core systems, PWA/offline, M1 test kitchen (`activities/test-kitchen`, hidden; loaded only on the dev server by main.ts).

2. ✅ Pizza game playable start→finish with placeholder art (names per ASSETS.md); play → Pizza.

3. ✅ Chef character, title logo, per-step backgrounds + music (title/kitchen/oven/party),

   new sfx (tick, clunk, slice, yum, rise), steam/bubbles/crumbs/drag trails, 6 stickers,

   generated Kristin voice clips for every line + VOICE_LINES.md. Texture atlases deferred: iPad 8 runs smoothly;

   revisit only if FPS drops.

4. ✅ Parental gate (3 s hold on top-right gear + "tap seven, two, nine" in words, shuffled

   keypad) and settings (music/sfx volume, voice on/off, child's name, play-time limit with a

   persisted break screen, reset progress, stats). KIDS_CATEGORY.md + PRIVACY.md.

   ParentLayer sets `input.manager.globalTopOnly = false`, otherwise its gear's over/out

   events swallow the next tap meant for the game. The parent UI is DOM (#parent-root);

   pageGuards let it behave like a normal page.

5. Kitchen hub launching activities from the registry (Play → Hub; finale home → Hub), sticker

   book (all activities' stickers, earned ones stuck in), and the RAINBOW SPARKLE PIZZA: same

   gameplay as the pizza, its own art package (art/flat/rainbow, made by

   scripts/make-rainbow-art.py), magic toppings, voice. Then CUPCAKES (owner chose them over a

   sundae), on the new BAKERY engine (core/bakery): mix in a bowl with a spoon under the finger →

   pour into a 4-cup pan (drag or tap) → bake → frost each cupcake in any of 6 colors (white art

   tinted) → sprinkles → treats on any cupcake → drag whichever cupcake to Bear. Art by

   scripts/make-cupcake-art.py. Then SMOOTHIES on the DRINK engine (core/drinks): fruits into the

   blender → milk → hold to blend (color from the fruits) → pour into a glass → decorate → Bear

   sips. Art by scripts/make-smoothie-art.py. Hub shows a 2 x 2 grid for four foods. (The cooking engine also gained `under` overlays and serving an

   unsliced dish whole; nothing uses them yet.) ✅ Kid-testing fixes + review checkpoint done.

6. ✅ HOME SCREEN AND WORLDS (owner's pivot, Nov 2026): the game opens on Home (the old

   title screen with its play button and pizza logo was removed as redundant; one tile per world +

   the shared sticker book) → a world's mini-hub. Kitchen = the 4 foods. Garage = 4 vehicle

   tiles marked "coming soon" (cones). World art by scripts/make-world-art.py (also holds the

   vehicle side-view drawings the car builder reuses).

7. ✅ GARAGE PART 1: a VEHICLE engine (core/garage, extends ActivityScene) + the FIRE TRUCK:

   assembly (body, wheels, its special part snap onto a frame on a lift; ghost outlines,

   magnets, ratchet sound) → paint (drag a paint can onto the car: whole body changes color

   at once, change any time, check to finish) → accessories (bins both sides, stick on as many

   as liked, check) → drive finale (Bear drives along a scrolling road; tap to honk/siren;

   fire truck sprays water on a little pretend fire) → sticker. New sfx (ratchet, engine, honk,

   siren, spray, splash), garage + driving music, voice with variations, garage stickers.

   Built: art by scripts/make-garage-art.py (shared "garage.*" + "firetruck.*" pieces; the

   cab window is a HOLE drawn as a reversed subpath, because the style pass drops fill-rule).

   The campfire sits on the grass in front of the road, never near a house (not scary).

8. ✅ GARAGE PART 2: monster truck (jumps a ramp over cars), race car (checkered flag + confetti),

   police car (lights + siren) on the same engine. Built as: monster truck jumps a ramp over

   three smiling toy cars; race car (open cockpit, Bear's head above the body) zooms across a

   checkered finish line into confetti; police car stops for a duck family and flashes its

   lights while they waddle across. 4 stickers each. Garage "coming soon" tiles are gone (the

   feature stays for future worlds). Review checkpoint.

9. ✅ MORE VARIETY: PANCAKES (flour, egg, milk, sugar into the bowl → stir → pour and swirl the batter on a griddle → bubbles, then flip → plate,

   syrup → toppings → Bear eats it whole) and a SANDWICH (spread butter → fillings → top slice,

   squish, fillings peek out → cut into four with a knife → Bear), both on the cooking engine

   (new Flip + Lid steps), 6 stickers each; kitchen hub is now 3 x 2. Random Bear surprises

   (shared by every food). Stickers: a new one each time until the set is complete. Sticker

   book: a page per game, picture tabs, newest sticker flies in, gold star for a full page,

   tapping a sticker says its game's name. Cupcakes also got the ingredients step (flour, egg,

   sugar, butter). Review: toppings bigger on pancakes (`pieceScale`), shared closing lines.

   Later ideas: cookies on the bakery engine, tacos.

10. ✅ CONSTRUCTION SITE world: third Home tile; the child USES construction vehicles.

   Job 1 "Build Bear a house" (9 steps): dig (excavator) → load the dump truck (count the

   scoops) → dump (hold the button) → mix (spin the drum) → pour (cement fills the hole) →

   crane (walls, windows, roof onto outlines) → paint → decorate (door, flowers, chimney...)

   → Bear moves in and waves from the window. Built in 3 pieces + review checkpoint.

   Review: the plot's shape is recipe data (dig `area`, pour `floor`, crane `liftY`);

   vehicles are made only when a step needs them (Bear sits in the first one); vehicles

   that drive off the stage are hidden (OFF_STAGE in Site.ts). Shared pieces it added:

   core/ui/HoldButton (also the blender), core/decorate (also the garage).

   After painting, the lot turns into a garden (construction.bg-site-done on the

   decorate step; a step's `backdrop` carries on to the later steps; Site.tidyUp clears dirt).

   Job 2 (Dec 2026) "Build a playground" (7 steps, ends with Bear playing on the slide,

   swing and sandbox). Jobs 3 + 4 (Dec 2026): "Build a road" (dump gravel, steamroller,

   line painter, decorate, traffic) and "Build a swimming pool" (dig, mix, pour, fill with

   the hose, crane, paint, decorate, Bear dives / floats / rests). Later job idea: a tall

   tower (crane stacks floors). Length tuning

   knobs: rubDistance, scoops, holdMs, spinDistance, pourMs in the recipe.

11. App Store version: Capacitor wrap, icon + launch screen, native storage/audio/haptics,

   Kids Category checklist (KIDS_CATEGORY.md). Owner has an Apple Developer account, no Mac.

   PC prep done (Dec 2026): Capacitor 9 + ios/ project, app build mode, native saves/haptics,

   icon + launch screen, privacy.html on the website, APP_STORE.md listing draft. Store name "Theo's Game",

   new mixed icon. Cloud build workflow works: build 5 (Dec 2026) is on the iPad through TestFlight.

   The archive is built UNSIGNED and signed for the App Store only at export (signing the archive

   wants a development profile, which needs registered devices; there are none). Next: play-test

   the app on the iPad, screenshots, submit.

   iPhone support (Dec 2026, for the next update): device family iPad + iPhone, wide-screen

   edges (VIEW_EDGE), mirrored background sides, compact parent keypad on short screens.

   Stuck-touch fix: the palm filter never swallows a touch's lift, and installStuckTouchGuard

   frees a touch the game still thinks is down (a palm + finger landing together used to

   leave the whole game deaf: "home button / hub tiles froze").

12. FARM world (Dec 2026, owner chose 4 games): fourth Home tile. Games: FEED THE ANIMALS

   (built first, with the farm engine), GROW A GARDEN, EGG HUNT, TRACTOR DAY (all four built Dec 2026). Original ideas: feed the animals (drag the right food to each: carrot → bunny, bone → dog, hay → cow;

   any food is fine, the right one gets a bigger cheer), plant → water → grow → pick (seeds in

   rows, hold the watering can, veggies pop up, pick into a basket), milk/eggs collecting,

   tractor rides (reuses RoadVehicle), wash the muddy pig (CoverageGrid rubbing), animal

   sounds on tap. Likely a FARM ENGINE like construction (a Farm site that persists between

   steps; jobs as recipes), Bear in overalls, mostly shared widgets.

14. ✅ ART STUDIO world (Dec 2026, owner picked all four, no saved-drawings gallery): fifth Home

   tile. FREE DRAWING (crayons → rainbow + sparkle brushes → stamps → golden frame), COLORING PAGES

   (Bear, fire truck, cupcake), MAGIC DRAWINGS (draw a road for the car, rain clouds for the flowers,

   fireworks at night), SCRATCH PICTURES (space, sea, sky). New sfx: crayon, brush, stamp, scratch,

   rain, firework; music "studio". Tested on the iPad 8 with the 3D version (Phase 8 of 16): "Runs great".

15. ✅ WINTER world (Dec 2026, owner's pick: Christmas tree, snowman, sledding, lights on houses):

   sixth Home tile. BEAR'S CHRISTMAS TREE (pick a tree, saw it, pull it home on the sled, stand it

   up in Bear's cabin, draw the lights on, ornaments, star: the room goes dark and the tree glows,

   presents), BUILD A SNOWMAN (roll three snowballs, dress him, tap him to wiggle), SLEDDING (draw a

   hill, Bear rides it; at sunset he jumps into a snow pile), LIGHTS ON THE HOUSES (tap each house at

   night, light the big tree row by row, then a light show). New sfx saw, jingle, crunch; music

   "winter". Same batch fixed the studio sounds (they were never registered in manifests/audio.ts).

13. NUMBERS AND PUZZLES for ages 2-3 (brainstorm, not decided): count-along (tap each duck,

   voice counts 1-2-3, max 5), shape sorter (drag circle/square/triangle into the right hole,

   magnets generous), big chunky jigsaw (2-4 pieces with ghost outlines, picture = a vehicle

   or food from the game), color sorting (red things in the red bucket), matching pairs with

   cards always face-up for 2-year-olds, "which one is bigger", feed Bear N berries. Still no

   wrong answers: a wrong drop just slides back with a gentle "try the other one!".

16. 3D UPGRADE (branch `3d`, plan + phases in Docs/3D_PLAN.md; stop for the owner's OK after each
   phase). Phase 1 (foundation + 3D Bear) built Dec 2026; the fire truck plays with ?3d as flat cards with
   the 3D Bear driving. First iPad 8 test: about 30 fps, lows of 25, stalls on
   pose changes. Then lightened: every Bear piece is drawn once while loading (Layer3D.rehearse; new
   3D models must be added there), 3D sharpness at most 1.5, fewer triangles and shadow casters.
   After that: 55-60 fps on the iPad 8, no drops; owner OK'd phase 2.
   Phase 2 (fire truck, start to finish, with ?3d) built Dec 2026: owner tested it on the iPad 8, "looks and runs great".
   Phase 3 (monster truck, race car, police car + ramp, toy cars, finish line, ducks; all four vehicles
   have view3d 'test'): owner tested on the iPad 8, "Love it".
   Phase 4 (construction: house, road, pool, playground, all view3d 'test') built Dec 2026: owner said to start
   the farm.
   Phase 5 (farm: feed, garden, eggs, tractor, all view3d 'test') built Dec 2026: owner said to
   start winter.
   Phase 6 (winter: tree, snowman, sledding, lights, all view3d 'test') built Dec 2026: owner said to start the kitchen.
   Phase 7 (kitchen: smoothie, sandwich, pancakes, both pizzas, cupcakes, all view3d 'test', with a 3D Chef) built
   Dec 2026: owner tested on the iPad 8, "Overall very good"; asked for two fixes (done): the Christmas tree stands IN
   its stand, and Bear holds what he eats and drinks. Photos take up to about
   72 MB in a kitchen game (other worlds: up to 41). 
   Phase 8 (art studio, home, mini-hubs, sticker book, break screen, stickers, icons, buttons, all 'test') built
   Dec 2026: owner tested on the iPad 8, "Runs great". Store screenshots: art/store/ipad + iphone.
   Release (owner's OK, Dec 2026): every `view3d` and MENUS are 'on' and 3D is merged into main (website + TestFlight). Last 2D-only main: commit e4897fb.
17. BEAR CITY world (branch `city`, plan + phases in Docs/CITY_PLAN.md; stop for the owner's OK after each phase).
   Phase 1 (sound at launch, app only) built Dec 2026. KNOWN PROBLEM (owner, Dec 29 2026): in the iPad app the sound does NOT start by itself /
   come back after another app; not looked into yet. platform/launchSound.ts →
   audio.startWithoutTap(). A muted iPad stays quiet until the first tap (audio session "ambient", then "playback").
   Back from the background: WebAudioService checks that the sound's clock really moves, and sets the sound up
   again if not, or always after 20 s away. The website still needs the first tap.
   Phase 2 (Bear City world, city engine, GARBAGE TRUCK) built
   Dec 2026. All four city games work on the iPad 8 (owner, Dec 29 2026). Home shows seven worlds as rows of 4 and 3 (TileGrid.layout). 
   Phase 3 (voice): the owner approved the words (Docs/CITY_WORDS.md) and all 184 clips are recorded, Dec 2026; the owner
   listened: fine (`node scripts/world-words.ts city --listen` makes a page that plays them). The ElevenLabs key is only in the
   Kids-Game-voice folder's .env: run make_voice.py from there with full paths to this folder.
   Phase 4 (FIRE RESCUE) built Dec 2026. A photo pose with `menu: true` is skipped in games
   (the town picture: saves 11 MB in every city game).
   Phase 5 (TRAIN YARD) built Dec 2026: photos 51 MB, about 170 draw calls at most.
   Phase 6 (AIRPORT, the last of the four city games) built Dec 2026: photos 40 MB, about 100 draw
   calls.
   Phase 7 (icon = Bear behind the fire truck in 3D, launch screen, the name "Theo's Game" everywhere, store text, screenshots, all
   30 games played offline on the PC) built Dec 2026. Merged into main.
18. SUPERHERO world, the Whoosh Squad (branch `hero`, plan + phases in Docs/HERO_PLAN.md; stop for the owner's OK after each phase).
   Phase 1 (drawings) made Dec 2026, OK'd: the owner chose the Zip with the flying cap and goggles ("zip"; the other one is "zip-a",
   pictures only). scripts/models/heroes.ts (one body for all four), giggle.ts (mole, bus, hook, wand);
   `node scripts/make-hero-models.ts` (also makes src/assets/models/hero-zip.glb for the game), then `npm run make-pictures -- hero.`
   -> art/hero/*.png (poses: scripts/pictures/heroes.ts).
   Phase 2 (Zip and the swing) built Dec 2026 as a test screen; the real game has replaced it (no `?swing` any more).
   Phase 3 (words and voice): the words are written (Docs/HERO_WORDS.md, made by `node scripts/world-words.ts hero`; `--listen` = a
   page that plays them). This world has a NARRATOR OF ITS OWN, chosen by the owner Dec 26 2026: ELEVEN_WORLD_VOICES in
   scripts/make_voice.py says which line ids (world.hero, hero.*, swing.*, giggle.*, sky.*, strong.*) get which voice, so a plain
   `make-voice` does the right thing. All 278 clips recorded Dec 26 2026; the owner listened: "All good". Hero games never use common.*
   or garage.paint.* lines (that's the other narrator): the same words are hero.count.*, hero.cape.*, hero.sticker, hero.doneHint.
   Phase 4 (the world, eight home tiles, hero engine, ROOFTOP SWING; the other three heroes have a cone) built Dec 2026. On the PC: 60 fps, 56 MB of photos, about 60 draw calls.
   Phase 5 (Scoot: CATCH THE GIGGLE GANG) built Dec 2026. On the PC: 60 fps, 38 MB of photos, 63 draw calls at most.
   Phase 6 (Kite: FLY TO THE RESCUE) built Dec 2026. On the PC: 60 fps, 38 MB of photos, 64 draw calls at most.
   Phase 7 (Tug: SUPER STRONG, the last of the four hero games) built Dec 2026. On the PC: 60 fps, 46 MB of
   photos, 55 draw calls at most.
   Phase 8 (release materials) made Dec 2026: store text, screenshots 1, 2, 5 and 8 (home, swing, train, Tug), KIDS_CATEGORY.md, Apple's
   privacy manifest (ios/App/App/PrivacyInfo.xcprivacy), sticker book tabs per world, all 34 games
   played offline on the PC. The owner played it on the iPad 8 over Wi-Fi, Dec 26: "It runs great". TestFlight build 32 (from `hero`) works on it
   in airplane mode, Dec 26. The owner confirmed that the second narrator's voice allows commercial use. Merged into main Dec 26 2026.
   Next, the owner's step: submit in App Store Connect. Ask before every TestFlight build.
19. HERO SUB-WORLDS (branch `hero-worlds`, plan + phases in Docs/HERO_WORLDS_PLAN.md; stop for the owner's OK after each phase).
   ALL SEVEN PHASES DONE: the owner tested the 12 new games on the iPad 8 and listened to all their voice clips, Dec 29 2026: all work well.
   Merged into main Dec 29 2026 (tag `before-graphics`). Graphics work by another agent goes on the `graphics` branch: AGENTS.md, Docs/GRAPHICS_BRIEF.md
   and Docs/GRAPHICS_HANDOFF.md (read that one before changing any graphics or character movement).
   Phase 1 (memory: menu tiles, sticker book, voice clips; numbers in the ?debug box) built Dec 26 2026.
   Phase 2 (hero menus: worlds `zip`, `scoot`, `kite`, `tug` inside `hero`; 12 games shown with a cone) built Dec 26 2026.
   `make-voice --only` also redoes other lines with the same
   words, so keep stand-in words different from recorded ones.
   Phase 3 (puzzle levels, parents' "Puzzles" setting, ZIP LINE) built Dec 26 2026. On the PC: 60 fps, 36 MB of photos.
   Phase 4 (SPECIAL DELIVERY, WINDOW WASH) built Dec 26 2026; 39 and 27 MB of photos. The owner approved the words of all three games
   and of the hero menus; all 156 clips recorded Dec 26 2026 with the squad's narrator (2269 credits).
   Phase 5 (Scoot: SKATE PARK, HIDE AND SEEK, BUBBLE POP) built Dec 26 2026; 20, 36 and 29 MB of
   photos, 56 fps on the PC. The owner OK'd the words; all 126 clips recorded Dec 26 2026 with the squad's narrator (1711 credits).
   Phase 6 (Kite: STARRY NIGHT, RAINBOW PAINTER, BABY BIRDS) built Dec 26 2026; 27, 17 and 39 MB of photos, 56 fps on
   the PC. The owner OK'd the words; all 167 clips recorded Dec 26 2026 with the squad's narrator (2228 credits).
   Phase 7 (Tug: STACK AND SMASH, MOVING DAY, TUG OF WAR) built Dec 26 2026; 20, 24 and 25 MB of photos, 56 fps on
   the PC. The owner OK'd the words; all 152 clips recorded Dec 26 2026 with the squad's narrator (2015 credits).
Anytime: parent stats per food/vehicle, speed tuning if the iPad 8 ever feels slow.

