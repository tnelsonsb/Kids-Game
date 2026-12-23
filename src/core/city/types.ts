import type { Point } from '../cooking/types';
import type { ActivityBasics } from '../scenes/ActivityScene';

/**
 * THE CITY ENGINE's data. A city GAME (the garbage truck, fire rescue; later the train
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
  steps: CityStepConfig[];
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

export type CityStepConfig =
  | CollectStepConfig
  | CrushStepConfig
  | TipStepConfig
  | SortStepConfig
  | ReadyStepConfig
  | SirenStepConfig
  | LadderStepConfig
  | SprayStepConfig;
