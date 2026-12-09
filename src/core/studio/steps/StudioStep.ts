import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { Studio } from '../Studio';
import type { StudioRecipe } from '../types';

/** What every studio step gets: the game's recipe and the studio. */
export interface StudioContext extends GameStepContext {
  recipe: StudioRecipe;
  studio: Studio;
}

export abstract class StudioStep<Cfg> extends GameStep<StudioContext> {
  constructor(
    ctx: StudioContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }

  protected get studio(): Studio {
    return this.ctx.studio;
  }
}
