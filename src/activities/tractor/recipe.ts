import type { RoadVehicleSpec } from '../../core/construction/types';
import type { FarmRecipe } from '../../core/farm/types';

const F = (name: string) => `farm.${name}`;
const T = (name: string) => `tractor.${name}`;

/** Bear's tractor, in pieces (scripts/make-tractor-art.py: (0, 0) = the ground under its middle). */
export const TRACTOR: RoadVehicleSpec = {
  body: { key: T('tractor-body'), at: { x: -27, y: -175 } },
  back: { key: T('tractor-seat'), at: { x: -91, y: -211 } },
  wheels: [
    { key: T('wheel-back'), at: { x: -70, y: -95 }, radius: 95 },
    { key: T('wheel-front'), at: { x: 130, y: -52 }, radius: 52 },
  ],
  driver: { x: -88, y: -228 },
  driverScale: 0.33,
};

/** Each thing it pulls, placed so its hitch arm meets the tractor's hitch ring (-245, -62). */
const PLOW = { key: T('plow'), at: { x: -371, y: -52 } };
const SEEDER = { key: T('seeder'), at: { x: -373, y: -92 } };
const BALER = { key: T('baler'), at: { x: -383, y: -102 } };
const TRAILER = { key: T('trailer'), at: { x: -421, y: -70 } };

/** The field's middle (the picture's middle; its strip is lower down) and the tractor's grounds. */
const FIELD_Y = 1025;

/**
 * TRACTOR DAY: Bear drives his tractor. Plow the field, sow the seeds (the wheat grows),
 * cut it into hay bales, load the bales on the trailer, and bring hay to every animal.
 * All tuning is plain data here (e.g. the field's `segments`: fewer = quicker).
 */
export const TRACTOR_DAY: FarmRecipe = {
  id: 'tractor',
  sceneKey: 'Tractor',
  music: 'farm',
  finaleMusic: 'party',
  backdrop: F('bg-farm'),
  counter: 'tractor.made',
  stickers: [T('sticker-tractor'), T('sticker-field'), T('sticker-wheat'), T('sticker-hay')],
  voice: { intro: 'tractor.intro', sticker: 'common.sticker', again: 'tractor.again' },
  hat: F('straw-hat'),
  farm: {
    // (Bear sits in the tractor all game: no hay bale to stand behind.)
    bear: { x: -500, y: 640, scale: 0.6 },
    barnDoor: { x: 360, y: 735 },
    stand: { x: 760, y: 900 },
    animalScale: 1,
  },
  tractor: { vehicle: TRACTOR, yardY: 930, fieldY: 1110 },
  field: { y: FIELD_Y, base: T('field-grass'), segments: 8 },
  steps: [
    {
      type: 'till',
      icon: T('step-plow'),
      tool: PLOW,
      toolX: PLOW.at.x,
      layer: T('field-plowed'),
      sound: 'rumble',
      dust: 0xa8703f,
      voice: { intro: 'tractor.plow.intro', hint: 'tractor.plow.hint', done: 'tractor.plow.done' },
    },
    {
      type: 'till',
      icon: T('step-sow'),
      tool: SEEDER,
      toolX: SEEDER.at.x,
      layer: T('field-sown'),
      after: T('field-wheat'),
      sound: 'rumble',
      dust: 0xc48a52,
      voice: { intro: 'tractor.sow.intro', hint: 'tractor.sow.hint', done: 'tractor.sow.done', after: 'tractor.sow.grow' },
    },
    {
      type: 'till',
      icon: T('step-harvest'),
      tool: BALER,
      toolX: BALER.at.x + 60,
      layer: T('field-stubble'),
      clear: T('field-wheat'),
      bales: { every: 2, key: F('haybale'), scale: 0.5 },
      sound: 'churn',
      dust: 0xf2c94c,
      voice: { intro: 'tractor.bale.intro', hint: 'tractor.bale.hint', done: 'tractor.bale.done' },
    },
    {
      type: 'load',
      icon: T('step-load'),
      trailer: TRAILER,
      park: 1060,
      baleY: 1010,
      deck: [
        { x: TRAILER.at.x - 80, y: -154 },
        { x: TRAILER.at.x + 80, y: -154 },
        { x: TRAILER.at.x - 40, y: -232 },
        { x: TRAILER.at.x + 40, y: -232 },
        { x: TRAILER.at.x, y: -310 },
      ],
      voice: { intro: 'tractor.load.intro', hint: 'tractor.load.hint', done: 'tractor.load.done' },
    },
    {
      type: 'deliver',
      icon: T('step-deliver'),
      stops: [
        { animal: 'cow', x: 300, scale: 0.7 },
        { animal: 'pig', x: 620, scale: 0.75 },
        { animal: 'chicken', x: 930, scale: 1 },
        { animal: 'bunny', x: 1220, scale: 0.9 },
      ],
      groundY: 1140,
      trailerX: TRAILER.at.x,
      voice: { intro: 'tractor.deliver.intro', hint: 'tractor.deliver.hint', done: 'tractor.deliver.done' },
    },
  ],
};
