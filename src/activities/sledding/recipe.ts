import type { WinterRecipe } from '../../core/winter/types';
import { winterBasics } from '../winterShared';

const S = (name: string) => `sledding.${name}`;

/**
 * SLEDDING: draw a snowy hill and Bear sleds down it (three rides), then at sunset the
 * hills end in a jump: Bear flies off into a big soft snow pile (three more).
 */
export const SLEDDING: WinterRecipe = {
  id: 'sledding',
  sceneKey: 'Sledding',
  ...winterBasics(),
  backdrop: S('bg-hill'),
  bear: { x: 300, y: 600, scale: 0.42 },
  sled: { key: 'winter.sled', at: { x: 300, y: 560 }, scale: 1, bearScale: 0.36 },
  counter: 'sledding.made',
  stickers: [S('sticker-sled'), S('sticker-hill'), S('sticker-snowflake'), S('sticker-mitten')],
  voice: { intro: 'sledding.intro', sticker: 'common.sticker', again: 'sledding.again' },
  steps: [
    {
      type: 'sled',
      icon: S('step-sled'),
      rides: 3,
      voice: { intro: 'sledding.hill.intro', hint: 'sledding.hill.hint', done: 'sledding.hill.done', again: 'sledding.hill.again' },
    },
    {
      type: 'sled',
      icon: S('step-jump'),
      backdrop: S('bg-sunset'),
      rides: 3,
      jump: { pile: S('pile') },
      voice: { intro: 'sledding.jump.intro', hint: 'sledding.jump.hint', done: 'sledding.jump.done', again: 'sledding.jump.again' },
    },
  ],
};
