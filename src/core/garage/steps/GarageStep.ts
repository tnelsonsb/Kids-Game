import type Phaser from 'phaser';
import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { VehicleRecipe } from '../types';
import type { Vehicle } from '../Vehicle';

/** What every garage step gets: the recipe, the vehicle being built and the lift. */
export interface GarageContext extends GameStepContext {
  recipe: VehicleRecipe;
  vehicle: Vehicle;
  lift: Phaser.GameObjects.Image;
}

export abstract class GarageStep extends GameStep<GarageContext> {
  protected get recipe(): VehicleRecipe {
    return this.ctx.recipe;
  }
  protected get vehicle(): Vehicle {
    return this.ctx.vehicle;
  }
}
