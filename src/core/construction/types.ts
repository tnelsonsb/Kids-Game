import type { Point, StepVoice } from '../cooking/types';
import type { AccessorySpec, PaintSpec } from '../decorate/types';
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
  /** Where the excavator stands: the ground under its middle (a job that digs needs this). */
  excavator?: Point;
  /** Where the dump truck parks to be loaded: its middle. */
  truckPark: Point;
  /** Where the cement mixer parks (its middle), just behind the plot so its chute reaches over it. */
  mixerPark: Point;
  /** The foot of the tower crane's tower (on the ground). */
  crane: Point;
  /** A job that builds a road: the road runs right across the lot (see RoadSpec). */
  road?: RoadSpec;
}

/**
 * THE ROAD across the lot: one long picture per layer (dirt bed, gravel, smooth, lines),
 * all the same size, centered at (stage middle, y). Steps lay the next layer down bit by
 * bit, in `segments` pieces across the stage.
 */
export interface RoadSpec {
  y: number;
  /** The first layer, there from the start (the dug road bed). */
  base: string;
  /** How many pieces each new layer is laid in (across the stage). */
  segments: number;
}

/** A road vehicle (steamroller, line painter, little car): a body, wheels that roll, Bear's seat. */
export interface RoadVehicleSpec {
  /** Its body picture, and where the middle of that picture goes (0, 0 = the ground under its middle). */
  body: { key: string; at: Point };
  /** Something drawn BEHIND Bear (a car seat), optional. */
  back?: { key: string; at: Point };
  /** Wheels and drums: picture, middle, radius (how fast it turns), size. */
  wheels: Array<{ key: string; at: Point; radius: number; scale?: number }>;
  /** Where Bear's middle goes when he sits in it, and his size there. */
  driver: Point;
  driverScale: number;
}

/**
 * What the crane builds on the cement floor (a house, a playground...), decorated
 * afterwards. Called "house" in the code, whatever it is.
 */
export interface HouseSpec {
  /** The middle of the bottom of its walls (stage). Everything below is relative to this. */
  at: Point;
  /** The inside, seen through the windows (appears with the first block). A playground has none. */
  inside?: { key: string; at: Point };
  /** Where to point at it / sparkle (its middle). */
  middle: Point;
  /** Touching inside this box counts as touching the house. */
  hitBox: { x: number; y: number; w: number; h: number };
  /** The walls' color before painting. */
  primer: number;
}

/** One block the crane puts on the house. */
export interface HouseBlock {
  id: string;
  key: string;
  /** Where its middle goes, relative to the house. */
  at: Point;
  /** Takes the paint color (drawn white). */
  paint?: boolean;
  /** Said when it lands ("A window!"). */
  voice?: string;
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
  /**
   * Where digging counts: an oval around the mound (`dy` = its middle, below the plot's
   * middle; `rx`/`ry` = how wide and tall). Generous: bigger than the mound itself.
   */
  area: { dy: number; rx: number; ry: number };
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
  /** The clumps that tumble out, and the color of their dust (default: dirt). Gravel for a road. */
  clod?: string;
  dust?: number;
}

/**
 * ROLL: a road vehicle drives along the road under the finger (slide or tap anywhere),
 * and the road changes where its tool passes: the steamroller squashes gravel smooth,
 * the line painter leaves the yellow lines. Done once it has been over the whole road.
 */
export interface RollStepConfig extends JobStepBase {
  type: 'roll';
  vehicle: RoadVehicleSpec;
  /** Where the vehicle's ground is (stage y; on the road). */
  groundY: number;
  /** The layer it lays down, and how far in front of (+) or behind (-) its middle it does it. */
  layer: string;
  toolX: number;
  /** A layer laid all at once when the step starts (the dumped gravel spreading out), optional. */
  spread?: string;
  /** Its sound while moving, and the dust color where it works. */
  sound: string;
  dust: number;
}

/**
 * FILL: water from the hose arcs into the pool where the finger is (touching anywhere
 * works; it can only land IN the pool), and the water rises. Starts by itself.
 */
export interface FillStepConfig extends JobStepBase {
  type: 'fill';
  /** The hose picture and where it lies; the nozzle tip the water comes out of (stage). */
  hose: { key: string; at: Point; nozzle: Point };
  /** The water picture and where its middle is when full (stage). */
  water: { key: string; at: Point };
  /** Where water can land: the middle of the pool and how far it reaches. */
  pool: { at: Point; rx: number; ry: number };
  /** How long to fill (in total, ms of touching). */
  fillMs: number;
}

/**
 * TRAFFIC: Bear drives along the new road in a little car; each tap sends another car
 * along (any color), tapping a car makes it honk and hop. After a few: the green check.
 */
export interface TrafficStepConfig extends JobStepBase {
  type: 'traffic';
  car: RoadVehicleSpec;
  /** The two lanes (stage y of the cars' ground): one goes right, the other left. */
  lanes: [number, number];
  /** Car colors to pick from. */
  colors: number[];
  /** How many cars before the green check appears. */
  carsForCheck: number;
  honk: string;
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
  /**
   * The bottom of the hole, where cement lands: its middle (`dy` below the plot's middle),
   * how far it reaches left/right (`halfWidth`) and up/down (`halfDepth`).
   */
  floor: { dy: number; halfWidth: number; halfDepth: number };
}

/**
 * CRANE: the tower crane rises; one block at a time waits on a pallet, the crane lifts it,
 * and the child moves it (the hook follows the finger) onto its faint outline on the
 * house, where it snaps on. A tap sends it there by itself. Blocks never fall.
 */
export interface CraneStepConfig extends JobStepBase {
  type: 'crane';
  /** Put on in this order. */
  blocks: HouseBlock[];
  /** Where the next block waits (the middle of its pallet, on the ground), and how small it is there. */
  pallet: Point;
  palletScale: number;
  /** A block this close (stage px) to its outline snaps on. */
  snapDistance: number;
  /** How high a block is lifted off its pallet before the child takes over (stage y of its middle). */
  liftY: number;
}

/** PAINT the house (the shared paint step). */
export interface PaintJobStepConfig extends JobStepBase, PaintSpec {
  type: 'paint';
  voice: PaintSpec['voice'];
}

/** DECORATE the house: stick on a door, flowers, a chimney... (the shared accessory step). */
export interface DecorateJobStepConfig extends JobStepBase, AccessorySpec {
  type: 'decorate';
  voice: AccessorySpec['voice'];
}

/**
 * MOVE IN: Bear jumps down from the crane, hops to the door (one appears if none was
 * stuck on), goes in... and waves from the window. Then the sticker.
 */
export interface MoveInStepConfig extends JobStepBase {
  type: 'movein';
  /** Where Bear lands after jumping out of the crane (stage). */
  land: Point;
  /** His size walking. */
  walkScale: number;
  /** A door to put on if the child didn't stick one on (its picture and spot on the house). */
  door: { key: string; at: Point; scale: number };
  /** Where he peeks out (on the house) and how big. */
  window: Point;
  windowScale: number;
  /** Said when he waves from the window ("Welcome home, Bear!"). */
  welcome?: string;
}

/**
 * One thing Bear can play on in the PLAY step. Its points are relative to the
 * playground (like the blocks). Tapping inside `area` sends Bear to play on it.
 */
export type PlaySpot = { area: { x: number; y: number; w: number; h: number }; voice?: string } & (
  /** Climb the ladder (from `ladder` up to `top`), then whoosh down along `chute` (start, two bends, end). */
  | { kind: 'slide'; ladder: Point; top: Point; chute: [Point, Point, Point, Point] }
  /** Hop onto the swing seat (`seat` = its block id; it hangs from its top edge) and swing. */
  | { kind: 'swing'; seat: string; ground: Point }
  /** Hop into the sandbox at `sit` and dig: sand flies. */
  | { kind: 'sandbox'; sit: Point }
  /**
   * Round the pool to the foot of the diving board (`foot`, on the ground), up onto it
   * (`back`, its end over the ground) and out to its `tip`;
   * bounce, and SPLASH into the water at `water`; swim to `exit` and climb out to `ground`.
   */
  | { kind: 'dive'; foot: Point; back: Point; tip: Point; water: Point; exit: Point; ground: Point }
  /** Jump into the water at `water` in a swim ring, float from side to side (`swim`), climb out at `exit`. */
  | { kind: 'float'; ring: string; water: Point; swim: [Point, Point]; exit: Point; ground: Point }
  /** Hop to `sit` (in the shade) and have a happy rest. */
  | { kind: 'rest'; sit: Point }
);

/**
 * PLAY: Bear jumps down from the crane. Tapping a piece of the playground sends him to
 * play on it (slide, swing, dig in the sand). Once he's played on everything, a cheer
 * and the sticker; he keeps playing whenever the child taps.
 */
export interface PlayStepConfig extends JobStepBase {
  type: 'play';
  /** Where Bear lands after jumping out of the crane (stage), and his size walking. */
  land: Point;
  walkScale: number;
  spots: PlaySpot[];
  /** Said when he has played on everything. */
  cheer?: string;
  /** In the water: the ripple round his waist (a pool job). */
  ripple?: string;
}

export type JobStepConfig =
  | DigStepConfig
  | LoadStepConfig
  | DumpStepConfig
  | MixStepConfig
  | PourStepConfig
  | CraneStepConfig
  | PaintJobStepConfig
  | DecorateJobStepConfig
  | MoveInStepConfig
  | PlayStepConfig
  | RollStepConfig
  | FillStepConfig
  | TrafficStepConfig;

export interface JobRecipe extends ActivityBasics {
  site: SiteLayout;
  /** Bear's hard hat (he wears it in every vehicle). */
  hardHat: string;
  /** The house (or later: playground, tower...) the job builds. */
  house: HouseSpec;
  steps: JobStepConfig[];
}
