# Art Guide & Asset List

Every picture the game uses, and **how to make replacements** in an image tool (AI or drawing).
The game always uses your PNG if one exists, and falls back to the built-in SVG if not, so you
can replace art one piece at a time and the game keeps working.

## How to make a replacement (step by step)

**Easiest way: use the Gemini prompt pack, [PROMPTS.md](PROMPTS.md).** It has ready-to-paste
prompts for everything, in order, with the exact file name to save each result as.

1. In Gemini, **upload** the reference picture the prompt names, **paste** the prompt, and keep
   regenerating / asking for changes until you like it.
2. **Download** it into the **`art-inbox/`** folder (inside the project) with the *Save as* name.
   Any format works (PNG, JPG, WebP). Several items on one "sheet" are fine; that's what the
   sheet prompts do.
3. Run **`npm run art-import`**. It does all the fiddly work:
   - removes the background: the solid **magenta** backdrop the prompts ask for, a white/grey
     one, a fake painted checkerboard, or keeps real transparency
   - cleans up stray specks and leftover bits
   - cuts sheets into single pictures
   - trims, resizes and centers each one on its exact canvas (2x the in-game size; character
     poses all at the same scale with feet in the same spot)
   - saves it with the right name in the right folder (backgrounds as compact `.webp`)
   - moves the original to `art-inbox/done/`
4. **Check it** in the art gallery: run `npm run dev`, open `http://<PC-IP>:5173/?gallery` on the
   iPad. Every asset is shown at its real game size; ⚠ marks problems. Tap the bottom left/right to
   change page; page 1 shows the characters acting out their poses.
5. Play it in the game, then ask Claude to commit & publish.

**Doing it by hand instead** (any tool): make a PNG with a truly transparent background at the
**PNG size** in the tables (2x the target size, same shape), and save it next to the SVG with the
same name, e.g. `src/assets/images/pizza/topping-olive.png`. To make a background transparent:
- **iPad:** open it in Photos, press and hold the subject, **Copy** (or *Lift Subject*), paste as a new image.
- **Windows 11:** **Paint** → **Remove background** → **Save as → PNG**.
Or just drop it in `art-inbox/` and let `npm run art-import` handle it.

### Style prompt (paste this every time, then add the asset description)

> Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines,
> soft cel shading with gentle highlights, warm bright friendly colors, simple shapes,
> front view, single centered subject, isolated, plain background, no text, no letters,
> no logos, no drop shadow.

Add for characters: *"same character as the reference image, full body, feet at the bottom
of the picture"*. Add for food: *"top-down view"* for things that lie on the pizza
(toppings, dough, sauce, cheese), *"front view"* for containers (bins, pot, bowl, oven).

### Rules that keep everything consistent
- Outlines dark brown (not black), roughly the same thickness on everything.
- Light comes from the **top-left** (highlights top-left, shading bottom-right).
- No text, numbers or letters anywhere a child sees (except the parent gear).
- Things that sit **on the pizza** are drawn **from above**; everything else from the front.
- Keep file sizes sensible: under ~1 MB per PNG (backgrounds up to ~2.5 MB).
- Check your tool's terms allow use in an app you might publish one day.

### Pieces that must line up
Some items are two files stacked (bin back + front, sauce pot back + front, oven body + door).
Make both from **one** picture: export the whole thing twice and erase the part that doesn't
belong in each, so they match exactly. If that's too fiddly, replace the pair together or
leave it as SVG for now.

---

## Asset list

**How to read it**
- **Folder** is inside `src/assets/images/`. Key = folder + name: `pizza/topping-olive.png` ->
  `pizza.topping-olive`.
- **Target size** = how big it appears on the game's 1600 × 1200 stage (width × height).
  **PNG size = 2 × target size** (e.g. 110 × 110 -> **220 × 220 px**).
- **Separate piece?** "Yes" = it moves on its own (see *Pieces that must line up*).
- ⭐ = biggest visual impact, do these first.
- Drawn by code, no file needed: confetti, sparkles, tap ripples, sauce/cheese "paint" (made
  from the splat/shred pictures), cut lines, the finished pizza.
- Rows for items the game doesn't use yet (heaps, peel, oven glow/inside/shine/smoke, cut-guide,
  sauce-full/drip, cheese-layer, sticker-shine, tile-pizza) can be skipped for now.

---

## 1. Shared: buttons, hints, rewards

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| play-button.svg | ui | Big round red "play" button with white triangle | 360 × 360 | No (squashes as one) |
| hand-pointer.svg | ui | Cartoon pointing hand for "do this" hints; fingertip near top-left | 150 × 190 | No |
| star.svg | ui | Smiling gold star (progress / reward) | 90 × 86 | No |
| again-button.svg | ui | "Make another pizza": round green button, circular arrow around a small pizza | 260 × 260 | No |
| home-button.svg | ui | "Back to the kitchen": round blue button with a little house | 260 × 260 | No |
| done-button.svg | ui | "I'm finished" big green check (toppings step) | 220 × 220 | No |
| parent-button.svg | ui | Small, plain, low-contrast gear for the parent corner (meant to be overlooked) | 72 × 72 | No |
| step-dough.svg | ui | Step tracker icon: dough ball | 90 × 90 | No |
| step-sauce.svg | ui | Step tracker icon: ladle of sauce | 90 × 90 | No |
| step-cheese.svg | ui | Step tracker icon: cheese pile | 90 × 90 | No |
| step-toppings.svg | ui | Step tracker icon: pepperoni + mushroom | 90 × 90 | No |
| step-bake.svg | ui | Step tracker icon: little oven | 90 × 90 | No |
| step-slice.svg | ui | Step tracker icon: pizza cutter | 90 × 90 | No |
| step-serve.svg | ui | Step tracker icon: slice on a plate | 90 × 90 | No |
| step-check.svg | ui | Green tick badge placed on a finished step icon | 44 × 44 | No |
| ⭐ title-logo.svg | ui | Title picture: a big happy pizza wearing a chef hat (no words) | 760 × 520 | Hat bounces separately (next row). If you make the logo as one PNG with the hat drawn in, skip the hat file: the game then hides the separate hat |
| title-logo-hat.svg | ui | The chef hat from the title picture | 300 × 220 | (part of title-logo) |
| tile-pizza.svg | ui | Kitchen-hub tile for this game (Milestone 5) | 360 × 360 | No |

## 2. Backgrounds

Any wide landscape picture works (the import crops it to the right shape and saves a 2800 px
wide WebP). Only the middle ~80% is always visible (the edges show on wider iPads), so keep important things in the middle and keep the **lower-middle area plain**
(that's where the pizza, oven and table sit). The countertop/table front edge should run across
at about 70% of the height. No characters in backgrounds.

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| ⭐ kitchen.svg | bg | Main kitchen: tiled wall, bunting, window, countertop (exists) | 2000 × 1400 | No |
| ⭐ kitchen-oven.svg | bg | Kitchen wall for the bake step (oven pieces sit on top) | 2000 × 1400 | No |
| ⭐ dining.svg | bg | Cozy dining corner: table, tablecloth, window, for serving | 2000 × 1400 | No |

## 3. Chef: drawn in code (no pictures needed)

The chef is a **puppet drawn in code** (scripts/draw-art.ts): separate shaded pieces (body, apron,
arms, head, eyes, brows, mouths, hat) that the game moves smoothly every frame. To change how he
looks, ask Claude to change the drawing and run `npm run draw-art`. Your Gemini chef pictures are
kept in `art-inbox/gemini-chef/` as a style reference.

## 4. ⭐ Customer (serve step): a hungry bear cub, poses

Same idea as the chef. **Every bear pose: 880 × 1080 px PNG** (target 440 × 540). The bear
**sits facing us, centered; the bottom of the picture is his tummy/lap** (the table and plate
cover his lower half in the game). Same size and spot in every pose.

| Filename | Folder | What it is | PNG size | Needed? |
|---|---|---|---|---|
| bear-idle.png | chars | Sitting, looking hungry and happy, mouth closed, eyes open | 880 × 1080 | ⭐ required for the new bear |
| bear-blink.png | chars | Exactly idle with eyes closed | 880 × 1080 | Optional |
| bear-chomp.png | chars | Mouth wide open, about to bite | 880 × 1080 | Optional (chewing) |
| bear-happy.png | chars | Eyes closed in bliss, big grin, rosy cheeks ("yum!") | 880 × 1080 | Optional |
| crumb.png | chars | A crust crumb (falls while chomping) | 48 × 40 | Optional |

Until `bear-idle.png` exists the game uses the built-in SVG bear parts.

## 5. Dough step

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| pizza-board.svg | pizza | Round wooden board the pizza is made on (all steps until bake) | 760 × 760 | No |
| dough-ball.svg | pizza | Plump, soft dough ball with a floury highlight | 300 × 260 | No (squishes as one) |
| dough-medium.svg | pizza | Half-stretched lumpy oval dough (middle stage) | 480 × 420 | No (cross-fades between stages) |
| dough-flat.svg | pizza | Round stretched pizza base with a puffy crust rim | 640 × 640 | No |
| flour-puff.svg | pizza | Soft white flour cloud (particle while rubbing) | 80 × 70 | No (particle) |

## 6. Sauce step

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| sauce-pot-back.svg | pizza | Back half of the red sauce pot, with sauce surface | 320 × 220 | Yes (ladle sits between back and front) |
| sauce-pot-front.svg | pizza | Front half of the pot (drawn over the ladle) | 320 × 200 | Yes |
| ladle.svg | pizza | Big wooden ladle, scoop full of sauce | 200 × 300 | Yes (dragged, tilts while painting) |
| sauce-splat.svg | pizza | Round blobby sauce "brush" stamped where the ladle goes | 110 × 110 | No (painted repeatedly by code) |
| sauce-full.svg | pizza | Neat full sauce circle (shown when "covered enough") | 560 × 560 | No (fades in to tidy up) |
| sauce-drip.svg | pizza | Small sauce drop (particle) | 30 × 38 | No (particle) |

## 7. Cheese step

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| cheese-bowl.svg | pizza | Bowl heaped with shredded cheese | 300 × 220 | No (dragged, tilts to pour) |
| cheese-shred-1.svg | pizza | Single cheese shred, straight | 46 × 16 | No (falling particle) |
| cheese-shred-2.svg | pizza | Single cheese shred, curled | 42 × 22 | No (falling particle) |
| cheese-layer.svg | pizza | Even layer of unmelted shreds over the sauce | 560 × 560 | No (fades in when "covered enough") |
| cheese-melted.svg | pizza | Golden melted cheese with browned spots | 560 × 560 | No (cross-fades in during baking) |

## 8. Toppings step

Each topping is one piece the child drags. The bins hold a heap of the same topping, with the
bin front drawn over it so the pieces look like they're inside.

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| bin-back.svg | pizza | Back of a topping bin (wooden crate) | 260 × 170 | Yes (heap sits between back and front) |
| bin-front.svg | pizza | Front of the bin, drawn over the heap | 260 × 130 | Yes |
| topping-pepperoni.svg | pizza | Red pepperoni slice with darker spots | 110 × 110 | No |
| topping-mushroom.svg | pizza | Mushroom slice, beige with brown edge | 110 × 100 | No |
| topping-olive.svg | pizza | Black olive ring | 80 × 80 | No |
| topping-pepper-green.svg | pizza | Green bell pepper ring | 110 × 100 | No |
| topping-pineapple.svg | pizza | Yellow pineapple chunk | 100 × 90 | No |
| topping-tomato.svg | pizza | Red tomato slice with seeds | 110 × 110 | No |
| topping-onion.svg | pizza | Purple onion ring | 110 × 100 | No |
| topping-basil.svg | pizza | Green basil leaf | 100 × 80 | No |
| heap-pepperoni.svg | pizza | Pile of pepperoni filling a bin | 230 × 120 | No (wiggles in the bin) |
| heap-mushroom.svg | pizza | Pile of mushroom slices | 230 × 120 | No |
| heap-olive.svg | pizza | Pile of olives | 230 × 120 | No |
| heap-pepper-green.svg | pizza | Pile of green pepper rings | 230 × 120 | No |
| heap-pineapple.svg | pizza | Pile of pineapple chunks | 230 × 120 | No |
| heap-tomato.svg | pizza | Pile of tomato slices | 230 × 120 | No |
| heap-onion.svg | pizza | Pile of onion rings | 230 × 120 | No |
| heap-basil.svg | pizza | Pile of basil leaves | 230 × 120 | No |

## 9. Bake step

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| oven-body.svg | pizza | Big friendly brick pizza oven with an empty window opening | 900 × 820 | Yes (base; wobbles with happy "bounce" when done) |
| oven-inside.svg | pizza | Dark warm inside of the oven, seen through the window | 520 × 300 | Yes (behind the pizza) |
| oven-glow.svg | pizza | Soft orange glow over the oven inside | 560 × 340 | Yes (pulses while baking) |
| oven-door.svg | pizza | Oven door with round glass window and handle, hinged at bottom | 560 × 330 | Yes (pops open with a bounce) |
| oven-glass-shine.svg | pizza | White shine streaks for the door glass | 300 × 160 | Yes (slides across) |
| oven-timer.svg | pizza | Round egg-timer dial face (colored segments, no numbers) | 150 × 150 | Yes (face) |
| oven-timer-hand.svg | pizza | Timer pointer, pivot at center | 20 × 70 | Yes (rotates) |
| oven-chimney-smoke.svg | pizza | Puffy cloud from the chimney | 140 × 110 | No (particle) |
| pizza-peel.svg | pizza | Long wooden paddle for sliding the pizza into the oven | 760 × 960 | Yes (dragged with the pizza on it) |
| steam-wisp.svg | pizza | Curly white steam wisp | 90 × 140 | No (rises and fades) |
| cheese-bubble.svg | pizza | Little cheese bubble that pops | 40 × 40 | No (particle) |

## 10. Slice step

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| cutter-handle.svg | pizza | Pizza cutter handle and fork | 160 × 240 | Yes (dragged) |
| cutter-wheel.svg | pizza | Round steel cutter wheel, pivot at center | 120 × 120 | Yes (spins as it moves) |
| cut-guide.svg | pizza | Dotted line showing where to cut (fades in as a hint) | 680 × 24 | No (rotated per cut) |

## 11. Serve step and reward

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| serving-plate.svg | pizza | Plate on the table that the slice goes onto | 400 × 260 | No |
| sticker-pizza.svg | stickers | Reward sticker: smiling pizza | 240 × 240 | No |
| sticker-chef-hat.svg | stickers | Reward sticker: chef hat | 240 × 240 | No |
| sticker-bear.svg | stickers | Reward sticker: happy bear cub | 240 × 240 | No |
| sticker-pepperoni.svg | stickers | Reward sticker: pepperoni with a face | 240 × 240 | No |
| sticker-oven.svg | stickers | Reward sticker: smiling oven | 240 × 240 | No |
| sticker-mushroom.svg | stickers | Reward sticker: mushroom with a face | 240 × 240 | No |
| sticker-shine.svg | stickers | Diagonal shine that sweeps across a new sticker | 240 × 240 | Yes (overlay, slides across) |

---

The cooking pieces (sections 5–10) are the ones a future food (tacos, sundaes) would replace;
the chef, bear, buttons, step tracker and sticker system are reused as they are.
