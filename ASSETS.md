# Pizza Game: Image Asset List

Every picture the pizza game needs, for Milestones 2–3. Whoever makes the art (me now, a
professional later) works from this list.

**How to read it**
- **Folder** is inside `src/assets/images/`. The game finds each file by folder + name:
  `pizza/topping-pepperoni.svg` → key `pizza.topping-pepperoni`.
- **Target size** = how big it appears on the game's 1600 × 1200 stage, width × height.
  Replacement art made as PNG should be **2× that size** (e.g. 110 × 110 → 220 × 220 px), with a
  transparent background.
- **Separate piece?** "Yes" means the item is split into parts that move on their own, so each
  part is its own file (listed on its own row). Those parts must line up exactly when stacked.
- **Style for all art:** warm cartoon, thick dark-brown outlines (`#4a2c1d`), soft shading,
  white highlight shapes, bright warm colors, no text anywhere.
- Things drawn by code (not files): confetti, sparkles, tap ripples, the sauce "paint", the
  cut lines, and the finished pizza (it's assembled live from the layers below).

> Status after Milestone 3: made (in our own placeholder-plus style): everything the game
> uses, including the chef (all parts), title logo + hat, kitchen-oven and dining backgrounds,
> 6 stickers, steam wisp, cheese bubble, crumb. Still not made (not needed by the game yet):
> parent-button, tile-pizza (Milestone 4/5), heaps, peel, oven glow/inside/glass-shine/smoke,
> cut-guide, flour/sauce extras, bear cheeks/arms, sticker-shine. The game draws simple
> stand-ins where these would go.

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
| title-logo.svg | ui | Title picture: a big happy pizza wearing a chef hat (no words) | 760 × 520 | Yes: hat bounces separately → see next row |
| title-logo-hat.svg | ui | The chef hat from the title picture | 300 × 220 | (part of title-logo) |
| tile-pizza.svg | ui | Kitchen-hub tile for this game (Milestone 5) | 360 × 360 | No |

## 2. Backgrounds

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| kitchen.svg | bg | Main kitchen: tiled wall, bunting, window, countertop (exists) | 2000 × 1400 | No |
| kitchen-oven.svg | bg | Kitchen wall for the bake step (oven pieces sit on top) | 2000 × 1400 | No |
| dining.svg | bg | Cozy dining corner: table, tablecloth, window, for serving | 2000 × 1400 | No |

## 3. Chef character (appears in every step)

Built from parts so the chef can blink, talk, bob, and react.

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| chef-body.svg | chars | Chef's body: white coat, red neckerchief | 300 × 340 | Yes (base layer, bobs) |
| chef-head.svg | chars | Round friendly face without eyes/mouth | 240 × 230 | Yes (tilts) |
| chef-hat.svg | chars | Tall puffy chef hat | 220 × 190 | Yes (bounces late, "follow-through") |
| chef-eyes-open.svg | chars | Big shiny eyes | 130 × 60 | Yes (swaps for blink) |
| chef-eyes-closed.svg | chars | Happy closed-eye curves (blink / laugh) | 130 × 40 | Yes |
| chef-mouth-smile.svg | chars | Gentle smile | 90 × 40 | Yes (swaps when talking) |
| chef-mouth-open.svg | chars | Open "talking/cheering" mouth | 90 × 60 | Yes |
| chef-mouth-oh.svg | chars | Small round "ooh!" mouth (surprise, oven opening) | 50 × 50 | Yes |
| chef-arm-left.svg | chars | Left arm with mitt, pivot at shoulder | 110 × 200 | Yes (waves, points) |
| chef-arm-right.svg | chars | Right arm with thumbs-up hand, pivot at shoulder | 110 × 200 | Yes (thumbs-up, claps) |
| chef-mustache.svg | chars | Curly mustache (wiggles when talking) | 120 × 40 | Yes |

## 4. Customer (serve step): a hungry bear cub

| Filename | Folder | What it is | Target size | Separate piece? |
|---|---|---|---|---|
| bear-body.svg | chars | Bear cub sitting at the table, with bib | 360 × 360 | Yes (bounces on cheers) |
| bear-head.svg | chars | Bear head with ears, no eyes/mouth | 280 × 250 | Yes (tilts, nods while chewing) |
| bear-eyes-open.svg | chars | Eyes looking at the pizza | 130 × 50 | Yes (blink swap) |
| bear-eyes-closed.svg | chars | Blissful closed eyes ("yum!") | 130 × 36 | Yes |
| bear-mouth-closed.svg | chars | Closed smiling mouth (chewing frame 1) | 80 × 40 | Yes (chomp animation) |
| bear-mouth-open.svg | chars | Wide open mouth (chomp frame 2) | 100 × 80 | Yes |
| bear-mouth-happy.svg | chars | Big grin for the cheer | 110 × 60 | Yes |
| bear-cheeks.svg | chars | Pink blush circles (appear when happy) | 200 × 50 | Yes (fade in) |
| bear-arm-left.svg | chars | Left paw, pivot at shoulder | 100 × 160 | Yes (holds slice, waves) |
| bear-arm-right.svg | chars | Right paw, pivot at shoulder | 100 × 160 | Yes (rubs tummy, cheers) |
| crumb.svg | chars | A crust crumb (falls while chomping) | 24 × 20 | No (particle) |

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

**Total:** 99 image files: 18 shared UI, 3 backgrounds, 11 chef, 11 bear, 48 pizza-step
pieces and 8 stickers. 4 already exist (play button, hand, star, kitchen background). The cooking pieces (sections 5–10) are
the ones a future food (tacos, sundaes) would replace; the chef, buttons, step tracker and
sticker system are reused as they are.
