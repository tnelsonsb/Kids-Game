import type Phaser from 'phaser';
import type { Chef } from '../ui/Chef';
import type { PointingHand } from '../ui/PointingHand';

/** What every step needs from its scene. Engines add their own things on top. */
export interface GameStepContext {
  scene: Phaser.Scene;
  hand: PointingHand;
  chef?: Chef;
  /** What happens when the child is idle. `count` = 1, 2, 3... */
  setHint(fn: ((count: number) => void) | undefined): void;
  /** Call once when the step is finished. */
  complete(): void;
  /** True for a touch the step should ignore (it's on the hold-to-go-home button). */
  ignoreTouch?(x: number, y: number): boolean;
}

/**
 * One step of an activity. The scene creates it, calls start(), and the step calls
 * finish() when the child has done enough (after celebrating). Input listeners and
 * cleanups registered here are removed automatically when the step ends.
 */
export abstract class GameStep<C extends GameStepContext = GameStepContext> {
  private finished = false;
  private ending = false;
  private cleanups: Array<() => void> = [];

  constructor(protected ctx: C) {}

  abstract start(): void;

  protected get scene(): Phaser.Scene {
    return this.ctx.scene;
  }

  protected onInput(event: string, fn: (...args: any[]) => void): void {
    // A press that starts on the home button belongs to it, not to the game.
    const handler =
      event === 'pointerdown'
        ? (p: Phaser.Input.Pointer, ...rest: unknown[]) => {
            const pt = this.stagePoint(p);
            if (!this.ctx.ignoreTouch?.(pt.x, pt.y)) fn(p, ...rest);
          }
        : fn;
    this.scene.input.on(event, handler);
    this.cleanups.push(() => this.scene.input.off(event, handler));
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
