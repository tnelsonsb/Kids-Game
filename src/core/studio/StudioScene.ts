import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { AliveStep } from './steps/AliveStep';
import { ColorStep } from './steps/ColorStep';
import { DrawStep } from './steps/DrawStep';
import { ScratchStep } from './steps/ScratchStep';
import { ShowStep } from './steps/ShowStep';
import type { StudioContext } from './steps/StudioStep';
import { Studio } from './Studio';
import type { StudioRecipe, StudioStepConfig } from './types';

/** The studio step library: a game's steps name one of these by `type`. */
const STEP_TYPES: { [T in StudioStepConfig['type']]: (ctx: StudioContext, cfg: Extract<StudioStepConfig, { type: T }>) => GameStep<StudioContext> } = {
  draw: (ctx, cfg) => new DrawStep(ctx, cfg),
  show: (ctx, cfg) => new ShowStep(ctx, cfg),
  color: (ctx, cfg) => new ColorStep(ctx, cfg),
  alive: (ctx, cfg) => new AliveStep(ctx, cfg),
  scratch: (ctx, cfg) => new ScratchStep(ctx, cfg),
};

/**
 * THE ART STUDIO ENGINE: plays any StudioRecipe (free drawing, coloring pages, magic
 * drawings, scratch pictures). The shared ActivityScene does the tracker, hints,
 * hold-to-quit and the sticker; this adds the studio (Bear, the paper, the colors) and
 * runs the recipe's steps.
 */
export abstract class StudioScene extends ActivityScene<StudioContext> {
  private studio!: Studio;

  constructor(protected recipe: StudioRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.studio = new Studio(this, this.recipe);
  }

  protected steps(): StepInfo[] {
    // A step's backdrop and music stay for the steps after it, until another step changes them.
    let backdrop: string | undefined;
    let music: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      music = s.music ?? music;
      return { icon: s.icon, backdrop, music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<StudioContext> {
    const cfg = this.recipe.steps[i];
    const make = STEP_TYPES[cfg.type] as (ctx: StudioContext, cfg: StudioStepConfig) => GameStep<StudioContext>;
    return make({ ...base, recipe: this.recipe, studio: this.studio }, cfg);
  }
}
