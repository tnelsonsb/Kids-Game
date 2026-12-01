import type Phaser from 'phaser';
import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { DrinkRecipe, Fruit } from '../types';
import type { Vessel } from '../Vessel';

/** What every drink step gets: the recipe, the blender jar, the glass and the fruits so far. */
export interface DrinkContext extends GameStepContext {
  recipe: DrinkRecipe;
  jar: Vessel;
  glass: Vessel;
  /** The blender base + button (moved/faded by steps). */
  base: Phaser.GameObjects.Image;
  button: Phaser.GameObjects.Image;
  /** Fruits put in the blender (decides the color). */
  fruits: Fruit[];
}

export abstract class DrinkStep extends GameStep<DrinkContext> {
  protected get recipe(): DrinkRecipe {
    return this.ctx.recipe;
  }
}
