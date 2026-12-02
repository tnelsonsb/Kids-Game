import { IngredientsStep } from '../../mixing/IngredientsStep';
import { StirStep } from '../../mixing/StirStep';
import type { IngredientsStepConfig, StirStepConfig } from '../types';
import type { StepContext } from './Step';

/** While the batter is being made in the bowl, the dish and its board stay hidden. */
function hideDish(ctx: StepContext): void {
  ctx.dish.setVisible(false);
  ctx.setBoardVisible(false);
}

/** INGREDIENTS (core/mixing) inside a cooking recipe: everything into the bowl. */
export class CookingIngredientsStep extends IngredientsStep<StepContext> {
  constructor(ctx: StepContext, cfg: IngredientsStepConfig) {
    super(ctx, cfg);
  }
  start(): void {
    hideDish(this.ctx);
    super.start();
  }
}

/** STIR (core/mixing) inside a cooking recipe: stir the batter smooth. */
export class CookingStirStep extends StirStep<StepContext> {
  constructor(ctx: StepContext, cfg: StirStepConfig) {
    super(ctx, cfg);
  }
  start(): void {
    hideDish(this.ctx);
    super.start();
  }
}
