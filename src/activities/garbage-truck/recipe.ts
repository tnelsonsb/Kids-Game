import type { CityRecipe } from '../../core/city/types';

const C = (name: string) => `city.${name}`;
const G = (name: string) => `garbage.${name}`;

/** What tumbles out of the bins and the truck: the same things that are sorted at the end. */
const TRASH = [G('item-box'), G('item-can'), G('item-newspaper'), G('item-bottle'), G('item-letter'), G('item-jar')];

/**
 * THE GARBAGE TRUCK: drive down the street and tip in three bins (counted aloud), squeeze
 * the load with a big lever, tip it out at the recycling center, and sort it into two hungry
 * bins. All tuning is plain data here (fewer `bins` or `pulls`, a shorter `holdMs` = quicker).
 */
export const GARBAGE_TRUCK: CityRecipe = {
  id: 'garbage-truck',
  sceneKey: 'GarbageTruck',
  music: 'city',
  finaleMusic: 'party',
  backdrop: C('bg-street'),
  counter: 'garbage.made',
  stickers: [G('sticker-garbage-truck'), G('sticker-happy-bin'), G('sticker-leaf'), G('sticker-bottle')],
  voice: { intro: 'garbage.intro', sticker: 'common.sticker', again: 'garbage.again' },
  hat: C('cap'),
  truck: { x: 420, groundY: 1010 },
  street: {
    houseY: 800,
    dashY: 940,
    dash: C('dash'),
    between: [C('tree'), C('lamp'), C('tree')],
    houses: [C('house-1'), C('house-2'), C('house-3')],
    first: 900,
    gap: 1400,
  },
  steps: [
    {
      type: 'collect',
      icon: G('step-collect'),
      bins: [0x5fd06a, 0x4fa8ff, 0xff8a5f],
      button: G('lift-button'),
      buttonAt: { x: 1330, y: 960 },
      holdMs: 1500,
      trash: TRASH,
      voice: { intro: 'garbage.collect.intro', hint: 'garbage.collect.hint', lift: 'garbage.collect.lift', liftHint: 'garbage.collect.liftHint', done: 'garbage.collect.done' },
    },
    {
      type: 'crush',
      icon: G('step-crush'),
      pulls: 3,
      park: { x: 560, scale: 1.2 },
      lever: { base: G('lever-base'), handle: G('lever'), at: { x: 1260, y: 1010 } },
      voice: { intro: 'garbage.crush.intro', hint: 'garbage.crush.hint', done: 'garbage.crush.done' },
    },
    {
      type: 'tip',
      icon: G('step-tip'),
      backdrop: G('bg-center'),
      parkX: 830,
      button: G('tip-button'),
      buttonAt: { x: 1440, y: 960 },
      holdMs: 2600,
      tilt: 44,
      heap: { key: G('heap'), x: 330, y: 1050 },
      trash: TRASH,
      voice: { intro: 'garbage.tip.intro', hint: 'garbage.tip.hint', done: 'garbage.tip.done' },
    },
    {
      type: 'sort',
      icon: G('step-sort'),
      bins: [
        { id: 'paper', key: G('sort-paper'), at: { x: 330, y: 900 }, color: 0x4da3ff },
        { id: 'bottles', key: G('sort-bottles'), at: { x: 1270, y: 900 }, color: 0xffc93d },
      ],
      mouth: { key: G('mouth'), up: 192 },
      items: [
        { key: G('item-can'), voice: 'garbage.item.can', bin: 'bottles' },
        { key: G('item-newspaper'), voice: 'garbage.item.newspaper', bin: 'paper' },
        { key: G('item-bottle'), voice: 'garbage.item.bottle', bin: 'bottles' },
        { key: G('item-box'), voice: 'garbage.item.box', bin: 'paper' },
        { key: G('item-jar'), voice: 'garbage.item.jar', bin: 'bottles' },
        { key: G('item-letter'), voice: 'garbage.item.letter', bin: 'paper' },
      ],
      row: { y: 1060, from: 250, to: 1350 },
      bear: { x: 800, y: 700, scale: 0.8 },
      voice: { intro: 'garbage.sort.intro', hint: 'garbage.sort.hint', burp: 'garbage.sort.burp', yum: 'garbage.sort.yum', done: 'garbage.sort.done' },
    },
  ],
};
