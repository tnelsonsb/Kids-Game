/**
 * MAKES THE CONSTRUCTION WORLD'S 3D MODEL FILES (npm run make-models), one per picture group:
 *   src/assets/models/construction.glb  the site: machines, crane, dirt, the house and its decorations
 *   src/assets/models/road.glb          the road, steamroller, line painter, cars, roadside things
 *   src/assets/models/pool.glb, playground.glb
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { save } from './models/tools.ts';
import { construction } from './models/construction.ts';
import { playground } from './models/playground.ts';
import { pool } from './models/pool.ts';
import { road } from './models/road.ts';

const only = process.argv[2];
const files = { construction, road, pool, playground };
for (const [name, make] of Object.entries(files)) if (!only || only === name) await save(name, make());
