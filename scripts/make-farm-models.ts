/**
 * MAKES THE FARM WORLD'S 3D MODEL FILES (npm run make-models), one per picture group:
 *   src/assets/models/farm.glb   the four animals, the farmyard, hay, the harvest basket
 *   src/assets/models/feed.glb, garden.glb, eggs.glb, tractor.glb   each game's own things
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { eggHunt } from './models/eggs.ts';
import { farm, feed } from './models/farm.ts';
import { garden } from './models/garden.ts';
import { save } from './models/tools.ts';
import { tractorDay } from './models/tractor.ts';

const only = process.argv[2];
const files: Record<string, () => Parameters<typeof save>[1]> = { farm, feed, garden, eggs: eggHunt, tractor: tractorDay };
for (const [name, make] of Object.entries(files)) if (!only || only === name) await save(name, make());
