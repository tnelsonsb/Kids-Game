import type { ActivityBasics } from '../scenes/ActivityScene';
import type { PlaceItem, Point, StepVoice } from '../cooking/types';
import type { MixIngredient, StirSpec } from '../mixing/types';

/** A frosting color the child can pick. White frosting art is tinted to `color`. */
export interface FrostingColor {
  id: string;
  color: number;
  /** Said when picked, e.g. "Pink!" */
  voice: string;
}

/**
 * A BAKERY RECIPE: several small treats made together in a pan (cupcakes, later
 * muffins or cookies). The steps always run in this order:
 *   [ingredients into the bowl] → mix (bowl + spoon) → pour (into the pan's cups) → bake → frost (pick a color for
 *   each one) → sprinkles → treats on top → serve (drag any one to the customer).
 * Everything here is data; the BakeryScene plays it.
 */
export interface BakeryRecipe extends ActivityBasics {
  /** Step tracker pictures, one per step in the order above. */
  icons: { ingredients?: string; mix: string; pour: string; bake: string; frost: string; sprinkles: string; treats: string; serve: string };

  /** Stirring the batter in the big bowl (core/mixing). With `ingredients`, the child first
   *  drags each ingredient into the bowl (an extra step before stirring). */
  mix: StirSpec & { ingredients?: { items: MixIngredient[]; spots?: Point[]; voice: StepVoice } };
  pour: {
    /** The bowl seen from the side (spout on the left). */
    bowl: string;
    /** Where the bowl waits while not pouring. */
    home: Point;
    /** Where the pan sits while being filled (moved left, to make room for the bowl). */
    panAt: Point;
    voice: StepVoice;
  };
  pan: {
    key: string;
    /** Where the pan sits while decorating. */
    x: number;
    y: number;
    /** Cup centers relative to the pan's center. */
    cups: Point[];
    /** Paper cup, raw batter, baked top (each centered in a cup). */
    cup: string;
    batter: string;
    baked: string;
    /** In 3D: the frosting swirl that sits on top (a 3D model's name; white, it takes the color). */
    frosting3d: string;
    /** Radius of the cake inside a cup (where frosting/treats go). */
    innerRadius: number;
  };
  bake: {
    oven: { body: string; door: string; timer: string; timerHand: string };
    x: number;
    y: number;
    doorAt: Point;
    timerAt: Point;
    /** Where the pan goes inside, relative to the oven center, and how small. */
    slot: Point;
    slotScale: number;
    /** Where the pan waits before going in. */
    waitAt: Point;
    waitScale: number;
    durationMs: number;
    glow: number;
    backdrop?: string;
    music?: string;
    bakingVoice?: string;
    voice: StepVoice;
  };
  frost: {
    /** White blob stamped (tinted) to paint frosting; stays flat. */
    brush: string;
    /** Piping bag: the frosting inside (tinted) and the bag itself. */
    bagFill: string;
    bagBody: string;
    /** Where the bag's tip is relative to its picture center. */
    bagTip: Point;
    colors: FrostingColor[];
    /** Where the bags stand: columns (stage x) and the top/bottom rows (stage y). */
    bagsAt: { columns: number[]; top: number; bottom: number };
    voice: StepVoice;
  };
  sprinkles: {
    jar: string;
    jarHome: Point;
    brushes: string[];
    /** Said with the hint once the green check is there (sprinkling goes on until it's tapped). */
    doneHint: string;
    voice: StepVoice;
  };
  treats: {
    bin: { back: string; front: string };
    items: PlaceItem[];
    minPieces: number;
    maxPieces: number;
    /** Treats are drawn this much smaller on a cupcake than in the bins. */
    pieceScale: number;
    doneHint: string;
    voice: StepVoice;
  };
  serve: {
    backdrop: string;
    customer: Point;
    tableY: number;
    plate: { key: string; x: number; y: number };
    /** Where the finished treats wait (one spot each) and how big. */
    waitAt: Point[];
    waitScale: number;
    chomps: number;
    yumVoice: string;
    voice: StepVoice;
  };
}
