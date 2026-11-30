import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStepContext } from '../scenes/GameStep';
import type { BakeryContext, BakeryStep } from './BakeryStep';
import { BakeryServeStep, FrostStep, SprinkleStep, TreatsStep } from './decorateSteps';
import { Pan } from './Pan';
import { BakeStep, MixStep, PourStep } from './prepSteps';
import type { BakeryRecipe } from './types';

/** The steps, in order. */
const STEPS: Array<new (ctx: BakeryContext) => BakeryStep> = [MixStep, PourStep, BakeStep, FrostStep, SprinkleStep, TreatsStep, BakeryServeStep];

/**
 * THE BAKERY ENGINE: plays a BakeryRecipe (several treats made together in a pan):
 * mix, pour, bake, decorate each one, serve. The shared ActivityScene does the
 * tracker, chef, hints and sticker; this adds the pan and the bakery steps.
 *
 * An activity is just: `class CupcakeScene extends BakeryScene { constructor() { super(CUPCAKE) } }`
 */
export abstract class BakeryScene extends ActivityScene<BakeryContext> {
  private pan!: Pan;

  constructor(protected recipe: BakeryRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.pan = new Pan(this, this.recipe.pan, `bakery.${this.recipe.id}`);
    this.pan.container.setVisible(false);
  }

  protected steps(): StepInfo[] {
    const r = this.recipe;
    const i = r.icons;
    return [
      { icon: i.mix },
      { icon: i.pour },
      { icon: i.bake, backdrop: r.bake.backdrop, music: r.bake.music },
      { icon: i.frost },
      { icon: i.sprinkles },
      { icon: i.treats },
      { icon: i.serve, backdrop: r.serve.backdrop },
    ];
  }

  protected makeStep(i: number, base: GameStepContext): BakeryStep {
    return new STEPS[i]({ ...base, recipe: this.recipe, pan: this.pan });
  }
}
