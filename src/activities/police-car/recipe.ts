import { makeVehicle } from '../garageShared';
import { POLICE_CAR_LAYOUT as L } from './layout';

/**
 * THE POLICE CAR (played by the garage engine, core/garage): the body, two wheels and
 * the light bar snap onto the frame → paint → stickers → Bear drives, stops for a mother
 * duck and her ducklings, and the lights flash while they waddle safely across.
 * Art: scripts/garage_art/police_car.py (images "policecar.*" and shared "garage.*").
 */
const P = (name: string) => `policecar.${name}`;
const G = (name: string) => `garage.${name}`;

export const POLICE_CAR = makeVehicle({
  id: 'police-car',
  sceneKey: 'PoliceCar',
  group: 'policecar',
  voice: 'policecar',
  layout: L,
  seat: 'interior',
  wheel: G('wheel'),
  top: {
    id: 'lightbar',
    pieces: [
      { key: P('lightbar'), at: L.lightbar },
      { key: P('light-red'), at: L['light-red'], flash: [0x777777, 0xffffff] },
      { key: P('light-blue'), at: L['light-blue'], flash: [0xffffff, 0x777777] },
    ],
    voice: 'policecar.part.lights',
  },
  at: { x: 790, y: 560 },
  hitBox: { x: -340, y: -230, w: 710, h: 430 },
  driver: { at: { x: L.driver.x, y: 2 }, scale: 0.34 },
  stickerArea: { x: -290, y: -20, w: 600, h: 120 },
  tapSound: 'siren',
  special: { kind: 'ducks', duck: G('duck') },
  stickers: [G('sticker-police-car'), G('sticker-badge'), G('sticker-duck'), G('sticker-police-lights')],
});
