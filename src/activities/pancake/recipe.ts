import type { Recipe } from '../../core/cooking/types';
import { CHEF_SPOT, SIDE_BINS } from '../sharedLayout';

/**
 * PANCAKES (played by the cooking engine, like the pizza): flour, egg, milk and sugar
 * into the bowl → stir → pour and swirl the batter on the griddle → watch the bubbles, then flip it → it moves to a plate: syrup → toppings
 * → Bear eats the whole pancake. Art: scripts/make-pancake-art.py (images "pancake.*").
 */
const P = (name: string) => `pancake.${name}`;
/** The shared mixing bowl, spoon, batter and ingredients (scripts/make-baking-art.py). */
const B = (name: string) => `baking.${name}`;
const BOWL_AT = { x: 800, y: 640 };

export const PANCAKE: Recipe = {
  id: 'pancake',
  sceneKey: 'Pancake',
  music: 'kitchen',
  finaleMusic: 'party',
  backdrop: P('bg-kitchen'),
  chef: CHEF_SPOT,
  counter: 'pancake.made',
  stickers: [P('sticker-pancakes'), P('sticker-syrup'), P('sticker-spatula'), P('sticker-butter'), P('sticker-berries'), P('sticker-sunny')],
  voice: { intro: 'pancake.intro', sticker: 'common.sticker', again: 'pancake.again' },

  dish: {
    x: 800,
    y: 660,
    board: { key: P('griddle'), x: 800, y: 660 },
    baseStages: [
      { key: P('batter-1'), width: 260, height: 260 },
      { key: P('batter-2'), width: 440, height: 440 },
      { key: P('batter-3'), width: 600, height: 600 },
    ],
    layers: [{ id: 'syrup', radius: 205 }],
    overlays: [],
    pieceRadius: 225,
  },

  steps: [
    {
      type: 'ingredients',
      id: 'ingredients',
      icon: B('step-ingredients'),
      at: BOWL_AT,
      bowl: B('bowl-top'),
      items: (['flour', 'egg', 'milk', 'sugar'] as const).map((id) => ({ id, key: B(id), landed: B(`in-${id}`), voice: `baking.${id}` })),
      voice: { intro: 'pancake.ingredients.intro', hint: 'pancake.ingredients.hint', done: 'pancake.ingredients.done' },
    },
    {
      type: 'stir',
      id: 'stir',
      icon: B('step-stir'),
      at: BOWL_AT,
      bowl: B('bowl-top'),
      stages: [B('mix-1'), B('mix-2'), B('mix-3')],
      spoon: B('spoon'),
      spoonTip: { x: 0.5, y: 0.826 },
      rubDistance: 3200,
      puff: true,
      voice: { intro: 'pancake.stir.intro', hint: 'pancake.stir.hint', done: 'pancake.stir.done' },
    },
    {
      type: 'stretch',
      id: 'batter',
      icon: P('step-batter'),
      rubDistance: 3200,
      sound: 'squish',
      voice: { intro: 'pancake.batter.intro', hint: 'pancake.batter.hint', done: 'pancake.batter.done' },
    },
    {
      type: 'flip',
      id: 'flip',
      icon: P('step-flip'),
      cooked: P('pancake'),
      bubble: P('bubble'),
      cookMs: 3200,
      spatula: { key: P('spatula'), home: { x: 1360, y: 640 } },
      readyVoice: 'pancake.flip.ready',
      flipVoice: 'pancake.flip.done',
      voice: { intro: 'pancake.flip.intro', hint: 'pancake.flip.hint' },
    },
    {
      type: 'cover',
      id: 'syrup',
      icon: P('step-syrup'),
      board: P('plate'),
      layer: 'syrup',
      mode: 'paint',
      tool: { key: P('syrup-bottle'), home: { x: 1365, y: 600 }, tip: { x: 0, y: 155 }, tilt: 12 },
      brushes: [P('syrup-splat')],
      spacing: 20,
      target: 0.5,
      sound: 'splat',
      voice: { intro: 'pancake.syrup.intro', hint: 'pancake.syrup.hint', done: 'pancake.syrup.done' },
    },
    {
      type: 'place',
      id: 'toppings',
      icon: P('step-toppings'),
      bin: { back: P('bin-back'), front: P('bin-front') },
      minPieces: 4,
      maxPieces: 20,
      pieceScale: 1.35,
      doneHint: 'common.doneHint',
      items: (['strawberry', 'blueberry', 'banana', 'cream', 'butter', 'raspberry', 'chip', 'peach'] as const).map((id, i) => ({
        id,
        key: P(`topping-${id}`),
        voice: `pancake.topping.${id}`,
        bin: SIDE_BINS[i],
      })),
      voice: { intro: 'pancake.toppings.intro', hint: 'pancake.toppings.hint', done: 'pancake.toppings.done' },
    },
    {
      type: 'serve',
      id: 'serve',
      icon: P('step-serve'),
      backdrop: P('bg-dining'),
      customer: { x: 1160, y: 640 },
      tableY: 800,
      plate: { key: P('serving-plate'), x: 1160, y: 870 },
      foodAt: { x: 430, y: 720 },
      foodScale: 0.62,
      chomps: 4,
      yumVoice: 'pancake.serve.yum',
      voice: { intro: 'pancake.serve.intro', hint: 'pancake.serve.hint' },
    },
  ],
};
