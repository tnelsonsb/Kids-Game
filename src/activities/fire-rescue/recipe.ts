import type { CityRecipe } from '../../core/city/types';

const C = (name: string) => `city.${name}`;
const R = (name: string) => `rescue.${name}`;

/**
 * FIRE RESCUE: Bear gets his helmet, the truck its hose and ladder; the siren clears the road;
 * the ladder brings down a kitten and a kite; and the hose splashes out three little campfires
 * (always on the grass, never near a house). All tuning is plain data here: a shorter
 * `distance` or `soakMs`, or fewer `cars` or `fires` = quicker.
 */
export const FIRE_RESCUE: CityRecipe = {
  id: 'fire-rescue',
  sceneKey: 'FireRescue',
  music: 'city',
  finaleMusic: 'party',
  backdrop: R('bg-station'),
  counter: 'rescue.made',
  stickers: [R('sticker-helmet'), R('sticker-kitten'), R('sticker-kite'), R('sticker-drop')],
  voice: { intro: 'rescue.intro', sticker: 'common.sticker', again: 'rescue.again' },
  hat: R('helmet'),
  truck: { x: 460, groundY: 1010 },
  street: {
    houseY: 800,
    dashY: 940,
    dash: C('dash'),
    between: [C('tree'), C('lamp'), C('tree')],
    houses: [C('house-2'), C('house-1'), C('house-3'), C('house-2'), C('house-1')],
    first: 300,
    gap: 1050,
  },
  steps: [
    {
      type: 'ready',
      icon: R('step-ready'),
      bear: { x: 290, y: 800, scale: 0.95 },
      parkX: 1050,
      helmet: { key: R('helmet'), at: { x: 620, y: 1030 } },
      pack: [
        { part: 'hose', key: R('hose'), at: { x: 560, y: 1060 }, voice: 'rescue.ready.hose' },
        { part: 'ladder', key: R('ladder-item'), at: { x: 700, y: 1090 }, voice: 'rescue.ready.ladder' },
      ],
      voice: { intro: 'rescue.ready.intro', hint: 'rescue.ready.hint', helmet: 'rescue.ready.helmet', pack: 'rescue.ready.pack', packHint: 'rescue.ready.packHint', done: 'rescue.ready.done' },
    },
    {
      type: 'siren',
      icon: R('step-drive'),
      backdrop: C('bg-street'),
      distance: 4700,
      cars: [
        { key: R('toy-car-yellow'), at: 1150 },
        { key: R('toy-car-blue'), at: 2250 },
        { key: R('toy-car-red'), at: 3250 },
        { key: R('toy-car-yellow'), at: 4150 },
      ],
      voice: { intro: 'rescue.drive.intro', hint: 'rescue.drive.hint', done: 'rescue.drive.done' },
    },
    {
      type: 'ladder',
      icon: R('step-ladder'),
      backdrop: R('bg-park'),
      parkX: 540,
      tree: { key: R('tree'), x: 1215, y: 1030 },
      rescues: [
        {
          key: R('kitten'),
          at: { x: 900, y: 566 },
          land: { x: 940, y: 1110 },
          sfx: 'meow',
          voice: { hint: 'rescue.ladder.hint', saved: 'rescue.ladder.kitty' },
        },
        {
          key: R('kite'),
          at: { x: 1085, y: 410 },
          land: { x: 1130, y: 880 },
          sfx: 'whoosh',
          size: 0.85,
          flies: true,
          voice: { intro: 'rescue.ladder.kite', hint: 'rescue.ladder.kiteHint', saved: 'rescue.ladder.done' },
        },
      ],
      voice: { intro: 'rescue.ladder.intro' },
    },
    {
      type: 'spray',
      icon: R('step-spray'),
      parkX: 270,
      bear: { x: 690, y: 885, scale: 0.85 },
      nozzle: R('nozzle'),
      line: R('hose-line'),
      logs: R('fire-logs'),
      flame: R('flame'),
      fires: [
        { x: 1300, y: 890 },
        { x: 1060, y: 1120 },
        { x: 1440, y: 1100 },
      ],
      soakMs: 1500,
      voice: { intro: 'rescue.spray.intro', hint: 'rescue.spray.hint', out: 'rescue.spray.out', bear: 'rescue.spray.bear', done: 'rescue.spray.done' },
    },
  ],
};
