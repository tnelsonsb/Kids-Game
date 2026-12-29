# Theo's Game: instructions for the graphics agent

You are improving the **graphics** of a finished game for children aged 2 to 5. It has 46 small games and runs
on an iPad 8 from 2020, offline. Another agent (Claude Code) builds the games and takes over again after you.
Your work has to drop back in without breaking a game.

## Working with the owner

The owner, Tim, is **not a programmer**. He uses a Windows PC and tests on an iPad 8. This applies in every chat:

- **Do the technical work yourself:** commands, files, branches, commits and fixing errors. Ask him only for what you
  can't do, such as signing in, approving something, testing on the iPad or choosing a look.
- **Use everyday words.** If you need a technical word, explain it in a few words the first time.
- **Give basic instructions.** Number the steps, one action each: which app to open, what to click, the exact text to
  paste, and what he should see if it worked. Never write "just run the build" or assume he knows where something is.
- **Ask one question at a time,** with two or three choices and the one you recommend. Show pictures for choices about looks.
- **Before you ask him to approve something,** say what it does, whether it can be undone, and what you recommend.
- **When something breaks,** say what happened and what it means for the game, then fix it. Don't paste long error text
  or code unless he asks.
- **End each piece of work with four short parts:** what changed, what you checked, what you couldn't check, and what
  he does next.

`CLAUDE.md` is the full technical guide. It is long: search it for the part you need. If it disagrees with this
file about what you may change, this file wins.

## Start here

1. Work only on the `graphics` branch or a branch made from it. Never commit to `main` or push to it: every push
   to `main` publishes the public website.
2. Run `npm ci`, then `npm run typecheck` and `npm run build`. All three must pass before you change anything.
3. Read `Docs/GRAPHICS_BRIEF.md` for what the owner wants changed. If it is missing, ask. Don't invent a direction.
4. Open `Docs/bear-3d-reference.html` in a browser (it needs internet access). It is the approved toy look.
5. Do **one game first: the fire truck** (`fire-truck`, in the Garage). Then stop and wait for the owner's OK.

## How the graphics work

- Phaser runs the game: touch, timing, movement and buttons, on a see-through canvas in front.
- Three.js draws the 3D world on a second canvas behind it (`src/core/three/`).
- Every picture has a key such as `garage.wheel`. The game places a flat picture, and the 3D layer shows the 3D
  model with the same key in its place. With no such model, it shows the flat picture without stopping the game.
- Models are **shaped in code** (`scripts/models/*.ts`) and saved as `.glb` files. Nobody models them by hand.
- There are two kinds. **Photo** models have `photo` facts: one picture is taken of them while the game loads, which
  costs almost nothing during play. **Live** models stay real 3D because they turn or change. Prefer photos.
- Stickers, step icons, buttons, menu tiles and menu backdrops are finished pictures in `src/assets/pictures3d/`,
  made by `npm run make-pictures`.
- The flat drawings in `art/flat/` are mostly hidden by 3D now, but they still matter: their `width` and `height` set
  each thing's size on screen, and many stickers and icons are made from them.

## What you may change

| Area | Rule |
|---|---|
| `scripts/models/`, `scripts/pictures/` | Yes. This is the source of the 3D look. |
| `scripts/make-*-art.py`, `scripts/garage_art/`, `art/flat/` | Yes, with care. If a Python script makes the drawing, change the script, or its next run overwrites your edit. |
| `src/core/three/light.ts` | Ask first. It lights every game and every finished picture. |
| `scripts/models/look.ts`, `tools.ts`, `clay.ts`, `vehicle.ts` | Ask first. Many models share them. `TURN` in `look.ts` must match `VEHICLE_3D` in `src/core/garage/Vehicle.ts`. |
| `src/assets/models/`, `src/assets/pictures3d/`, `src/assets/images/` | Never by hand. Scripts write these. |
| Generated code: `layout.ts` of the four garage vehicles, `rigs.ts`, `animalRigs.ts`, `puppetRigs.ts`, `artImages.ts`, `drawnImages.ts` | Never by hand. If a script changes one of these, stop and check: it moves things in the game. |
| How characters move: `src/core/hero/Hero3D.ts`, `src/core/hero/Mole.ts`, `src/core/three/Bear3D.ts`, `src/core/ui/PuppetChef.ts`, `src/core/farm/Animal.ts` | Yes, only the movement. See "Changing movement" below. |
| How vehicles move: `Vehicle.ts` in `src/core/garage/`; `Truck.ts`, `RoadVehicle.ts`, `Excavator.ts`, `DumpTruck.ts`, `Mixer.ts`, `Crane.ts` in `src/core/construction/`; `Tractor.ts` in `src/core/farm/`; `GarbageTruck.ts`, `RescueTruck.ts`, `Train.ts`, `Plane.ts` in `src/core/city/` | Yes, only how parts swing and settle. See "Changing movement" below. |
| `src/core/ui/spring.ts`, `src/core/hero/heroRigs.ts` | Ask first. Many characters share them. |
| Colors and materials set in `src/`: Bear (`bearMaterials.ts`), the heroes' capes and ropes (`Hero3D.ts`) | Ask first. |
| Everything else in `src/`: steps, recipes, menus, saves, services | No. Write down what you need in the handoff notes. |
| Voice, sound, `ios/`, `.github/`, `package.json` dependencies, version numbers | No. |

**Never run `make-voice`.** It costs the owner money.
**Never start the TestFlight workflow, and never read or print a `.env` file.**

### Changing movement

The owner allowed this on December 29, 2026, because characters move stiffly and joints look awkward.

- You may change poses, springs, and how parts swing, overlap and settle.
- Keep every function, name and value the rest of the game uses. The steps call them.
- Don't change touch spots, where things stand or end up, the order of events, or how long a move takes when the game waits for it.
- The child's touch still gets an answer at once.
- If a smoother move needs a change in a step or a recipe, write it in the handoff notes instead.

Do not replace the renderer, move to WebGPU, upgrade Three.js or Phaser, or restructure the 3D layer. If you think one
of these is needed, explain why and wait.

## Rules that keep the games working

1. **Keep every model key.** The key is the first argument of `new Model(...)`, or of a helper such as
   `photo(...)`. Four crates and baskets get theirs on a later line (`userData.key = ...` in `construction.ts` and `farm.ts`). A renamed or missing model quietly
   falls back to a flat picture or disappears.
2. **Keep each drawing's `width` and `height`.** Changing them moves or resizes things a child has to touch.
3. **Keep the scale.** 1 unit = 100 stage px, y goes up, z comes toward the viewer. The stage is 1600 x 1200.
4. **Keep the middle of each model where it is.** Pieces are placed and turned around it.
5. **Keep joints and part names** for Bear, the Chef, the animals, the heroes and the machines. The game moves them
   by name. Bear is the only model with a skeleton. No other model may use bones or animation clips.
6. **Keep the facts stored on a model** (`photo`, `whole`, `turns`, `lick` and so on). The game reads them.
7. **Keep special material names.** `paint` takes the color the child picks, `flash` lights up, names starting with
   `no-shadow` cast no shadow, and `no-shadow-hole` is invisible ground that hides what is below it.
8. **No image textures inside models, and no Draco, Meshopt or KTX2 compression.** The finished game's security policy
   (`connect-src 'self'`) blocks the way embedded textures load. The dev server does not have that policy, so a
   textured model can look fine in testing and fail in the real app. Use colors, roughness, clearcoat and shape.
9. **No outside files at run time.** The game makes no network calls and must work in airplane mode.

## Limits

| What | Limit |
|---|---|
| Speed | 55 to 60 frames per second on the iPad 8. Only the owner can measure this. |
| Model photos | Under 60 MB per game. Four games are already over and must not grow: Cupcakes 68.1, Build a Road 63.1, Rainbow Pizza 61.8, Pizza 61.7. All games: `art/before/README.md`. |
| One `.glb` file | Under 8 MB. `sky.glb` is already 7.79 MB. The website's offline copy leaves out files over 10 MB. |
| Whole website build | About 200 MB now. Don't add to it without asking. |

Add `?debug` to the address to see frames per second and memory. Your own computer's frame rate does not prove
anything about the iPad 8. Report it as a desktop number.

## Style and content

- Smooth, rounded toy shapes, warm bright colors, light from the top left.
- Nothing to read: no words or numbers on screen for the child.
- Nothing scary, and no weapons or fighting.
- Things a child touches stay large, clear and easy to tell from the background.
- Bear, the Chef, Zip, Scoot, Kite, Tug and the moles must stay recognizable. Improve them; don't redesign them.
- Original designs only. Nothing that resembles a known character, brand or logo.
- No outside model, picture or font without the owner's OK and a license that allows commercial use. Record both.

If you use Blender or generated images, use them as **reference only**. Then build the shape in `scripts/models/`.
There is no way to import finished model files, and `make-models` overwrites files in `src/assets/models/`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Play at `http://localhost:5173` (add `?debug`) |
| `npm run typecheck` | Check the code |
| `node scripts/make-garage-models.ts` | Remake all garage models, fire truck included |
| `node scripts/make-city-models.ts train` | Remake one file. The construction, farm, winter, kitchen and hero scripts take a name too |
| `npm run make-models` | Remake every model. Rarely needed |
| `npm run draw-art` | Remake the shaded flat pictures after changing `art/flat/` |
| `npm run make-pictures -- ui.tile-fire-truck` | Remake only the finished pictures whose key contains that word. Plain `fire-truck` also remakes the app icon picture. Other tiles that show the truck (`ui.world-garage`, `ui.tile-fire-rescue`) need their own words |
| `npm run build` | Make the finished website. Needed before `play-all` |
| `npm run play-all -- garage` | Play a world's games offline from start to sticker |
| `npm run check-art` | Check models against the rules above. After a change the owner approved, `-- --save` makes a new saved list. Never use it just to make an error go away |
| `npm run step-pictures -- --to art/after fire-truck` | Take a picture of every step of a game or world, after `npm run build`. Compare with `art/before/`, which stays as it is |

- `make-pictures`, `play-all` and `step-pictures` start Edge or Chrome in the background and open a local web page. If your sandbox
  blocks that, ask for approval. Don't skip the step.
- Remaking models marks files as changed even when nothing visible changed, because of rounding. **Commit only the files
  you meant to change** and restore the rest.
- A model can appear in several places. The fire truck's models are also used in Fire Rescue, on menu tiles and on the
  app icon. Search for the key before you change it, and check every place.

## For each game or world

1. Look at the pictures of every step in `art/before/`. They show the game before the graphics work, at 1600 x 1200.
2. Change the source, then remake only what it affects.
3. Play it start to finish. Try dragging and tapping, and check that touch spots still line up.
4. Take the same pictures again with `step-pictures` and compare them side by side.
5. Run `typecheck`, `build`, `play-all` for that world, and `check-art`.
6. Update `Docs/GRAPHICS_HANDOFF.md`.
7. Commit the source together with the files it generated: one game or world per branch and pull request.
8. Stop. Give the owner the before and after pictures and the steps to try it on the iPad. Wait for an OK.

Do not say something was tested if it wasn't. Say which checks ran, which failed and which you could not run.

## Handoff notes: `Docs/GRAPHICS_HANDOFF.md`

Keep this file current. The next agent has not seen your conversation. For each game or world, write:

- **Status:** in progress, waiting for the owner, or approved (with the date)
- **Changed:** what looks different and why, and the source files
- **Models:** keys added or removed, and every game that uses a changed model
- **Style decisions:** colors, materials and shapes that later games should copy
- **Numbers:** file size and photo memory, before and after
- **Tried and dropped:** what didn't work, so nobody repeats it
- **Outside help:** any asset or tool used, with its license
- **Needs a game change:** anything that needs work outside your area
- **Known problems and checks not run**
