import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { City } from './City';
import type { CityContext } from './steps/CityStep';
import { CollectStep } from './steps/CollectStep';
import { CrushStep } from './steps/CrushStep';
import { LadderStep } from './steps/LadderStep';
import { ReadyStep } from './steps/ReadyStep';
import { SirenStep } from './steps/SirenStep';
import { SortStep } from './steps/SortStep';
import { SprayStep } from './steps/SprayStep';
import { TipStep } from './steps/TipStep';
import type { CityRecipe, CityStepConfig } from './types';

/** The city step library: a game's steps name one of these by `type`. */
const STEP_TYPES: { [T in CityStepConfig['type']]: (ctx: CityContext, cfg: Extract<CityStepConfig, { type: T }>) => GameStep<CityContext> } = {
  collect: (ctx, cfg) => new CollectStep(ctx, cfg),
  crush: (ctx, cfg) => new CrushStep(ctx, cfg),
  tip: (ctx, cfg) => new TipStep(ctx, cfg),
  sort: (ctx, cfg) => new SortStep(ctx, cfg),
  ready: (ctx, cfg) => new ReadyStep(ctx, cfg),
  siren: (ctx, cfg) => new SirenStep(ctx, cfg),
  ladder: (ctx, cfg) => new LadderStep(ctx, cfg),
  spray: (ctx, cfg) => new SprayStep(ctx, cfg),
};

/**
 * THE CITY ENGINE: plays any CityRecipe (the garbage truck, fire rescue; later the train
 * yard, the airport). The shared ActivityScene does the tracker, hints, hold-to-quit and
 * the sticker; this adds the city (Bear, his truck, the street) and runs the recipe's steps.
 *
 * A game is just: `class GarbageScene extends CityScene { constructor() { super(GARBAGE_TRUCK) } }`
 */
export abstract class CityScene extends ActivityScene<CityContext> {
  private city!: City;

  constructor(protected recipe: CityRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.city = new City(this, this.recipe);
    // A game that starts on the street shows it right away.
    if (this.recipe.street && this.recipe.steps[0].type === 'collect') this.city.street;
  }

  protected steps(): StepInfo[] {
    // A step's backdrop stays for the steps after it, until another step changes it.
    let backdrop: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      return { icon: s.icon, backdrop, music: s.music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<CityContext> {
    const cfg = this.recipe.steps[i];
    const make = STEP_TYPES[cfg.type] as (ctx: CityContext, cfg: CityStepConfig) => GameStep<CityContext>;
    return make({ ...base, recipe: this.recipe, city: this.city }, cfg);
  }
}
