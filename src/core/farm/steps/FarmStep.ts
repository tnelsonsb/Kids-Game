import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { Farm } from '../Farm';
import type { FarmRecipe } from '../types';

/** What every farm step gets: the game's recipe and the farmyard. */
export interface FarmContext extends GameStepContext {
  recipe: FarmRecipe;
  farm: Farm;
}

export abstract class FarmStep<Cfg> extends GameStep<FarmContext> {
  constructor(
    ctx: FarmContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }

  protected get farm(): Farm {
    return this.ctx.farm;
  }
}
