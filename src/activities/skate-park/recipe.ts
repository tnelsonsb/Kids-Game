import type { HeroRecipe, SkateStepConfig } from '../../core/hero/types';
import { GIGGLE_GANG } from '../giggle-gang/recipe';

const P = (name: string) => `skatepark.${name}`;

const GO: Omit<SkateStepConfig, 'icon'> = {
  type: 'skate',
  path: { key: P('slab'), y: 690, zoom: 0.8 },
  piece: 'skatepark.piece-',
  trayY: 1030,
  speed: 400,
  voice: { intro: P('go.intro'), extra: P('go.extra'), hint: P('go.hint'), other: P('go.other'), glow: P('go.glow'), show: P('go.show'), auto: P('go.auto'), fits: P('go.fits'), ride: P('go.ride'), trick: P('go.trick'), done: P('go.done'), piece: P('piece') },
};

/** SKATE PARK, a missing-piece puzzle: three short rounds, then a trampoline. (The pieces' shapes: core/hero/parkShapes.ts.) */
export const SKATE_PARK: HeroRecipe = {
  id: 'skate-park',
  sceneKey: 'SkatePark',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'skatepark.made',
  thinkMs: 12000,
  stickers: [P('sticker-scoot'), P('sticker-ramp'), P('sticker-bridge'), P('sticker-tramp')],
  voice: { intro: P('intro'), sticker: 'hero.sticker', again: P('again') },
  hero: 'scoot',
  scale: 0.76,
  capes: GIGGLE_GANG.capes,
  lane: { along: ['gang.tree', 'gang.lamp', 'gang.tree'], gap: 430, houseY: 686, hero: { x: -500, y: 690 }, mole: { scale: 0.7, colors: 0 }, took: [] },
  steps: [
    { ...GO, icon: P('step-ramp') },
    { ...GO, icon: P('step-hill'), voice: { ...GO.voice, intro: P('go.next') } },
    { ...GO, icon: P('step-bridge'), voice: { ...GO.voice, intro: P('go.next') } },
    { ...GO, icon: P('step-tramp'), silly: { up: P('bounce.up'), down: P('bounce.down') }, voice: { ...GO.voice, intro: P('bounce.intro'), done: P('bounce.done') } },
  ],
};
