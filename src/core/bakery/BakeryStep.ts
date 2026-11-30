import { GameStep, type GameStepContext } from '../scenes/GameStep';
import type { Pan } from './Pan';
import type { BakeryRecipe } from './types';

/** What the bakery scene gives each step (on top of the shared basics). */
export interface BakeryContext extends GameStepContext {
  recipe: BakeryRecipe;
  pan: Pan;
}

/** One step of a bakery recipe (mix, pour, bake...). Same rules as every step. */
export abstract class BakeryStep extends GameStep<BakeryContext> {
  protected get recipe(): BakeryRecipe {
    return this.ctx.recipe;
  }
  protected get pan(): Pan {
    return this.ctx.pan;
  }
}
