import type { StudioRecipe } from '../../core/studio/types';
import { studioBasics } from '../studioShared';

const M = (name: string) => `magic.${name}`;

/**
 * MAGIC DRAWINGS: draw on the whole screen and it comes alive. A road for the car (three
 * drives), rain clouds for the flowers (until all four bloom), then fireworks at night
 * (four shows). Bear watches from the corner.
 */
export const MAGIC: StudioRecipe = {
  id: 'magic',
  sceneKey: 'Magic',
  ...studioBasics(),
  backdrop: M('bg-meadow'),
  bear: { x: 1440, y: 1010, scale: 0.42 },
  counter: 'magic.made',
  stickers: [M('sticker-car'), M('sticker-cloud'), M('sticker-fireworks'), M('sticker-flower')],
  voice: { intro: 'magic.intro', sticker: 'common.sticker', again: 'magic.again' },
  steps: [
    {
      type: 'alive',
      kind: 'road',
      icon: M('step-road'),
      rounds: 3,
      car: { key: M('car'), at: { x: 220, y: 860 }, scale: 1 },
      voice: { intro: 'magic.road.intro', hint: 'magic.road.hint', done: 'magic.road.done', again: 'magic.road.again' },
    },
    {
      type: 'alive',
      kind: 'rain',
      icon: M('step-rain'),
      rounds: 4,
      cloud: M('cloud'),
      flowers: { bud: M('bud'), bloom: [M('flower-1'), M('flower-2'), M('flower-3')], spots: [{ x: 300, y: 1080 }, { x: 600, y: 1100 }, { x: 900, y: 1080 }, { x: 1180, y: 1100 }], scale: 1.1 },
      voice: { intro: 'magic.rain.intro', hint: 'magic.rain.hint', done: 'magic.rain.done', again: 'magic.rain.again' },
    },
    {
      type: 'alive',
      kind: 'fireworks',
      icon: M('step-fireworks'),
      backdrop: M('bg-night'),
      rounds: 4,
      voice: { intro: 'magic.fireworks.intro', hint: 'magic.fireworks.hint', done: 'magic.fireworks.done', again: 'magic.fireworks.again' },
    },
  ],
};
