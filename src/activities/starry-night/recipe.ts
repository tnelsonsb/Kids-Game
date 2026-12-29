import type { HeroRecipe, StarlineStepConfig } from '../../core/hero/types';
import { SKY_RESCUE } from '../sky-rescue/recipe';

const N = (name: string) => `starry.${name}`;
const round = (icon: string, intro: string): StarlineStepConfig => ({
  type: 'starline',
  icon: N(icon),
  // Three pictures per level; their corners are in core/hero/starShapes.json.
  shapes: { 1: ['hat', 'melon', 'sail'], 2: ['house', 'cat', 'gem'], 3: ['fish', 'rocket', 'butterfly'] },
  star: N('star-'),
  pic: N('pic-'),
  line: N('line'),
  at: { x: 780, y: 690 },
  guess: { after: 5, card: N('card'), spots: [{ x: 1430, y: 420 }, { x: 1430, y: 690 }, { x: 1430, y: 960 }] },
  voice: { intro, find: N('find'), count: N('count'), pic: N('pic'), glow: N('go.glow'), show: N('go.show'), auto: N('go.auto'), done: N('go.done'), guess: N('guess.intro'), guessHint: N('guess.hint'), guessOther: N('guess.other'), guessYes: N('guess.yes') },
});

/** STARRY NIGHT, a puzzle: count the dots, tap the stars in order, and see what they draw. Then the moon snores. */
export const STARRY_NIGHT: HeroRecipe = {
  id: 'starry-night',
  sceneKey: 'StarryNight',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: N('bg-night'),
  counter: 'starry.made',
  thinkMs: 12000,
  stickers: [N('sticker-star'), N('sticker-moon'), N('sticker-rocket'), N('sticker-fish')],
  voice: { intro: N('intro'), sticker: 'hero.sticker', again: N('again') },
  hero: 'kite',
  scale: 0.5,
  capes: SKY_RESCUE.capes,
  sky: { hero: { x: 260, y: 800 }, far: { keys: ['sky.cloud-3'], count: 3 } },
  steps: [
    round('step-hat', N('go.intro')),
    round('step-house', N('go.next')),
    round('step-fish', N('go.next')),
    {
      type: 'moon',
      icon: N('step-moon'),
      asleep: N('moon'),
      awake: N('moon-awake'),
      at: { x: 660, y: 640 },
      snores: 3,
      pic: N('pic-'),
      voice: { intro: N('moon.intro'), hint: N('moon.hint'), snore: N('moon.snore'), awake: N('moon.awake'), done: N('moon.done') },
    },
  ],
};
