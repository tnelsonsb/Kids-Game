import type { Point, StepVoice } from '../cooking/types';

/**
 * MIXING: the two shared steps that start any batter (pancakes, cupcakes, later cookies):
 *   ingredients : drag (or tap) each ingredient into the big bowl
 *   stir        : stir round and round with a spoon until the batter is smooth
 * Both the cooking engine (pancakes) and the bakery engine (cupcakes) use them.
 * The pictures live in the shared "baking" group (scripts/make-baking-art.py).
 */

/** One thing that goes into the bowl. */
export interface MixIngredient {
  id: string;
  /** How it looks waiting at the side (flour bag, egg, milk carton...). */
  key: string;
  /** What it leaves in the bowl (a flour pile, a cracked egg, a milk splash...). */
  landed: string;
  /** Said when it goes in ("Flour!"). */
  voice: string;
}

export interface IngredientsSpec {
  /** Where the bowl sits (its middle) and the bowl picture (seen from above). */
  at: Point;
  bowl: string;
  items: MixIngredient[];
  /** Where the ingredients wait (one spot each; defaults to two each side). */
  spots?: Point[];
  voice: StepVoice;
}

export interface StirSpec {
  at: Point;
  bowl: string;
  /** Batter pictures from lumpy to smooth (inside the bowl). */
  stages: string[];
  spoon: string;
  /** Where the spoon's round end is in its picture (0-1), so it sits under the finger. */
  spoonTip: Point;
  /** Total stirring (stage px of finger travel) to finish. */
  rubDistance: number;
  /** Little flour puffs while it's still lumpy. */
  puff?: boolean;
  voice: StepVoice;
}

/** Where ingredients wait if the recipe doesn't say: two on each side of the bowl. */
export const INGREDIENT_SPOTS: Point[] = [
  { x: 250, y: 600 },
  { x: 1350, y: 600 },
  { x: 250, y: 900 },
  { x: 1350, y: 900 },
  { x: 250, y: 330 },
  { x: 1350, y: 330 },
];
