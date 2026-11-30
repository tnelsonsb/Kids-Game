/**
 * The list of every picture and its on-stage size (see images.ts for how files are found).
 * Plain data (only importing other plain data), so the art scripts can read it too.
 */
import { DRAWN_IMAGES } from './drawnImages.ts';

export interface ImageEntry {
  width: number;
  height: number;
  /** Only used if a file exists (e.g. new character poses); no warning when missing. */
  optional?: boolean;
}

export const IMAGES: Record<string, ImageEntry> = {
  // shared UI
  'ui.play-button': { width: 360, height: 360 },
  'ui.hand-pointer': { width: 150, height: 190 },
  'ui.star': { width: 90, height: 86 },
  'bg.kitchen': { width: 2000, height: 1400 },
  'bg.kitchen-oven': { width: 2000, height: 1400 },
  'bg.dining': { width: 2000, height: 1400 },
  'ui.title-logo': { width: 760, height: 520 },
  'ui.title-logo-hat': { width: 300, height: 220 },

  'ui.again-button': { width: 260, height: 260 },
  'ui.home-button': { width: 260, height: 260 },
  'ui.done-button': { width: 220, height: 220 },
  'ui.parent-button': { width: 72, height: 72 },
  'ui.step-dough': { width: 90, height: 90 },
  'ui.step-sauce': { width: 90, height: 90 },
  'ui.step-cheese': { width: 90, height: 90 },
  'ui.step-toppings': { width: 90, height: 90 },
  'ui.step-bake': { width: 90, height: 90 },
  'ui.step-slice': { width: 90, height: 90 },
  'ui.step-serve': { width: 90, height: 90 },
  'ui.step-check': { width: 44, height: 44 },

  // pizza game (see ASSETS.md)
  'pizza.pizza-board': { width: 760, height: 760 },
  'pizza.dough-ball': { width: 300, height: 260 },
  'pizza.dough-medium': { width: 480, height: 420 },
  'pizza.dough-flat': { width: 640, height: 640 },
  'pizza.flour-puff': { width: 80, height: 70 },
  'pizza.sauce-pot-back': { width: 320, height: 220 },
  'pizza.sauce-pot-front': { width: 320, height: 200 },
  'pizza.ladle': { width: 200, height: 300 },
  'pizza.sauce-splat': { width: 110, height: 110 },
  'pizza.cheese-bowl': { width: 300, height: 220 },
  'pizza.cheese-shred-1': { width: 46, height: 16 },
  'pizza.cheese-shred-2': { width: 42, height: 22 },
  'pizza.cheese-melted': { width: 560, height: 560 },
  'pizza.bin-back': { width: 260, height: 170 },
  'pizza.bin-front': { width: 260, height: 130 },
  'pizza.topping-pepperoni': { width: 110, height: 110 },
  'pizza.topping-mushroom': { width: 110, height: 100 },
  'pizza.topping-olive': { width: 80, height: 80 },
  'pizza.topping-pepper-green': { width: 110, height: 100 },
  'pizza.topping-pineapple': { width: 100, height: 90 },
  'pizza.topping-tomato': { width: 110, height: 110 },
  'pizza.topping-onion': { width: 110, height: 100 },
  'pizza.topping-basil': { width: 100, height: 80 },
  'pizza.oven-body': { width: 900, height: 820 },
  'pizza.oven-door': { width: 560, height: 330 },
  'pizza.oven-timer': { width: 150, height: 150 },
  'pizza.oven-timer-hand': { width: 20, height: 70 },
  'pizza.cutter-handle': { width: 160, height: 240 },
  'pizza.cutter-wheel': { width: 120, height: 120 },
  'pizza.serving-plate': { width: 400, height: 260 },

  'chars.crumb': { width: 24, height: 20 },
  'pizza.steam-wisp': { width: 90, height: 140 },
  'pizza.cheese-bubble': { width: 40, height: 40 },

  // Bear poses (PNG only; until bear-idle exists, the SVG parts are used).
  'chars.bear-idle': { width: 440, height: 540, optional: true },
  'chars.bear-blink': { width: 440, height: 540, optional: true },
  'chars.bear-chomp': { width: 440, height: 540, optional: true },
  'chars.bear-happy': { width: 440, height: 540, optional: true },

  'chars.bear-body': { width: 360, height: 360 },
  'chars.bear-head': { width: 280, height: 250 },
  'chars.bear-eyes-open': { width: 130, height: 50 },
  'chars.bear-eyes-closed': { width: 130, height: 36 },
  'chars.bear-mouth-closed': { width: 80, height: 40 },
  'chars.bear-mouth-open': { width: 100, height: 80 },
  'chars.bear-mouth-happy': { width: 110, height: 60 },

  'stickers.sticker-pizza': { width: 240, height: 240 },
  'stickers.sticker-bear': { width: 240, height: 240 },
  'stickers.sticker-oven': { width: 240, height: 240 },
  'stickers.sticker-chef-hat': { width: 240, height: 240 },
  'stickers.sticker-pepperoni': { width: 240, height: 240 },
  'stickers.sticker-mushroom': { width: 240, height: 240 },

  // M1 test kitchen
  'test.tomato': { width: 150, height: 150 },
  'test.plate': { width: 440, height: 330 },
  'test.bowl': { width: 420, height: 260 },

  // Drawn in code by scripts/draw-art.ts: the chef's puppet pieces, and food experiments for ?lab
  ...DRAWN_IMAGES,
};

