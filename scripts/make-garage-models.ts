/**
 * MAKES THE GARAGE'S 3D MODEL FILES (npm run make-models), one file per picture group:
 *   src/assets/models/garage.glb     what every vehicle shares (scripts/models/garage.ts)
 *   src/assets/models/<vehicle>.glb  each vehicle (scripts/models/<vehicle>.ts, made from the
 *                                    shapes in scripts/models/vehicle.ts)
 * Each model is named after the picture it replaces ("garage.wheel"). Never edit the .glb
 * files by hand: change these scripts and run them again.
 */
import { fireTruck } from './models/firetruck.ts';
import { garage } from './models/garage.ts';
import { monsterTruck } from './models/monstertruck.ts';
import { policeCar } from './models/policecar.ts';
import { raceCar } from './models/racecar.ts';
import { save } from './models/tools.ts';

await Promise.all([
  save('garage', garage()),
  save('firetruck', fireTruck()),
  save('monstertruck', monsterTruck()),
  save('racecar', raceCar()),
  save('policecar', policeCar()),
]);
