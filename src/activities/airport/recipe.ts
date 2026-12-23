import type { Along, CityRecipe } from '../../core/city/types';

const A = (name: string) => `airport.${name}`;

/** The runway itself: white dashes down the middle, lamps on both sides. */
const RUNWAY: Along[] = [
  { key: A('dash'), y: 966, speed: 1, gap: 300 },
  { key: A('lamp'), y: 828, speed: 0.94, gap: 380 },
  { key: A('lamp'), y: 1150, speed: 1.12, gap: 460, first: 120, size: 1.35, near: true },
];

/**
 * THE AIRPORT: put a little, a middle and a big bag on the cart (did that one just quack?), help three
 * friends up the stairs, take off, fly up and down through the clouds to catch stars, and land softly
 * on a sunny island. All tuning is plain data here: fewer `stars` = a shorter flight.
 */
export const AIRPORT: CityRecipe = {
  id: 'airport',
  sceneKey: 'Airport',
  music: 'city',
  finaleMusic: 'party',
  backdrop: A('bg-apron'),
  counter: 'airport.made',
  stickers: [A('sticker-plane'), A('sticker-duck'), A('sticker-cap'), A('sticker-star')],
  voice: { intro: 'airport.intro', sticker: 'common.sticker', again: 'airport.again' },
  hat: A('cap'),
  truck: { x: 460, groundY: 1010 }, // (no truck in this game)
  plane: {
    groundY: 960,
    passengers: [
      { kind: 'cow', voice: 'farm.say.cow', scale: 0.62 },
      { kind: 'pig', voice: 'farm.say.pig', scale: 0.62 },
      { kind: 'bunny', voice: 'farm.say.bunny', scale: 0.58 },
    ],
  },
  steps: [
    {
      type: 'bags',
      icon: A('step-bags'),
      cart: { key: A('cart'), wheel: A('cart-wheel'), at: { x: 640, y: 850 } },
      bags: [
        { key: A('bag-big'), spot: 215, at: { x: 700, y: 1170 }, find: 'airport.bags.big' },
        { key: A('bag-middle'), spot: -75, at: { x: 270, y: 1170 }, find: 'airport.bags.middle', duck: A('duck') },
        { key: A('bag-small'), spot: -290, at: { x: 1120, y: 1170 }, find: 'airport.bags.small' },
      ],
      bear: { x: 1370, y: 800, scale: 0.62 },
      voice: { intro: 'airport.bags.intro', hint: 'airport.bags.hint', fits: 'airport.bags.fits', other: 'airport.bags.other', quack: 'airport.bags.quack', done: 'airport.bags.done' },
    },
    {
      type: 'stairs',
      icon: A('step-board'),
      planeX: 760,
      size: 1.35,
      stairs: A('stairs'),
      row: { y: 1165, x: [300, 620, 1290] },
      voice: { intro: 'airport.board.intro', hint: 'airport.board.hint', up: 'airport.board.up', done: 'airport.board.done' },
    },
    {
      type: 'takeoff',
      icon: A('step-takeoff'),
      backdrop: A('bg-runway'),
      x: 620,
      size: 1,
      distance: 6400,
      along: [
        ...RUNWAY,
        { key: A('tree'), y: 772, speed: 0.55, gap: 640, first: 60 },
        { key: A('windsock'), y: 800, speed: 0.7, gap: 2300, first: 1500 },
        { key: A('cloud-2'), y: 330, speed: 0.12, gap: 900, first: 300, size: 0.7 },
      ],
      voice: { intro: 'airport.takeoff.intro', hint: 'airport.takeoff.hint', done: 'airport.takeoff.done' },
    },
    {
      type: 'fly',
      icon: A('step-fly'),
      backdrop: A('bg-sky'),
      x: 500,
      size: 0.78,
      top: 330,
      bottom: 960,
      speed: 430,
      star: A('star'),
      stars: 8,
      clouds: [A('cloud-1'), A('cloud-2')],
      balloon: A('balloon'),
      voice: { intro: 'airport.fly.intro', hint: 'airport.fly.hint', star: 'airport.fly.star', cloud: 'airport.fly.cloud', done: 'airport.fly.done' },
    },
    {
      type: 'land',
      icon: A('step-land'),
      backdrop: A('bg-runway'),
      x: 660,
      size: 0.95,
      from: 430,
      longest: 13000,
      duck: A('duck'),
      along: [
        ...RUNWAY,
        { key: A('palm'), y: 790, speed: 0.6, gap: 620, first: 160 },
        { key: A('umbrella'), y: 806, speed: 0.7, gap: 1250, first: 700, size: 0.8 },
      ],
      voice: { intro: 'airport.land.intro', hint: 'airport.land.hint', done: 'airport.land.done' },
    },
  ],
};
