import type { FarmRecipe, HidingSpot } from '../../core/farm/types';

const F = (name: string) => `farm.${name}`;
const E = (name: string) => `eggs.${name}`;

/** Egg colors (the egg picture is white; it's tinted). */
const PINK = 0xff8fb3;
const BLUE = 0x6cc4ff;
const YELLOW = 0xffd84d;
const GREEN = 0x8fe36a;
const PURPLE = 0xb48cff;
const ORANGE = 0xffa64d;

/** The first round's hiding places (x, y = where each one's bottom middle stands). */
const ROUND_1: HidingSpot[] = [
  { key: E('hide-bush'), x: 270, y: 905, egg: PINK },
  { key: E('hide-hay'), x: 640, y: 880, egg: BLUE },
  { key: E('hide-pumpkin'), x: 1000, y: 915, egg: YELLOW },
  { key: E('hide-pot'), x: 430, y: 1150, egg: GREEN },
  { key: E('hide-grass'), x: 830, y: 1150, egg: PURPLE },
];

/** The second round: different places, different spots. */
const ROUND_2: HidingSpot[] = [
  { key: E('hide-grass'), x: 250, y: 890, egg: ORANGE },
  { key: E('hide-bucket'), x: 600, y: 900, egg: PINK },
  { key: E('hide-bush'), x: 990, y: 905, egg: BLUE },
  { key: E('hide-pumpkin'), x: 330, y: 1150, egg: YELLOW },
  { key: E('hide-hay'), x: 790, y: 1150, egg: GREEN },
];

/**
 * EGG HUNT: the hens hid their eggs all over the farmyard. Find five (tap where they
 * hide: each one is counted into Bear's basket), five more somewhere else, then watch
 * the hen's eggs hatch into chicks. All tuning is plain data here.
 */
export const EGGS: FarmRecipe = {
  id: 'eggs',
  sceneKey: 'Eggs',
  music: 'farm',
  finaleMusic: 'party',
  backdrop: F('bg-farm'),
  counter: 'eggs.made',
  stickers: [E('sticker-eggs'), E('sticker-chick'), E('sticker-nest'), E('sticker-hatch')],
  voice: { intro: 'eggs.intro', sticker: 'common.sticker', again: 'eggs.again' },
  hat: F('straw-hat'),
  farm: {
    bear: { x: 1400, y: 640, scale: 0.6 },
    bale: { key: F('haybale'), x: 1400, y: 815, scale: 1 },
    barnDoor: { x: 360, y: 735 },
    stand: { x: 760, y: 900 },
    animalScale: 1,
  },
  harvest: { back: F('basket-back'), front: F('basket-front'), at: { x: 1400, y: 1075 } },
  steps: [
    {
      type: 'hunt',
      icon: E('step-hunt'),
      egg: E('egg'),
      spots: ROUND_1,
      voice: { intro: 'eggs.hunt.intro', hint: 'eggs.hunt.hint', done: 'eggs.hunt.done' },
    },
    {
      type: 'hunt',
      icon: E('step-hunt2'),
      egg: E('egg'),
      spots: ROUND_2,
      voice: { intro: 'eggs.hunt2.intro', hint: 'eggs.hunt.hint', done: 'eggs.hunt2.done' },
    },
    {
      type: 'hatch',
      icon: E('step-hatch'),
      nest: { back: E('nest-back'), front: E('nest-front'), at: { x: 640, y: 960 } },
      eggs: [0xfff4d6, 0xffffff, 0xfff4d6],
      taps: 3,
      art: {
        egg: E('egg'),
        cracks: [E('crack-1'), E('crack-2')],
        shellTop: E('shell-top'),
        shellBottom: E('shell-bottom'),
        chick: E('chick'),
        peep: E('chick-peep'),
      },
      voice: { intro: 'eggs.hatch.intro', hint: 'eggs.hatch.hint', done: 'eggs.hatch.done', crack: 'eggs.hatch.crack', peep: 'eggs.peep' },
    },
  ],
};
