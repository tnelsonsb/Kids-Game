import Phaser from 'phaser';

export interface IdleHinterOptions {
  /** First hint after this long without a touch. */
  firstDelayMs?: number;
  /** Then repeat this often while still idle. */
  repeatMs?: number;
  /** Show the hint. `count` = how many hints in a row (1, 2, 3...). */
  onHint: (count: number) => void;
  /** Hide the hint (called on any touch). */
  onCancel?: () => void;
}

/**
 * Watches for "nothing happening". If the child hasn't touched the screen for a
 * few seconds, it calls onHint (show the pointing hand + say a hint).
 * Any touch resets the clock and cancels a showing hint.
 */
export class IdleHinter {
  private idleMs = 0;
  private count = 0;
  private paused = false;
  private readonly first: number;
  private readonly repeat: number;

  constructor(
    private scene: Phaser.Scene,
    private opts: IdleHinterOptions,
  ) {
    this.first = opts.firstDelayMs ?? 5000;
    this.repeat = opts.repeatMs ?? 9000;
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.poke, this);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.tick, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  /** Reset the idle clock (also call this when the game itself does something big). */
  poke(): void {
    this.idleMs = 0;
    this.count = 0;
    this.opts.onCancel?.();
  }

  /** Stop hinting (e.g. during a celebration). */
  pause(): void {
    this.paused = true;
    this.opts.onCancel?.();
  }

  resume(): void {
    this.paused = false;
    this.idleMs = 0;
  }

  private tick(_time: number, delta: number): void {
    if (this.paused) return;
    this.idleMs += delta;
    const due = this.count === 0 ? this.first : this.repeat;
    if (this.idleMs >= due) {
      this.idleMs = 0;
      this.count++;
      this.opts.onHint(this.count);
    }
  }

  destroy(): void {
    this.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.poke, this);
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.tick, this);
  }
}
