import type { StepVoice } from '../core/cooking/types';
import type { VehicleRecipe } from '../core/garage/types';
import { SIDE_BINS } from './sharedLayout';

/**
 * What every vehicle in the garage shares: the step icons, the paint cans, the
 * accessory bins and the scenery on the road. A vehicle recipe only adds its own
 * parts, words and special moment. (The words for colors and accessories live in
 * manifests/voiceLines.ts as "garage.paint.<color>" and "garage.acc.<item>".)
 */
const G = (name: string) => `garage.${name}`;

const GARAGE_ICONS: VehicleRecipe['icons'] = {
  assemble: G('step-build'),
  paint: G('step-paint'),
  accessories: G('step-decorate'),
  drive: G('step-drive'),
};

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

function garagePaint(voice: StepVoice): VehicleRecipe['paint'] {
  return {
    canBody: G('can-body'),
    canPaint: G('can-paint'),
    colors: COLORS.map(([id, color]) => ({ id, color, voice: `garage.paint.${id}` })),
    cansAt: { columns: [1330, 1480], top: 300, bottom: 960 },
    doneHint: 'garage.doneHint',
    voice,
  };
}

const ACCESSORIES = ['star', 'heart', 'flame', 'bolt', 'smiley', 'flag', 'horn', 'light'];

/** `area` = where stickers may sit, relative to the vehicle's middle (on its body). */
function garageAccessories(voice: StepVoice, area: VehicleRecipe['accessories']['area']): VehicleRecipe['accessories'] {
  return {
    bin: { back: G('bin-back'), front: G('bin-front') },
    items: ACCESSORIES.map((id, i) => ({ id, key: G(`acc-${id}`), voice: `garage.acc.${id}`, bin: SIDE_BINS[i] })),
    area,
    pieceScale: 1.1,
    minPieces: 2,
    maxPieces: 12,
    doneHint: 'garage.doneHint',
    voice,
  };
}

/** The road every vehicle drives on. */
const GARAGE_ROAD = {
  backdrop: G('bg-road'),
  music: 'drive',
  scenery: [G('tree'), G('house'), G('tree')],
  roadY: 895,
};

type Point = { x: number; y: number };

/** What makes one vehicle different from the others. Everything else is shared. */
export interface VehicleSpec {
  /** Activity id ("fire-truck") and scene key ("FireTruck"). */
  id: string;
  sceneKey: string;
  /** Its picture group ("firetruck": art/flat/firetruck) and the start of its voice ids. */
  group: string;
  voice: string;
  /** Where each piece sits: its generated layout.ts (frame, body, glass, details, wheels, driver...). */
  layout: Record<string, Point>;
  /** The piece behind the window that Bear sits in front of ("interior" or "seat"). */
  seat: string;
  /** Wheel picture ("garage.wheel" or "garage.wheel-big"). */
  wheel: string;
  /** The last part to put on: the vehicle's special part (ladder, light bar, wing...). */
  top: { id: string; pieces: VehicleRecipe['parts'][number]['pieces']; voice: string };
  /** Where it's built (its middle) and the box where touching counts as touching it. */
  at: Point;
  hitBox: VehicleRecipe['build']['hitBox'];
  driver: VehicleRecipe['driver'];
  /** Where stickers may sit on the body. */
  stickerArea: VehicleRecipe['accessories']['area'];
  tapSound: string;
  special: VehicleRecipe['drive']['special'];
  stickers: string[];
}

/**
 * Turns a VehicleSpec into a full recipe: every vehicle is built the same way (frame on
 * the lift → body → two wheels → its special part), painted from the same cans, and
 * decorated from the same bins. Its words are "<voice>.build.hint", "<voice>.part.body"...
 */
export function makeVehicle(s: VehicleSpec): VehicleRecipe {
  const own = (name: string) => `${s.group}.${name}`;
  const L = s.layout;
  const v = (step: string) => ({ intro: `${s.voice}.${step}.intro`, hint: `${s.voice}.${step}.hint`, done: `${s.voice}.${step}.done` });
  const wheel = (id: 'wheel-back' | 'wheel-front') => ({ id, pieces: [{ key: s.wheel, at: L[id], wheel: true }], voice: `${s.voice}.part.wheel` });
  return {
    id: s.id,
    sceneKey: s.sceneKey,
    music: 'garage',
    finaleMusic: 'party',
    backdrop: G('bg-room'),
    counter: `${s.voice}.made`,
    stickers: s.stickers,
    voice: { intro: `${s.voice}.intro`, sticker: `${s.voice}.sticker`, again: `${s.voice}.again` },
    icons: GARAGE_ICONS,

    build: { at: s.at, lift: G('lift'), hitBox: s.hitBox },
    frame: [{ key: own('frame'), at: L.frame }],
    parts: [
      {
        id: 'body',
        anchor: L.body,
        pieces: [
          { key: own(s.seat), at: L[s.seat], seat: true },
          { key: own('body'), at: L.body, paint: true },
          { key: own('glass'), at: L.glass },
          { key: own('details'), at: L.details },
        ],
        voice: `${s.voice}.part.body`,
      },
      wheel('wheel-back'),
      wheel('wheel-front'),
      s.top,
    ],
    partTray: { at: { x: 1380, y: 880 }, scale: 0.45 },
    driver: s.driver,
    primer: 0xc9d2dc,
    assembleVoice: v('build'),

    paint: garagePaint(v('paint')),
    accessories: garageAccessories(v('acc'), s.stickerArea),

    drive: {
      ...GARAGE_ROAD,
      tapSound: s.tapSound,
      special: s.special,
      voice: { ...v('drive'), special: `${s.voice}.drive.special`, cheer: `${s.voice}.drive.cheer` },
    },
  };
}
