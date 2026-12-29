import type { HeroRecipe, ZipLineStepConfig } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';
import { BOARD, MAZES, SHAPES } from './mazes';

const Z = (name: string) => `zipline.${name}`;

const GO: ZipLineStepConfig['voice'] = {
  intro: 'zipline.go.intro',
  tricky: 'zipline.go.tricky',
  hint: 'zipline.go.hint',
  bump: 'zipline.go.bump',
  back: 'zipline.go.back',
  glow: 'zipline.go.glow',
  show: 'zipline.go.show',
  auto: 'zipline.go.auto',
  ride: 'zipline.go.ride',
  loop: 'zipline.go.loop',
  teddy: 'zipline.go.teddy',
  done: 'zipline.go.done',
};

/**
 * ZIP LINE, a maze puzzle: draw a line around whatever is in the way, and Zip rides it to the teddies and brings
 * them home. Three short rounds, then one silly ride for everybody. The mazes are in mazes.ts, how hard they are is
 * up to core/puzzle/levels.ts.
 */
export const ZIP_LINE: HeroRecipe = {
  id: 'zip-line',
  sceneKey: 'ZipLine',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'swing.bg-day',
  counter: 'zipline.made',
  thinkMs: 12000,
  stickers: [Z('sticker-ride'), Z('sticker-loop'), Z('sticker-pals'), Z('sticker-cloud')],
  voice: { intro: 'zipline.intro', sticker: 'hero.sticker', again: 'zipline.again' },
  hero: 'zip',
  scale: 0.72,
  capes: ROOFTOP_SWING.capes,
  gap: {
    houses: { keys: ['swing.house-2', 'swing.house-3'], left: 150, right: 1450 },
    roofY: BOARD.roofY,
    heroX: 196,
    start: BOARD.start,
    goal: BOARD.goal,
    post: { key: Z('post'), ring: BOARD.ring },
    pulley: Z('pulley'),
    teddy: 'swing.teddy',
    star: 'swing.star',
    far: { key: 'swing.far', bottom: 1290 },
    area: BOARD.area,
    shapes: SHAPES,
    mazes: MAZES,
  },
  steps: [
    { type: 'zipline', icon: Z('step-line'), voice: GO },
    { type: 'zipline', icon: Z('step-cloud'), voice: { ...GO, intro: 'zipline.go.next' } },
    { type: 'zipline', icon: Z('step-teddy'), voice: { ...GO, intro: 'zipline.go.next' } },
    { type: 'zipline', icon: Z('step-loop'), silly: true, voice: { ...GO, intro: 'zipline.loop.intro', hint: 'zipline.loop.hint', done: 'zipline.loop.done' } },
  ],
};
