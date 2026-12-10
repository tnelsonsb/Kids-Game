import type { WinterRecipe } from '../../core/winter/types';
import { SIDE_BINS } from '../sharedLayout';
import { winterBasics } from '../winterShared';

const S = (name: string) => `snowman.${name}`;

/** What the snowman can wear (three bins down each side). */
const THINGS = ['coal', 'carrot', 'button', 'tophat', 'scarf', 'arm'];
const BINS = [SIDE_BINS[0], SIDE_BINS[1], SIDE_BINS[2], SIDE_BINS[4], SIDE_BINS[5], SIDE_BINS[6]];

/**
 * BUILD A SNOWMAN: roll three snowballs (each grows as it rolls and lands on the stack),
 * dress him up (coal eyes, carrot nose, hat, scarf, stick arms...), then he comes alive:
 * tap him and he hops and wiggles.
 */
export const SNOWMAN: WinterRecipe = {
  id: 'snowman',
  sceneKey: 'Snowman',
  ...winterBasics(),
  backdrop: 'winter.bg-snow',
  bear: { x: 400, y: 1060, scale: 0.42 },
  counter: 'snowman.made',
  stickers: [S('sticker-snowman'), S('sticker-snowball'), S('sticker-carrot'), S('sticker-hat')],
  voice: { intro: 'snowman.intro', sticker: 'common.sticker', again: 'snowman.again' },
  steps: [
    {
      type: 'roll',
      icon: S('step-roll'),
      ball: S('ball'),
      base: { x: 820, y: 1090 },
      sizes: [300, 220, 160],
      starts: [{ x: 520, y: 880 }, { x: 1150, y: 920 }, { x: 600, y: 960 }],
      rollDistance: 1100,
      track: 0xb7cde6,
      voice: { intro: 'snowman.roll.intro', hint: 'snowman.roll.hint', done: 'snowman.roll.done' },
    },
    {
      type: 'decorate',
      icon: S('step-dress'),
      target: 'snowman',
      spec: {
        bin: { back: 'winter.box-back', front: 'winter.box-front' },
        items: THINGS.map((id, i) => ({ id, key: S(id), voice: `snowman.thing.${id}`, bin: BINS[i] })),
        // (In the snowman's own units: (0, 0) = his bottom, up is minus.)
        area: { x: -170, y: -640, w: 340, h: 600 },
        pieceScale: 1,
        minPieces: 3,
        maxPieces: 14,
        doneHint: 'common.doneHint',
        voice: { intro: 'snowman.dress.intro', hint: 'snowman.dress.hint', done: 'snowman.dress.done' },
      },
    },
    {
      type: 'play',
      icon: S('step-play'),
      target: 'snowman',
      taps: 5,
      voice: { intro: 'snowman.play.intro', hint: 'snowman.play.hint', done: 'snowman.play.done' },
    },
  ],
};
