import { makeVehicle } from '../garageShared';
import { MONSTER_TRUCK_LAYOUT as L } from './layout';

/**
 * THE MONSTER TRUCK (played by the garage engine, core/garage): the body, two giant
 * wheels and the roll bar with its lights snap onto the frame → paint → stickers → Bear
 * drives up a ramp and jumps right over a row of little toy cars.
 * Art: scripts/garage_art/monster_truck.py (images "monstertruck.*" and shared "garage.*").
 */
const M = (name: string) => `monstertruck.${name}`;
const G = (name: string) => `garage.${name}`;

export const MONSTER_TRUCK = makeVehicle({
  id: 'monster-truck',
  sceneKey: 'MonsterTruck',
  group: 'monstertruck',
  voice: 'monstertruck',
  layout: L,
  seat: 'interior',
  wheel: G('wheel-big'),
  top: {
    id: 'rollbar',
    pieces: [
      { key: M('rollbar'), at: L.rollbar },
      { key: M('lights'), at: L.lights, flash: [0x777777, 0xffffff] },
    ],
    voice: 'monstertruck.part.lights',
  },
  at: { x: 790, y: 520 },
  hitBox: { x: -340, y: -250, w: 710, h: 500 },
  driver: { at: { x: L.driver.x, y: -70 }, scale: 0.32 },
  stickerArea: { x: -300, y: -125, w: 620, h: 115 },
  tapSound: 'honk',
  special: { kind: 'jump', ramp: G('ramp'), cars: [G('toy-car-red'), G('toy-car-blue'), G('toy-car-yellow')] },
  stickers: [G('sticker-monster-truck'), G('sticker-big-wheel'), G('sticker-jump'), G('sticker-toy-car')],
});
