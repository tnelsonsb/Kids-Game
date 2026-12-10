import type { HouseSpec, WinterRecipe } from '../../core/winter/types';
import { winterBasics } from '../winterShared';

const L = (name: string) => `lights.${name}`;

/**
 * Every house drawing is 300 x 340 with the same shape: the roof edge, two windows and the
 * door (in its own px from the middle), so only the picture and the spot change.
 */
function house(n: number, x: number, y: number): HouseSpec {
  return {
    key: L(`house-${n}`),
    at: { x, y },
    scale: 0.85,
    roof: [{ x: -136, y: -20 }, { x: 0, y: -146 }, { x: 136, y: -20 }],
    windows: [{ x: -94, y: 10, w: 64, h: 60 }, { x: 30, y: 10, w: 64, h: 60 }],
    door: { x: 0, y: 92 },
  };
}

/**
 * LIGHTS ON THE HOUSES: a snowy street at night. Tap each dark house: lights along the
 * roof, glowing windows, a wreath. Then the big tree in the middle (a row of lights each
 * tap, then the star), then a light show: every tap changes all the colors.
 */
export const LIGHTS: WinterRecipe = {
  id: 'lights',
  sceneKey: 'HouseLights',
  ...winterBasics(),
  backdrop: L('bg-street'),
  bear: { x: 170, y: 1070, scale: 0.4 },
  tree: { key: 'winter.tree', at: { x: 800, y: 1020 }, scale: 0.8 },
  counter: 'lights.made',
  stickers: [L('sticker-house'), L('sticker-wreath'), L('sticker-lights'), L('sticker-moon')],
  voice: { intro: 'lights.intro', sticker: 'common.sticker', again: 'lights.again' },
  steps: [
    {
      type: 'houses',
      icon: L('step-houses'),
      houses: [house(1, 250, 800), house(2, 480, 760), house(3, 1120, 760), house(4, 1350, 800)],
      wreath: L('wreath'),
      voice: { intro: 'lights.houses.intro', hint: 'lights.houses.hint', done: 'lights.houses.done' },
    },
    {
      type: 'bigtree',
      icon: L('step-tree'),
      star: 'winter.star',
      rows: 5,
      voice: { intro: 'lights.tree.intro', hint: 'lights.tree.hint', done: 'lights.tree.done' },
    },
    {
      type: 'show',
      icon: L('step-show'),
      taps: 6,
      voice: { intro: 'lights.show.intro', hint: 'lights.show.hint', done: 'lights.show.done' },
    },
  ],
};
