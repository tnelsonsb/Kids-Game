import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { Farm } from './Farm';
import type { FarmContext } from './steps/FarmStep';
import { DeliverStep } from './steps/DeliverStep';
import { DigStep } from './steps/DigStep';
import { FeedStep } from './steps/FeedStep';
import { GrowStep } from './steps/GrowStep';
import { HatchStep } from './steps/HatchStep';
import { HuntStep } from './steps/HuntStep';
import { LoadStep } from './steps/LoadStep';
import { ParadeStep } from './steps/ParadeStep';
import { PickStep } from './steps/PickStep';
import { PlantStep } from './steps/PlantStep';
import { TillStep } from './steps/TillStep';
import { WaterStep } from './steps/WaterStep';
import type { FarmRecipe, FarmStepConfig } from './types';

/** The farm step library: a game's steps name one of these by `type`. */
const STEP_TYPES: { [T in FarmStepConfig['type']]: (ctx: FarmContext, cfg: Extract<FarmStepConfig, { type: T }>) => GameStep<FarmContext> } = {
  feed: (ctx, cfg) => new FeedStep(ctx, cfg),
  parade: (ctx, cfg) => new ParadeStep(ctx, cfg),
  dig: (ctx, cfg) => new DigStep(ctx, cfg),
  plant: (ctx, cfg) => new PlantStep(ctx, cfg),
  water: (ctx, cfg) => new WaterStep(ctx, cfg),
  grow: (ctx, cfg) => new GrowStep(ctx, cfg),
  pick: (ctx, cfg) => new PickStep(ctx, cfg),
  hunt: (ctx, cfg) => new HuntStep(ctx, cfg),
  hatch: (ctx, cfg) => new HatchStep(ctx, cfg),
  till: (ctx, cfg) => new TillStep(ctx, cfg),
  load: (ctx, cfg) => new LoadStep(ctx, cfg),
  deliver: (ctx, cfg) => new DeliverStep(ctx, cfg),
};

/**
 * THE FARM ENGINE: plays any FarmRecipe (feed the animals, the garden, the egg hunt,
 * tractor day). The shared ActivityScene does the tracker, hints, hold-to-quit and
 * the sticker; this adds the farmyard (Farm: Bear, the animals, the baskets) and runs the
 * recipe's steps.
 *
 * A game is just: `class FeedScene extends FarmScene { constructor() { super(FEED) } }`
 */
export abstract class FarmScene extends ActivityScene<FarmContext> {
  private farm!: Farm;

  constructor(protected recipe: FarmRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.farm = new Farm(this, this.recipe);
    // A garden game shows its bed from the start.
    if (this.recipe.garden) this.farm.garden;
    // A tractor game shows its field from the start.
    if (this.recipe.field) this.farm.field;
  }

  protected steps(): StepInfo[] {
    // A step's backdrop stays for the steps after it, until another step changes it.
    let backdrop: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      return { icon: s.icon, backdrop, music: s.music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<FarmContext> {
    const cfg = this.recipe.steps[i];
    const make = STEP_TYPES[cfg.type] as (ctx: FarmContext, cfg: FarmStepConfig) => GameStep<FarmContext>;
    return make({ ...base, recipe: this.recipe, farm: this.farm }, cfg);
  }
}
