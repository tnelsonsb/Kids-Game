import type { HeroRecipe } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';

const K = (name: string) => `sky.${name}`;

/**
 * FLY TO THE RESCUE: Kite gets dressed, whooshes up from her hill, flies through stars and friendly clouds, catches four
 * ducklings, brings rain to a thirsty garden, and takes the ducklings home to their mama. All tuning is plain data here:
 * fewer `stars` or `xs` (ducklings) = shorter, a smaller `sink` = the ducklings float down more slowly.
 */
export const SKY_RESCUE: HeroRecipe = {
  id: 'sky-rescue',
  sceneKey: 'SkyRescue',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: K('bg-sky'),
  counter: 'sky.made',
  stickers: [K('sticker-kite'), K('sticker-duck'), K('sticker-cloud'), K('sticker-rainbow')],
  voice: { intro: 'sky.intro', sticker: 'hero.sticker', again: 'sky.again' },
  hero: 'kite',
  scale: 0.8,
  // (The same six as Zip's capes, but her wings are blue to start with.)
  capes: [3, 0, 1, 2, 4, 5].map((i) => ROOFTOP_SWING.capes[i]),
  sky: {
    hero: { x: 520, y: 960 },
    hill: { key: K('hill'), bottom: 1370 },
    far: { keys: [K('cloud-3'), K('cloud-2'), K('cloud-3')], count: 8 },
    duck: { scale: 0.85 },
  },
  steps: [
    {
      type: 'suit',
      icon: K('step-suit'),
      view: { zoom: 1.3, x: 470, roofY: 1010 },
      things: [
        { gear: 'mask', key: K('mask'), at: { x: 1130, y: 580 }, on: { x: 14, y: -230 }, scale: 1.4, voice: 'sky.suit.mask', sfx: 'boing' },
        { gear: 'wings', key: K('wings'), at: { x: 1130, y: 580 }, on: { x: 0, y: -110 }, scale: 1.35, voice: 'sky.suit.wings', sfx: 'flap' },
        { gear: 'ribbon', key: K('ribbon'), at: { x: 1130, y: 580 }, on: { x: -30, y: -10 }, scale: 1.5, voice: 'sky.suit.ribbon', sfx: 'whoosh' },
      ],
      colors: { key: K('wings'), xs: [930, 1180, 1430], ys: [430, 700], scale: 0.8, voice: 'sky.suit.color' },
      doneHint: 'hero.doneHint',
      voice: { intro: 'sky.suit.intro', hint: 'sky.suit.hint', done: 'sky.suit.done' },
    },
    {
      type: 'liftoff',
      icon: K('step-takeoff'),
      button: { key: K('button'), x: 1180, y: 820 },
      up: { x: 520, y: 680 },
      voice: { intro: 'sky.takeoff.intro', hint: 'sky.takeoff.hint', hold: 'sky.takeoff.hold', done: 'sky.takeoff.done' },
    },
    {
      type: 'fly',
      icon: K('step-fly'),
      star: K('star'),
      stars: 10,
      clouds: [K('cloud-1'), K('cloud-2')],
      voice: { intro: 'sky.fly.intro', hint: 'sky.fly.hint', star: 'sky.fly.star', cloud: 'sky.fly.cloud', done: 'sky.fly.done' },
    },
    {
      type: 'ducks',
      icon: K('step-ducks'),
      duck: K('duck'),
      masked: K('duck-mask'),
      umbrellas: [1, 2, 3, 4].map((i) => K(`umbrella-${i}`)),
      xs: [1080, 420, 1200, 760],
      sink: 75,
      voice: { intro: 'sky.ducks.intro', hint: 'sky.ducks.hint', got: 'sky.ducks.got', mask: 'sky.ducks.mask', done: 'sky.ducks.done' },
    },
    {
      type: 'rain',
      icon: K('step-rain'),
      garden: { key: K('garden'), bottom: 1290 },
      cloud: { key: K('cloud-rain'), from: { x: 640, y: 420 }, to: 1160 },
      drop: K('drop'),
      sad: K('flower-sad'),
      flowers: [
        { key: K('flower-1'), x: 1160, y: 1075 },
        { key: K('flower-2'), x: 960, y: 1095 },
        { key: K('flower-3'), x: 1360, y: 1095 },
        { key: K('flower-3'), x: 1060, y: 1135 },
        { key: K('flower-2'), x: 1260, y: 1135 },
      ],
      rainbow: { key: K('rainbow'), x: 860, y: 680 },
      voice: { intro: 'sky.rain.intro', hint: 'sky.rain.hint', tap: 'sky.rain.tap', tapHint: 'sky.rain.tapHint', drops: 'sky.rain.drops', done: 'sky.rain.done' },
    },
    {
      type: 'home',
      icon: K('step-home'),
      pond: { key: K('pond'), bottom: 1300 },
      land: { x: 380, y: 1010 },
      mama: { key: K('mama'), x: 1330, y: 960 },
      spots: [{ x: 1130, y: 985 }, { x: 960, y: 1040 }, { x: 1200, y: 1075 }, { x: 1060, y: 1090 }],
      friends: [
        { key: 'squad.friend-zip', x: 720, y: 880, scale: 0.8 },
        { key: 'squad.friend-scoot', x: 950, y: 870, scale: 0.8 },
        { key: 'squad.friend-tug', x: 1170, y: 870, scale: 0.8 },
      ],
      voice: { intro: 'sky.home.intro', hint: 'sky.home.hint', hop: 'sky.home.hop', done: 'sky.home.done' },
    },
  ],
};
