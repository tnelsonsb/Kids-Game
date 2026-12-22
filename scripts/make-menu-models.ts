/**
 * MAKES scripts/pictures/menu.glb and places.glb: 3D models that only the finished pictures need (see
 * scripts/make-pictures.ts). They are not part of the game. Run `npm run make-pictures` after it.
 */
import { menu } from './models/menu.ts';
import { places } from './models/places.ts';
import { save } from './models/tools.ts';

await save('menu', menu(), 'scripts/pictures');
await save('places', places(), 'scripts/pictures');
