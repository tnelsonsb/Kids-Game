/** Materials every vehicle uses, so the whole garage looks like one set of toys. */
import { mat } from './tools.ts';

/** The body: white here, the game gives it the chosen color. */
export const PAINT = mat('#ffffff', { name: 'paint', rough: 0.36, coat: 0.7 });
export const WHITE = mat('#ffffff', { rough: 0.35, coat: 0.5, glow: 0.16, glowColor: '#9cc8ff' });
export const CHROME = mat('#d3e0f0', { rough: 0.28, metal: 0.25, glow: 0.1, glowColor: '#9cc8ff' });
export const STEEL = mat('#7d8b9c', { rough: 0.45, metal: 0.2 });
export const DARK = mat('#454653', { rough: 0.55 });
export const TIRE = mat('#454653', { rough: 0.85 });
export const RED = mat('#ff5a4d', { rough: 0.35, coat: 0.6 });
export const YELLOW = mat('#ffcf3f', { rough: 0.38, coat: 0.5 });
export const GLASS = mat('#bfe9ff', { alpha: 0.22, rough: 0.08 });
/** How vehicles are turned: a little toward us, seen a little from above (radians). The game
 *  uses the same numbers for the live vehicle (src/core/garage/Vehicle.ts, VEHICLE_3D). */
export const TURN = { yaw: -0.28, pitch: 0.14 };
/** The game's camera already looks down this much; the photographed models have to add it. */
export const CAMERA_TILT = (6 * Math.PI) / 180;
