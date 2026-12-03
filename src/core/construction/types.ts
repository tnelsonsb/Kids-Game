import type { Point, StepVoice } from '../cooking/types';
import type { ActivityBasics } from '../scenes/ActivityScene';

/**
 * THE CONSTRUCTION ENGINE's data. A JOB (build Bear a house, later a road, a
 * playground, a tall tower...) is a JobRecipe: where things stand on the building
 * lot, and a list of steps picked from the step library (ConstructionScene's
 * STEP_TYPES), the same way cooking recipes pick their steps. A new job = a new
 * recipe + art + voice; a new step type only when nothing in the library fits.
 *
 * The vehicles (excavator, dump truck...) belong to the engine: every job shares
 * them (pictures in the "construction" group, joints in rigs.ts).
 */

export type { Point, StepVoice };

/** Where things stand on the building lot (stage coordinates). */
export interface SiteLayout {
  /** The middle of the plot pictures (the mound, the pit, later the foundation...). */
  plot: Point;
  /** The middle of the dirt pile beside the plot. */
  pile: Point;
  /** Where the excavator stands: the ground under its middle. */
  excavator: Point;
  /** Where the dump truck parks to be loaded: its middle. */
  truckPark: Point;
  /** Where the cement mixer parks (its middle), just behind the plot so its chute reaches over it. */
  mixerPark: Point;
}

interface JobStepBase {
  /** Its picture in the step tracker along the top. */
  icon: string;
  backdrop?: string;
  music?: string;
  voice: StepVoice;
}

/** DIG: the excavator's bucket follows the finger and scrapes the mound away. */
export interface DigStepConfig extends JobStepBase {
  type: 'dig';
  /** Plot pictures from the full mound to the dug-out pit. */
  stages: string[];
  /** The dirt pile beside it, from small to big (it grows while digging). */
  pileStages: string[];
  /** How much scraping (stage px of bucket travel over the mound) to dig it all. */
  rubDistance: number;
}

/** LOAD: scoops from the pile go into the dump truck's bed, counted aloud. */
export interface LoadStepConfig extends JobStepBase {
  type: 'load';
  /** How many scoops fill the truck (one counting line each). */
  scoops: number;
  /** Said for each scoop: "One!", "Two!"... */
  count: string[];
  /** Dirt in the bed, from a little to full. */
  bedStages: string[];
  /** The pile's pictures, from small to big (it shrinks with each scoop). */
  pileStages: string[];
  /** Said when the truck backs in ("Beep, beep!"). */
  arrive?: string;
}

/**
 * DUMP: the excavator drives away, the full dump truck comes round to the corner of
 * the lot, and holding the big button (or the truck) tips its bed: the dirt slides
 * out into a heap. Then the truck drives off.
 */
export interface DumpStepConfig extends JobStepBase {
  type: 'dump';
  /** Where the truck stands to dump (its middle, across; it stays on its own road). Its back (the hinge) is on the left. */
  parkX: number;
  /** Where the heap of dumped dirt grows (its middle). */
  heap: Point;
  /** The heap's pictures, from small to big. */
  heapStages: string[];
  /** The big button's picture and where it stands. */
  button: string;
  buttonAt: Point;
  /** How long to hold (in total, ms) to dump it all. */
  holdMs: number;
  /** How far the bed tips (degrees). */
  tilt: number;
  /** Dirt to show in the bed if the truck arrives empty (a job without loading). */
  fullDirt: string;
}

/** MIX: the cement mixer backs in; swirling the finger spins its drum to mix the cement. */
export interface MixStepConfig extends JobStepBase {
  type: 'mix';
  /** How much swirling (finger px) mixes it. */
  spinDistance: number;
  /** Said when the mixer has backed in. */
  arrive?: string;
}

/**
 * POUR: touch the hole and cement pours from the mixer's chute to there (it follows
 * the finger). Holding, sliding or tapping all pour; the hole fills up into a smooth floor.
 */
export interface PourStepConfig extends JobStepBase {
  type: 'pour';
  /** Plot pictures from the empty hole to the finished floor. */
  stages: string[];
  /** A splat of cement where the stream lands. */
  blob: string;
  /** How long to pour (in total, ms of touching). */
  pourMs: number;
}

export type JobStepConfig = DigStepConfig | LoadStepConfig | DumpStepConfig | MixStepConfig | PourStepConfig;

export interface JobRecipe extends ActivityBasics {
  site: SiteLayout;
  /** Bear's hard hat (he wears it in every vehicle). */
  hardHat: string;
  steps: JobStepConfig[];
}
