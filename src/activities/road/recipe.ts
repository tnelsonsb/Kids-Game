import type { JobRecipe, RoadVehicleSpec } from '../../core/construction/types';
import { SIDE_BINS } from '../sharedLayout';

const C = (name: string) => `construction.${name}`;
const R = (name: string) => `road.${name}`;
/** The middle of the road, across the lot (stage y). */
const ROAD_Y = 1000;

/** Things to put by the road, one bin each (four down each side): [picture, what it's called]. */
const DECOS: Array<[string, string]> = [
  [R('deco-cone'), 'road.deco.cone'],
  [R('deco-sign'), 'road.deco.sign'],
  [R('deco-tree'), 'road.deco.tree'],
  [R('deco-lamp'), 'road.deco.lamp'],
  [R('deco-light'), 'road.deco.light'],
  [R('deco-bench'), 'road.deco.bench'],
  [C('deco-tulip'), 'house.deco.tulip'],
  [C('deco-sunflower'), 'house.deco.sunflower'],
];

/** The steamroller: its big drum in front squashes the gravel flat. */
export const ROLLER: RoadVehicleSpec = {
  body: { key: R('roller-body'), at: { x: 5, y: -190 } },
  wheels: [
    { key: R('roller-drum'), at: { x: 110, y: -80 }, radius: 80 },
    { key: C('wheel'), at: { x: -120, y: -53 }, radius: 53, scale: 0.85 },
  ],
  driver: { x: -100, y: -195 },
  driverScale: 0.3,
};

/** The line painter: its yellow paint drips out of the nozzle at the back. */
const PAINTER: RoadVehicleSpec = {
  body: { key: R('painter-body'), at: { x: 0, y: -160 } },
  wheels: [
    { key: C('wheel'), at: { x: -90, y: -31 }, radius: 31, scale: 0.5 },
    { key: C('wheel'), at: { x: 100, y: -31 }, radius: 31, scale: 0.5 },
  ],
  driver: { x: 20, y: -205 },
  driverScale: 0.3,
};

/** The little open-top car (Bear's, and the ones the child sends along). */
const CAR: RoadVehicleSpec = {
  back: { key: R('car-seat'), at: { x: -50, y: -110 } },
  body: { key: R('car-body'), at: { x: 5, y: -95 } },
  wheels: [
    { key: C('wheel'), at: { x: -95, y: -34 }, radius: 34, scale: 0.55 },
    { key: C('wheel'), at: { x: 100, y: -34 }, radius: 34, scale: 0.55 },
  ],
  driver: { x: -40, y: -122 },
  driverScale: 0.28,
};

/**
 * BUILD A ROAD: the dump truck brings gravel, it spreads out, the steamroller squashes
 * it smooth, the line painter paints the yellow lines, things go by the road (signs,
 * trees, lamps...), and then the road is open: Bear drives on it and every tap sends
 * another car along. All tuning is plain data here (e.g. `segments` = how many pieces
 * the road is laid in: fewer = quicker).
 */
export const ROAD: JobRecipe = {
  id: 'road',
  sceneKey: 'Road',
  music: 'construction',
  finaleMusic: 'party',
  backdrop: C('bg-site'),
  counter: 'road.made',
  stickers: [R('sticker-steamroller'), R('sticker-road'), R('sticker-cone'), R('sticker-traffic-light')],
  voice: { intro: 'road.intro', sticker: 'common.sticker', again: 'road.again' },
  hardHat: C('hard-hat'),
  // (The "house" here is just what the road's decorations stick to: the road's top edge.)
  house: {
    at: { x: 800, y: 915 },
    middle: { x: 0, y: -120 },
    hitBox: { x: -700, y: -320, w: 1400, h: 420 },
    primer: 0xffffff,
  },
  site: {
    plot: { x: 800, y: 770 },
    pile: { x: 575, y: 815 },
    truckPark: { x: 1300, y: 802 },
    mixerPark: { x: 1300, y: 680 },
    crane: { x: 330, y: 870 },
    road: { y: ROAD_Y, base: R('road-bed'), segments: 8 },
  },
  steps: [
    {
      type: 'dump',
      icon: C('step-dump'),
      parkX: 640,
      heap: { x: 270, y: 900 },
      heapStages: [R('gravel-1'), R('gravel-2'), R('gravel-3')],
      button: C('lift-button'),
      buttonAt: { x: 1150, y: 1060 },
      holdMs: 3000,
      tilt: 48,
      fullDirt: R('bed-gravel'),
      clod: R('gravel-clod'),
      dust: 0xa9a49b,
      voice: { intro: 'road.dump.intro', hint: 'road.dump.hint', done: 'road.dump.done' },
    },
    {
      type: 'roll',
      icon: R('step-roll'),
      vehicle: ROLLER,
      groundY: ROAD_Y + 62,
      layer: R('road-smooth'),
      toolX: 110,
      spread: R('road-gravel'),
      sound: 'rumble',
      dust: 0x9a958c,
      voice: { intro: 'road.roll.intro', hint: 'road.roll.hint', done: 'road.roll.done' },
    },
    {
      type: 'roll',
      icon: R('step-lines'),
      vehicle: PAINTER,
      groundY: ROAD_Y + 32,
      layer: R('road-lines'),
      toolX: -150,
      sound: 'spray',
      dust: 0xffd84d,
      voice: { intro: 'road.lines.intro', hint: 'road.lines.hint', done: 'road.lines.done' },
    },
    {
      type: 'decorate',
      // The dirt lot becomes a garden: grass, a picket fence, flowers.
      backdrop: C('bg-site-done'),
      icon: C('step-decorate'),
      bin: { back: C('crate-back'), front: C('crate-front') },
      items: DECOS.map(([key, voice], i) => ({ id: key.split('.')[1], key, voice, bin: SIDE_BINS[i] })),
      area: { x: -560, y: -300, w: 1120, h: 260 },
      pieceScale: 1,
      minPieces: 2,
      maxPieces: 14,
      doneHint: 'common.doneHint',
      voice: { intro: 'road.deco.intro', hint: 'road.deco.hint', done: 'road.deco.done' },
    },
    {
      type: 'traffic',
      icon: R('step-drive'),
      car: CAR,
      lanes: [ROAD_Y + 78, ROAD_Y - 5],
      colors: [0xff6b5a, 0x6cc4ff, 0xffd84d, 0x7ed957, 0xb98cff, 0xff9a3d, 0xff8fc8],
      carsForCheck: 3,
      honk: 'honk',
      voice: { intro: 'road.drive.intro', hint: 'road.drive.hint', done: 'road.drive.done' },
    },
  ],
};
