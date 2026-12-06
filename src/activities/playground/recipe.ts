import type { JobRecipe } from '../../core/construction/types';
import { SIDE_BINS } from '../sharedLayout';

const C = (name: string) => `construction.${name}`;
const G = (name: string) => `playground.${name}`;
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
/** Things to stick on, one bin each (four down each side): [picture, what it's called]. */
const DECOS: Array<[string, string]> = [
  [G('deco-balloon'), 'park.deco.balloon'],
  [G('deco-flag'), 'park.deco.flag'],
  [G('deco-ball'), 'park.deco.ball'],
  [G('deco-bucket'), 'park.deco.bucket'],
  [C('deco-tulip'), 'house.deco.tulip'],
  [C('deco-sunflower'), 'house.deco.sunflower'],
  [C('deco-heart'), 'house.deco.heart'],
  [C('deco-star'), 'house.deco.star'],
];

/**
 * BUILD A PLAYGROUND: dig, mix and pour the cement, then the crane lifts on a swing
 * set, its swing, a slide and a sandbox; paint, decorate, and Bear plays on it all.
 * Positions of the pieces are relative to the playground's spot (`house.at`: the
 * middle of the ground line). All tuning is plain data here.
 */
export const PLAYGROUND: JobRecipe = {
  id: 'playground',
  sceneKey: 'Playground',
  music: 'construction',
  finaleMusic: 'party',
  backdrop: C('bg-site'),
  counter: 'park.made',
  stickers: [G('sticker-slide'), G('sticker-swing'), G('sticker-sandbox'), G('sticker-balloon')],
  voice: { intro: 'park.intro', sticker: 'common.sticker', again: 'park.again' },
  hardHat: C('hard-hat'),
  house: {
    at: { x: 930, y: 900 },
    middle: { x: 0, y: -170 },
    hitBox: { x: -420, y: -340, w: 840, h: 440 },
    primer: 0xffffff,
  },
  site: {
    plot: { x: 930, y: 770 },
    pile: { x: 545, y: 815 },
    excavator: { x: 215, y: 900 },
    truckPark: { x: 1270, y: 802 },
    mixerPark: { x: 1270, y: 680 },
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
      voice: { intro: 'park.dig.intro', hint: 'house.dig.hint', done: 'park.dig.done' },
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
      stages: [C('pit'), C('pour-1'), C('pour-2'), C('foundation')],
      blob: C('cement-blob'),
      pourMs: 3600,
      floor: { dy: 122, halfWidth: 200, halfDepth: 18 },
      voice: { intro: 'house.pour.intro', hint: 'house.pour.hint', done: 'park.pour.done' },
    },
    {
      type: 'crane',
      icon: C('step-crane'),
      // The swing set first, then its swing, the slide, and the sandbox in front.
      blocks: [
        { id: 'swing-frame', key: G('swing-frame'), at: { x: -240, y: -165 }, paint: true, voice: 'park.crane.swings' },
        { id: 'swing-seat', key: G('swing-seat'), at: { x: -240, y: -179 }, voice: 'park.crane.seat' },
        { id: 'slide', key: G('slide'), at: { x: 230, y: -160 }, paint: true, voice: 'park.crane.slide' },
        { id: 'sandbox', key: G('sandbox'), at: { x: -10, y: 40 }, voice: 'park.crane.sandbox' },
      ],
      pallet: { x: 1400, y: 1040 },
      palletScale: 0.55,
      snapDistance: 170,
      liftY: 520,
      voice: { intro: 'house.crane.intro', hint: 'park.crane.hint', done: 'park.crane.done' },
    },
    {
      type: 'paint',
      icon: C('step-paint'),
      canBody: C('can-body'),
      canPaint: C('can-paint'),
      colors: COLORS.map(([id, color]) => ({ id, color, voice: `garage.paint.${id}` })),
      cansAt: { columns: [1405, 1515], top: 300, bottom: 960 },
      doneHint: 'common.doneHint',
      voice: { intro: 'park.paint.intro', hint: 'park.paint.hint', done: 'park.paint.done' },
    },
    {
      type: 'decorate',
      // The dirt lot becomes a garden: grass, a picket fence, flowers.
      backdrop: C('bg-site-done'),
      icon: C('step-decorate'),
      bin: { back: C('crate-back'), front: C('crate-front') },
      items: DECOS.map(([key, voice], i) => ({ id: key.split('.')[1], key, voice, bin: SIDE_BINS[i] })),
      area: { x: -420, y: -360, w: 840, h: 460 },
      pieceScale: 1,
      minPieces: 2,
      maxPieces: 14,
      doneHint: 'common.doneHint',
      voice: { intro: 'park.deco.intro', hint: 'park.deco.hint', done: 'park.deco.done' },
    },
    {
      type: 'play',
      icon: G('step-play'),
      land: { x: 520, y: 1010 },
      walkScale: 0.4,
      // The sandbox is in front of the others, so it's checked first.
      spots: [
        { kind: 'sandbox', area: { x: -150, y: -20, w: 280, h: 120 }, sit: { x: -10, y: -20 }, voice: 'park.play.sand' },
        { kind: 'swing', area: { x: -420, y: -340, w: 360, h: 330 }, seat: 'swing-seat', ground: { x: -240, y: -30 }, voice: 'park.play.swing' },
        {
          kind: 'slide',
          area: { x: 40, y: -330, w: 390, h: 330 },
          ladder: { x: 114, y: -80 },
          top: { x: 120, y: -336 },
          chute: [{ x: 168, y: -326 }, { x: 262, y: -320 }, { x: 302, y: -208 }, { x: 390, y: -100 }],
          voice: 'park.play.slide',
        },
      ],
      cheer: 'park.play.cheer',
      voice: { intro: 'park.play.intro', hint: 'park.play.hint' },
    },
  ],
};
