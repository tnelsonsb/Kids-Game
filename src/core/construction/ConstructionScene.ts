import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { Site } from './Site';
import type { JobContext } from './steps/ConstructionStep';
import { AccessoryStep } from '../decorate/AccessoryStep';
import { PaintStep } from '../decorate/PaintStep';
import { CraneStep } from './steps/CraneStep';
import { DigStep } from './steps/DigStep';
import { DumpStep } from './steps/DumpStep';
import { FillStep } from './steps/FillStep';
import { LoadStep } from './steps/LoadStep';
import { MixStep } from './steps/MixStep';
import { MoveInStep } from './steps/MoveInStep';
import { PlayStep } from './steps/PlayStep';
import { PourStep } from './steps/PourStep';
import { RollStep } from './steps/RollStep';
import { TrafficStep } from './steps/TrafficStep';
import type { JobRecipe, JobStepConfig } from './types';

/**
 * The step library: a job's steps name one of these by `type`. Painting and decorating
 * are the shared steps (core/decorate), working on the house.
 */
const STEP_TYPES: { [T in JobStepConfig['type']]: (ctx: JobContext, cfg: Extract<JobStepConfig, { type: T }>) => GameStep<JobContext> } = {
  dig: (ctx, cfg) => new DigStep(ctx, cfg),
  load: (ctx, cfg) => new LoadStep(ctx, cfg),
  dump: (ctx, cfg) => new DumpStep(ctx, cfg),
  mix: (ctx, cfg) => new MixStep(ctx, cfg),
  pour: (ctx, cfg) => new PourStep(ctx, cfg),
  crane: (ctx, cfg) => new CraneStep(ctx, cfg),
  paint: (ctx, cfg) => new PaintStep(ctx, cfg, ctx.site.house),
  decorate: (ctx, cfg) => new AccessoryStep(ctx, cfg, ctx.site.house),
  movein: (ctx, cfg) => new MoveInStep(ctx, cfg),
  play: (ctx, cfg) => new PlayStep(ctx, cfg),
  roll: (ctx, cfg) => new RollStep(ctx, cfg),
  fill: (ctx, cfg) => new FillStep(ctx, cfg),
  traffic: (ctx, cfg) => new TrafficStep(ctx, cfg),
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
    // A step's backdrop stays for the steps after it (the lot turns into a garden
    // after painting and stays that way), until another step changes it again.
    let backdrop: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      return { icon: s.icon, backdrop, music: s.music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<JobContext> {
    const cfg = this.recipe.steps[i];
    if (cfg.backdrop && i > 0) this.site.tidyUp(); // a new look for the lot: no dirt left about
    const make = STEP_TYPES[cfg.type] as (ctx: JobContext, cfg: JobStepConfig) => GameStep<JobContext>;
    return make({ ...base, recipe: this.recipe, site: this.site }, cfg);
  }
}
