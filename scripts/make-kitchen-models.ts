/**
 * MAKES THE KITCHEN'S 3D MODEL FILES (npm run make-models [name]):
 *   chef.glb, chars.glb       the little chef; the props of Bear's surprises
 *   baking.glb                the big bowl and what goes in it (pancakes, cupcakes)
 *   bg.glb, oven.glb, cook.glb   the rooms, the oven, and small things the oven games share
 *   smoothie, sandwich, pancake, pizza, rainbow, cupcake .glb   each game's own things
 * Which game loads which: `models` in src/activities/<id>/index.ts.
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { baking, chars } from './models/baking.ts';
import { chef } from './models/chef.ts';
import { cupcake } from './models/cupcake.ts';
import { pancake, sandwich } from './models/pancake.ts';
import { cook, oven, pizza, rainbow, rooms } from './models/pizza.ts';
import { smoothie } from './models/smoothie.ts';
import { save } from './models/tools.ts';

const only = process.argv.slice(2);
const files: Record<string, () => Parameters<typeof save>[1]> = { chef, chars, baking, bg: rooms, oven, cook, smoothie, sandwich, pancake, pizza, rainbow, cupcake };
for (const [name, make] of Object.entries(files)) if (!only.length || only.includes(name)) await save(name, make());
