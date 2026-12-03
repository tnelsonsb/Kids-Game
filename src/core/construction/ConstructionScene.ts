import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { Site } from './Site';
import type { JobContext } from './steps/ConstructionStep';
import { DigStep } from './steps/DigStep';
import { DumpStep } from './steps/DumpStep';
import { LoadStep } from './steps/LoadStep';
import { MixStep } from './steps/MixStep';
import { PourStep } from './steps/PourStep';
import type { JobRecipe, JobStepConfig } from './types';

/** The step library: a job's steps name one of these by `type`. */
const STEP_TYPES: Record<JobStepConfig['type'], new (ctx: JobContext, cfg: any) => GameStep<JobContext>> = {
  dig: DigStep,
  load: LoadStep,
  dump: DumpStep,
  mix: MixStep,
  pour: PourStep,
};

/**
 * THE CONSTRUCTION ENGINE: plays any JobRecipe (build Bear a house...). The child
 * USES the vehicles to do the job, on one building lot that changes as they work.
 * The shared ActivityScene does the tracker, hints, hold-to-quit and the sticker;
 * this adds the lot (Site) and runs the recipe's steps.
 *
 * A job is just: `class BearHouseScene extends ConstructionScene { constructor() { super(BEAR_HOUSE) } }`
 */
export abstract class ConstructionScene extends ActivityScene<JobContext> {
  private site!: Site;

  constructor(protected recipe: JobRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.site = new Site(this, this.recipe);
  }

  protected steps(): StepInfo[] {
    return this.recipe.steps.map((s) => ({ icon: s.icon, backdrop: s.backdrop, music: s.music }));
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<JobContext> {
    const cfg = this.recipe.steps[i];
    return new STEP_TYPES[cfg.type]({ ...base, recipe: this.recipe, site: this.site }, cfg);
  }
}
