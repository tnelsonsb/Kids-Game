import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { Site } from '../Site';
import type { JobRecipe } from '../types';

/** What every construction step gets: the job recipe and the building lot. */
export interface JobContext extends GameStepContext {
  recipe: JobRecipe;
  site: Site;
}

export abstract class ConstructionStep<Cfg> extends GameStep<JobContext> {
  constructor(
    ctx: JobContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }

  protected get site(): Site {
    return this.ctx.site;
  }
}
