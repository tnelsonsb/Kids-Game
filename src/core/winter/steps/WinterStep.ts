import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { WinterRecipe } from '../types';
import type { Winter } from '../Winter';

/** What every winter step gets: the game's recipe and the winter scene's things. */
export interface WinterContext extends GameStepContext {
  recipe: WinterRecipe;
  winter: Winter;
}

export abstract class WinterStep<Cfg> extends GameStep<WinterContext> {
  constructor(
    ctx: WinterContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }

  protected get winter(): Winter {
    return this.ctx.winter;
  }
}
