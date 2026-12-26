import type { HeroRecipe } from '../../core/hero/types';

const S = (name: string) => `swing.${name}`;
const Q = (name: string) => `squad.${name}`;

/**
 * ROOFTOP SWING: Zip gets dressed, swings from roof to roof, flies through stars, brings teddies down from their
 * balloons, and lights up the town at sunset. All tuning is plain data here: fewer `swings` or a shorter
 * `swingMs` = quicker; `higher` = how high he flies when the child holds.
 */
export const ROOFTOP_SWING: HeroRecipe = {
  id: 'rooftop-swing',
  sceneKey: 'RooftopSwing',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: S('bg-day'),
  counter: 'swing.made',
  stickers: [S('sticker-zip'), S('sticker-star'), S('sticker-teddy'), S('sticker-tower')],
  voice: { intro: 'swing.intro', sticker: 'hero.sticker', again: 'swing.again' },
  hero: 'zip',
  scale: 0.72,
  capes: [
    { color: 0xff6f5e, voice: 'hero.cape.red' },
    { color: 0xffc93d, voice: 'hero.cape.yellow' },
    { color: 0x5cc46a, voice: 'hero.cape.green' },
    { color: 0x4da3ff, voice: 'hero.cape.blue' },
    { color: 0xa77bf0, voice: 'hero.cape.purple' },
    { color: 0xff8fc7, voice: 'hero.cape.pink' },
  ],
  roofs: {
    houses: [S('house-1'), S('house-2'), S('house-3'), S('house-4')],
    tops: [880, 800, 900, 770, 860, 815],
    apart: 900,
    heroX: 540,
    hook: { key: S('hook'), dx: 500, y: 190 },
    awning: { key: S('awning'), dx: -265, dy: 70, high: 230, ms: 780 },
    star: S('star'),
    balloon: S('balloon'),
    teddy: S('teddy'),
    far: { key: S('far'), bottom: 1290 },
    tower: { key: S('tower'), lit: S('tower-lit'), top: 700 },
    swingMs: 1350,
    highMs: 450,
    higher: 200,
  },
  steps: [
    {
      type: 'suit',
      icon: S('step-suit'),
      view: { zoom: 1.5, x: 470, roofY: 1010 },
      things: [
        { gear: 'goggles', key: S('goggles'), at: { x: 1130, y: 560 }, on: { x: 14, y: -290 }, scale: 1.35, voice: 'swing.suit.goggles', sfx: 'boing' },
        { gear: 'cape', key: S('cape'), at: { x: 1130, y: 580 }, on: { x: -20, y: -90 }, scale: 1.25, voice: 'swing.suit.cape', sfx: 'flap' },
        { gear: 'reel', key: S('reel'), at: { x: 1130, y: 580 }, on: { x: 60, y: -20 }, scale: 1.25, voice: 'swing.suit.reel', sfx: 'ratchet' },
      ],
      colors: { key: S('cape'), xs: [930, 1170, 1410], ys: [430, 730], scale: 0.85, voice: 'hero.color' },
      doneHint: 'hero.doneHint',
      voice: { intro: 'swing.suit.intro', hint: 'swing.suit.hint', done: 'swing.suit.done' },
    },
    {
      type: 'swing',
      icon: S('step-swing'),
      swings: 6,
      voice: { intro: 'swing.go.intro', hint: 'swing.go.hint', wheee: 'swing.go.wheee', land: 'swing.go.land', boing: 'swing.go.boing', done: 'swing.go.done' },
    },
    {
      type: 'swing',
      icon: S('step-star'),
      swings: 3,
      along: 'stars',
      voice: { intro: 'swing.stars.intro', hint: 'swing.stars.hint', high: 'swing.stars.high', done: 'swing.stars.done' },
    },
    {
      type: 'swing',
      icon: S('step-teddy'),
      swings: 3,
      along: 'teddies',
      voice: { intro: 'swing.teddy.intro', hint: 'swing.teddy.hint', got: 'swing.teddy.got', done: 'swing.teddy.done' },
    },
    {
      type: 'lights',
      icon: S('step-lights'),
      backdrop: S('bg-sunset'),
      view: { zoom: 0.6, x: 812, roofY: 430 },
      houses: [
        { key: S('house-2'), x: 95, y: 1090, scale: 0.6 },
        { key: S('house-3'), x: 335, y: 1070, scale: 0.52 },
        { key: S('house-1'), x: 560, y: 1088, scale: 0.6 },
        { key: S('house-4'), x: 1042, y: 1088, scale: 0.6 },
        { key: S('house-2'), x: 1270, y: 1070, scale: 0.52 },
        { key: S('house-1'), x: 1505, y: 1090, scale: 0.6 },
      ],
      lit: S('house-lit'),
      guests: [{ key: S('teddy'), scale: 1 }, { key: Q('friend-scoot'), scale: 0.62 }, { key: S('teddy'), scale: 1 }, { key: Q('friend-kite'), scale: 0.62 }, { key: S('teddy'), scale: 1 }, { key: Q('friend-tug'), scale: 0.62 }],
      swingHint: 'swing.go.hint',
      voice: { intro: 'swing.lights.intro', hint: 'swing.lights.hint', on: 'swing.lights.on', done: 'swing.lights.done', friends: 'hero.friends' },
    },
  ],
};
