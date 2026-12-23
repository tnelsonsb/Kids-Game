import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { City } from '../City';
import type { CityRecipe } from '../types';

/** What every city step gets: the game's recipe and the city. */
export interface CityContext extends GameStepContext {
  recipe: CityRecipe;
  city: City;
}

export abstract class CityStep<Cfg> extends GameStep<CityContext> {
  constructor(
    ctx: CityContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }

  protected get city(): City {
    return this.ctx.city;
  }
}
