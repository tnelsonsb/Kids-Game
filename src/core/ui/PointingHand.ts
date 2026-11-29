import Phaser from 'phaser';
import { addArt, baseScale } from '../art';

/**
 * A friendly cartoon hand that SHOWS the child what to do (tap here, drag
 * this there). It disappears the moment the child touches the screen.
 *
 * The hand picture's fingertip is near its top-left, so the image origin is
 * set there: (x, y) is where the fingertip points.
 */
const FINGERTIP = { x: 0.3, y: 0.06 };

export class PointingHand {
  private hand: Phaser.GameObjects.Image;
  private ghost?: Phaser.GameObjects.Image;
  private chain?: Phaser.Tweens.TweenChain;

  constructor(private scene: Phaser.Scene) {
    this.hand = addArt(scene, 0, 0, 'ui.hand-pointer').setOrigin(FINGERTIP.x, FINGERTIP.y).setDepth(2000).setVisible(false);
  }

  /** Taps twice on a spot. */
  showTap(x: number, y: number): void {
    this.hide();
    const b = baseScale(this.hand);
    const press = { scaleX: b.x * 0.85, scaleY: b.y * 0.85, duration: 140, yoyo: true, ease: 'Sine.easeInOut' };
    this.hand.setPosition(x + 30, y + 40).setAlpha(0).setScale(b.x, b.y).setVisible(true);
    this.chain = this.scene.tweens.chain({
      targets: this.hand,
      tweens: [
        { x, y, alpha: 1, duration: 350, ease: 'Sine.easeOut' },
        { ...press, delay: 120 },
        { ...press, delay: 140 },
        { alpha: 0, duration: 300, delay: 300 },
      ],
      onComplete: () => this.hide(),
    });
  }

  /**
   * Presses on `from`, drags to `to`, lets go. If a texture key is given, a
   * see-through copy of the item travels with the finger.
   */
  showDrag(from: { x: number; y: number }, to: { x: number; y: number }, ghostKey?: string, repeats = 1): void {
    this.hide();
    const b = baseScale(this.hand);
    this.hand.setPosition(from.x + 30, from.y + 50).setAlpha(0).setScale(b.x, b.y).setVisible(true);
    if (ghostKey) {
      this.ghost = addArt(this.scene, from.x, from.y, ghostKey).setAlpha(0).setDepth(1999);
    }
    const ghost = this.ghost;
    const steps: Phaser.Types.Tweens.TweenBuilderConfig[] = [];
    for (let i = 0; i <= repeats; i++) {
      steps.push(
        { targets: this.hand, x: from.x, y: from.y, alpha: 1, scaleX: b.x, scaleY: b.y, duration: 380, ease: 'Sine.easeOut' },
        { targets: this.hand, scaleX: b.x * 0.85, scaleY: b.y * 0.85, duration: 160, ease: 'Sine.easeInOut' },
        {
          targets: this.hand,
          x: to.x,
          y: to.y,
          duration: 1000,
          ease: 'Sine.easeInOut',
          onStart: () => ghost?.setPosition(from.x, from.y - 40).setAlpha(0.6),
          onUpdate: () => ghost?.setPosition(this.hand.x, this.hand.y - 40),
        },
        { targets: this.hand, scaleX: b.x, scaleY: b.y, duration: 160, onStart: () => ghost?.setAlpha(0) },
        { targets: this.hand, alpha: 0, duration: 260, delay: 220 },
      );
    }
    this.chain = this.scene.tweens.chain({ tweens: steps, onComplete: () => this.hide() });
  }

  hide(): void {
    this.chain?.stop();
    this.chain = undefined;
    if (this.hand.active) this.scene.tweens.killTweensOf(this.hand);
    this.hand.setVisible(false);
    this.ghost?.destroy();
    this.ghost = undefined;
  }

  get visible(): boolean {
    return this.hand.visible;
  }
}
