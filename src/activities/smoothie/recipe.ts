import type { DrinkRecipe } from '../../core/drinks/types';
import { PIZZA } from '../pizza/recipe';

/**
 * THE SMOOTHIE RECIPE (played by the drink engine, core/drinks):
 * fruits into the blender → pour milk → blend (the color comes from the fruits
 * chosen!) → pour into a glass → decorate → Bear sips it.
 * Art: art/flat/smoothie (images "smoothie.*").
 */
const S = (name: string) => `smoothie.${name}`;
const bins = (() => {
  const s = PIZZA.steps.find((x) => x.type === 'place');
  if (!s || s.type !== 'place') throw new Error('pizza has no toppings step');
  return s.items.map((i) => i.bin);
})();

const FRUITS: Array<[string, number]> = [
  ['banana', 0xffe066],
  ['strawberry', 0xff4d6d],
  ['blueberry', 0x6a5fe0],
  ['mango', 0xffa030],
  ['kiwi', 0x8fd14f],
  ['peach', 0xffa07a],
  ['watermelon', 0xff5a6e],
  ['pineapple', 0xffd23d],
];

const DECORATIONS: Array<[string, 'straw' | 'top' | 'rim']> = [
  ['straw', 'straw'],
  ['umbrella', 'straw'],
  ['cream', 'top'],
  ['cherry', 'top'],
  ['orange-slice', 'rim'],
  ['strawberry-slice', 'rim'],
  ['mint', 'top'],
  ['sprinkle-dots', 'top'],
];

const v = (step: string, keys = ['intro', 'hint', 'done']) =>
  Object.fromEntries(keys.map((k) => [k, `smoothie.${step}.${k}`])) as { intro?: string; hint?: string; done?: string };

export const SMOOTHIE: DrinkRecipe = {
  id: 'smoothie',
  sceneKey: 'Smoothie',
  music: 'kitchen',
  finaleMusic: 'party',
  backdrop: S('bg-kitchen'),
  chef: PIZZA.chef,
  counter: 'smoothie.made',
  stickers: [S('sticker-smoothie'), S('sticker-banana'), S('sticker-blender'), S('sticker-watermelon'), S('sticker-umbrella'), S('sticker-kiwi')],
  voice: { intro: 'smoothie.intro', sticker: 'smoothie.sticker', again: 'smoothie.again' },
  icons: {
    fruit: S('step-fruit'),
    milk: S('step-milk'),
    blend: S('step-blend'),
    pour: S('step-pour'),
    decorate: S('step-decorate'),
    serve: S('step-serve'),
  },

  blender: {
    x: 800,
    y: 520,
    jar: { back: S('jar-back'), front: S('jar-front'), top: -160, bottom: 176, topHalf: 114, bottomHalf: 88 },
    base: S('blender-base'),
    baseAt: { x: 0, y: 310 },
    button: S('blend-button'),
    buttonAt: { x: 0, y: 330 },
    blade: S('blade'),
  },
  fruits: {
    items: FRUITS.map(([id, color], i) => ({ id, key: S(`fruit-${id}`), color, voice: `fruit.${id}`, bin: bins[i] })),
    bin: { back: S('bin-back'), front: S('bin-front') },
    scaleInJar: 0.75,
    minPieces: 2,
    maxPieces: 9,
    doneHint: 'smoothie.fruits.doneHint',
    voice: v('fruits'),
  },
  milk: { key: S('milk'), home: { x: 1330, y: 520 }, color: 0xfff1d6, voice: v('milk') },
  blend: { needMs: 2800, milkiness: 0.28, voice: v('blend') },
  glass: {
    back: S('glass-back'),
    front: S('glass-front'),
    top: -130,
    bottom: 140,
    topHalf: 84,
    bottomHalf: 64,
    pourAt: { x: 1240, y: 820 },
    decorateAt: { x: 800, y: 720 },
    decorateScale: 1.4,
  },
  pour: { voice: v('pour') },
  decorate: {
    items: DECORATIONS.map(([id, spot], i) => ({ id, key: S(id), voice: `deco.${id}`, spot, bin: bins[i] })),
    bin: { back: S('bin-back'), front: S('bin-front') },
    minPieces: 1,
    maxPieces: 10,
    doneHint: 'smoothie.decorate.doneHint',
    voice: v('decorate'),
  },
  serve: {
    backdrop: S('bg-dining'),
    customer: { x: 1160, y: 640 },
    tableY: 800,
    coaster: S('coaster'),
    waitAt: { x: 420, y: 840 },
    sipAt: { x: 1010, y: 820 },
    scale: 0.8,
    sips: 4,
    yumVoice: 'smoothie.serve.yum',
    voice: v('serve', ['intro', 'hint']),
  },
};
