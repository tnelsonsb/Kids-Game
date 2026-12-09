import type { StudioRecipe } from '../../core/studio/types';
import { studioBasics } from '../studioShared';
import { PAGE_BEAR, PAGE_CUPCAKE, PAGE_TRUCK } from './pages';

const C = (name: string) => `coloring.${name}`;

/**
 * COLORING PAGES: three pages one after the other (Bear, the fire truck, a cupcake). Pick a
 * color, tap a part and it fills. The pages themselves are outlines in pages.ts.
 */
export const COLORING: StudioRecipe = {
  id: 'coloring',
  sceneKey: 'Coloring',
  ...studioBasics(),
  counter: 'coloring.made',
  stickers: [C('sticker-paint'), C('sticker-brush'), C('sticker-rainbow'), C('sticker-star')],
  voice: { intro: 'coloring.intro', sticker: 'common.sticker', again: 'coloring.again' },
  steps: [
    { type: 'color', icon: C('step-page-bear'), page: PAGE_BEAR, voice: { intro: 'coloring.bear.intro', hint: 'coloring.hint', done: 'coloring.bear.done' } },
    { type: 'color', icon: C('step-page-truck'), page: PAGE_TRUCK, voice: { intro: 'coloring.truck.intro', hint: 'coloring.hint', done: 'coloring.truck.done' } },
    { type: 'color', icon: C('step-page-cupcake'), page: PAGE_CUPCAKE, voice: { intro: 'coloring.cupcake.intro', hint: 'coloring.hint', done: 'coloring.cupcake.done' } },
  ],
};
