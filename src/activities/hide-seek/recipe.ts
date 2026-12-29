import type { HeroRecipe, SeekStepConfig } from '../../core/hero/types';
import { GIGGLE_GANG } from '../giggle-gang/recipe';

const H = (name: string) => `hideseek.${name}`;

const GO: Omit<SeekStepConfig, 'icon'> = {
  type: 'seek',
  places: [
    { key: H('box'), scale: 1.05 },
    { key: H('barrel'), scale: 1.05 },
    { key: H('pot'), scale: 1.1 },
    { key: H('tent'), scale: 1.12 },
    { key: 'eggs.hide-bush', scale: 1.3 },
  ],
  three: [{ x: 590, y: 960 }, { x: 960, y: 960 }, { x: 1330, y: 960 }],
  five: [{ x: 500, y: 930 }, { x: 760, y: 1040 }, { x: 1000, y: 920 }, { x: 1230, y: 1040 }, { x: 1470, y: 930 }],
  mole: 0.66,
  voice: { watch: H('go.watch'), count: H('go.count'), swap: H('go.swap'), seek: H('go.seek'), first: H('go.blue'), rest: H('go.rest'), notFirst: H('go.notblue'), hint: H('go.hint'), empty: H('go.empty'), glow: H('go.glow'), show: H('go.show'), auto: H('go.auto'), found: H('go.found'), done: H('go.done') },
};

/** HIDE AND SEEK, a memory puzzle: three short rounds, then a mole who "hides" in the open. */
export const HIDE_SEEK: HeroRecipe = {
  id: 'hide-seek',
  sceneKey: 'HideSeek',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'hideseek.made',
  thinkMs: 12000,
  stickers: [H('sticker-peek'), H('sticker-blue'), H('sticker-leaf'), H('sticker-tent')],
  voice: { intro: H('intro'), sticker: 'hero.sticker', again: H('again') },
  hero: 'scoot',
  scale: 0.76,
  capes: GIGGLE_GANG.capes,
  lane: { ...GIGGLE_GANG.lane!, hero: { x: 210, y: 1010 }, mole: { scale: 0.66, colors: 3 }, took: [] },
  steps: [
    { ...GO, icon: H('step-box') },
    { ...GO, icon: H('step-barrel') },
    { ...GO, icon: H('step-blue') },
    { ...GO, icon: H('step-leaf'), leaf: { key: H('leaf'), scale: 1.7, found: H('leaf.found') }, voice: { ...GO.voice, watch: H('leaf.intro'), seek: H('leaf.seek'), hint: H('leaf.hint'), empty: H('leaf.empty'), done: H('leaf.done') } },
  ],
};
