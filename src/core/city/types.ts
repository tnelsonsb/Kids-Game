import type { Point } from '../cooking/types';
import type { AnimalKind } from '../farm/animalRigs';
import type { ActivityBasics } from '../scenes/ActivityScene';

/**
 * THE CITY ENGINE's data. A city GAME (the garbage truck, fire rescue, the train
 * yard, the airport) is a CityRecipe: where things stand, and a list of steps picked from
 * the city step library (CityScene's STEP_TYPES), the same way the farm and construction
 * games pick theirs. A new game = a recipe + art + voice; a new step type only when
 * nothing in the library fits.
 */

export type { Point };

export interface CityRecipe extends ActivityBasics {
  /** Bear's hat in the city. */
  hat: string;
  /** Where the truck stands on the street: its middle, and the ground under its wheels. */
  truck: { x: number; groundY: number };
  /** The street that rolls past (steps that drive). */
  street?: StreetSpec;
  /** The train (train games). */
  train?: TrainSpec;
  /** Bear's plane (the airport). */
  plane?: PlaneSpec;
  steps: CityStepConfig[];
}

/** Bear's plane: where it stands on the ground, and who flies along (one per window: three). */
export interface PlaneSpec {
  groundY: number;
  passengers: PassengerSpec[];
}

/** Bear's train: where its engine stands, its cars, and who wants a ride. */
export interface TrainSpec {
  /** The engine's middle, and the top of the near rail. */
  x: number;
  railY: number;
  /** One piece of rail (it repeats). */
  rail: string;
  cars: Array<{ color: number; voice: string }>;
  /** At most two for every car. The voice can count to five. */
  passengers: PassengerSpec[];
}

/** A farm animal, or a box of apples (`key` = its picture). */
export interface PassengerSpec {
  kind: AnimalKind | 'apples';
  key?: string;
  /** Its name, said when it's picked up. */
  voice: string;
  scale: number;
  /** A long animal sits this much farther back in its car (3D, 100 px = 1), so its front stays inside. */
  back?: number;
}

/** A street with stops: at each one a house, and something waiting on the sidewalk. */
export interface StreetSpec {
  /** The bottom of the houses, and of the trees and lamps. */
  houseY: number;
  /** The middle of the road, where the white dashes are. */
  dashY: number;
  dash: string;
  /** What stands between the stops, in turn. */
  between: string[];
  /** One per stop. */
  houses: string[];
  /** How far it is to the first stop, and from one stop to the next (stage px). */
  first: number;
  gap: number;
}

interface CityStepBase {
  /** The step's picture in the tracker. */
  icon: string;
  /** A different place from this step on. */
  backdrop?: string;
  music?: string;
}

/** COLLECT: drive down the street; at every stop hold the button, and the arm tips the bin in. */
export interface CollectStepConfig extends CityStepBase {
  type: 'collect';
  /** The bins' colors, one per stop. */
  bins: number[];
  button: string;
  buttonAt: Point;
  /** How long the button is held for one bin, in total (ms). */
  holdMs: number;
  /** What tumbles out of the bins. */
  trash: string[];
  voice: { intro: string; hint: string; lift: string; liftHint: string; done: string };
}

/** CRUSH: pull the lever, and the press squeezes the load. */
export interface CrushStepConfig extends CityStepBase {
  type: 'crush';
  /** How many pulls it takes. */
  pulls: number;
  /** Where the truck stands, and how big (closer, so the load shows well). */
  park: { x: number; scale: number };
  lever: { base: string; handle: string; at: Point };
  voice: { intro: string; hint: string; done: string };
}

/** TIP OUT: hold the button; the box tips up and everything slides out into a heap. */
export interface TipStepConfig extends CityStepBase {
  type: 'tip';
  parkX: number;
  button: string;
  buttonAt: Point;
  holdMs: number;
  /** How far the box tips (degrees). */
  tilt: number;
  heap: { key: string; x: number; y: number };
  trash: string[];
  voice: { intro: string; hint: string; done: string };
}

/** SORT: drag every thing into the bin it belongs in. The wrong bin burps and hands it back. */
export interface SortStepConfig extends CityStepBase {
  type: 'sort';
  /** The hungry bins: picture, the ground under it, the color of its sparkles. */
  bins: Array<{ id: string; key: string; at: Point; color: number }>;
  /** Its mouth, and how far above the ground it is. */
  mouth: { key: string; up: number };
  /** The things to sort: picture, its name (said when it's picked up), its bin. */
  items: Array<{ key: string; voice: string; bin: string }>;
  /** The row they wait in. */
  row: { y: number; from: number; to: number };
  bear: { x: number; y: number; scale: number };
  voice: { intro: string; hint: string; burp: string; yum: string; done: string };
}

// --- FIRE RESCUE --------------------------------------------------------------------------------

/** GET READY: the helmet goes on Bear, then the hose and the ladder go on the fire truck. */
export interface ReadyStepConfig extends CityStepBase {
  type: 'ready';
  bear: { x: number; y: number; scale: number };
  parkX: number;
  helmet: { key: string; at: Point };
  /** What goes on the truck, one after the other: picture, where it waits, its name. */
  pack: Array<{ part: 'hose' | 'ladder'; key: string; at: Point; voice: string }>;
  voice: { intro: string; hint: string; helmet: string; pack: string; packHint: string; done: string };
}

/** SIREN DRIVE: Bear drives; every tap sounds the siren, and the cars in front hop out of the way. */
export interface SirenStepConfig extends CityStepBase {
  type: 'siren';
  /** How far it is (stage px). */
  distance: number;
  /** The cars on the road, and how far along they are. */
  cars: Array<{ key: string; at: number }>;
  voice: { intro: string; hint: string; done: string };
}

/** LADDER RESCUE: slide up, and the ladder rises to whoever is stuck up there. */
export interface LadderStepConfig extends CityStepBase {
  type: 'ladder';
  parkX: number;
  tree: { key: string; x: number; y: number };
  /** Who is stuck: picture, where it sits (its bottom), where it lands. The first one says meow. */
  rescues: Array<{ key: string; at: Point; land: Point; sfx: string; size?: number; flies?: boolean; voice: { intro?: string; hint: string; saved: string } }>;
  voice: { intro: string };
}

/** SPRAY: point the water with a finger until every little campfire is out. */
export interface SprayStepConfig extends CityStepBase {
  type: 'spray';
  parkX: number;
  bear: { x: number; y: number; scale: number };
  nozzle: string;
  line: string;
  fires: Point[];
  logs: string;
  flame: string;
  /** How long one fire needs, in total (ms). */
  soakMs: number;
  voice: { intro: string; hint: string; out: string; bear: string; done: string };
}

// --- THE TRAIN YARD ------------------------------------------------------------------------------

/** HITCH: drag the cars from the siding behind the engine, in any order. */
export interface HitchStepConfig extends CityStepBase {
  type: 'hitch';
  siding: { y: number; x: number[] };
  voice: { intro: string; hint: string; first: string; next: string; last: string; done: string };
}

/** BOARD: everyone hops into a car, one at a time, counted aloud. */
export interface BoardStepConfig extends CityStepBase {
  type: 'board';
  row: { y: number; x: number[] };
  voice: { intro: string; hint: string; done: string };
}

/** RIDE: slide to drive, tap to whistle; a bridge, a tunnel, and a hen on the roof. */
export interface RideStepConfig extends CityStepBase {
  type: 'ride';
  /** Where the engine stays, and how big the train is (smaller = more to see ahead). */
  x: number;
  size: number;
  /** How far it is (stage px). */
  distance: number;
  /** What stands behind the rails, far away, and right in front. */
  scenery: string[];
  far: string;
  near: string;
  /** Their middles, along the way. */
  bridge: { at: number; river: string; side: string };
  tunnel: { at: number; key: string; dark: string };
  voice: { intro: string; hint: string; bridge: string; tunnel: string; surprise: string; done: string };
}

/** ARRIVE: tap a car, and its passenger hops off onto the platform. */
export interface ArriveStepConfig extends CityStepBase {
  type: 'arrive';
  row: { y: number; x: number[] };
  voice: { intro: string; hint: string; off: string; done: string };
}

// --- THE AIRPORT ----------------------------------------------------------------------------------

/** BAGS: every bag goes to the spot of its own size on the cart. One of them quacks. */
export interface BagsStepConfig extends CityStepBase {
  type: 'bags';
  /** The cart: its middle, and the ground under its wheels. */
  cart: { key: string; wheel: string; at: Point };
  /** From big to small (that's the order the voice asks for them): picture, its spot on the cart, where it waits (its bottom). */
  bags: Array<{ key: string; spot: number; at: Point; find: string; duck?: string }>;
  bear: { x: number; y: number; scale: number };
  voice: { intro: string; hint: string; fits: string; other: string; quack: string; done: string };
}

/** STAIRS: tap a friend, and up the stairs into the plane they go. */
export interface StairsStepConfig extends CityStepBase {
  type: 'stairs';
  planeX: number;
  size: number;
  stairs: string;
  row: { y: number; x: number[] };
  voice: { intro: string; hint: string; up: string; done: string };
}

/** What stands along the runway and rolls past: picture, its bottom, how fast (1 = like the ground), how often. */
export interface Along {
  key: string;
  y: number;
  speed: number;
  gap: number;
  first?: number;
  size?: number;
  /** In front of the plane. */
  near?: boolean;
}

/** TAKE OFF: slide along the runway; at the end the plane lifts by itself. */
export interface TakeOffStepConfig extends CityStepBase {
  type: 'takeoff';
  x: number;
  size: number;
  /** How long the runway is (stage px). */
  distance: number;
  along: Along[];
  voice: { intro: string; hint: string; done: string };
}

/** FLY: the plane goes up and down with the finger, through clouds, and catches stars. */
export interface FlyStepConfig extends CityStepBase {
  type: 'fly';
  x: number;
  size: number;
  /** How high and how low it can go (the plane's middle). */
  top: number;
  bottom: number;
  speed: number;
  star: string;
  stars: number;
  clouds: string[];
  balloon: string;
  voice: { intro: string; hint: string; star: string; cloud: string; done: string };
}

/** LAND: slide down; however it's done, the plane lands softly. */
export interface LandStepConfig extends CityStepBase {
  type: 'land';
  x: number;
  size: number;
  /** How high it starts (stage px above the ground). */
  from: number;
  /** It sinks by itself too: it's down after this long at most (ms). */
  longest: number;
  along: Along[];
  duck: string;
  voice: { intro: string; hint: string; done: string };
}

export type CityStepConfig =
  | CollectStepConfig
  | CrushStepConfig
  | TipStepConfig
  | SortStepConfig
  | ReadyStepConfig
  | SirenStepConfig
  | LadderStepConfig
  | SprayStepConfig
  | HitchStepConfig
  | BoardStepConfig
  | RideStepConfig
  | ArriveStepConfig
  | BagsStepConfig
  | StairsStepConfig
  | TakeOffStepConfig
  | FlyStepConfig
  | LandStepConfig;
