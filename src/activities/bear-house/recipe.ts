import type { JobRecipe } from '../../core/construction/types';

const C = (name: string) => `construction.${name}`;
const PILE = [C('pile-1'), C('pile-2'), C('pile-3')];

/**
 * BUILD BEAR A HOUSE: the first construction job. All tuning and positions are here
 * (plain data): e.g. lower `rubDistance` for quicker digging, change `scoops` for
 * more or fewer loads.
 */
export const BEAR_HOUSE: JobRecipe = {
  id: 'bear-house',
  sceneKey: 'BearHouse',
  music: 'construction',
  finaleMusic: 'party',
  backdrop: C('bg-site'),
  counter: 'house.made',
  stickers: [C('sticker-excavator'), C('sticker-dump-truck'), C('sticker-crane'), C('sticker-house')],
  voice: { intro: 'house.intro', sticker: 'common.sticker', again: 'house.again' },
  hardHat: C('hard-hat'),
  site: {
    plot: { x: 960, y: 770 },
    pile: { x: 575, y: 815 },
    excavator: { x: 245, y: 900 },
    truckPark: { x: 1300, y: 802 },
    mixerPark: { x: 1300, y: 680 },
  },
  steps: [
    {
      type: 'dig',
      icon: C('step-dig'),
      stages: [C('mound-1'), C('mound-2'), C('mound-3'), C('pit')],
      pileStages: PILE,
      rubDistance: 2600,
      voice: { intro: 'house.dig.intro', hint: 'house.dig.hint', done: 'house.dig.done' },
    },
    {
      type: 'load',
      icon: C('step-load'),
      scoops: 5,
      count: ['common.count.1', 'common.count.2', 'common.count.3', 'common.count.4', 'common.count.5'],
      bedStages: [C('bed-dirt-1'), C('bed-dirt-2'), C('bed-dirt-3')],
      pileStages: PILE,
      arrive: 'house.load.arrive',
      voice: { intro: 'house.load.intro', hint: 'house.load.hint', done: 'house.load.done' },
    },
    {
      type: 'dump',
      icon: C('step-dump'),
      parkX: 560,
      heap: { x: 190, y: 880 },
      heapStages: PILE,
      button: C('lift-button'),
      buttonAt: { x: 1040, y: 1060 },
      holdMs: 3200,
      tilt: 48,
      fullDirt: C('bed-dirt-3'),
      voice: { intro: 'house.dump.intro', hint: 'house.dump.hint', done: 'house.dump.done' },
    },
    {
      type: 'mix',
      icon: C('step-mix'),
      spinDistance: 2600,
      arrive: 'house.mix.arrive',
      voice: { intro: 'house.mix.intro', hint: 'house.mix.hint', done: 'house.mix.done' },
    },
    {
      type: 'pour',
      icon: C('step-pour'),
      stages: [C('pit'), C('pour-1'), C('pour-2'), C('foundation')],
      blob: C('cement-blob'),
      pourMs: 4000,
      voice: { intro: 'house.pour.intro', hint: 'house.pour.hint', done: 'house.pour.done' },
    },
  ],
};
