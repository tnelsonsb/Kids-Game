import type Phaser from 'phaser';
import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { IdleHinter } from '../../ui/IdleHinter';
import type { Dish } from '../Dish';
import type { StepConfig } from '../types';

/** What the cooking scene gives each step to work with (on top of the shared basics). */
export interface StepContext extends GameStepContext {
  dish: Dish;
  hinter: IdleHinter;
  /** Show the board under the dish (prep steps) or hide it (oven, serving). */
  setBoardVisible(visible: boolean): void;
  /** Where the dish normally sits during prep (stage coordinates). */
  dishHome(): { x: number; y: number };
  /** A shared bag for steps to pass things along (e.g. cut slices -> serving). */
  shared: { slices?: Phaser.GameObjects.Container[] };
}

/**
 * One step of a cooking recipe (stretch the dough, add sauce...), driven by its
 * config. Same rules as every step (core/scenes/GameStep).
 */
export abstract class Step<C extends StepConfig = StepConfig> extends GameStep<StepContext> {
  constructor(
    ctx: StepContext,
    protected cfg: C,
  ) {
    super(ctx);
  }

  protected get dish(): Dish {
    return this.ctx.dish;
  }

  /** True once the step has started wrapping up (celebrating) or is finished. */
  protected get isFinished(): boolean {
    return this.isEnding;
  }
}
