import type { Point } from '../cooking/types';
import type { ActivityBasics } from '../scenes/ActivityScene';
import type { RoadSpec, RoadVehicleSpec } from '../construction/types';
import type { AnimalKind } from './animalRigs';
import type { BasketSpec } from './Basket';

/**
 * THE FARM ENGINE's data. A farm GAME (feed the animals, later the garden, the egg hunt,
 * tractor day) is a FarmRecipe: where things stand in the farmyard, and a list of steps
 * picked from the farm step library (FarmScene's STEP_TYPES), the same way construction
 * jobs and cooking recipes pick theirs. A new game = a recipe + art + voice; a new step
 * type only when nothing in the library fits.
 *
 * The animals belong to the engine (pictures in the "farm" group, pieces in animalRigs.ts,
 * their sounds are the shared voice lines farm.say.<animal>).
 */

export type { AnimalKind, BasketSpec, Point };

/** Where things stand in the farmyard (stage coordinates). */
export interface FarmLayout {
  /** Bear the farmer: his middle, and his size. He stands behind his hay bale. */
  bear: { x: number; y: number; scale: number };
  /** The hay bale in front of him (picture, middle, size). Leave out when he drives the tractor. */
  bale?: { key: string; x: number; y: number; scale: number };
  /** The barn's doors (the ground in front of them): animals come and go there. */
  barnDoor: Point;
  /** Where an animal stands while it's being looked after (the ground under its middle). */
  stand: Point;
  /** The animal's size there. */
  animalScale: number;
}

/** A food in a basket (feeding steps). */
export interface FoodSpec {
  id: string;
  /** Its picture. */
  key: string;
  /** Said when it's picked up ("A carrot!"). */
  voice: string;
  /** Where its basket sits. */
  bin: Point;
}

export interface FarmRecipe extends ActivityBasics {
  /** Bear's hat on the farm. */
  hat: string;
  farm: FarmLayout;
  /** The food baskets (games that feed animals). */
  foods?: FoodSpec[];
  basket?: { back: string; front: string };
  /** The vegetable bed (garden games). */
  garden?: GardenLayout;
  /** The harvest basket in front of Bear (vegetables, eggs). */
  harvest?: BasketSpec;
  /** Bear's tractor (he sits in it from the start) and the field it works (tractor games). */
  tractor?: TractorSpec;
  field?: RoadSpec;
  steps: FarmStepConfig[];
}

/** A vegetable that can be grown (garden games). */
export interface VegSpec {
  id: string;
  /** Its seed packet. */
  packet: string;
  /** What shows above the soil when it's ready (leaves + a bit of the veg + a soil lip). */
  top: string;
  /** The whole vegetable, pulled out. */
  whole: string;
  /** How far down from the top of both pictures the soil line is (px at full size): the
   *  pictures are lined up there, so pulling it out looks like one piece leaving the ground. */
  soilLine: number;
  /** Said when it's picked or planted ("A carrot!"). */
  voice: string;
}

/** The vegetable bed: one row of spots, and the pictures for each stage of a spot. */
export interface GardenLayout {
  bed: { key: string; x: number; y: number };
  /** The planting spots (on the soil line, left to right). */
  spots: Point[];
  /** Pictures: dug hole, wet soil, covered seeds, a seed, first sprout, bigger leaves. */
  art: { hole: string; wet: string; mound: string; seeds: string; sprout: string; leaves: string };
  veg: VegSpec[];
  /** How big the ready plants and picked vegetables are (1 = picture size). */
  vegScale?: number;
  /** Where the seed packets stand (plant step), one per veg in order. */
  packets: Point[];
}

/** Bear's tractor: the vehicle (body, seat, wheels: the same kind of spec as the road
 *  vehicles) and where its hitch is (things it pulls hook on there). */
export interface TractorSpec {
  vehicle: RoadVehicleSpec;
  /** How high its ground is when it drives on the farmyard path (load, deliver), stage y. */
  yardY: number;
  /** ... and on the field (plow, sow, harvest). */
  fieldY: number;
}

/** Something hooked on behind the tractor: picture, and where its middle goes (tractor units). */
export interface Hitched {
  key: string;
  at: Point;
}

/** What every farm step has. */
interface FarmStepBase {
  /** The step tracker's picture. */
  icon: string;
  /** A different background from this step on, and music for this step. */
  backdrop?: string;
  music?: string;
}

/**
 * FEED ONE ANIMAL: it walks out of the barn, and the child drags (or taps) food from the
 * baskets to it. Every food is eaten happily; its favorite gets hearts and a big cheer.
 * Full after `bites`, it says thank you and goes back to the barn.
 */
export interface FeedStepConfig extends FarmStepBase {
  type: 'feed';
  animal: AnimalKind;
  /** Its size here (leave out for the farm's animalScale). */
  scale?: number;
  /** The id of its favorite food. */
  favorite: string;
  /** How many foods until it's full. */
  bites: number;
  voice: {
    /** "Here comes the cow! What does the cow like to eat?" */
    intro: string;
    hint: string;
    /** After its favorite: "Hay! The cow loves hay!" */
    favorite: string;
    /** After any other food: "Crunch! The cow likes that too!" */
    other: string;
    /** Full: "The cow is full! Thank you!" */
    done: string;
  };
}

/**
 * EVERYONE COMES OUT TO SAY HELLO: the animals line up in front of the barn. Tapping one
 * makes it hop and say its sound. After a few taps the green check appears.
 */
export interface ParadeStepConfig extends FarmStepBase {
  type: 'parade';
  animals: Array<{ kind: AnimalKind; x: number; scale: number }>;
  /** Taps before the green check appears. */
  minTaps: number;
  voice: { intro: string; hint: string; done: string };
}

/** The words most garden steps use. */
interface StepWords {
  intro: string;
  hint: string;
  done: string;
}

/** DIG: tap each spot (or anywhere near the bed): the spade digs a hole there. */
export interface DigStepConfig extends FarmStepBase {
  type: 'dig';
  spade: string;
  voice: StepWords;
}

/** PLANT: drag a seed packet to a hole (or just tap a packet: the seeds fly to the next
 *  hole). Any seed in any hole. Soil covers them. */
export interface PlantStepConfig extends FarmStepBase {
  type: 'plant';
  voice: StepWords;
}

/** WATER: drag the watering can over the spots (or tap a spot / the can: it flies over
 *  and waters the next one). Each watered spot gets a sprout. */
export interface WaterStepConfig extends FarmStepBase {
  type: 'water';
  can: { key: string; at: Point };
  /** How long the water must run on a spot (ms). */
  pourMs: number;
  /** Said when a sprout pops up ("A sprout!"). */
  voice: StepWords & { sprout?: string };
}

/** GROW: a big smiling sun; every tap makes all the plants grow a bit. */
export interface GrowStepConfig extends FarmStepBase {
  type: 'grow';
  sun: { key: string; at: Point };
  /** Taps until everything is ready (the last one shows the vegetables' tops). */
  taps: number;
  /** Said on the taps before the last ("Grow, grow, grow!"). */
  voice: StepWords & { grow?: string };
}

/** PICK: tap (or pull up) each plant: out pops the vegetable, into the basket. */
export interface PickStepConfig extends FarmStepBase {
  type: 'pick';
  voice: StepWords;
}

/** A place an egg hides behind: picture, and where its bottom middle stands (stage). */
export interface HidingSpot {
  key: string;
  x: number;
  y: number;
  /** The egg's color (the egg picture is white and gets tinted). */
  egg: number;
}

/**
 * EGG HUNT: eggs hide behind bushes, hay, pumpkins... (a little bit of each egg peeks
 * out). Tap a hiding place: it wiggles, the egg pops out, is counted aloud and flies into
 * the basket. Every egg found = done.
 */
export interface HuntStepConfig extends FarmStepBase {
  type: 'hunt';
  /** The (white) egg picture. */
  egg: string;
  spots: HidingSpot[];
  voice: StepWords;
}

/**
 * HATCH: the hen sits on her nest, then hops off: eggs! Each tap on an egg cracks it a
 * bit more; then the shell pops open and out comes a chick (peep!). Every chick out = done.
 */
export interface HatchStepConfig extends FarmStepBase {
  type: 'hatch';
  /** The nest (eggs sit between its back and front), and where its middle is. */
  nest: { back: string; front: string; at: Point };
  /** The eggs' colors, left to right. */
  eggs: number[];
  /** Taps to hatch an egg (the last one opens it). */
  taps: number;
  art: { egg: string; cracks: string[]; shellTop: string; shellBottom: string; chick: string; peep: string };
  voice: StepWords & { crack: string; peep: string };
}

/**
 * WORK THE FIELD: Bear drives his tractor in, pulling something (plow, seeder, baler). It
 * follows the finger along the field (slide, or tap where to go) and the field changes
 * wherever the tool passes (grass -> plowed -> seeds in...). Then it drives off.
 */
export interface TillStepConfig extends FarmStepBase {
  type: 'till';
  tool: Hitched;
  /** Where along the tractor the tool works (tractor units: negative = behind). */
  toolX: number;
  /** The field layer the tool lays down. */
  layer: string;
  /** A layer the tool takes away as it goes (the wheat, cut by the baler). */
  clear?: string;
  /** A layer that grows over the whole field when the step is done (seeds -> wheat). */
  after?: string;
  /** The baler: a hay bale drops where it cut, every `every` pieces of field. */
  bales?: { every: number; key: string; scale: number };
  sound: string;
  dust: number;
  /** after: said while the field grows ("Look! The wheat is growing!"). */
  voice: StepWords & { after?: string };
}

/**
 * LOAD THE HAY: the tractor comes back with the trailer and stops on the path. Tap (or
 * drag) each hay bale on the field: up it flies onto the trailer, counted aloud.
 */
export interface LoadStepConfig extends FarmStepBase {
  type: 'load';
  trailer: Hitched;
  /** Where the tractor stops (stage x). */
  park: number;
  /** Where the bales sit on the trailer (tractor units), in loading order. */
  deck: Point[];
  /**
   * The bales first hop up the field to this height (stage y). Low bales invite an upward
   * swipe from the very bottom of the screen, which opens the iPad's Dock / app switcher.
   */
  baleY?: number;
  voice: StepWords;
}

/**
 * DELIVER THE HAY: the animals come out and wait in a row. The tractor stops by each one;
 * a tap drops a bale for it, it munches happily, and the tractor drives on to the next.
 */
export interface DeliverStepConfig extends FarmStepBase {
  type: 'deliver';
  stops: Array<{ animal: AnimalKind; x: number; scale: number }>;
  /** Where the animals stand (their ground, stage y). */
  groundY: number;
  /** Where the trailer's middle is (tractor units): it stops with that over the animal. */
  trailerX: number;
  voice: StepWords;
}

export type FarmStepConfig =
  | FeedStepConfig
  | ParadeStepConfig
  | DigStepConfig
  | PlantStepConfig
  | WaterStepConfig
  | GrowStepConfig
  | PickStepConfig
  | HuntStepConfig
  | HatchStepConfig
  | TillStepConfig
  | LoadStepConfig
  | DeliverStepConfig;
