import type { HeroRecipe } from '../../core/hero/types';
import { GIGGLE_GANG } from '../giggle-gang/recipe';

const O = (name: string) => `bubblepop.${name}`;
const BUTTON = { key: 'sky.button', x: 240, y: 1085, scale: 0.9 };

/** BUBBLE POP, easygoing: hold the button for small and big bubbles, pop them all, and one with Scoot inside. */
export const BUBBLE_POP: HeroRecipe = {
  id: 'bubble-pop',
  sceneKey: 'BubblePop',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'bubblepop.made',
  stickers: [O('sticker-ball'), O('sticker-sock'), O('sticker-duck'), O('sticker-giant')],
  voice: { intro: O('intro'), sticker: 'hero.sticker', again: O('again') },
  hero: 'scoot',
  scale: 0.76,
  capes: GIGGLE_GANG.capes,
  lane: { ...GIGGLE_GANG.lane!, hero: { x: 250, y: 930 }, mole: { scale: 0.7, colors: 0 }, took: [] },
  steps: [
    {
      type: 'blow',
      icon: O('step-blow'),
      bubble: 'gang.bubble',
      button: BUTTON,
      fullMs: 1900,
      toys: [
        { key: 'gang.ball', scale: 1.35, sfx: 'boing' },
        { key: 'sky.duck', scale: 1.4, sfx: 'quack' },
        { key: 'gang.sock', scale: 1.35, sfx: 'squish' },
        { key: 'swing.teddy', scale: 1.3, sfx: 'giggle' },
        { key: 'delivery.frog', scale: 1.6, sfx: 'burp' },
      ],
      voice: { intro: O('blow.intro'), hint: O('blow.hint'), small: O('blow.small'), middle: O('blow.middle'), big: O('blow.big'), pop: O('blow.pop'), tap: O('blow.tap'), free: O('blow.free'), done: O('blow.done') },
    },
    {
      type: 'lots',
      icon: O('step-lots'),
      bubble: 'gang.bubble',
      count: 16,
      inside: { key: 'sky.duck', scale: 1, sfx: 'quack' },
      voice: { intro: O('lots.intro'), hint: O('lots.hint'), more: O('lots.more'), done: O('lots.done') },
    },
    {
      type: 'giant',
      icon: O('step-giant'),
      bubble: 'gang.bubble',
      button: BUTTON,
      holdMs: 3400,
      voice: { intro: O('giant.intro'), hint: O('giant.hint'), up: O('giant.up'), tap: O('giant.tap'), done: O('giant.done') },
    },
  ],
};
