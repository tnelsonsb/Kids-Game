import type { StudioRecipe } from '../../core/studio/types';
import { studioBasics } from '../studioShared';

const S = (name: string) => `studio.${name}`;
const D = (name: string) => `doodle.${name}`;

/**
 * FREE DRAWING: draw anything with crayons, then with the magic brushes (rainbow and
 * sparkle), then add stamps; then the picture gets a golden frame and Bear cheers.
 * All tuning is plain data here (`ink` = how much drawing before the green check shows).
 */
export const DOODLE: StudioRecipe = {
  id: 'doodle',
  sceneKey: 'Doodle',
  ...studioBasics(),
  counter: 'doodle.made',
  stickers: [D('sticker-crayons'), D('sticker-palette'), D('sticker-easel'), D('sticker-artist')],
  voice: { intro: 'doodle.intro', sticker: 'common.sticker', again: 'doodle.again' },
  steps: [
    {
      type: 'draw',
      icon: D('step-crayon'),
      tools: [{ kind: 'crayon', icon: S('tool-crayon'), voice: 'studio.tool.crayon' }],
      ink: 1800,
      voice: { intro: 'doodle.crayon.intro', hint: 'doodle.crayon.hint', done: 'doodle.crayon.done' },
    },
    {
      type: 'draw',
      icon: D('step-magic'),
      tools: [
        { kind: 'rainbow', icon: S('tool-rainbow'), voice: 'studio.tool.rainbow' },
        { kind: 'sparkle', icon: S('tool-sparkle'), voice: 'studio.tool.sparkle' },
        { kind: 'crayon', icon: S('tool-crayon'), voice: 'studio.tool.crayon' },
      ],
      ink: 1500,
      voice: { intro: 'doodle.magic.intro', hint: 'doodle.magic.hint', done: 'doodle.magic.done' },
    },
    {
      type: 'draw',
      icon: D('step-stamp'),
      tools: [
        { kind: 'stamp', icon: S('tool-stamp-star'), voice: 'studio.tool.star', shape: S('stamp-star') },
        { kind: 'stamp', icon: S('tool-stamp-heart'), voice: 'studio.tool.heart', shape: S('stamp-heart') },
        { kind: 'stamp', icon: S('tool-stamp-flower'), voice: 'studio.tool.flower', shape: S('stamp-flower') },
        { kind: 'stamp', icon: S('tool-stamp-paw'), voice: 'studio.tool.paw', shape: S('stamp-paw') },
      ],
      ink: 900,
      voice: { intro: 'doodle.stamp.intro', hint: 'doodle.stamp.hint', done: 'doodle.stamp.done' },
    },
    { type: 'show', icon: D('step-frame'), frame: 0xf2c94c, voice: { intro: 'doodle.show' } },
  ],
};
