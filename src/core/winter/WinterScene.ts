import { AccessoryStep } from '../decorate/AccessoryStep';
import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { BigTreeStep } from './steps/BigTreeStep';
import { ChooseStep } from './steps/ChooseStep';
import { HaulStep } from './steps/HaulStep';
import { HousesStep } from './steps/HousesStep';
import { LightsStep } from './steps/LightsStep';
import { PlayStep } from './steps/PlayStep';
import { RollStep } from './steps/RollStep';
import { SawStep } from './steps/SawStep';
import { ShowStep } from './steps/ShowStep';
import { SledStep } from './steps/SledStep';
import { StandStep } from './steps/StandStep';
import { StarStep } from './steps/StarStep';
import type { WinterContext } from './steps/WinterStep';
import type { WinterRecipe, WinterStepConfig } from './types';
import { Winter } from './Winter';

/** The winter step library: a game's steps name one of these by `type`. */
const STEP_TYPES: { [T in WinterStepConfig['type']]: (ctx: WinterContext, cfg: Extract<WinterStepConfig, { type: T }>) => GameStep<WinterContext> } = {
  choose: (ctx, cfg) => new ChooseStep(ctx, cfg),
  saw: (ctx, cfg) => new SawStep(ctx, cfg),
  haul: (ctx, cfg) => new HaulStep(ctx, cfg),
  stand: (ctx, cfg) => new StandStep(ctx, cfg),
  lights: (ctx, cfg) => new LightsStep(ctx, cfg),
  decorate: (ctx, cfg) => new AccessoryStep(ctx, cfg.spec, cfg.target === 'tree' ? ctx.winter.tree : ctx.winter.snowman()),
  star: (ctx, cfg) => new StarStep(ctx, cfg),
  roll: (ctx, cfg) => new RollStep(ctx, cfg),
  play: (ctx, cfg) => new PlayStep(ctx, cfg),
  sled: (ctx, cfg) => new SledStep(ctx, cfg),
  houses: (ctx, cfg) => new HousesStep(ctx, cfg),
  bigtree: (ctx, cfg) => new BigTreeStep(ctx, cfg),
  show: (ctx, cfg) => new ShowStep(ctx, cfg),
};

/**
 * THE WINTER ENGINE: plays any WinterRecipe (Bear's Christmas tree, the snowman, sledding,
 * lights on the houses). The shared ActivityScene does the tracker, hints, hold-to-quit and
 * the sticker; this adds the winter things (Winter: Bear in his wool hat, the falling snow,
 * the tree, the snowman, the sled, the street) and runs the recipe's steps.
 *
 * A game is just: `class SnowmanScene extends WinterScene { constructor() { super(SNOWMAN) } }`
 */
export abstract class WinterScene extends ActivityScene<WinterContext> {
  private winter!: Winter;

  constructor(protected recipe: WinterRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.winter = new Winter(this, this.recipe);
  }

  protected steps(): StepInfo[] {
    // A step's backdrop stays for the steps after it, until another step changes it.
    let backdrop: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      return { icon: s.icon, backdrop, music: s.music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<WinterContext> {
    const cfg = this.recipe.steps[i];
    // Indoors (no snow) carries on to the later steps, like the backdrop.
    const indoors = this.recipe.steps.slice(0, i + 1).reduce((on, s) => s.indoors ?? on, false);
    this.winter.setSnow(!indoors);
    const make = STEP_TYPES[cfg.type] as (ctx: WinterContext, cfg: WinterStepConfig) => GameStep<WinterContext>;
    return make({ ...base, recipe: this.recipe, winter: this.winter }, cfg);
  }
}
