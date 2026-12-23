import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { City } from './City';
import { ArriveStep } from './steps/ArriveStep';
import { BagsStep } from './steps/BagsStep';
import { BoardStep } from './steps/BoardStep';
import type { CityContext } from './steps/CityStep';
import { CollectStep } from './steps/CollectStep';
import { CrushStep } from './steps/CrushStep';
import { FlyStep } from './steps/FlyStep';
import { HitchStep } from './steps/HitchStep';
import { LadderStep } from './steps/LadderStep';
import { LandStep } from './steps/LandStep';
import { ReadyStep } from './steps/ReadyStep';
import { RideStep } from './steps/RideStep';
import { SirenStep } from './steps/SirenStep';
import { SortStep } from './steps/SortStep';
import { SprayStep } from './steps/SprayStep';
import { StairsStep } from './steps/StairsStep';
import { TakeOffStep } from './steps/TakeOffStep';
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
  hitch: (ctx, cfg) => new HitchStep(ctx, cfg),
  board: (ctx, cfg) => new BoardStep(ctx, cfg),
  ride: (ctx, cfg) => new RideStep(ctx, cfg),
  arrive: (ctx, cfg) => new ArriveStep(ctx, cfg),
  bags: (ctx, cfg) => new BagsStep(ctx, cfg),
  stairs: (ctx, cfg) => new StairsStep(ctx, cfg),
  takeoff: (ctx, cfg) => new TakeOffStep(ctx, cfg),
  fly: (ctx, cfg) => new FlyStep(ctx, cfg),
  land: (ctx, cfg) => new LandStep(ctx, cfg),
};

/**
 * THE CITY ENGINE: plays any CityRecipe (the garbage truck, fire rescue, the train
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
    if (this.recipe.train) this.city.rails; // (the rails are there from the start)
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
