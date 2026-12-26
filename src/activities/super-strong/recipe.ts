import type { HeroRecipe } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';

const S = (name: string) => `strong.${name}`;
const ROAD = 1000;

/**
 * SUPER STRONG: Tug gets dressed, lifts the bus out of a puddle, clears the road, pushes a giant donut back up the hill,
 * holds the bridge for five ducks, and then can't open a jam jar. All tuning is plain data here: a smaller `holdMs` =
 * the bus is up sooner, fewer `pushes` = a shorter hill, a bigger `speed` = the ducks are over the bridge faster.
 */
export const SUPER_STRONG: HeroRecipe = {
  id: 'super-strong',
  sceneKey: 'SuperStrong',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'strong.made',
  stickers: [S('sticker-tug'), S('sticker-bus'), S('sticker-donut'), S('sticker-jam')],
  voice: { intro: 'strong.intro', sticker: 'hero.sticker', again: 'strong.again' },
  hero: 'tug',
  scale: 0.95,
  // (The same six as Zip's, but his is purple to start with.)
  capes: [4, 0, 1, 2, 3, 5].map((i) => ROOFTOP_SWING.capes[i]),
  ground: { x: 620, y: ROAD },
  steps: [
    {
      type: 'suit',
      icon: S('step-suit'),
      view: { zoom: 1.25, x: 480, roofY: ROAD + 70 },
      things: [
        { gear: 'mitts', key: S('mitts'), at: { x: 1130, y: 580 }, on: { x: 0, y: -10 }, scale: 1.4, voice: 'strong.suit.mitts', sfx: 'squish' },
        { gear: 'cape', key: S('cape'), at: { x: 1130, y: 580 }, on: { x: -20, y: -90 }, scale: 1.3, voice: 'strong.suit.cape', sfx: 'flap' },
        { gear: 'boots', key: S('boots'), at: { x: 1130, y: 580 }, on: { x: 0, y: 50 }, scale: 1.4, voice: 'strong.suit.boots', sfx: 'thud' },
      ],
      colors: { key: S('cape'), xs: [930, 1170, 1410], ys: [430, 730], scale: 0.85, voice: 'hero.color' },
      doneHint: 'hero.doneHint',
      voice: { intro: 'strong.suit.intro', hint: 'strong.suit.hint', done: 'strong.suit.done' },
    },
    {
      type: 'lift',
      icon: S('step-bus'),
      button: { key: 'sky.button', x: 1240, y: 760 },
      heavy: { key: S('bus'), y: ROAD + 70 },
      puddle: { key: 'gang.puddle', scale: 3 },
      holdMs: 4200,
      carryTo: 1050,
      voice: { intro: 'strong.bus.intro', hint: 'strong.bus.hint', lift: 'strong.bus.lift', done: 'strong.bus.done' },
    },
    {
      type: 'clear',
      icon: S('step-road'),
      things: [
        { key: S('log'), x: 560, y: ROAD + 85, scale: 1.2, quick: 1.3, to: { x: 400, y: 800 }, voice: 'strong.road.tree' },
        { key: S('rock'), x: 960, y: ROAD + 70, scale: 1.15, quick: 2.2, to: { x: 860, y: 790 }, voice: 'strong.road.rock' },
        { key: S('pumpkin'), x: 1330, y: ROAD + 80, scale: 1.05, quick: 3.2, to: { x: 1260, y: 800 }, voice: 'strong.road.pumpkin' },
      ],
      light: { key: S('feather'), x: 900, y: ROAD + 60, scale: 1.1, quick: 9, to: { x: 1080, y: 800 }, voice: 'strong.road.feather' },
      bus: { key: S('bus'), x: 60, y: ROAD + 120, scale: 0.8 },
      voice: { intro: 'strong.road.intro', hint: 'strong.road.hint', done: 'strong.road.done' },
    },
    {
      type: 'donut',
      icon: S('step-donut'),
      backdrop: S('bg-hill'),
      donut: { key: S('donut'), scale: 0.78, radius: 117 },
      bakery: { key: S('bakery'), x: 1380, y: 672, scale: 0.75, roof: 352 },
      hill: [{ x: -600, y: 1020 }, { x: 400, y: 1020 }, { x: 500, y: 996 }, { x: 1090, y: 706 }, { x: 1200, y: 670 }, { x: 2200, y: 670 }],
      from: 600,
      to: 1130,
      pushes: 9,
      voice: { intro: 'strong.donut.intro', hint: 'strong.donut.hint', push: 'strong.donut.push', done: 'strong.donut.done' },
    },
    {
      type: 'bridge',
      icon: S('step-bridge'),
      backdrop: S('bg-river'),
      button: { key: 'sky.button', x: 1260, y: 990 },
      half: S('bridge'),
      banks: { left: 272, right: 1328, y: 762 },
      stand: { x: 800, y: 1160 },
      duck: { key: 'sky.duck', scale: 0.72 },
      ducks: 5,
      speed: 190,
      voice: { intro: 'strong.bridge.intro', hint: 'strong.bridge.hint', wait: 'strong.bridge.wait', done: 'strong.bridge.done', count: 'hero.count' },
    },
    {
      type: 'jam',
      icon: S('step-jam'),
      backdrop: 'gang.bg-street',
      stump: { key: S('stump'), x: 880, y: ROAD + 80 },
      jar: S('jar'),
      lid: S('lid'),
      toast: S('toast'),
      duck: { key: 'sky.duck', scale: 0.68 },
      hero: { x: 610, y: ROAD + 20 },
      friends: [
        { key: 'squad.friend-kite', x: 300, y: 860, scale: 0.85 },
        { key: 'squad.friend-zip', x: 1120, y: 860, scale: 0.85 },
        { key: 'squad.friend-scoot', x: 1400, y: 860, scale: 0.85 },
      ],
      voice: { intro: 'strong.jam.intro', hint: 'strong.jam.hint', stuck: 'strong.jam.stuck', duck: 'strong.jam.duck', pop: 'strong.jam.pop', done: 'strong.jam.done' },
    },
  ],
};
