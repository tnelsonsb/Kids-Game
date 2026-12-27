import type { HeroRecipe, StackStepConfig, TowerPiece } from '../../core/hero/types';
import { SUPER_STRONG } from '../super-strong/recipe';

const A = (name: string) => `stack.${name}`;
const TOWER = { x: 800, y: 1080 };
const HERO_X = 420;
const block = (name: string, tint: number, scale: number): TowerPiece => ({ name, key: A('block'), tint, scale, height: 126 });
const COLORS = { red: 0xff6a5e, yellow: 0xffd13f, blue: 0x4db2f2, green: 0x6fc95e };
const FOODS: TowerPiece[] = [
  { name: 'pumpkin', key: A('pumpkin'), scale: 0.92, height: 134 },
  { name: 'donut', key: A('donut'), scale: 0.92, height: 92 },
  { name: 'cheese', key: A('cheese'), scale: 0.92, height: 100 },
];

const round = (n: number): StackStepConfig => ({
  type: 'stack',
  icon: A(`step-${n}`),
  tower: TOWER,
  heroX: HERO_X,
  colors: Object.entries(COLORS).map(([name, tint]) => block(name, tint, 1.1)),
  sizes: [block('1', COLORS.blue, 1.4), block('2', COLORS.green, 1.08), block('3', COLORS.yellow, 0.8), block('4', COLORS.red, 0.56)],
  foods: FOODS,
  card: { key: A('card'), x: 300, y: 400 },
  tray: { x: 1330, from: 400, to: 1010 },
  voice: { copy: A('go.copy'), size: A('go.size'), pattern: A('go.pattern'), copyHint: A('go.copyHint'), sizeHint: A('go.sizeHint'), patternHint: A('go.patternHint'), other: A('go.other'), glow: A('go.glow'), show: A('go.show'), auto: A('go.auto'), add: A('add'), ready: A('poke.ready'), pokeHint: A('poke.hint'), wobble: A('poke.wobble'), crash: A('poke.crash'), done: A('poke.done') },
});

/** STACK AND SMASH, a puzzle: build the tower that is wanted, and then one gentle poke. In the last one a mole sleeps. */
export const STACK_SMASH: HeroRecipe = {
  id: 'stack-smash',
  sceneKey: 'StackSmash',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'gang.bg-street',
  counter: 'stack.made',
  thinkMs: 12000,
  stickers: [A('sticker-tower'), A('sticker-food'), A('sticker-mole'), A('sticker-tug')],
  voice: { intro: A('intro'), sticker: 'hero.sticker', again: A('again') },
  hero: 'tug',
  scale: 0.8,
  capes: SUPER_STRONG.capes,
  ground: { x: HERO_X, y: 1060 },
  steps: [
    round(1),
    round(2),
    round(3),
    {
      type: 'wake',
      icon: A('step-box'),
      tower: TOWER,
      heroX: HERO_X,
      box: A('box'),
      lid: A('lid'),
      top: [block('blue', COLORS.blue, 1.1), FOODS[1], block('red', COLORS.red, 0.8)],
      mole: { color: 1, scale: 0.95, cap: A('nightcap') },
      voice: { intro: A('box.intro'), hint: A('box.hint'), snore: A('box.snore'), knock: A('box.knock'), awake: A('box.awake'), done: A('box.done') },
    },
  ],
};
