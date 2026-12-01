import { makeVehicle } from '../garageShared';
import { FIRE_TRUCK_LAYOUT as L } from './layout';

/**
 * THE FIRE TRUCK (played by the garage engine, core/garage): put the body, two wheels
 * and the ladder onto the frame on the lift → paint it any color → stick on stars,
 * flames and more → Bear drives it, and the child sprays water on a little pretend
 * fire. Art: scripts/garage_art/fire_truck.py (images "firetruck.*" and shared "garage.*").
 */
const F = (name: string) => `firetruck.${name}`;
const G = (name: string) => `garage.${name}`;

export const FIRE_TRUCK = makeVehicle({
  id: 'fire-truck',
  sceneKey: 'FireTruck',
  group: 'firetruck',
  voice: 'firetruck',
  layout: L,
  seat: 'interior',
  wheel: G('wheel'),
  top: {
    id: 'ladder',
    pieces: [
      { key: F('ladder'), at: L.ladder },
      { key: F('siren'), at: L.siren, flash: [0x4da3ff, 0xffffff, 0xff4d4d] },
    ],
    voice: 'firetruck.part.ladder',
  },
  at: { x: 790, y: 560 },
  hitBox: { x: -350, y: -200, w: 720, h: 420 },
  driver: { at: { x: L.driver.x + 4, y: 26 }, scale: 0.4 },
  stickerArea: { x: -300, y: -100, w: 640, h: 210 },
  tapSound: 'siren',
  special: { kind: 'fire', logs: G('fire-logs'), flame: G('flame'), waterFrom: { x: -77, y: -24 } },
  stickers: [G('sticker-fire-truck'), G('sticker-helmet'), G('sticker-hose'), G('sticker-wrench'), G('sticker-ladder'), G('sticker-siren')],
});
