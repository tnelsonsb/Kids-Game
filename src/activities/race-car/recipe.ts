import { makeVehicle } from '../garageShared';
import { RACE_CAR_LAYOUT as L } from './layout';

/**
 * THE RACE CAR (played by the garage engine, core/garage): the body, two wheels and
 * the wing snap onto the frame → paint (the wing too) → stickers → Bear sits in the open
 * cockpit and zooms across the checkered finish line into confetti.
 * Art: scripts/garage_art/race_car.py (images "racecar.*" and shared "garage.*").
 */
const R = (name: string) => `racecar.${name}`;
const G = (name: string) => `garage.${name}`;

export const RACE_CAR = makeVehicle({
  id: 'race-car',
  sceneKey: 'RaceCar',
  group: 'racecar',
  voice: 'racecar',
  layout: L,
  seat: 'seat',
  wheel: G('wheel'),
  top: { id: 'spoiler', pieces: [{ key: R('spoiler'), at: L.spoiler, paint: true }], voice: 'racecar.part.wing' },
  at: { x: 790, y: 600 },
  hitBox: { x: -350, y: -140, w: 720, h: 310 },
  driver: { at: { x: L.driver.x, y: 31 }, scale: 0.42 },
  stickerArea: { x: -290, y: 10, w: 600, h: 80 },
  tapSound: 'vroom',
  special: { kind: 'finish', line: G('finish-line'), flag: G('finish-flag') },
  stickers: [G('sticker-race-car'), G('sticker-checkered-flag'), G('sticker-trophy'), G('sticker-stopwatch')],
});
