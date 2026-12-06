import type { JobRecipe } from '../../core/construction/types';
import { SIDE_BINS } from '../sharedLayout';

const C = (name: string) => `construction.${name}`;
const PILE = [C('pile-1'), C('pile-2'), C('pile-3')];

/** The paint colors (their words are shared with the garage: "Red!", "Blue!"...). */
const COLORS: Array<[string, number]> = [
  ['red', 0xff6b5a],
  ['orange', 0xff9a3d],
  ['yellow', 0xffd84d],
  ['green', 0x7ed957],
  ['blue', 0x6cc4ff],
  ['purple', 0xb98cff],
  ['pink', 0xff8fc8],
  ['white', 0xffffff],
];
/** Things to stick on the house; one bin each (four down each side). */
const DECOS = ['door', 'tulip', 'sunflower', 'bush', 'chimney', 'mailbox', 'heart', 'star'];

/**
 * BUILD BEAR A HOUSE: the first construction job. All tuning and positions are here
 * (plain data): e.g. lower `rubDistance` for quicker digging, change `scoops` for
 * more or fewer loads.
 */
export const BEAR_HOUSE: JobRecipe = {
  id: 'bear-house',
  sceneKey: 'BearHouse',
  music: 'construction',
  finaleMusic: 'party',
  backdrop: C('bg-site'),
  counter: 'house.made',
  stickers: [C('sticker-excavator'), C('sticker-dump-truck'), C('sticker-crane'), C('sticker-house')],
  voice: { intro: 'house.intro', sticker: 'common.sticker', again: 'house.again' },
  hardHat: C('hard-hat'),
  house: {
    at: { x: 960, y: 900 },
    inside: { key: C('house-inside'), at: { x: 0, y: -160 } },
    middle: { x: 0, y: -260 },
    hitBox: { x: -270, y: -560, w: 540, h: 580 },
    primer: 0xfff3e0,
  },
  site: {
    plot: { x: 960, y: 770 },
    pile: { x: 575, y: 815 },
    excavator: { x: 245, y: 900 },
    truckPark: { x: 1300, y: 802 },
    mixerPark: { x: 1300, y: 680 },
    crane: { x: 330, y: 870 },
  },
  steps: [
    {
      type: 'dig',
      icon: C('step-dig'),
      stages: [C('mound-1'), C('mound-2'), C('mound-3'), C('pit')],
      pileStages: PILE,
      rubDistance: 2600,
      area: { dy: 40, rx: 330, ry: 230 },
      voice: { intro: 'house.dig.intro', hint: 'house.dig.hint', done: 'house.dig.done' },
    },
    {
      type: 'load',
      icon: C('step-load'),
      scoops: 5,
      count: ['common.count.1', 'common.count.2', 'common.count.3', 'common.count.4', 'common.count.5'],
      bedStages: [C('bed-dirt-1'), C('bed-dirt-2'), C('bed-dirt-3')],
      pileStages: PILE,
      arrive: 'house.load.arrive',
      voice: { intro: 'house.load.intro', hint: 'house.load.hint', done: 'house.load.done' },
    },
    {
      type: 'dump',
      icon: C('step-dump'),
      parkX: 560,
      heap: { x: 190, y: 880 },
      heapStages: PILE,
      button: C('lift-button'),
      buttonAt: { x: 1040, y: 1060 },
      holdMs: 3200,
      tilt: 48,
      fullDirt: C('bed-dirt-3'),
      voice: { intro: 'house.dump.intro', hint: 'house.dump.hint', done: 'house.dump.done' },
    },
    {
      type: 'mix',
      icon: C('step-mix'),
      spinDistance: 2600,
      arrive: 'house.mix.arrive',
      voice: { intro: 'house.mix.intro', hint: 'house.mix.hint', done: 'house.mix.done' },
    },
    {
      type: 'pour',
      icon: C('step-pour'),
      stages: [C('pit'), C('pour-1'), C('pour-2'), C('foundation')],
      blob: C('cement-blob'),
      pourMs: 4000,
      floor: { dy: 122, halfWidth: 200, halfDepth: 18 },
      voice: { intro: 'house.pour.intro', hint: 'house.pour.hint', done: 'house.pour.done' },
    },
    {
      type: 'crane',
      icon: C('step-crane'),
      // Walls first (each has a square hole for its window), then the windows, then the roof.
      blocks: [
        { id: 'wall-left', key: C('wall'), at: { x: -110, y: -160 }, paint: true, voice: 'house.crane.wall' },
        { id: 'wall-right', key: C('wall'), at: { x: 110, y: -160 }, paint: true, voice: 'house.crane.wall' },
        { id: 'window-left', key: C('window'), at: { x: -110, y: -225 }, voice: 'house.crane.window' },
        { id: 'window-right', key: C('window'), at: { x: 110, y: -225 }, voice: 'house.crane.window' },
        { id: 'roof', key: C('roof'), at: { x: 0, y: -425 }, voice: 'house.crane.roof' },
      ],
      pallet: { x: 1400, y: 1040 },
      palletScale: 0.55,
      snapDistance: 170,
      liftY: 520,
      voice: { intro: 'house.crane.intro', hint: 'house.crane.hint', done: 'house.crane.done' },
    },
    {
      type: 'paint',
      icon: C('step-paint'),
      canBody: C('can-body'),
      canPaint: C('can-paint'),
      colors: COLORS.map(([id, color]) => ({ id, color, voice: `garage.paint.${id}` })),
      cansAt: { columns: [1330, 1480], top: 300, bottom: 960 },
      doneHint: 'common.doneHint',
      voice: { intro: 'house.paint.intro', hint: 'house.paint.hint', done: 'house.paint.done' },
    },
    {
      type: 'decorate',
      // The dirt lot becomes a garden: grass, a picket fence, flowers.
      backdrop: C('bg-site-done'),
      icon: C('step-decorate'),
      bin: { back: C('crate-back'), front: C('crate-front') },
      items: DECOS.map((id, i) => ({ id, key: C(`deco-${id}`), voice: `house.deco.${id}`, bin: SIDE_BINS[i] })),
      area: { x: -250, y: -560, w: 500, h: 560 },
      pieceScale: 1,
      minPieces: 2,
      maxPieces: 14,
      doneHint: 'common.doneHint',
      voice: { intro: 'house.deco.intro', hint: 'house.deco.hint', done: 'house.deco.done' },
    },
    {
      type: 'movein',
      icon: C('step-movein'),
      land: { x: 520, y: 1010 },
      walkScale: 0.4,
      door: { key: C('deco-door'), at: { x: 0, y: -80 }, scale: 1 },
      window: { x: -110, y: -152 },
      windowScale: 0.44,
      welcome: 'house.movein.welcome',
      voice: { intro: 'house.movein.intro' },
    },
  ],
};
