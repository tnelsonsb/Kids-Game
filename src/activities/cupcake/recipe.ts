import type { BakeryRecipe } from '../../core/bakery/types';
import { PIZZA } from '../pizza/recipe';

/**
 * THE CUPCAKE RECIPE (played by the bakery engine, core/bakery):
 * mix the batter in a bowl with a spoon → pour it into a 4-cup pan → bake →
 * frost each cupcake in any color → sprinkles → treats on top → give Bear
 * whichever cupcake you like. Art: art/flat/cupcake (images "cupcake.*").
 */
const C = (name: string) => `cupcake.${name}`;
const pizzaBins = (() => {
  const s = PIZZA.steps.find((x) => x.type === 'place');
  if (!s || s.type !== 'place') throw new Error('pizza has no toppings step');
  return s.items.map((i) => i.bin);
})();

const TREATS = ['cherry', 'strawberry', 'blueberry', 'chip', 'heart', 'gummy', 'marshmallow', 'star'];
const v = (step: string, keys = ['intro', 'hint', 'done']) =>
  Object.fromEntries(keys.map((k) => [k, `cupcake.${step}.${k}`])) as { intro?: string; hint?: string; done?: string };

export const CUPCAKE: BakeryRecipe = {
  id: 'cupcake',
  sceneKey: 'Cupcake',
  music: 'kitchen',
  finaleMusic: 'party',
  backdrop: C('bg-kitchen'),
  chef: PIZZA.chef,
  counter: 'cupcake.made',
  stickers: [C('sticker-cupcake'), C('sticker-cherry'), C('sticker-sprinkles'), C('sticker-gummy'), C('sticker-strawberry'), C('sticker-candle')],
  voice: { intro: 'cupcake.intro', sticker: 'cupcake.sticker', again: 'cupcake.again' },
  icons: {
    mix: C('step-stir'),
    pour: C('step-pour'),
    bake: 'ui.step-bake',
    frost: C('step-frost'),
    sprinkles: C('step-sprinkle'),
    treats: C('step-toppings'),
    serve: C('step-serve'),
  },

  mix: {
    bowl: C('bowl-top'),
    stages: [C('mix-1'), C('mix-2'), C('mix-3')],
    spoon: C('spoon'),
    spoonTip: { x: 0.5, y: 0.826 },
    rubDistance: 3600,
    puff: 'pizza.flour-puff',
    voice: v('mix'),
  },
  pour: { bowl: C('bowl-side'), voice: v('pour') },
  pan: {
    key: C('pan'),
    x: 800,
    y: 650,
    cups: [
      { x: -160, y: -150 },
      { x: 160, y: -150 },
      { x: -160, y: 150 },
      { x: 160, y: 150 },
    ],
    cup: C('cup'),
    batter: C('cup-batter'),
    baked: C('cup-baked'),
    innerRadius: 88,
  },
  bake: {
    oven: { body: 'pizza.oven-body', door: 'pizza.oven-door', timer: 'pizza.oven-timer', timerHand: 'pizza.oven-timer-hand' },
    x: 1060,
    y: 640,
    doorAt: { x: 0, y: 248 },
    timerAt: { x: 300, y: -290 },
    slot: { x: 0, y: 80 },
    slotScale: 0.36,
    waitAt: { x: 330, y: 760 },
    waitScale: 0.45,
    durationMs: 6000,
    glow: 0xff9a3c,
    backdrop: C('bg-kitchen-oven'),
    music: 'oven',
    bakingVoice: 'cupcake.bake.baking',
    voice: v('bake'),
  },
  frost: {
    brush: C('frosting-blob'),
    bagFill: C('bag-fill'),
    bagBody: C('bag-body'),
    bagTip: { x: 0, y: 125 },
    colors: [
      { id: 'pink', color: 0xff8fc8, voice: 'color.pink' },
      { id: 'blue', color: 0x7cc4ff, voice: 'color.blue' },
      { id: 'yellow', color: 0xffe066, voice: 'color.yellow' },
      { id: 'purple', color: 0xc39bff, voice: 'color.purple' },
      { id: 'green', color: 0x8fe8a8, voice: 'color.green' },
      { id: 'chocolate', color: 0xa8673f, voice: 'color.chocolate' },
    ],
    target: 0.6,
    voice: v('frost'),
  },
  sprinkles: {
    jar: C('sprinkle-jar'),
    jarHome: { x: 1400, y: 640 },
    brushes: [C('sprinkle-1'), C('sprinkle-2'), C('sprinkle-3'), C('sprinkle-4')],
    target: 0.45,
    voice: v('sprinkles'),
  },
  treats: {
    bin: { back: C('bin-back'), front: C('bin-front') },
    items: TREATS.map((t, i) => ({ id: t, key: C(`topping-${t}`), voice: `treat.${t}`, bin: pizzaBins[i] })),
    minPieces: 3,
    maxPieces: 20,
    pieceScale: 0.55,
    doneHint: 'cupcake.treats.doneHint',
    voice: v('treats'),
  },
  serve: {
    backdrop: C('bg-dining'),
    customer: { x: 1160, y: 640 },
    tableY: 800,
    plate: { key: 'pizza.serving-plate', x: 1160, y: 870 },
    waitAt: [
      { x: 300, y: 760 },
      { x: 560, y: 760 },
      { x: 300, y: 1000 },
      { x: 560, y: 1000 },
    ],
    waitScale: 0.85,
    chomps: 4,
    yumVoice: 'cupcake.serve.yum',
    voice: v('serve', ['intro', 'hint']),
  },
};
