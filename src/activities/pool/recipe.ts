import type { JobRecipe } from '../../core/construction/types';
import { SIDE_BINS } from '../sharedLayout';

const C = (name: string) => `construction.${name}`;
const W = (name: string) => `pool.${name}`;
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
/** Things to put by the pool, one bin each (four down each side): [picture, what it's called]. */
const DECOS: Array<[string, string]> = [
  [W('deco-duck'), 'pool.deco.duck'],
  [W('deco-beachball'), 'pool.deco.beachball'],
  [W('deco-palm'), 'pool.deco.palm'],
  [W('deco-lifering'), 'pool.deco.lifering'],
  [W('deco-starfish'), 'pool.deco.starfish'],
  [W('deco-shell'), 'pool.deco.shell'],
  [C('deco-tulip'), 'house.deco.tulip'],
  [C('deco-sunflower'), 'house.deco.sunflower'],
];

/**
 * BUILD A SWIMMING POOL: dig the hole, mix and pour the cement (it ends as a tiled pool),
 * fill it with the hose, the crane lifts on a diving board, a ladder and an umbrella;
 * paint, decorate, and Bear goes swimming. Positions of the pieces are relative to the
 * middle of the water (`house.at`). All tuning is plain data here.
 */
export const POOL: JobRecipe = {
  id: 'pool',
  sceneKey: 'Pool',
  music: 'construction',
  finaleMusic: 'party',
  backdrop: C('bg-site'),
  counter: 'pool.made',
  stickers: [W('sticker-pool'), W('sticker-diving'), W('sticker-duck'), W('sticker-float')],
  voice: { intro: 'pool.intro', sticker: 'common.sticker', again: 'pool.again' },
  hardHat: C('hard-hat'),
  house: {
    at: { x: 900, y: 896 },
    middle: { x: 0, y: -120 },
    hitBox: { x: -490, y: -350, w: 920, h: 420 },
    primer: 0xffffff,
  },
  site: {
    plot: { x: 900, y: 770 },
    pile: { x: 515, y: 815 },
    excavator: { x: 200, y: 900 },
    truckPark: { x: 1240, y: 802 },
    mixerPark: { x: 1240, y: 680 },
    crane: { x: 330, y: 870 },
  },
  steps: [
    {
      type: 'dig',
      icon: C('step-dig'),
      stages: [C('mound-1'), C('mound-2'), C('mound-3'), C('pit')],
      pileStages: PILE,
      rubDistance: 2200,
      area: { dy: 40, rx: 330, ry: 230 },
      voice: { intro: 'pool.dig.intro', hint: 'house.dig.hint', done: 'pool.dig.done' },
    },
    {
      type: 'mix',
      icon: C('step-mix'),
      spinDistance: 2400,
      arrive: 'house.mix.arrive',
      voice: { intro: 'park.mix.intro', hint: 'house.mix.hint', done: 'house.mix.done' },
    },
    {
      type: 'pour',
      icon: C('step-pour'),
      stages: [C('pit'), C('pour-1'), C('pour-2'), W('pool-shell')],
      blob: C('cement-blob'),
      pourMs: 3600,
      floor: { dy: 122, halfWidth: 200, halfDepth: 18 },
      voice: { intro: 'pool.pour.intro', hint: 'house.pour.hint', done: 'pool.pour.done' },
    },
    {
      type: 'fill',
      icon: W('step-fill'),
      hose: { key: W('hose'), at: { x: 1358, y: 874 }, nozzle: { x: 1184, y: 892 } },
      water: { key: W('pool-water'), at: { x: 900, y: 896 } },
      pool: { at: { x: 900, y: 898 }, rx: 190, ry: 26 },
      fillMs: 3600,
      voice: { intro: 'pool.fill.intro', hint: 'pool.fill.hint', done: 'pool.fill.done' },
    },
    {
      type: 'crane',
      icon: C('step-crane'),
      // The diving board first (on the right; kept clear of the decoration bins), then the ladder (left) and the umbrella.
      blocks: [
        { id: 'board', key: W('diving-board'), at: { x: 215, y: -60 }, paint: true, voice: 'pool.crane.board' },
        { id: 'ladder', key: W('pool-ladder'), at: { x: -215, y: -50 }, voice: 'pool.crane.ladder' },
        { id: 'umbrella', key: W('umbrella'), at: { x: -345, y: -175 }, paint: true, voice: 'pool.crane.umbrella' },
      ],
      pallet: { x: 1400, y: 1040 },
      palletScale: 0.55,
      snapDistance: 170,
      liftY: 520,
      voice: { intro: 'pool.crane.intro', hint: 'pool.crane.hint', done: 'pool.crane.done' },
    },
    {
      type: 'paint',
      icon: C('step-paint'),
      canBody: C('can-body'),
      canPaint: C('can-paint'),
      colors: COLORS.map(([id, color]) => ({ id, color, voice: `garage.paint.${id}` })),
      cansAt: { columns: [1430, 1540], top: 300, bottom: 960 },
      doneHint: 'common.doneHint',
      voice: { intro: 'pool.paint.intro', hint: 'pool.paint.hint', done: 'pool.paint.done' },
    },
    {
      type: 'decorate',
      // The dirt lot becomes a garden: grass, a picket fence, flowers.
      backdrop: C('bg-site-done'),
      icon: C('step-decorate'),
      bin: { back: C('crate-back'), front: C('crate-front') },
      items: DECOS.map(([key, voice], i) => ({ id: key.split('.')[1], key, voice, bin: SIDE_BINS[i] })),
      area: { x: -460, y: -300, w: 920, h: 360 },
      pieceScale: 1,
      minPieces: 2,
      maxPieces: 14,
      doneHint: 'common.doneHint',
      voice: { intro: 'pool.deco.intro', hint: 'pool.deco.hint', done: 'pool.deco.done' },
    },
    {
      type: 'play',
      icon: W('step-swim'),
      land: { x: 520, y: 1010 },
      walkScale: 0.4,
      ripple: W('ripple'),
      // (Checked in this order where they overlap: the board, the umbrella, then the water.)
      spots: [
        {
          kind: 'dive',
          area: { x: 45, y: -220, w: 350, h: 210 },
          foot: { x: 365, y: 70 },
          back: { x: 310, y: -172 },
          tip: { x: 90, y: -172 },
          water: { x: -10, y: -38 },
          exit: { x: -180, y: -38 },
          ground: { x: -300, y: 72 },
          voice: 'pool.play.dive',
        },
        { kind: 'rest', area: { x: -490, y: -350, w: 290, h: 370 }, sit: { x: -345, y: 40 }, voice: 'pool.play.rest' },
        {
          kind: 'float',
          area: { x: -240, y: -60, w: 330, h: 110 },
          ring: W('float-ring'),
          water: { x: 0, y: -38 },
          swim: [{ x: -130, y: -38 }, { x: 130, y: -38 }],
          exit: { x: -180, y: -38 },
          ground: { x: -300, y: 72 },
          voice: 'pool.play.float',
        },
      ],
      cheer: 'pool.play.cheer',
      voice: { intro: 'pool.play.intro', hint: 'pool.play.hint' },
    },
  ],
};
