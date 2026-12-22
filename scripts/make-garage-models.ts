/**
 * MAKES THE GARAGE'S 3D MODEL FILES (npm run make-models), one file per picture group:
 *   src/assets/models/garage.glb     what every vehicle shares (scripts/models/garage.ts)
 *   src/assets/models/firetruck.glb  the fire truck (scripts/models/firetruck.ts)
 * Each model is named after the picture it replaces ("garage.wheel"). Never edit the .glb
 * files by hand: change these scripts and run them again.
 */
import { fireTruck } from './models/firetruck.ts';
import { garage } from './models/garage.ts';
import { save } from './models/tools.ts';

await Promise.all([save('garage', garage()), save('firetruck', fireTruck())]);
