import type { VehicleRecipe } from '../../core/garage/types';
import { SIDE_BINS } from '../kitchenLayout';
import { FIRE_TRUCK_LAYOUT as L } from './layout';

/**
 * THE FIRE TRUCK (played by the garage engine, core/garage): put the body, two wheels
 * and the ladder onto the frame on the lift → paint it any color → stick on stars,
 * flames and more → Bear drives it, and the child sprays water on a little pretend
 * fire. Art: scripts/make-garage-art.py (images "firetruck.*" and shared "garage.*").
 */
const F = (name: string) => `firetruck.${name}`;
const G = (name: string) => `garage.${name}`;
const v = (step: string, keys = ['intro', 'hint', 'done']) =>
  Object.fromEntries(keys.map((k) => [k, `firetruck.${step}.${k}`])) as { intro?: string; hint?: string; done?: string };

const COLORS: Array<[string, number]> = [
  ['red', 0xff4d4d],
  ['orange', 0xff9a3d],
  ['yellow', 0xffd84d],
  ['green', 0x6cd35a],
  ['blue', 0x4da3ff],
  ['purple', 0xb084ff],
  ['pink', 0xff8fc8],
  ['white', 0xffffff],
];
const ACCESSORIES = ['star', 'heart', 'flame', 'bolt', 'smiley', 'flag', 'horn', 'light'];

export const FIRE_TRUCK: VehicleRecipe = {
  id: 'fire-truck',
  sceneKey: 'FireTruck',
  music: 'garage',
  finaleMusic: 'party',
  backdrop: G('bg-room'),
  counter: 'firetruck.made',
  stickers: [G('sticker-fire-truck'), G('sticker-helmet'), G('sticker-hose'), G('sticker-wrench'), G('sticker-ladder'), G('sticker-siren')],
  voice: { intro: 'firetruck.intro', sticker: 'firetruck.sticker', again: 'firetruck.again' },
  icons: { assemble: G('step-build'), paint: G('step-paint'), accessories: G('step-decorate'), drive: G('step-drive') },

  build: {
    at: { x: 790, y: 560 },
    lift: G('lift'),
    liftAt: { x: 800, y: 774 },
    hitBox: { x: -350, y: -200, w: 720, h: 420 },
  },
  frame: [{ key: F('frame'), at: L.frame }],
  parts: [
    {
      id: 'body',
      anchor: L.body,
      pieces: [
        { key: F('interior'), at: L.interior, seat: true },
        { key: F('body'), at: L.body, paint: true },
        { key: F('glass'), at: L.glass },
        { key: F('details'), at: L.details },
      ],
      voice: 'firetruck.part.body',
    },
    { id: 'wheel-back', pieces: [{ key: G('wheel'), at: L['wheel-back'], wheel: true }], voice: 'firetruck.part.wheel' },
    { id: 'wheel-front', pieces: [{ key: G('wheel'), at: L['wheel-front'], wheel: true }], voice: 'firetruck.part.wheel' },
    {
      id: 'ladder',
      pieces: [
        { key: F('ladder'), at: L.ladder },
        { key: F('siren'), at: L.siren, flash: [0x4da3ff, 0xffffff, 0xff4d4d] },
      ],
      voice: 'firetruck.part.ladder',
    },
  ],
  partTray: { at: { x: 1380, y: 880 }, scale: 0.45 },
  driver: { at: { x: L.driver.x + 4, y: 26 }, scale: 0.4 },
  primer: 0xc9d2dc,
  assembleVoice: v('build'),

  paint: {
    canBody: G('can-body'),
    canPaint: G('can-paint'),
    colors: COLORS.map(([id, color]) => ({ id, color, voice: `firetruck.paint.${id}` })),
    cansAt: { columns: [1330, 1480], top: 300, bottom: 960 },
    doneHint: 'firetruck.paint.doneHint',
    voice: v('paint'),
  },

  accessories: {
    bin: { back: G('bin-back'), front: G('bin-front') },
    items: ACCESSORIES.map((id, i) => ({ id, key: G(`acc-${id}`), voice: `firetruck.acc.${id}`, bin: SIDE_BINS[i] })),
    area: { x: -300, y: -100, w: 640, h: 210 },
    pieceScale: 1.1,
    minPieces: 2,
    maxPieces: 12,
    doneHint: 'firetruck.acc.doneHint',
    voice: v('acc'),
  },

  drive: {
    backdrop: G('bg-road'),
    music: 'drive',
    scenery: [G('tree'), G('house'), G('tree')],
    roadY: 895,
    tapSound: 'siren',
    special: { kind: 'fire', logs: G('fire-logs'), flame: G('flame'), waterFrom: { x: -77, y: -24 } },
    voice: { ...v('drive'), special: 'firetruck.drive.special', cheer: 'firetruck.drive.cheer' },
  },
};
