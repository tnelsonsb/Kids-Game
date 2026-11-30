import type Phaser from 'phaser';
import type { Chef } from '../ui/Chef';
import type { PointingHand } from '../ui/PointingHand';
import type { Pan } from './Pan';
import type { BakeryRecipe } from './types';

/** What the bakery scene gives each step. */
export interface BakeryContext {
  scene: Phaser.Scene;
  recipe: BakeryRecipe;
  pan: Pan;
  hand: PointingHand;
  chef?: Chef;
  /** What happens when the child is idle. `count` = 1, 2, 3... */
  setHint(fn: ((count: number) => void) | undefined): void;
  /** Call once when the step is finished. */
  complete(): void;
}

/** One step of a bakery recipe (mix, pour, bake...). Same rules as the cooking steps. */
export abstract class BakeryStep {
  private finished = false;
  private ending = false;
  private cleanups: Array<() => void> = [];

  constructor(protected ctx: BakeryContext) {}

  abstract start(): void;

  protected get scene(): Phaser.Scene {
    return this.ctx.scene;
  }
  protected get recipe(): BakeryRecipe {
    return this.ctx.recipe;
  }
  protected get pan(): Pan {
    return this.ctx.pan;
  }

  /** Listen to scene input; removed automatically when the step ends. */
  protected onInput(event: string, fn: (...args: any[]) => void): void {
    this.scene.input.on(event, fn);
    this.cleanups.push(() => this.scene.input.off(event, fn));
  }

  protected onCleanup(fn: () => void): void {
    this.cleanups.push(fn);
  }

  /** Call when the child has done enough, before celebrating. False if already ending. */
  protected beginEnding(): boolean {
    if (this.ending || this.finished) return false;
    this.ending = true;
    return true;
  }

  protected get isEnding(): boolean {
    return this.ending || this.finished;
  }

  protected finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.ctx.complete();
  }

  protected stagePoint(pointer: Phaser.Input.Pointer): { x: number; y: number } {
    const p = pointer.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
    return { x: p.x, y: p.y };
  }

  destroy(): void {
    for (const fn of this.cleanups.splice(0)) fn();
  }
}
