# Art Guide

All of the game's art is **drawn in code, in one soft-shaded style**, so every food looks like it
belongs together. Kids never see text, so pictures do all the talking.

## How it works
1. **Flat drawings** live in `art/flat/<group>/<name>.svg` (plain shapes with brown outlines).
   Each food has its own group: `pizza`, `rainbow`, `cupcake`, `smoothie`; plus `ui`, `bg`,
   `stickers`, `chars`.
2. **`npm run draw-art`** does two things:
   - the *style pass* (`scripts/restyle.ts`): adds the soft 3D-style shading to every flat drawing
     and writes the result to `src/assets/images/` (what the game uses). Backgrounds get a gentler
     version. Never edit those output files; edit the flat drawing and re-run.
   - the *puppets* (`scripts/draw-art.ts`): draws the chef and the bear as separate pieces that
     the game moves smoothly, plus the pizza's pepperoni and flat dough.
3. Each food's flat drawings were made by its own script, so a whole food can be redrawn or
   recolored at once: `python scripts/make-rainbow-art.py`, `make-cupcake-art.py`,
   `make-smoothie-art.py` (shared helpers in `scripts/artlib.py`). Then `npm run draw-art`.
4. Picture sizes are read from each drawing's own `width`/`height`, so a new picture needs no
   list entry: drop it in `art/flat/<group>/` and run `npm run draw-art`.

## Checking art
- **Preview page** (with `npm run dev` running): `http://localhost:5173/scripts/art-preview.html?h=200&n=pizza/oven-body,ui/star`
  shows any pictures side by side.
- **`?gallery`** in the game's address: every picture at its real in-game size.
- **`?lab`**: the chef and bear puppets with buttons to try all their moves.

## Style rules
- Warm cartoon, thick brown outlines (`#4a2c1d`), bright friendly colors, big simple shapes.
- Light comes from the top-left (the style pass does the shading; draw flat colors).
- Things that are stamped many times (sauce, frosting blobs) stay flat, or they look spotty.
- Anything a child touches should be big: aim for 100+ px on the 1600 x 1200 stage.

## Using a painted picture instead (optional)
A `.png` or `.webp` with the same name next to a generated `.svg` (e.g.
`src/assets/images/pizza/topping-olive.png`) replaces it, at the same on-screen size. Make it 2x
the size with a truly transparent background. This isn't the plan, but it still works.
