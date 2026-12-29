import type { ArcsStepConfig, HeroRecipe } from '../../core/hero/types';
import { SKY_RESCUE } from '../sky-rescue/recipe';

const R = (name: string) => `painter.${name}`;
/** From the outside of the rainbow in. */
const PAINTS = { red: 0xff5d55, orange: 0xff9a3c, yellow: 0xffd93b, green: 0x62cf5c, blue: 0x4aa8f5, purple: 0xa47cf0 };

const round = (n: number, arcs: Array<keyof typeof PAINTS>, intro: string): ArcsStepConfig => ({
  type: 'arcs',
  icon: R(`step-${n}`),
  arch: { key: R('arc'), x: 620, y: 1010, radius: 480, foot: 'sky.cloud-3' },
  paints: PAINTS,
  mixes: { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'] },
  arcs,
  cloud: R('cloud'),
  clouds: [{ x: 1370, y: 430 }, { x: 1370, y: 700 }, { x: 1370, y: 970 }],
  blob: R('blob'),
  card: { key: R('card'), x: 620, y: 880 },
  voice: { intro, hint: R('go.hint'), more: R('go.more'), same: R('go.same'), other: R('go.other'), glow: R('go.glow'), show: R('go.show'), auto: R('go.auto'), ready: R('go.ready'), paint: R('go.paint'), stripe: R('go.stripe'), done: R('go.done'), want: R('want'), need: R('need'), dip: R('dip'), mix: R('mix') },
});

/** RAINBOW PAINTER, a puzzle: find or mix the color of the next stripe, then paint it. Then a cloud has to sneeze. */
export const RAINBOW_PAINTER: HeroRecipe = {
  id: 'rainbow-painter',
  sceneKey: 'RainbowPainter',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'sky.bg-sky',
  counter: 'painter.made',
  thinkMs: 12000,
  stickers: [R('sticker-rainbow'), R('sticker-duck'), R('sticker-paint'), R('sticker-kite')],
  voice: { intro: R('intro'), sticker: 'hero.sticker', again: R('again') },
  hero: 'kite',
  scale: 0.55,
  capes: SKY_RESCUE.capes,
  sky: { hero: { x: 1040, y: 760 }, far: { keys: ['sky.cloud-3'], count: 4 } },
  steps: [
    round(1, ['red', 'orange'], R('go.intro')),
    round(2, ['yellow', 'green'], R('go.next')),
    round(3, ['blue', 'purple'], R('go.next')),
    {
      type: 'sneeze',
      icon: R('step-sneeze'),
      cloud: R('cloud'),
      duck: R('duck'),
      umbrella: 'sky.umbrella-2',
      at: { x: 620, y: 850 },
      paints: Object.values(PAINTS),
      voice: { intro: R('sneeze.intro'), hint: R('sneeze.hint'), ah: R('sneeze.ah'), choo: R('sneeze.choo'), duck: R('sneeze.duck'), done: R('sneeze.done') },
    },
  ],
};
