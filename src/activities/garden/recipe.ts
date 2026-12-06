import type { FarmRecipe, VegSpec } from '../../core/farm/types';

const F = (name: string) => `farm.${name}`;
const G = (name: string) => `garden.${name}`;

/** The vegetables, left to right on the packets. soilLine = where the soil cuts the picture
 *  (set by scripts/make-garden-art.py, SOIL_LINE). */
const VEG: VegSpec[] = [
  { id: 'carrot', soilLine: 96 },
  { id: 'radish', soilLine: 112 },
  { id: 'beet', soilLine: 108 },
  { id: 'potato', soilLine: 84 },
].map(({ id, soilLine }) => ({
  id,
  packet: G(`packet-${id}`),
  top: G(`top-${id}`),
  whole: G(`veg-${id}`),
  soilLine,
  voice: `garden.veg.${id}`,
}));

/** The four planting spots along the bed (and the packets stand right below them). */
const SPOT_X = [330, 550, 770, 990];
const SOIL_Y = 868;

/**
 * GROW A GARDEN: dig four holes, plant seeds (any seed in any hole), water them, tap the
 * sun to make them grow, and pick the vegetables into Bear's basket. All tuning is
 * plain data here.
 */
export const GARDEN: FarmRecipe = {
  id: 'garden',
  sceneKey: 'Garden',
  music: 'farm',
  finaleMusic: 'party',
  backdrop: F('bg-farm'),
  counter: 'garden.made',
  stickers: [G('sticker-carrot'), G('sticker-radish'), G('sticker-sprout'), G('sticker-basket')],
  voice: { intro: 'garden.intro', sticker: 'common.sticker', again: 'garden.again' },
  hat: F('straw-hat'),
  farm: {
    bear: { x: 1400, y: 640, scale: 0.6 },
    bale: { key: F('haybale'), x: 1400, y: 815, scale: 1 },
    barnDoor: { x: 360, y: 735 },
    stand: { x: 760, y: 900 },
    animalScale: 1,
  },
  garden: {
    bed: { key: G('bed'), x: 660, y: 870 },
    spots: SPOT_X.map((x) => ({ x, y: SOIL_Y })),
    art: { hole: G('hole'), wet: G('wet'), mound: G('mound'), seeds: G('seeds'), sprout: G('sprout'), leaves: G('leaves') },
    veg: VEG,
    vegScale: 1.25,
    packets: SPOT_X.map((x) => ({ x, y: 1085 })),
  },
  harvest: { back: F('basket-back'), front: F('basket-front'), at: { x: 1400, y: 1075 } },
  steps: [
    {
      type: 'dig',
      icon: G('step-dig'),
      spade: G('spade'),
      voice: { intro: 'garden.dig.intro', hint: 'garden.dig.hint', done: 'garden.dig.done' },
    },
    {
      type: 'plant',
      icon: G('step-plant'),
      voice: { intro: 'garden.plant.intro', hint: 'garden.plant.hint', done: 'garden.plant.done' },
    },
    {
      type: 'water',
      icon: G('step-water'),
      can: { key: G('can'), at: { x: 1070, y: 975 } },
      pourMs: 700,
      voice: { intro: 'garden.water.intro', hint: 'garden.water.hint', done: 'garden.water.done', sprout: 'garden.water.sprout' },
    },
    {
      type: 'grow',
      icon: G('step-grow'),
      sun: { key: G('sun'), at: { x: 1218, y: 205 } },
      taps: 3,
      voice: { intro: 'garden.grow.intro', hint: 'garden.grow.hint', done: 'garden.grow.done', grow: 'garden.grow.more' },
    },
    {
      type: 'pick',
      icon: G('step-pick'),
      voice: { intro: 'garden.pick.intro', hint: 'garden.pick.hint', done: 'garden.pick.done' },
    },
  ],
};
