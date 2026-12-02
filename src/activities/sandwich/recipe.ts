import type { Recipe } from '../../core/cooking/types';
import { CHEF_SPOT, SIDE_BINS } from '../sharedLayout';

/**
 * THE SANDWICH (played by the cooking engine, like the pizza): spread the butter →
 * add fillings → put the top slice on (squish!) → cut it into four with the knife →
 * Bear eats a piece. Art: scripts/make-sandwich-art.py (images "sandwich.*").
 * The bread picture is bigger than the slice, so fillings near the edge peek out
 * from under the top slice.
 */
const S = (name: string) => `sandwich.${name}`;

export const SANDWICH: Recipe = {
  id: 'sandwich',
  sceneKey: 'Sandwich',
  music: 'kitchen',
  finaleMusic: 'party',
  backdrop: S('bg-kitchen'),
  chef: CHEF_SPOT,
  counter: 'sandwich.made',
  stickers: [S('sticker-sandwich'), S('sticker-cheese'), S('sticker-lettuce'), S('sticker-tomato'), S('sticker-lunchbox'), S('sticker-picnic')],
  voice: { intro: 'sandwich.intro', sticker: 'common.sticker', again: 'sandwich.again' },

  dish: {
    x: 800,
    y: 660,
    board: { key: S('board'), x: 800, y: 660 },
    baseStages: [{ key: S('bread'), width: 640, height: 640 }],
    layers: [{ id: 'spread', radius: 220 }],
    overlays: [],
    pieceRadius: 285, // fillings may hang over the crust a little, so they peek out from under the top
  },

  steps: [
    {
      type: 'cover',
      id: 'spread',
      icon: S('step-spread'),
      layer: 'spread',
      mode: 'paint',
      tool: { key: S('knife'), home: { x: 1365, y: 520 }, tip: { x: 0, y: 190 }, tilt: -20 },
      holder: { back: S('dish-back'), front: S('dish-front'), x: 1365, y: 720 },
      brushes: [S('spread-splat')],
      spacing: 22,
      target: 0.55,
      sound: 'squish',
      voice: { intro: 'sandwich.spread.intro', hint: 'sandwich.spread.hint', done: 'sandwich.spread.done' },
    },
    {
      type: 'place',
      id: 'fillings',
      icon: S('step-fillings'),
      bin: { back: S('bin-back'), front: S('bin-front') },
      minPieces: 4,
      maxPieces: 20,
      doneHint: 'common.doneHint',
      items: (['cheese', 'ham', 'lettuce', 'tomato', 'cucumber', 'egg', 'pickle', 'avocado'] as const).map((id, i) => ({
        id,
        key: S(`fill-${id}`),
        voice: `sandwich.fill.${id}`,
        bin: SIDE_BINS[i],
      })),
      voice: { intro: 'sandwich.fillings.intro', hint: 'sandwich.fillings.hint', done: 'sandwich.fillings.done' },
    },
    {
      type: 'lid',
      id: 'lid',
      icon: S('step-lid'),
      lid: S('bread-top'),
      home: { x: 1330, y: 640 },
      homeScale: 0.45,
      sound: 'squish',
      voice: { intro: 'sandwich.lid.intro', hint: 'sandwich.lid.hint', done: 'sandwich.lid.done' },
    },
    {
      type: 'cut',
      id: 'cut',
      icon: S('step-cut'),
      cutter: { handle: S('knife'), home: { x: 1370, y: 600 }, wheelAt: { x: 0, y: 185 } },
      halvesVoice: 'sandwich.cut.halves',
      quartersVoice: 'sandwich.cut.quarters',
      sound: 'slice',
      voice: { intro: 'sandwich.cut.intro', hint: 'sandwich.cut.hint' },
    },
    {
      type: 'serve',
      id: 'serve',
      icon: S('step-serve'),
      backdrop: S('bg-dining'),
      customer: { x: 1160, y: 640 },
      tableY: 800,
      plate: { key: S('serving-plate'), x: 1160, y: 870 },
      foodAt: { x: 430, y: 700 },
      foodScale: 0.62,
      chomps: 3,
      yumVoice: 'sandwich.serve.yum',
      voice: { intro: 'sandwich.serve.intro', hint: 'sandwich.serve.hint' },
    },
  ],
};
