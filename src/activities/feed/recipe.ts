import type { FarmRecipe, FeedStepConfig } from '../../core/farm/types';

const F = (name: string) => `farm.${name}`;
const E = (name: string) => `feed.${name}`;

/** The animals, in the order they come out, and what each likes best. */
const ANIMALS: Array<{ kind: FeedStepConfig['animal']; favorite: string; scale: number }> = [
  { kind: 'cow', favorite: 'hay', scale: 1 },
  { kind: 'pig', favorite: 'apple', scale: 1 },
  { kind: 'chicken', favorite: 'corn', scale: 1.3 },
  { kind: 'bunny', favorite: 'carrot', scale: 1.1 },
];

/**
 * FEED THE ANIMALS: the cow, the pig, the hen and the bunny come out of the barn one at
 * a time; the child gives each one food from the baskets (any food is fine: its favorite
 * gets hearts). Then everybody comes out to say hello. All tuning is plain data here.
 */
export const FEED: FarmRecipe = {
  id: 'feed',
  sceneKey: 'Feed',
  music: 'farm',
  finaleMusic: 'party',
  backdrop: F('bg-farm'),
  counter: 'feed.made',
  stickers: [E('sticker-cow'), E('sticker-pig'), E('sticker-chicken'), E('sticker-bunny')],
  voice: { intro: 'feed.intro', sticker: 'common.sticker', again: 'feed.again' },
  hat: F('straw-hat'),
  farm: {
    bear: { x: 1400, y: 640, scale: 0.6 },
    bale: { key: F('haybale'), x: 1400, y: 815, scale: 1 },
    barnDoor: { x: 360, y: 735 },
    stand: { x: 760, y: 900 },
    animalScale: 1,
  },
  foods: [
    { id: 'hay', key: E('food-hay'), voice: 'feed.food.hay', bin: { x: 320, y: 1050 } },
    { id: 'apple', key: E('food-apple'), voice: 'feed.food.apple', bin: { x: 630, y: 1050 } },
    { id: 'corn', key: E('food-corn'), voice: 'feed.food.corn', bin: { x: 970, y: 1050 } },
    { id: 'carrot', key: E('food-carrot'), voice: 'feed.food.carrot', bin: { x: 1280, y: 1050 } },
  ],
  basket: { back: E('basket-back'), front: E('basket-front') },
  steps: [
    ...ANIMALS.map(
      ({ kind, favorite, scale }): FeedStepConfig => ({
        type: 'feed',
        icon: E(`step-${kind}`),
        animal: kind,
        favorite,
        scale,
        bites: 3,
        voice: {
          intro: `feed.${kind}.intro`,
          hint: `feed.${kind}.hint`,
          favorite: `feed.${kind}.favorite`,
          other: `feed.${kind}.other`,
          done: `feed.${kind}.done`,
        },
      }),
    ),
    {
      type: 'parade',
      icon: E('step-barn'),
      animals: [
        { kind: 'cow', x: 270, scale: 0.75 },
        { kind: 'pig', x: 600, scale: 0.8 },
        { kind: 'chicken', x: 875, scale: 1.05 },
        { kind: 'bunny', x: 1110, scale: 0.95 },
      ],
      minTaps: 3,
      voice: { intro: 'feed.parade.intro', hint: 'feed.parade.hint', done: 'feed.parade.done' },
    },
  ],
};
