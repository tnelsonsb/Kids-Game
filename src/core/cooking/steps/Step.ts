import type Phaser from 'phaser';
import type { Dish } from '../Dish';
import type { PointingHand } from '../../ui/PointingHand';
import type { IdleHinter } from '../../ui/IdleHinter';
import type { StepConfig } from '../types';

/** What the cooking scene gives each step to work with. */
export interface StepContext {
  scene: Phaser.Scene;
  dish: Dish;
  hand: PointingHand;
  hinter: IdleHinter;
  /** Show the board under the dish (prep steps) or hide it (oven, serving). */
  setBoardVisible(visible: boolean): void;
  /** Set what happens when the child is idle. `count` = 1, 2, 3... */
  setHint(fn: (count: number) => void): void;
  /** Where the dish normally sits during prep (stage coordinates). */
  dishHome(): { x: number; y: number };
  /** A shared bag for steps to pass things along (e.g. cut slices -> serving). */
  shared: { slices?: Phaser.GameObjects.Container[] };
  /** Call once when the step is finished. */
  complete(): void;
}

/**
 * One step of a recipe (stretch the dough, add sauce...).
 * The scene creates it, calls start(), and the step calls ctx.complete()
 * when the child has done enough. Then the scene calls destroy().
 */
export abstract class Step<C extends StepConfig = StepConfig> {
  private finished = false;
  private ending = false;
  private cleanups: Array<() => void> = [];

  constructor(
    protected ctx: StepContext,
    protected cfg: C,
  ) {}

  abstract start(): void;

  protected get scene(): Phaser.Scene {
    return this.ctx.scene;
  }

  protected get dish(): Dish {
    return this.ctx.dish;
  }

  /** Listen to scene input; automatically removed when the step ends. */
  protected onInput(event: string, fn: (...args: any[]) => void): void {
    this.scene.input.on(event, fn);
    this.cleanups.push(() => this.scene.input.off(event, fn));
  }

  /** Register any extra cleanup. */
  protected onCleanup(fn: () => void): void {
    this.cleanups.push(fn);
  }

  protected finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.ctx.complete();
  }

  /** True once the step has started wrapping up (celebrating) or is finished. */
  protected get isFinished(): boolean {
    return this.ending || this.finished;
  }

  /**
   * Call at the moment the child has done enough, before the celebration.
   * Returns false if the step was already ending (so it only happens once).
   */
  protected beginEnding(): boolean {
    if (this.ending || this.finished) return false;
    this.ending = true;
    return true;
  }

  /** Stage position of a pointer (accounts for the camera zoom). */
  protected stagePoint(pointer: Phaser.Input.Pointer): { x: number; y: number } {
    const p = pointer.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
    return { x: p.x, y: p.y };
  }

  destroy(): void {
    for (const fn of this.cleanups.splice(0)) fn();
  }
}
