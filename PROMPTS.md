# Gemini Prompt Pack

Copy-paste prompts for making all the game's art in **Gemini** (or any image tool that accepts
reference images). Work top to bottom: later prompts use earlier results as style references.

## For every prompt
1. In Gemini, **upload** the picture named under *Upload*, then **paste** the prompt.
2. If the result isn't right, say what to change ("arms lower", "less shiny", "same size as before")
   or regenerate. Only keep pictures you're happy with.
3. **Download** it and save it into the `art-inbox/` folder (inside the project) with **exactly** the
   name under *Save as*. (Any image type is fine: PNG, JPG, WebP.)
4. When you've saved one or several, run `npm run art-import`. It removes the magenta background,
   cleans stray specks, cuts sheets into single pictures, sizes everything and puts it in the game.
5. Check the results at `?gallery` (see ASSETS.md), then play.

Tips:
- The magenta background is on purpose: it's a color that appears nowhere in the art, so the
  import can cut everything out perfectly (even white things like the chef's coat).
- For a **sheet** (several items in one picture), the items must not touch. If Gemini squeezes
  them together, ask for "more space between the items".
- Edits ("keep everything identical, only…") should stay the same size and framing; if Gemini
  zooms or moves things, say "same framing as the uploaded image".


---

## 1. Bear: sitting (idle)

**Save as:** `bear-idle.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
A cute brown bear cub in exactly the same art style as the uploaded image, wearing a white bib with red polka dots. Sitting facing us, upper body only from the tummy up, paws resting at his sides, hungry happy expression, mouth closed, eyes open. Portrait picture, centered, the bottom edge cuts across his tummy. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

---

## 2. Bear: blink (edit of idle)

**Save as:** `bear-blink.png`

**Upload first:** the bear-idle picture

**Prompt:**

```text
Edit this image: keep absolutely everything identical, only close his eyes into happy curved lines.
```

---

## 3. Bear: chomp (edit of idle)

**Save as:** `bear-chomp.png`

**Upload first:** the bear-idle picture

**Prompt:**

```text
Edit this image: keep absolutely everything identical, only open his mouth very wide, about to take a big bite.
```

---

## 4. Bear: yummy (edit of idle)

**Save as:** `bear-happy.png`

**Upload first:** the bear-idle picture

**Prompt:**

```text
Edit this image: keep everything identical, only change his face to pure bliss: eyes closed in happy curves, big wide grin, rosy pink cheeks.
```

---

## 5. 8 pizza toppings (one sheet)

**Save as:** `sheet-toppings.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
Eight pizza toppings seen from directly above, each one a single piece, in this order: row 1: a red pepperoni slice; a mushroom slice (beige with a brown cap edge); a black olive ring; a green bell pepper ring. row 2: a yellow pineapple chunk; a red tomato slice with seeds; a purple onion ring; a green basil leaf. Arrange the items in a neat grid with 4 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `topping-pepperoni`, `topping-mushroom`, `topping-olive`, `topping-pepper-green`, `topping-pineapple`, `topping-tomato`, `topping-onion`, `topping-basil`

---

## 6. Dough: ball, half-stretched, flat base

**Save as:** `sheet-dough.png`

**Upload first:** the toppings sheet (as a style reference)

**Prompt:**

```text
Three stages of pizza dough seen from above, left to right: a plump soft round dough ball with a floury highlight; a half-stretched lumpy oval of dough; a perfectly round flat pizza base with a puffy golden crust rim and a pale flat middle. Arrange the items in a neat grid with 3 columns and 1 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `dough-ball`, `dough-medium`, `dough-flat`

---

## 7. Sauce and cheese pieces

**Save as:** `sheet-sauce-cheese.png`

**Upload first:** the toppings sheet (as a style reference)

**Prompt:**

```text
Six items. Row 1: a wooden ladle seen from the front with its scoop full of red tomato sauce, handle pointing up; a round blobby splat of red tomato sauce seen from above (no outline); a blue ceramic bowl heaped with shredded yellow cheese, front view. Row 2: one single straight shred of yellow cheese; one single curled shred of yellow cheese; a round layer of golden melted bubbly pizza cheese with a few browned spots, seen from above. Arrange the items in a neat grid with 3 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `ladle`, `sauce-splat`, `cheese-bowl`, `cheese-shred-1`, `cheese-shred-2`, `cheese-melted`

---

## 8. Board, plate and pizza cutter

**Save as:** `sheet-tools.png`

**Upload first:** the toppings sheet (as a style reference)

**Prompt:**

```text
Four items. Row 1: a round wooden pizza board seen from above; a round white serving plate seen at a slight angle from the front. Row 2: the red handle and metal fork of a pizza cutter WITHOUT its wheel, handle pointing up; the round shiny steel cutting wheel of a pizza cutter on its own, seen flat from the side, with spokes. Arrange the items in a neat grid with 2 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `pizza-board`, `serving-plate`, `cutter-handle`, `cutter-wheel`

---

## 9. Pizza oven

**Save as:** `oven-body.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
A big friendly brick pizza oven with a cute smiling face above the opening, front view, with a little chimney on top and a wide rounded oven opening that is dark and empty inside. Wider than tall. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

---

## 10. Big round buttons + star

**Save as:** `sheet-buttons.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
Five glossy round cartoon buttons and a star, no text. Row 1: a red round button with a white play triangle; a green round button with a white circular arrow around a tiny pizza slice; a blue round button with a white little house. Row 2: a green round button with a big white check mark; a smiling golden star with a cute face; leave the last cell empty. Arrange the items in a neat grid with 3 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `play-button`, `again-button`, `home-button`, `done-button`, `star`, (empty)

---

## 11. Step tracker icons

**Save as:** `sheet-step-icons.png`

**Upload first:** the toppings sheet (as a style reference)

**Prompt:**

```text
Eight small round badge icons with a cream circle background and dark outline, no text. Row 1: a dough ball; a ladle with red sauce; a wedge of yellow cheese; a pepperoni and a mushroom. Row 2: a little brick oven; a pizza cutter; a pizza slice on a plate; a green circle with a white check mark. Arrange the items in a neat grid with 4 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `step-dough`, `step-sauce`, `step-cheese`, `step-toppings`, `step-bake`, `step-slice`, `step-serve`, `step-check`

---

## 12. Reward stickers

**Save as:** `sheet-stickers.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
Six round die-cut stickers with a thick white sticker border, each with a cute smiling character, no text. Row 1: a happy pizza slice; a happy bear cub face; a smiling brick oven. Row 2: a chef hat with a face; a pepperoni with a face; a mushroom with a face. Arrange the items in a neat grid with 3 columns and 2 rows: each item centered in its own equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

*Becomes:* `sticker-pizza`, `sticker-bear`, `sticker-oven`, `sticker-chef-hat`, `sticker-pepperoni`, `sticker-mushroom`

---

## 13. Title picture

**Save as:** `title-logo.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
A big happy round pepperoni pizza with a cute smiling face, wearing a tall white chef hat, sparkles around it. No text. Wider than tall. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow. Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, no shadow and no gradient on the background.
```

---

## 14. Background: kitchen

**Save as:** `bg-kitchen.png`

**Upload first:** your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference

**Prompt:**

```text
A cozy bright cartoon kitchen background, wide landscape. Cream tiled wall with colorful bunting at the top and a sunny window on the right, a wooden countertop running across the lower third with orange cabinets below. The middle of the counter is completely empty and plain. No people, no text. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow.
```

---

## 15. Background: oven corner

**Save as:** `bg-kitchen-oven.png`

**Upload first:** the kitchen background you made

**Prompt:**

```text
The same kitchen style, wide landscape: a warm orange brick wall with pots and pans hanging on a rail at the top left, the same wooden countertop across the lower third. The right half of the picture is plain wall (an oven will be placed there). No people, no oven, no text. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow.
```

---

## 16. Background: dining corner

**Save as:** `bg-dining.png`

**Upload first:** the kitchen background you made

**Prompt:**

```text
A cozy cartoon dining corner, wide landscape, same style: pale blue polka-dot wallpaper, a framed heart picture on the left, a sunny window on the right, a table with a red-and-white checkered tablecloth across the bottom third. The table top is empty. No people, no text. Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, no letters, no logos, no drop shadow.
```

---

Not in this pack yet (they stay as the built-in drawings for now): oven door and timer,
sauce pot and topping bins (two-piece items), the pointing hand, small effects (flour puff,
steam, cheese bubble, crumbs), and the parent gear.
