import type { HeroRecipe, WashStepConfig } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';

const M = (name: string) => `wash.${name}`;
const GO: WashStepConfig['voice'] = { intro: 'wash.go.intro', hint: 'wash.go.hint', rub: 'wash.go.rub', done: 'wash.go.done' };

/** WINDOW WASH, easygoing: rub the mud off the tower's windows and see who waves. The last one is somebody's bathroom. */
export const WINDOW_WASH: HeroRecipe = {
  id: 'window-wash',
  sceneKey: 'WindowWash',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: M('bg-wall'),
  counter: 'wash.made',
  stickers: [M('sticker-sponge'), M('sticker-grandma'), M('sticker-fish'), M('sticker-bath')],
  voice: { intro: 'wash.intro', sticker: 'hero.sticker', again: 'wash.again' },
  hero: 'zip',
  scale: 0.72,
  capes: ROOFTOP_SWING.capes,
  wall: {
    window: { frame: M('window'), room: M('room'), w: 460, h: 500, up: 30 },
    mud: [M('mud-1'), M('mud-2')],
    sponge: M('sponge'),
    suds: M('suds'),
  },
  steps: [
    {
      type: 'wash',
      icon: M('step-sponge'),
      heroX: 800,
      windows: [
        { x: 390, y: 640, scale: 1, guest: { key: 'rescue.kitten', scale: 2, y: 236 }, voice: 'wash.guest.cat' },
        { x: 1210, y: 640, scale: 1, guest: { key: M('grandma'), scale: 1.05, y: 250 }, voice: 'wash.guest.grandma' },
      ],
      voice: GO,
    },
    {
      type: 'wash',
      icon: M('step-fish'),
      heroX: 800,
      windows: [
        { x: 390, y: 640, scale: 1, guest: { key: M('fish'), scale: 1.2, y: 222 }, voice: 'wash.guest.fish' },
        { x: 1210, y: 640, scale: 1, guest: { key: 'squad.friend-tug', scale: 1.15, y: 250 }, voice: 'wash.guest.tug' },
      ],
      voice: { ...GO, intro: 'wash.go.up' },
    },
    {
      type: 'wash',
      icon: M('step-bath'),
      heroX: 330,
      windows: [{ x: 960, y: 640, scale: 1.25, guest: { key: 'gang.mole-head-2', scale: 1.05, y: 90 }, voice: 'wash.bath.mole' }],
      bath: { tub: M('tub'), laugh: 'gang.mole-laugh-2', bubble: 'gang.bubble', drop: 'sky.drop' },
      voice: { ...GO, intro: 'wash.bath.intro', done: 'wash.bath.done' },
    },
  ],
};
