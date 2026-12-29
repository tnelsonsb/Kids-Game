import type { HeroRecipe, TeamRopeSpec } from '../../core/hero/types';
import { SUPER_STRONG } from '../super-strong/recipe';

const T = (name: string) => `rope.${name}`;
const GRASS = 1030;
const ROPE: TeamRopeSpec = { key: T('rope'), flag: T('flag'), mud: T('mud'), front: T('mud-front'), y: GRASS, hero: 560, middle: 890, moles: [1130, 1275, 1420], friends: [440, 340, 240], high: 128 };

/** TUG OF WAR, easygoing: pull, call the friends, pull all together (Tug sneezes!), and everybody ends up in the mud. */
export const TUG_OF_WAR: HeroRecipe = {
  id: 'tug-of-war',
  sceneKey: 'TugOfWar',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'farm.bg-farm',
  counter: 'rope.made',
  stickers: [T('sticker-tug'), T('sticker-moles'), T('sticker-flag'), T('sticker-splash')],
  voice: { intro: T('intro'), sticker: 'hero.sticker', again: T('again') },
  hero: 'tug',
  scale: 0.85,
  capes: SUPER_STRONG.capes,
  ground: { x: ROPE.hero, y: GRASS },
  steps: [
    { type: 'pull', icon: T('step-pull'), rope: ROPE, goal: 130, alone: true, voice: { intro: T('pull.intro'), hint: T('pull.hint'), heave: T('pull.heave'), end: T('pull.stuck') } },
    {
      type: 'call',
      icon: T('step-call'),
      friends: [
        { key: 'squad.friend-zip', x: 280, y: 800, scale: 0.72, voice: T('call.zip') },
        { key: 'squad.friend-scoot', x: 790, y: 790, scale: 0.72, voice: T('call.scoot') },
        { key: 'squad.friend-kite', x: 1010, y: 800, scale: 0.72, voice: T('call.kite') },
      ],
      count: 'hero.count',
      voice: { intro: T('call.intro'), hint: T('call.hint'), done: T('call.done') },
    },
    { type: 'pull', icon: T('step-war'), rope: ROPE, goal: 170, alone: false, sneezeAt: 100, voice: { intro: T('war.intro'), hint: T('war.hint'), heave: T('war.heave'), end: T('war.win'), ah: T('war.ah'), choo: T('war.choo'), again: T('war.again') } },
    { type: 'mud', icon: T('step-mud'), splat: T('splat'), splats: 8, voice: { intro: T('mud.intro'), hint: T('mud.hint'), splat: T('mud.splat'), done: T('mud.done') } },
  ],
};
