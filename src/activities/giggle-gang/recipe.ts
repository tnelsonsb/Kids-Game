import type { HeroRecipe } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';

const G = (name: string) => `gang.${name}`;
const GROUND = 1010;

/**
 * CATCH THE GIGGLE GANG: Scoot gets dressed, the phone rings (someone took the birthday cake!), she skates after the moles,
 * blows bubbles around them, everything is given back, and there is cake for all. All tuning is plain data here:
 * fewer chase `things` = shorter, a longer `stayMs` = the moles are easier to catch.
 */
export const GIGGLE_GANG: HeroRecipe = {
  id: 'giggle-gang',
  sceneKey: 'GiggleGang',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: G('bg-street'),
  counter: 'gang.made',
  stickers: [G('sticker-scoot'), G('sticker-mole'), G('sticker-cake'), G('sticker-sock')],
  voice: { intro: 'giggle.intro', sticker: 'hero.sticker', again: 'giggle.again' },
  hero: 'scoot',
  scale: 0.76,
  // (The same six as Zip's, but hers is green to start with.)
  capes: [2, 0, 1, 3, 4, 5].map((i) => ROOFTOP_SWING.capes[i]),
  lane: {
    along: [G('shop-1'), G('tree'), G('shop-2'), G('lamp'), G('shop-3'), G('tree')],
    gap: 430,
    houseY: 778,
    hero: { x: 380, y: GROUND },
    mole: { scale: 0.78, colors: 3 },
    took: [{ key: G('cake'), scale: 0.8 }, { key: G('ball'), scale: 1.1 }, { key: G('sock'), scale: 1.1 }],
  },
  steps: [
    {
      type: 'suit',
      icon: G('step-suit'),
      view: { zoom: 1.45, x: 470, roofY: GROUND + 60 },
      things: [
        { gear: 'helmet', key: G('helmet'), at: { x: 1130, y: 560 }, on: { x: 14, y: -270 }, scale: 1.25, voice: 'giggle.suit.helmet', sfx: 'boing' },
        { gear: 'cape', key: G('cape'), at: { x: 1130, y: 580 }, on: { x: -20, y: -90 }, scale: 1.25, voice: 'giggle.suit.cape', sfx: 'flap' },
        { gear: 'wand', key: G('wand'), at: { x: 1130, y: 580 }, on: { x: 60, y: -20 }, scale: 1.4, voice: 'giggle.suit.bubbles', sfx: 'bubble' },
      ],
      colors: { key: G('cape'), xs: [930, 1170, 1410], ys: [430, 730], scale: 0.85, voice: 'hero.color' },
      doneHint: 'hero.doneHint',
      voice: { intro: 'giggle.suit.intro', hint: 'giggle.suit.hint', done: 'giggle.suit.done' },
    },
    {
      type: 'phone',
      icon: G('step-phone'),
      phone: { base: G('phone'), ear: G('phone-ear'), post: G('post'), x: 980, y: GROUND + 20 },
      voice: { intro: 'giggle.phone.intro', hint: 'giggle.phone.hint', news: 'giggle.phone.news', moles: 'giggle.phone.moles' },
    },
    {
      type: 'chase',
      icon: G('step-chase'),
      things: [{ key: G('puddle'), soft: true }, { key: G('cone'), soft: false }, { key: G('puddle'), soft: true }, { key: G('puddle'), soft: true }, { key: G('cone'), soft: false }, { key: G('puddle'), soft: true }],
      speed: 560,
      gap: 1500,
      voice: { intro: 'giggle.chase.intro', hint: 'giggle.chase.hint', hop: 'giggle.chase.hop', splash: 'giggle.chase.splash', moles: 'giggle.chase.moles', done: 'giggle.chase.done' },
    },
    {
      type: 'peek',
      icon: G('step-peek'),
      hole: { back: G('hole'), front: G('hole-front') },
      holes: [{ x: 590, y: 985 }, { x: 990, y: 1050 }, { x: 1390, y: 985 }],
      bubble: G('bubble'),
      stayMs: 3800,
      sock: { key: G('sock'), scale: 1.15 },
      voice: { intro: 'giggle.peek.intro', hint: 'giggle.peek.hint', catch: 'giggle.peek.catch', away: 'giggle.peek.away', sock: 'giggle.peek.sock', done: 'giggle.peek.done' },
    },
    {
      type: 'give',
      icon: G('step-give'),
      thought: G('thought'),
      // (Kite's birthday cake, Tug's ball, and Zip's sock.)
      friends: [{ key: 'squad.friend-kite', x: 1440, scale: 0.95 }, { key: 'squad.friend-tug', x: 1190, scale: 0.95 }, { key: 'squad.friend-zip', x: 940, scale: 0.95 }],
      things: [{ x: 360, voice: 'giggle.give.cake' }, { x: 560, voice: 'giggle.give.ball' }, { x: 730, voice: 'giggle.give.sock' }],
      y: GROUND + 20,
      voice: { intro: 'giggle.give.intro', hint: 'giggle.give.hint', thanks: 'giggle.give.thanks', other: 'giggle.give.other', done: 'giggle.give.done' },
    },
    {
      type: 'party',
      icon: G('step-party'),
      music: 'party',
      table: { key: G('table'), x: 800, y: GROUND + 60 },
      slice: G('slice'),
      friends: [{ x: 1020, y: 900 }, { x: 800, y: 900 }, { x: 580, y: 900 }],
      moles: [{ x: 330, y: GROUND + 60 }, { x: 1290, y: GROUND + 60 }, { x: 1480, y: GROUND + 10 }],
      hero: { zoom: 1, x: 130, roofY: GROUND },
      voice: { intro: 'giggle.party.intro', hint: 'giggle.party.hint', yum: 'giggle.party.yum', done: 'giggle.party.done' },
    },
  ],
};
