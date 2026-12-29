import type { DeliverStepConfig, HeroRecipe } from '../../core/hero/types';
import { ROOFTOP_SWING } from '../rooftop-swing/recipe';

const D = (name: string) => `delivery.${name}`;
const ROOF = 820;

const GO: Omit<DeliverStepConfig, 'icon'> = {
  type: 'deliver',
  parcels: 2,
  parcel: { key: D('parcel'), x: 332 },
  card: { key: D('card'), x: 290, y: 330 },
  lookMs: 2600,
  star: 'swing.star',
  voice: {
    intro: 'delivery.go.intro',
    next: 'delivery.go.next',
    look: 'delivery.go.look',
    hidden: 'delivery.go.hidden',
    hint: 'delivery.go.hint',
    other: 'delivery.go.other',
    glow: 'delivery.go.glow',
    show: 'delivery.go.show',
    auto: 'delivery.go.auto',
    fly: 'delivery.go.fly',
    thanks: 'delivery.go.thanks',
    done: 'delivery.go.done',
  },
};

/**
 * SPECIAL DELIVERY, a clue puzzle: a picture shows a door, and the child finds it. Three short rounds, then a parcel
 * that is full of frogs. How hard it is, is up to core/puzzle (levels.ts, clues.ts).
 */
export const SPECIAL_DELIVERY: HeroRecipe = {
  id: 'special-delivery',
  sceneKey: 'SpecialDelivery',
  music: 'hero',
  finaleMusic: 'party',
  backdrop: 'swing.bg-day',
  counter: 'delivery.made',
  thinkMs: 12000,
  stickers: [D('sticker-parcel'), D('sticker-door'), D('sticker-frog'), D('sticker-zip')],
  voice: { intro: 'delivery.intro', sticker: 'hero.sticker', again: 'delivery.again' },
  hero: 'zip',
  scale: 0.72,
  capes: ROOFTOP_SWING.capes,
  doors: {
    home: { key: 'swing.house-2', x: 210, roofY: ROOF },
    heroX: 150,
    far: { key: 'swing.far', bottom: 1290 },
    block: { key: D('block'), x: 1030, top: 150 },
    spots: [{ x: 700, y: 630 }, { x: 1030, y: 630 }, { x: 1360, y: 630 }, { x: 700, y: 1110 }, { x: 1030, y: 1110 }, { x: 1360, y: 1110 }],
    shutter: D('shutter'),
    door: { frame: D('door-frame'), leaf: D('door-leaf') },
    colors: { red: 0xff5a4d, blue: 0x3f8cff, yellow: 0xffc928, green: 0x43b84e },
    signs: { star: D('sign-star'), heart: D('sign-heart'), moon: D('sign-moon'), flower: D('sign-flower') },
    voice: 'delivery.door',
    friends: [
      { key: 'rescue.kitten', scale: 1.05 },
      { key: 'squad.friend-scoot', scale: 0.62 },
      { key: 'swing.teddy', scale: 1.05 },
      { key: 'squad.friend-kite', scale: 0.62 },
      { key: 'sky.duck', scale: 1.05 },
      { key: 'squad.friend-tug', scale: 0.62 },
    ],
  },
  steps: [
    { ...GO, icon: D('step-parcel') },
    { ...GO, icon: D('step-door') },
    { ...GO, icon: D('step-look') },
    {
      type: 'frogs',
      icon: D('step-frog'),
      parcel: GO.parcel,
      frog: D('frog'),
      frogs: 7,
      hops: 2,
      voice: { intro: 'delivery.frogs.intro', hint: 'delivery.frogs.hint', hop: 'delivery.frogs.hop', pop: 'delivery.frogs.pop', done: 'delivery.frogs.done' },
    },
  ],
};
