import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import type { BakeryContext, BakeryStep } from './BakeryStep';
import { BakeryServeStep, FrostStep, SprinkleStep, TreatsStep } from './decorateSteps';
import { Pan } from './Pan';
import { BakeStep, PourStep } from './prepSteps';
import { IngredientsStep } from '../mixing/IngredientsStep';
import { StirStep } from '../mixing/StirStep';
import type { BakeryRecipe } from './types';

type MakeStep = (ctx: BakeryContext) => GameStep<BakeryContext>;

/** The steps after mixing, in order. */
const LATER: Array<new (ctx: BakeryContext) => BakeryStep> = [PourStep, BakeStep, FrostStep, SprinkleStep, TreatsStep, BakeryServeStep];

/**
 * THE BAKERY ENGINE: plays a BakeryRecipe (several treats made together in a pan):
 * (ingredients,) stir, pour, bake, decorate each one, serve. The shared ActivityScene does the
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

  /** Ingredients (if the recipe has them) → stir → the bakery's own steps. */
  private makers(): MakeStep[] {
    const m = this.recipe.mix;
    const first: MakeStep[] = [];
    if (m.ingredients) first.push((ctx) => new IngredientsStep(ctx, { at: m.at, bowl: m.bowl, ...m.ingredients! }));
    first.push((ctx) => new StirStep(ctx, m));
    return [...first, ...LATER.map((S) => (ctx: BakeryContext) => new S(ctx))];
  }

  protected steps(): StepInfo[] {
    const r = this.recipe;
    const i = r.icons;
    return [
      ...(r.mix.ingredients ? [{ icon: i.ingredients ?? i.mix }] : []),
      { icon: i.mix },
      { icon: i.pour },
      { icon: i.bake, backdrop: r.bake.backdrop, music: r.bake.music },
      { icon: i.frost },
      { icon: i.sprinkles },
      { icon: i.treats },
      { icon: i.serve, backdrop: r.serve.backdrop },
    ];
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<BakeryContext> {
    return this.makers()[i]({ ...base, recipe: this.recipe, pan: this.pan });
  }
}
