import type { CityRecipe } from '../../core/city/types';

const T = (name: string) => `train.${name}`;

/**
 * THE TRAIN YARD: hook three colored cars behind Bear's engine, count five friends on board,
 * ride over the bridge and through the tunnel (who is that on the roof?), and let everybody
 * off at the station. All tuning is plain data here: a shorter `distance` = a shorter ride.
 */
export const TRAIN_YARD: CityRecipe = {
  id: 'train-yard',
  sceneKey: 'TrainYard',
  music: 'city',
  finaleMusic: 'party',
  backdrop: T('bg-yard'),
  counter: 'train.made',
  stickers: [T('sticker-engine'), T('sticker-hen'), T('sticker-apples'), T('sticker-tunnel')],
  voice: { intro: 'train.intro', sticker: 'common.sticker', again: 'train.again' },
  hat: T('cap'),
  truck: { x: 460, groundY: 1010 }, // (no truck in this game)
  train: {
    x: 1290,
    railY: 866,
    rail: T('track'),
    cars: [
      { color: 0xff5a4f, voice: 'train.car.red' },
      { color: 0xffc62e, voice: 'train.car.yellow' },
      { color: 0x4da3ff, voice: 'train.car.blue' },
    ],
    passengers: [
      { kind: 'cow', voice: 'train.load.cow', scale: 0.62, back: 0.55 },
      { kind: 'pig', voice: 'train.load.pig', scale: 0.62, back: 0.45 },
      { kind: 'chicken', voice: 'train.load.hen', scale: 0.62, back: 0.1 },
      { kind: 'bunny', voice: 'train.load.bunny', scale: 0.58 },
      { kind: 'apples', key: T('apples'), voice: 'train.load.apples', scale: 0.92 },
    ],
  },
  steps: [
    {
      type: 'hitch',
      icon: T('step-hitch'),
      siding: { y: 1120, x: [330, 800, 1270] },
      voice: { intro: 'train.hitch.intro', hint: 'train.hitch.hint', first: 'train.hitch.first', next: 'train.hitch.next', last: 'train.hitch.last', done: 'train.hitch.done' },
    },
    {
      type: 'board',
      icon: T('step-load'),
      row: { y: 1130, x: [250, 525, 800, 1075, 1350] },
      voice: { intro: 'train.load.intro', hint: 'train.load.hint', done: 'train.load.done' },
    },
    {
      type: 'ride',
      icon: T('step-ride'),
      backdrop: T('bg-ride'),
      x: 1060,
      size: 0.8,
      distance: 8200,
      scenery: [T('tree'), T('bush'), T('house'), T('tree'), T('bush')],
      far: T('tree'),
      near: T('bush'),
      bridge: { at: 3300, river: T('river'), side: T('bridge') },
      tunnel: { at: 6300, key: T('tunnel'), dark: T('tunnel-dark') },
      voice: { intro: 'train.ride.intro', hint: 'train.ride.hint', bridge: 'train.ride.bridge', tunnel: 'train.ride.tunnel', surprise: 'train.ride.chicken', done: 'train.ride.done' },
    },
    {
      type: 'arrive',
      icon: T('step-arrive'),
      backdrop: T('bg-station'),
      row: { y: 1130, x: [525, 1075, 250, 1350, 800] },
      voice: { intro: 'train.arrive.intro', hint: 'train.arrive.hint', off: 'train.arrive.off', done: 'train.arrive.done' },
    },
  ],
};
