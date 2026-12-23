/**
 * MAKES BEAR CITY'S 3D MODEL FILES (npm run make-models), one per picture group:
 *   src/assets/models/city.glb      the town, the street, houses, tree, lamp (every city game)
 *   src/assets/models/garbage.glb   the garbage truck game
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { city } from './models/city.ts';
import { garbage } from './models/garbage.ts';
import { save } from './models/tools.ts';

const only = process.argv[2];
const files: Record<string, () => Parameters<typeof save>[1]> = { city, garbage };
for (const [name, make] of Object.entries(files)) if (!only || only === name) await save(name, make());
