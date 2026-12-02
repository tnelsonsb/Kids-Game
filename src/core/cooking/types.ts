import type { IngredientsSpec, StirSpec } from '../mixing/types';
import type { ActivityBasics } from '../scenes/ActivityScene';

/**
 * RECIPE FORMAT: how a cooking activity describes itself as DATA.
 *
 * A recipe = a dish (what's being made) + a list of steps. Each step uses one
 * of the reusable mechanics in core/cooking/steps/:
 *
 *   ingredients : drag each ingredient into a mixing bowl (core/mixing; pancake batter)
 *   stir    : stir the batter in the bowl until it's smooth (core/mixing)
 *   stretch : rub/swipe to grow something (pizza dough, cookie dough)
 *   cover   : paint or sprinkle until covered enough (sauce, cheese, frosting, sprinkles)
 *   place   : drag pieces from bins onto the dish (toppings, taco fillings, candles)
 *   cook    : put it in an appliance and watch (oven, fridge, griddle)
 *   flip    : wait for the bubbles, then flip it over (pancakes)
 *   lid     : put the top on (the top slice of a sandwich)
 *   cut     : swipe to cut into halves/quarters (pizza, sandwich, cake)
 *   serve   : feed a slice to a hungry animal friend
 *
 * A new food (tacos, cupcakes...) should mostly be a new recipe file + art.
 */

export interface Point {
  x: number;
  y: number;
}

/** Voice line ids a step may use (all optional). */
export interface StepVoice {
  /** Said when the step begins. */
  intro?: string;
  /** Said with the pointing-hand hint when the child is idle. */
  hint?: string;
  /** Said when the step is finished. */
  done?: string;
}

interface StepBase {
  /** Unique within the recipe, e.g. "sauce". */
  id: string;
  /** Step-tracker picture (image key). */
  icon: string;
  voice: StepVoice;
  /** Music id for this step (else the recipe's music). */
  music?: string;
  /** Background picture for this step (else the recipe's backdrop). */
  backdrop?: string;
  /** Swap the board under the dish from this step on (e.g. griddle -> plate). */
  board?: string;
}

export interface IngredientsStepConfig extends StepBase, Omit<IngredientsSpec, 'voice'> {
  type: 'ingredients';
}

export interface StirStepConfig extends StepBase, Omit<StirSpec, 'voice'> {
  type: 'stir';
}

export interface StretchStepConfig extends StepBase {
  type: 'stretch';
  /** Total finger travel (stage px) to finish. Lower = quicker. */
  rubDistance: number;
  /** Little particle puffed out while rubbing (image key), e.g. flour. */
  puff?: string;
  sound: string;
}

export interface CoverStepConfig extends StepBase {
  type: 'cover';
  /** Which paint layer of the dish this fills (from DishConfig.layers). */
  layer: string;
  mode: 'paint' | 'sprinkle';
  tool: {
    key: string;
    home: Point;
    /** Where the "business end" is, relative to the tool image center. */
    tip: Point;
    /** Tilt (degrees) while in use. */
    tilt?: number;
  };
  /** Optional container the tool rests in (drawn back + front, tool between). */
  holder?: { back: string; front: string; x: number; y: number };
  /** Brush images stamped onto the layer (picked at random). */
  brushes: string[];
  /** Stage px between stamps (paint mode). */
  spacing?: number;
  /** Brush pictures per stamp (more = thicker coverage, e.g. cheese). */
  density?: number;
  /** Fraction of the area that counts as "covered enough" (be generous: ~0.55). */
  target: number;
  sound: string;
  /** Tint for falling sprinkle particles. */
  particleTint?: number;
}

export interface PlaceItem {
  id: string;
  /** Image key of one piece. */
  key: string;
  /** Voice line naming it, e.g. "Red pepperoni!" */
  voice: string;
  /** Where its bin sits on the stage. */
  bin: Point;
}

export interface PlaceStepConfig extends StepBase {
  type: 'place';
  items: PlaceItem[];
  bin: { back: string; front: string };
  /** The "I'm done" check button appears after this many pieces. */
  minPieces: number;
  /** Finish automatically at this many. */
  maxPieces: number;
  /** Pieces land this much bigger (or smaller) than their picture's size (default 1). */
  pieceScale?: number;
  /** Voice line for "tap the check when you're done". */
  doneHint: string;
}

export interface CookStepConfig extends StepBase {
  type: 'cook';
  appliance: {
    body: string;
    door: string;
    timer: string;
    timerHand: string;
    x: number;
    y: number;
    /** Where the food goes, relative to the appliance center. */
    slot: Point;
    /** Food scale while inside. */
    slotScale: number;
    /** Door position relative to the appliance center (door hinges at its bottom). */
    door_at: Point;
    timer_at: Point;
  };
  /** Where the food waits before going in. */
  waitAt: Point;
  waitScale: number;
  durationMs: number;
  /** Voice line said while cooking. */
  cookingVoice?: string;
  /** Dish changes while cooking: fade these overlays in, these layers out. */
  transform: { showOverlays: string[]; hideLayers: string[]; pieceTint?: number };
  /** Glow color inside while cooking. */
  glow: number;
}

export interface FlipStepConfig extends StepBase {
  type: 'flip';
  /** The cooked side, shown after the flip (same size as the last base stage). */
  cooked: string;
  /** A little bubble that rises and pops in the batter while it cooks. */
  bubble: string;
  /** How long it cooks (bubbling) before it can be flipped, ms. */
  cookMs: number;
  /** The spatula, waiting at `home` once it's ready. */
  spatula: { key: string; home: Point };
  /** Said when it's ready to flip, and when it lands. */
  readyVoice: string;
  flipVoice: string;
}

export interface LidStepConfig extends StepBase {
  type: 'lid';
  /** The top piece (same size as the dish's base), waiting small at `home`. */
  lid: string;
  home: Point;
  homeScale: number;
  sound: string;
}

export interface CutStepConfig extends StepBase {
  type: 'cut';
  /** The cutter picture, with an optional spinning wheel (pizza cutter). `wheelAt` = where it
   *  cuts (the wheel, or a knife's blade), relative to the handle picture's center. */
  cutter: { handle: string; wheel?: string; home: Point; wheelAt: Point };
  /** Voice after the first cut (halves) and the second (quarters). */
  halvesVoice: string;
  quartersVoice: string;
  sound: string;
}


export interface ServeStepConfig extends StepBase {
  type: 'serve';
  /** Where the customer (the puppet bear) sits: his middle; the table hides him below. */
  customer: { x: number; y: number };
  /** Stage y of the table's front edge: the backdrop below it is drawn again in front of the
   *  customer, so he sits behind the table (no floating, no missing legs). */
  tableY: number;
  plate: { key: string; x: number; y: number };
  /** Where the sliced food waits. */
  foodAt: Point;
  foodScale: number;
  yumVoice: string;
  chomps: number;
}

export type StepConfig =
  | IngredientsStepConfig
  | StirStepConfig
  | StretchStepConfig
  | CoverStepConfig
  | PlaceStepConfig
  | CookStepConfig
  | FlipStepConfig
  | LidStepConfig
  | CutStepConfig
  | ServeStepConfig;

export interface DishConfig {
  /** Center of the dish on the stage during prep. */
  x: number;
  y: number;
  /** Optional board/plate under the dish during prep. */
  board?: { key: string; x: number; y: number };
  /** Base shapes from start to finished (e.g. dough ball -> flat crust). Size = on-stage px. */
  baseStages: Array<{ key: string; width: number; height: number }>;
  /** Paint layers, in drawing order (e.g. sauce, cheese). */
  layers: Array<{ id: string; radius: number }>;
  /** Overlay pictures that can fade in later (e.g. melted cheese), keyed by id. */
  overlays: Array<{ id: string; key: string; size: number }>;
  /** Pieces must stay this far inside the edge (e.g. off the crust). */
  pieceRadius: number;
}

/** A cooking recipe: the shared basics (core/scenes/ActivityScene) plus the dish and its steps. */
export interface Recipe extends ActivityBasics {
  dish: DishConfig;
  steps: StepConfig[];
  /** Sparkly food: little stars twinkle on the dish in these colors (e.g. rainbow pizza). */
  twinkle?: number[];
}
