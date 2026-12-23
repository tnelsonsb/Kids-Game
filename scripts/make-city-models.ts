/**
 * MAKES BEAR CITY'S 3D MODEL FILES (npm run make-models), one per picture group:
 *   src/assets/models/city.glb      the town, the street, houses, tree, lamp (every city game)
 *   src/assets/models/garbage.glb   the garbage truck game
 *   src/assets/models/rescue.glb    the fire rescue game (its truck is firetruck.glb)
 *   src/assets/models/train.glb     the train yard game (its passengers are in farm.glb)
 *   src/assets/models/airport.glb   the airport game (its passengers are in farm.glb)
 * Never edit the .glb files by hand: change scripts/models/ and run this again.
 */
import { city } from './models/city.ts';
import { garbage } from './models/garbage.ts';
import { rescue } from './models/rescue.ts';
import { airport } from './models/airport.ts';
import { train } from './models/train.ts';
import { save } from './models/tools.ts';

const only = process.argv[2];
const files: Record<string, () => Parameters<typeof save>[1]> = { city, garbage, rescue, train, airport };
for (const [name, make] of Object.entries(files)) if (!only || only === name) await save(name, make());
