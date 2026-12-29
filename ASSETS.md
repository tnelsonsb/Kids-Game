# Art Guide

What the child sees is almost all **3D**: smooth, rounded toys with warm colors and light from the top left. Everything is
**made by scripts** in this project, so it all looks like one set of toys. Kids never see text, so pictures do all the talking.

The rules for changing graphics (what may be touched, limits, checks) are in [AGENTS.md](AGENTS.md).

## Three kinds of art
Every thing has a **key**, such as `garage.wheel`: the group (`garage`), a dot, and the name (`wheel`). The same key is used
in all three places below.

| Kind | Made from | Saved in | Used for |
|---|---|---|---|
| **3D models** | `scripts/models/*.ts` (shapes written in code) | `src/assets/models/<file>.glb` | Nearly everything in a game: trucks, animals, food, rooms |
| **Finished pictures** | the models, or a flat drawing turned into clay (`scripts/pictures/`) | `src/assets/pictures3d/<group>/<name>.webp` | Things that never turn: stickers, step icons, buttons, menu tiles, menu backdrops |
| **Flat drawings** | `art/flat/<group>/<name>.svg` | `src/assets/images/<group>/` | Mostly hidden behind the other two, but still needed (see below) |

**Never edit anything in `src/assets/models/`, `pictures3d/` or `images/` by hand.** The scripts write those files, and the
next run would overwrite the change. Change the source, then run the script.

**What the game shows:** the game places the flat picture and moves it. If there is a 3D model or a finished picture with the
same key, that is shown in its place. If not, the flat picture shows. There is no error message, which is why
`npm run check-art` exists.

## 1. The 3D models
A model file holds many models, usually one file per picture group (`garage.glb`, `pool.glb`). There are two kinds:

- **Photo models** (most of them) are only seen from one side: rooms, trees, bins, stickers on a truck. While the game loads,
  one picture is taken of each, and that picture is shown. It costs almost nothing during play, but the photos take memory.
  Each one carries `photo` facts: how to turn it and where the camera stands.
- **Live models** stay real 3D during play because they turn or change: wheels, truck bodies, animals.

**Bear, the Chef and the four heroes** are models too, made of parts that the game moves by name. How Bear is shaped is in
`scripts/make-bear-model.ts`, what he is made of (fur, cloth, shiny eyes) in `src/core/three/bearMaterials.ts`. The approved
toy look is `Docs/bear-3d-reference.html` (open it in a browser with internet).

**To change a model:** edit its file in `scripts/models/`, then run the script for its world:

| World | Command | One file only |
|---|---|---|
| Bear | `node scripts/make-bear-model.ts` | |
| Garage | `node scripts/make-garage-models.ts` | |
| Building Site | `node scripts/make-construction-models.ts` | add a file name: `pool` |
| Farm | `node scripts/make-farm-models.ts` | `eggs` |
| Winter | `node scripts/make-winter-models.ts` | `tree` |
| Kitchen (and Chef) | `node scripts/make-kitchen-models.ts` | `pizza` |
| Bear City | `node scripts/make-city-models.ts` | `train` |
| Whoosh Squad | `node scripts/make-hero-models.ts` | `sky` |
| Things only on menu tiles | `node scripts/make-menu-models.ts` | |

`npm run make-models` makes all of them again (rarely needed). A model is often used in several games and on menu tiles:
search for its key first.

**Then run `npm run check-art`.** It compares every model with a saved list (`scripts/art-list.json`) and stops at a missing or
renamed model, changed `photo` facts, part names or special material names, image textures, compression, animation clips and
files over 8 MB. It doesn't judge looks. After a change that was meant and approved, `npm run check-art -- --save` makes the
new state the saved list. `npm run check-art -- --prove` breaks copies on purpose to show that the check itself works.

## 2. The finished pictures
`npm run make-pictures` makes them all (about two minutes). Add words to make only the keys that contain them:
`npm run make-pictures -- ui.tile-pizza`.

- **Stickers, step icons and most buttons** are clay made from their flat drawing (`scripts/pictures/relief.ts`). To change one,
  change its drawing in `art/flat/`, run `npm run draw-art`, then `make-pictures` for that key.
- **Menu tiles** are little scenes of 3D models, listed in `scripts/pictures/list.ts`: which things stand where, how big, which
  colors. **Backdrops of menus** are pictures of a whole 3D place.
- Run it again after changing a model that is on a tile. Tiles don't update by themselves.
- A word like `fire-truck` also matches the **app icon** (`art/icon/fire-truck.png`). Use `ui.tile-fire-truck` for only the tile.

## 3. The flat drawings
They still matter, even where 3D hides them:

- **Their `width` and `height` set the size of each thing on the stage** (1600 x 1200) and so the spot a child has to touch.
  Changing them moves or resizes things in the game.
- Stickers and step icons are made from them.
- They are what shows if the 3D part can't start on a device.

Most were drawn by a script per game (`scripts/make-*-art.py`, `scripts/garage_art/`). If a script makes the drawing, change
the script, or its next run overwrites your edit. Some of these scripts also write where pieces sit in the game (`layout.ts`,
`rigs.ts`, `animalRigs.ts`).

`npm run draw-art` then does two things: it shades every flat drawing into `src/assets/images/` (`scripts/restyle.ts`), and draws
the pieces of the flat chef and bear (`scripts/draw-art.ts`). Sizes are read from the drawings, so a new one needs no list entry.

A `.png` or `.webp` with the same name next to a file in `src/assets/images/` replaces the flat drawing. It does **not**
replace a 3D model or a finished picture with that key, so today it rarely shows.

## Looking at the art
- **In the game:** `npm run dev`, then `http://localhost:5173`. Add `?debug` for frames per second and memory.
- **`?bear3d`**: the 3D Bear in every pose, with a speed test. **`?lab`**: the chef and bear with buttons for their moves.
- **`?gallery`**: every picture at its size in the game, and `http://localhost:5173/scripts/art-preview.html?h=200&n=pizza/oven-body,ui/star`:
  any flat drawings side by side.
- **Before and after:** `art/before/` has a picture of every step of every game from before the graphics work, and a table of photo
  memory. After `npm run build`, `npm run step-pictures -- --to art/after fire-truck` takes the same pictures again.
  `art/before/` itself stays as it is.

## Style
- Smooth, rounded toy shapes, bright warm colors, light from the top left.
- Anything a child touches is big (100+ px on the 1600 x 1200 stage) and easy to tell from the background.
- No words or numbers, nothing scary, nothing that looks like a known character or brand.
- Models use only colors, shine and shape: no image textures (they fail in the finished app).
- Flat drawings: thick brown outlines (`#4a2c1d`) and flat colors. The scripts do the shading.
