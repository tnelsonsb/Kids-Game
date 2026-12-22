/**
 * MAKES THE WINTER WORLD'S 3D MODEL FILES (npm run make-models), one per picture group:
 *   src/assets/models/winter.glb   shared: the Christmas tree, light bulb, star, sled, gift boxes, snowy yard
 *   src/assets/models/tree.glb, snowman.glb, sledding.glb, lights.glb   each game's own things
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { sledding, snowman } from './models/snowplay.ts';
import { street3d } from './models/street.ts';
import { save } from './models/tools.ts';
import { winter } from './models/winter.ts';
import { xmas } from './models/xmas.ts';

const only = process.argv[2];
const files: Record<string, () => Parameters<typeof save>[1]> = { winter, tree: xmas, snowman, sledding, lights: street3d };
for (const [name, make] of Object.entries(files)) if (!only || only === name) await save(name, make());
