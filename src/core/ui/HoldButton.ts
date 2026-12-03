import Phaser from 'phaser';
import { app } from '../../app/context';
import { baseScale } from '../art';
import { breathe } from '../fx/juice';

/**
 * A BIG BUTTON TO PRESS AND HOLD (the blender, the dump truck's lift...). It keeps
 * count of how long it has been held in total; letting go just pauses, and even a
 * quick tap counts as a short push (`burstMs`), so tapping again and again works too.
 *
 * The step still owns the touches (so the hold-to-go-home button keeps working): it
 * calls press() / release() from its own pointer listeners and tick() every frame.
 */
export class HoldButton {
  private holding = false;
  private burstUntil = 0;
  private held = 0;

  constructor(
    private scene: Phaser.Scene,
    /** The button picture (optional: a hold can be on anything, like the cement pour). */
    readonly image: Phaser.GameObjects.Image | undefined,
    /** How long it must be held, in total, to be done (ms). */
    private needMs: number,
    private burstMs = 700,
  ) {
    if (image) breathe(scene, image, 0.1, 600);
  }

  /** True when a touch at this stage point is on the button (generous). */
  hits(pt: { x: number; y: number }, radius = 130): boolean {
    return !!this.image && Phaser.Math.Distance.Between(pt.x, pt.y, this.image.x, this.image.y) < radius;
  }

  press(): void {
    this.holding = true;
    this.burstUntil = this.scene.time.now + this.burstMs;
    app.haptics.play('medium');
    const b = this.image;
    if (b) {
      const bs = baseScale(b);
      this.scene.tweens.add({ targets: b, scaleX: bs.x * 1.1, scaleY: bs.y * 0.8, duration: 80, yoyo: true });
    }
  }

  release(): void {
    this.holding = false;
  }

  /** Call every frame. True while it's running (held, or a tap's short push). */
  tick(delta: number): boolean {
    const on = this.holding || this.scene.time.now < this.burstUntil;
    if (on) this.held += delta;
    return on;
  }

  /** How far along, 0..1. */
  get progress(): number {
    return Math.min(1, this.held / this.needMs);
  }

  /** Stop its animations and put the button back to its normal size. */
  reset(): void {
    const b = this.image;
    if (!b) return;
    this.scene.tweens.killTweensOf(b);
    b.setScale(baseScale(b).x, baseScale(b).y);
  }
}
