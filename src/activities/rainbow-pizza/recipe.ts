import type { Recipe, StepConfig } from '../../core/cooking/types';
import { PIZZA } from '../pizza/recipe';

/**
 * THE RAINBOW SPARKLE PIZZA: plays exactly like the pizza (same steps, same
 * positions and tuning, all taken from ../pizza/recipe.ts), with its own picture
 * package (art/flat/rainbow → images "rainbow.*"), magic toppings, voice lines,
 * stickers, and stars twinkling on the pizza while it's made.
 *
 * Only the differences are written here, so tuning the pizza tunes this too.
 */
const R = (name: string) => `rainbow.${name}`;

/** Same step as the pizza's, with these changes. */
function step<T extends StepConfig['type']>(id: string, type: T, changes: Partial<Extract<StepConfig, { type: T }>>): StepConfig {
  const base = PIZZA.steps.find((s) => s.id === id && s.type === type);
  if (!base) throw new Error(`pizza step "${id}" not found`);
  return { ...base, ...changes } as StepConfig;
}
const voice = (step: string, extra: string[] = ['intro', 'hint', 'done']) =>
  Object.fromEntries(extra.map((k) => [k, `rainbow.${step}.${k}`])) as { intro?: string; hint?: string; done?: string };

const MAGIC = [
  { id: 'star', key: R('topping-star') },
  { id: 'moon', key: R('topping-moon') },
  { id: 'heart', key: R('topping-heart') },
  { id: 'drop', key: R('topping-drop') },
  { id: 'cloud', key: R('topping-cloud') },
  { id: 'gem', key: R('topping-gem') },
  { id: 'mushroom', key: R('topping-mushroom') },
  { id: 'comet', key: R('topping-comet') },
];

const pizzaToppings = PIZZA.steps.find((s) => s.type === 'place');
const cook = PIZZA.steps.find((s) => s.type === 'cook');
const cut = PIZZA.steps.find((s) => s.type === 'cut');
if (!pizzaToppings || pizzaToppings.type !== 'place' || !cook || cook.type !== 'cook' || !cut || cut.type !== 'cut') {
  throw new Error('the rainbow pizza needs the pizza recipe steps');
}

export const RAINBOW_PIZZA: Recipe = {
  ...PIZZA,
  id: 'rainbow',
  sceneKey: 'RainbowPizza',
  backdrop: R('bg-kitchen'),
  counter: 'rainbow.made',
  twinkle: [0xffffff, 0xffe14d, 0xff9ad5, 0x9ee7ff, 0xc9a6ff],
  stickers: [R('sticker-rainbow-pizza'), R('sticker-rainbow'), R('sticker-star'), R('sticker-moon'), R('sticker-heart'), R('sticker-gem')],
  voice: { intro: 'rainbow.intro', sticker: 'rainbow.sticker', again: 'rainbow.again' },
  dish: {
    ...PIZZA.dish,
    board: PIZZA.dish.board && { ...PIZZA.dish.board, key: R('pizza-board') },
    baseStages: PIZZA.dish.baseStages.map((s) => ({ ...s, key: s.key.replace('pizza.', 'rainbow.') })),
    overlays: [{ id: 'melted', key: R('cheese-melted'), size: 560 }],
  },
  steps: [
    step('dough', 'stretch', { icon: R('step-dough'), voice: voice('dough') }),
    step('sauce', 'cover', {
      icon: R('step-sauce'),
      tool: { key: R('ladle'), home: { x: 1365, y: 555 }, tip: { x: 0, y: 105 }, tilt: -15 },
      holder: { back: R('sauce-pot-back'), front: R('sauce-pot-front'), x: 1365, y: 720 },
      brushes: [R('sauce-splat')],
      voice: voice('sauce'),
    }),
    step('cheese', 'cover', {
      icon: R('step-cheese'),
      tool: { key: R('cheese-bowl'), home: { x: 1365, y: 700 }, tip: { x: 0, y: 90 }, tilt: 28 },
      brushes: [R('cheese-shred-1'), R('cheese-shred-2'), R('cheese-shred-3'), R('cheese-shred-4')],
      particleTint: 0xffc2e6,
      voice: voice('cheese'),
    }),
    step('toppings', 'place', {
      icon: R('step-toppings'),
      bin: { back: R('bin-back'), front: R('bin-front') },
      doneHint: 'rainbow.toppings.doneHint',
      // Same bin spots as the pizza's toppings, magic toppings in them.
      items: MAGIC.map((m, i) => ({ ...m, voice: `magic.${m.id}`, bin: pizzaToppings.items[i].bin })),
      voice: voice('toppings'),
    }),
    step('bake', 'cook', {
      icon: R('step-bake'),
      backdrop: R('bg-kitchen-oven'),
      appliance: { ...cook.appliance, body: R('oven-body'), door: R('oven-door'), timer: R('oven-timer') },
      glow: 0xff7ae0,
      cookingVoice: 'rainbow.bake.baking',
      transform: { showOverlays: ['melted'], hideLayers: ['cheese'] },
      voice: voice('bake'),
    }),
    step('slice', 'cut', {
      icon: R('step-slice'),
      cutter: { ...cut.cutter, handle: R('cutter-handle') },
      halvesVoice: 'rainbow.slice.halves',
      quartersVoice: 'rainbow.slice.quarters',
      voice: voice('slice', ['intro', 'hint']),
    }),
    step('serve', 'serve', {
      icon: R('step-serve'),
      backdrop: R('bg-dining'),
      yumVoice: 'rainbow.serve.yum',
      voice: voice('serve', ['intro', 'hint']),
    }),
  ],
};
