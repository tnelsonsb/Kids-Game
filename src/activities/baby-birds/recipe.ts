import type { HeroRecipe } from '../../core/hero/types';
import { SKY_RESCUE } from '../sky-rescue/recipe';

const B = (name: string) => `birds.${name}`;

/** BABY BIRDS, easygoing: pick up three little birds, fly each to its nest (high, low, middle), and feed them to sleep. */
export const BABY_BIRDS: HeroRecipe = {
  id: 'baby-birds',
  sceneKey: 'BabyBirds',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'sky.bg-sky',
  counter: 'birds.made',
  stickers: [B('sticker-blue'), B('sticker-nest'), B('sticker-big'), B('sticker-sleep')],
  voice: { intro: B('intro'), sticker: 'hero.sticker', again: B('again') },
  hero: 'kite',
  scale: 0.65,
  capes: SKY_RESCUE.capes,
  sky: { hero: { x: 420, y: 700 }, far: { keys: ['sky.cloud-3', 'sky.cloud-2'], count: 5 } },
  steps: [
    {
      type: 'gather',
      icon: B('step-pick'),
      cloud: 'sky.cloud-3',
      birds: [
        { key: B('bird-1'), x: 820, y: 400, scale: 0.95 },
        { key: B('bird-2'), x: 1300, y: 620, scale: 1.15 },
        { key: B('bird-3'), x: 860, y: 960, scale: 0.75 },
      ],
      voice: { intro: B('pick.intro'), hint: B('pick.hint'), got: B('pick.got'), done: B('pick.done') },
    },
    {
      type: 'nests',
      icon: B('step-nest'),
      ground: { key: 'sky.hill', bottom: 1370 },
      tree: {
        key: B('tree'),
        nest: B('nest'),
        bow: B('bow'),
        x: 1220,
        bottom: 1290,
        nests: [
          { x: 1010, y: 400, scale: 0.95, color: 0x4aa8f5, voice: B('nest.high') },
          { x: 980, y: 950, scale: 1.12, color: 0xff6fa8, voice: B('nest.low') },
          { x: 1400, y: 680, scale: 0.78, color: 0x5fc84c, voice: B('nest.middle') },
        ],
      },
      voice: { intro: B('nest.intro'), hint: B('nest.hint'), other: B('nest.other'), home: B('nest.home'), done: B('nest.done') },
    },
    {
      type: 'squeeze',
      icon: B('step-big'),
      bird: { key: B('bird-4'), scale: 1.9 },
      nest: 2,
      pushes: 4,
      voice: { intro: B('big.intro'), want: B('big.want'), hint: B('big.hint'), push: B('big.push'), done: B('big.done') },
    },
    {
      type: 'berries',
      icon: B('step-feed'),
      backdrop: 'starry.bg-night',
      berry: B('berry'),
      tray: { key: B('tray'), x: 560, y: 1080 },
      each: 2,
      big: 3,
      voice: { intro: B('feed.intro'), hint: B('feed.hint'), yum: B('feed.yum'), sleep: B('feed.sleep'), done: B('feed.done') },
    },
  ],
};
