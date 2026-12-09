import type { StudioRecipe } from '../../core/studio/types';
import { studioBasics } from '../studioShared';

const X = (name: string) => `scratch.${name}`;

/**
 * SCRATCH PICTURES: rub the starry cover off the paper; a picture hides underneath and
 * comes alive (a rocket blasts off, fish swim, a balloon floats up). The things that move
 * stand at page coordinates (0..1000 across, 0..720 down).
 */
export const SCRATCH: StudioRecipe = {
  id: 'scratch',
  sceneKey: 'Scratch',
  ...studioBasics(),
  counter: 'scratch.made',
  stickers: [X('sticker-rocket'), X('sticker-fish'), X('sticker-balloon'), X('sticker-planet')],
  voice: { intro: 'scratch.intro', sticker: 'common.sticker', again: 'scratch.again' },
  steps: [
    {
      type: 'scratch',
      icon: X('step-space'),
      picture: X('bg-space'),
      cover: 0xc3c9de,
      actors: [
        { key: X('planet'), at: { x: 780, y: 170 }, move: 'bob' },
        { key: X('star'), at: { x: 200, y: 150 }, move: 'twinkle' },
        { key: X('star'), at: { x: 880, y: 470 }, scale: 0.7, move: 'twinkle' },
        { key: X('rocket'), at: { x: 480, y: 420 }, move: 'fly-up' },
      ],
      voice: { intro: 'scratch.space.intro', hint: 'scratch.hint', done: 'scratch.space.done' },
    },
    {
      type: 'scratch',
      icon: X('step-sea'),
      picture: X('bg-sea'),
      cover: 0x1d3f6e,
      actors: [
        { key: X('fish-1'), at: { x: 300, y: 260 }, move: 'swim' },
        { key: X('fish-2'), at: { x: 560, y: 440 }, move: 'swim' },
        { key: X('crab'), at: { x: 760, y: 610 }, move: 'bob' },
      ],
      voice: { intro: 'scratch.sea.intro', hint: 'scratch.hint', done: 'scratch.sea.done' },
    },
    {
      type: 'scratch',
      icon: X('step-sky'),
      picture: X('bg-sky'),
      cover: 0x5b3a8c,
      actors: [
        { key: X('sun'), at: { x: 860, y: 130 }, move: 'spin' },
        { key: X('bird'), at: { x: 250, y: 200 }, move: 'bob' },
        { key: X('balloon'), at: { x: 500, y: 400 }, move: 'float' },
      ],
      voice: { intro: 'scratch.sky.intro', hint: 'scratch.hint', done: 'scratch.sky.done' },
    },
  ],
};
