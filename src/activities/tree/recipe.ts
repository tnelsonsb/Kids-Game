import type { WinterRecipe } from '../../core/winter/types';
import { SIDE_BINS } from '../sharedLayout';
import { winterBasics } from '../winterShared';

const T = (name: string) => `tree.${name}`;

/** The ornaments (and which side bin each one is in: three down each side). */
const ORNAMENTS = ['red', 'cane', 'bell', 'blue', 'gingerbread', 'snowflake'];
const BINS = [SIDE_BINS[0], SIDE_BINS[1], SIDE_BINS[2], SIDE_BINS[4], SIDE_BINS[5], SIDE_BINS[6]];

/**
 * BEAR'S CHRISTMAS TREE: in the snowy forest, pick a tree, saw it (it tips over gently into
 * the snow), pull it home on the sled. In Bear's cozy cabin: stand it up, string the lights,
 * hang the ornaments and put the star on top: the lights go down and the tree shines.
 */
export const TREE: WinterRecipe = {
  id: 'tree',
  sceneKey: 'XmasTree',
  ...winterBasics(),
  backdrop: T('bg-forest'),
  bear: { x: 170, y: 1060, scale: 0.42 },
  tree: { key: 'winter.tree', at: { x: 820, y: 1010 }, scale: 0.95 },
  counter: 'tree.made',
  stickers: [T('sticker-tree'), T('sticker-star'), T('sticker-present'), T('sticker-ornament')],
  voice: { intro: 'tree.intro', sticker: 'common.sticker', again: 'tree.again' },
  steps: [
    {
      type: 'choose',
      icon: T('step-pick'),
      spots: [{ x: 470, y: 990 }, { x: 820, y: 1010 }, { x: 1170, y: 990 }],
      voice: { intro: 'tree.pick.intro', hint: 'tree.pick.hint', done: 'tree.pick.done' },
    },
    {
      type: 'saw',
      icon: T('step-saw'),
      saw: T('saw'),
      stump: T('stump'),
      rubDistance: 2400,
      voice: { intro: 'tree.saw.intro', hint: 'tree.saw.hint', done: 'tree.saw.done' },
    },
    {
      type: 'haul',
      icon: T('step-haul'),
      sled: 'winter.sled',
      from: { x: 520, y: 1070 },
      voice: { intro: 'tree.haul.intro', hint: 'tree.haul.hint', done: 'tree.haul.done' },
    },
    {
      type: 'stand',
      icon: T('step-stand'),
      backdrop: T('bg-cabin'),
      indoors: true,
      stand: T('stand'),
      lying: { x: 1000, y: 1080 },
      bearAt: { x: 330, y: 1080 },
      voice: { intro: 'tree.stand.intro', hint: 'tree.stand.hint', done: 'tree.stand.done' },
    },
    {
      type: 'lights',
      icon: T('step-lights'),
      enough: 14,
      most: 46,
      voice: { intro: 'tree.lights.intro', hint: 'tree.lights.hint', done: 'tree.lights.done' },
    },
    {
      type: 'decorate',
      icon: T('step-ornaments'),
      target: 'tree',
      spec: {
        bin: { back: 'winter.box-back', front: 'winter.box-front' },
        items: ORNAMENTS.map((id, i) => ({ id, key: T(`orn-${id}`), voice: `tree.orn.${id}`, bin: BINS[i] })),
        // (In the tree's own units: (0, 0) = the bottom of the trunk, up is minus.)
        area: { x: -170, y: -520, w: 340, h: 420 },
        pieceScale: 0.95,
        minPieces: 3,
        maxPieces: 16,
        doneHint: 'common.doneHint',
        voice: { intro: 'tree.orn.intro', hint: 'tree.orn.hint', done: 'tree.orn.done' },
      },
    },
    {
      type: 'star',
      icon: T('step-star'),
      star: 'winter.star',
      from: { x: 1220, y: 520 },
      presents: [
        { key: T('present-1'), at: { x: 620, y: 1130 } },
        { key: T('present-2'), at: { x: 1010, y: 1120 } },
        { key: T('present-3'), at: { x: 1170, y: 1140 } },
      ],
      voice: { intro: 'tree.star.intro', hint: 'tree.star.hint', done: 'tree.star.done' },
    },
  ],
};
