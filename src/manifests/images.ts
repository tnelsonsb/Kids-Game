/**
 * IMAGE MANIFEST: every picture the game uses, by key.
 *
 * Files live in src/assets/images/<group>/<name>.svg and get the key
 * "<group>.<name>". For example: src/assets/images/test/tomato.svg -> "test.tomato".
 *
 * `width`/`height` = how big it appears on the 1600 x 1200 stage.
 *
 * TO SWAP IN PROFESSIONAL ART: save a .png or .webp with the same name next to
 * the .svg (e.g. test/tomato.png). It's used instead, at the same on-screen size.
 * Make it 2x the size listed here for crisp results.
 */
export interface ImageEntry {
  width: number;
  height: number;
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

  'chars.chef-body': { width: 300, height: 340 },
  'chars.chef-head': { width: 240, height: 230 },
  'chars.chef-hat': { width: 220, height: 190 },
  'chars.chef-eyes-open': { width: 130, height: 60 },
  'chars.chef-eyes-closed': { width: 130, height: 40 },
  'chars.chef-mustache': { width: 120, height: 40 },
  'chars.chef-mouth-smile': { width: 90, height: 40 },
  'chars.chef-mouth-open': { width: 90, height: 60 },
  'chars.chef-mouth-oh': { width: 50, height: 50 },
  'chars.chef-arm-left': { width: 110, height: 200 },
  'chars.chef-arm-right': { width: 110, height: 200 },
  'chars.crumb': { width: 24, height: 20 },
  'pizza.steam-wisp': { width: 90, height: 140 },
  'pizza.cheese-bubble': { width: 40, height: 40 },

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
};

const found = import.meta.glob('../assets/images/**/*.{svg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export interface ResolvedImage extends ImageEntry {
  key: string;
  url: string;
  isSvg: boolean;
}

/** Match each manifest key with its file. Raster art (png/webp) wins over svg. */
export function resolveImages(): ResolvedImage[] {
  const byKey: Record<string, string> = {};
  for (const [path, url] of Object.entries(found)) {
    const rel = path.replace(/^.*\/assets\/images\//, '');
    const key = rel.replace(/\.[^.]+$/, '').replaceAll('/', '.');
    const isRaster = !rel.endsWith('.svg');
    if (!byKey[key] || isRaster) byKey[key] = url;
  }
  const out: ResolvedImage[] = [];
  for (const [key, entry] of Object.entries(IMAGES)) {
    const url = byKey[key];
    if (!url) {
      console.warn(`[images] no file for "${key}"`);
      continue;
    }
    out.push({ key, url, isSvg: url.split('?')[0].endsWith('.svg'), ...entry });
  }
  return out;
}

export function imageSize(key: string): ImageEntry {
  return IMAGES[key] ?? { width: 100, height: 100 };
}
