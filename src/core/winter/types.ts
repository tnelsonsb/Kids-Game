import type { AccessorySpec } from '../decorate/types';
import type { ActivityBasics } from '../scenes/ActivityScene';

export interface Point {
  x: number;
  y: number;
}

/** What a step says: at the start, when the child is idle, when it's done. */
export interface StepWords {
  intro: string;
  hint: string;
  done: string;
}

/**
 * A WINTER GAME: a WinterRecipe played by the winter engine (WinterScene). The engine keeps
 * Bear (in his wool hat) and the falling snow; the steps come from its STEP_TYPES list.
 * Everything that differs between games (where things stand, the pictures, the words) is here.
 */
export interface WinterRecipe extends ActivityBasics {
  /** Bear: where he stands (stage), his size. */
  bear: { x: number; y: number; scale: number };
  /** What Bear wears on his head. */
  hat: string;
  /** The Christmas tree (tree games): picture, where its trunk stands, size. */
  tree?: { key: string; at: Point; scale: number };
  /** The sled Bear rides (sledding): picture, where it waits, Bear's size in it. */
  sled?: { key: string; at: Point; scale: number; bearScale: number };
  /** The light bulb picture (white, tinted). */
  bulb: string;
  /** Light colors, in turn. */
  lightColors: number[];
  steps: WinterStepConfig[];
}

interface StepBase {
  /** The step's picture in the row along the top. */
  icon: string;
  /** Change the background from this step on. */
  backdrop?: string;
  music?: string;
  /** Inside (no falling snow) from this step on; `false` = outside again. */
  indoors?: boolean;
}

/** CHOOSE: a few trees; tap any one ("This one!"). The others go away. */
export interface ChooseStepConfig extends StepBase {
  type: 'choose';
  /** Where the trees stand (their trunks). The chosen one moves to the recipe's tree spot. */
  spots: Point[];
  voice: StepWords;
}

/** SAW: rub the saw back and forth at the bottom of the tree; it tips over into the snow. */
export interface SawStepConfig extends StepBase {
  type: 'saw';
  saw: string;
  stump: string;
  /** How far the finger rubs in all (stage px). */
  rubDistance: number;
  voice: StepWords;
}

/** HAUL: the tree lies on the sled; drag (or tap) to pull it home across the snow. */
export interface HaulStepConfig extends StepBase {
  type: 'haul';
  sled: string;
  /** Where the sled starts (the ground under it). */
  from: Point;
  voice: StepWords;
}

/** STAND: indoors, the tree lies on the floor; drag or tap it up into its stand. */
export interface StandStepConfig extends StepBase {
  type: 'stand';
  stand: string;
  /** Where it lies before (the trunk end). */
  lying: Point;
  /** Bear's spot indoors (from this step on), if not his usual one. */
  bearAt?: Point;
  voice: StepWords;
}

/** LIGHTS: draw across the tree: a string of lights follows the finger. */
export interface LightsStepConfig extends StepBase {
  type: 'lights';
  /** Lights needed before the green check shows; the most there can be (then it's done). */
  enough: number;
  most: number;
  voice: StepWords;
}

/** DECORATE: the shared "stick things on" step, on the tree or the snowman. */
export interface DecorateStepConfig extends StepBase {
  type: 'decorate';
  target: 'tree' | 'snowman';
  spec: AccessorySpec;
}

/** STAR: drag (or tap) the star up to the top: the room dims, every light glows, presents. */
export interface StarStepConfig extends StepBase {
  type: 'star';
  star: string;
  /** Where the star waits. */
  from: Point;
  presents: Array<{ key: string; at: Point }>;
  voice: StepWords;
}

/** ROLL: roll snowballs bigger (drag them around); each one rolls onto the snowman. */
export interface RollStepConfig extends StepBase {
  type: 'roll';
  ball: string;
  /** The snowman's bottom (stage). */
  base: Point;
  /** The snowballs, biggest first: their size when done (stage px across). */
  sizes: number[];
  /** Where each one starts (stage). */
  starts: Point[];
  /** Rolling distance for each one (stage px). */
  rollDistance: number;
  /** Snow tracks: the packed-snow color. */
  track: number;
  voice: StepWords;
}

/** PLAY: the snowman (or tree) is finished: tap it and it wiggles, hops and giggles. */
export interface PlayStepConfig extends StepBase {
  type: 'play';
  target: 'tree' | 'snowman';
  /** Taps before it's done. */
  taps: number;
  voice: StepWords;
}

/** SLED: draw a hill and Bear sleds down it. `jump` = at the end he flies into a snow pile. */
export interface SledStepConfig extends StepBase {
  type: 'sled';
  rides: number;
  jump?: { pile: string };
  voice: StepWords & { again: string };
}

/** A house on the street: picture, where it stands (middle), its roof edge, its windows. */
export interface HouseSpec {
  key: string;
  at: Point;
  scale: number;
  /** The roof edge, in the picture's own px from its middle (lights go along it). */
  roof: Point[];
  /** Window boxes, the same way (they glow). */
  windows: Array<{ x: number; y: number; w: number; h: number }>;
  /** Where the wreath goes (the door). */
  door: Point;
}

/** HOUSES: tap each dark house: lights run along its roof, the windows glow, a wreath. */
export interface HousesStepConfig extends StepBase {
  type: 'houses';
  houses: HouseSpec[];
  wreath: string;
  voice: StepWords;
}

/** BIG TREE: tap the big tree in the square: each tap adds a ring of lights, then the star. */
export interface BigTreeStepConfig extends StepBase {
  type: 'bigtree';
  star: string;
  /** Rows of lights (each tap adds one). */
  rows: number;
  voice: StepWords;
}

/** SHOW: tap anywhere: all the lights change color in a wave. */
export interface ShowStepConfig extends StepBase {
  type: 'show';
  taps: number;
  voice: StepWords;
}

export type WinterStepConfig =
  | ChooseStepConfig
  | SawStepConfig
  | HaulStepConfig
  | StandStepConfig
  | LightsStepConfig
  | DecorateStepConfig
  | StarStepConfig
  | RollStepConfig
  | PlayStepConfig
  | SledStepConfig
  | HousesStepConfig
  | BigTreeStepConfig
  | ShowStepConfig;
