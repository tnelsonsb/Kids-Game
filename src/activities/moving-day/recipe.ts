import type { HeroRecipe, PackStepConfig } from '../../core/hero/types';
import { SUPER_STRONG } from '../super-strong/recipe';

const V = (name: string) => `moving.${name}`;
/** The truck's picture is 920 x 640; its inside is 600 x 450 px, 125 px left of its middle. */
const TRUCK = { x: 1030, y: 600 };

const round = (n: number): PackStepConfig => ({
  type: 'pack',
  icon: V(`step-${n}`),
  truck: { key: V('truck'), ...TRUCK },
  inside: { x: TRUCK.x - 125, bottom: TRUCK.y + 165, w: 600, h: 450 },
  pieces: { fridge: [1, 2], lamp: [1, 2], sofa: [2, 1], bed: [2, 1], tub: [2, 1], table: [2, 1], plant: [1, 1], drum: [1, 1] },
  picture: V(''),
  // (Name, column, row. In each one every cell is filled.)
  layouts: {
    1: [
      { cols: 3, rows: 2, at: [['fridge', 0, 0], ['sofa', 1, 0], ['tub', 1, 1]] },
      { cols: 3, rows: 2, at: [['bed', 0, 0], ['table', 0, 1], ['lamp', 2, 0]] },
      { cols: 3, rows: 2, at: [['lamp', 0, 0], ['table', 1, 0], ['sofa', 1, 1]] },
    ],
    2: [
      { cols: 4, rows: 2, at: [['fridge', 0, 0], ['sofa', 1, 0], ['tub', 1, 1], ['lamp', 3, 0]] },
      { cols: 4, rows: 2, at: [['bed', 0, 0], ['plant', 2, 0], ['fridge', 3, 0], ['drum', 0, 1], ['table', 1, 1]] },
      { cols: 4, rows: 2, at: [['lamp', 0, 0], ['drum', 1, 0], ['sofa', 2, 0], ['bed', 1, 1], ['plant', 3, 1]] },
    ],
    3: [
      { cols: 4, rows: 3, at: [['fridge', 0, 0], ['sofa', 1, 0], ['lamp', 3, 0], ['tub', 1, 1], ['bed', 0, 2], ['table', 2, 2]] },
    ],
  },
  trayY: 1090,
  voice: { intro: V(n === 1 ? 'pack.intro' : 'pack.next'), free: V('pack.free'), hint: V('pack.hint'), other: V('pack.other'), glow: V('pack.glow'), show: V('pack.show'), auto: V('pack.auto'), in: V('pack.in'), done: V('pack.done'), item: V('item') },
});

/** MOVING DAY, a puzzle: fit the furniture into the truck, then everything into its room. The sofa quacks. */
export const MOVING_DAY: HeroRecipe = {
  id: 'moving-day',
  sceneKey: 'MovingDay',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'moving.made',
  thinkMs: 12000,
  stickers: [V('sticker-truck'), V('sticker-sofa'), V('sticker-tub'), V('sticker-house')],
  voice: { intro: V('intro'), sticker: 'hero.sticker', again: V('again') },
  hero: 'tug',
  scale: 0.85,
  capes: SUPER_STRONG.capes,
  ground: { x: 300, y: 950 },
  steps: [
    round(1),
    round(2),
    round(3),
    {
      type: 'rooms',
      icon: V('step-rooms'),
      house: { key: V('house'), x: 950, y: 540 },
      picture: V(''),
      rooms: { bed: { x: 700, y: 610 }, tub: { x: 1190, y: 610 }, sofa: { x: 720, y: 930 }, table: { x: 1190, y: 930 } },
      sofa: 'sofa',
      trayY: 1090,
      voice: { intro: V('rooms.intro'), hint: V('rooms.hint'), other: V('rooms.other'), in: V('rooms'), sit: V('sofa.intro'), quack: V('sofa.quack'), sofaHint: V('sofa.hint'), done: V('sofa.done') },
    },
  ],
};
