import Phaser from 'phaser';
import { addArt, baseScale } from '../art';
import { breathe, popIn, stretch } from '../fx/juice';
import { sparkleBurst } from '../fx/particles';
import { DESIGN } from '../layout';

/**
 * The row of little step pictures along the top (dough, sauce, cheese...).
 * Shows where we are: the current one glows and breathes, finished ones get
 * a green tick. Teaches "steps happen in order" without any words.
 */
export class StepTracker {
  private icons: Phaser.GameObjects.Image[] = [];
  private pulse?: Phaser.Tweens.Tween;

  constructor(
    private scene: Phaser.Scene,
    iconKeys: string[],
    private checkKey: string,
    y = 70,
  ) {
    const gap = 112;
    const startX = DESIGN.cx - ((iconKeys.length - 1) * gap) / 2;
    iconKeys.forEach((key, i) => {
      const icon = addArt(scene, startX + i * gap, y, key).setDepth(700).setAlpha(0.45);
      const b = baseScale(icon);
      icon.setScale(b.x * 0.8, b.y * 0.8);
      this.icons.push(icon);
      icon.y -= 120;
      scene.tweens.add({ targets: icon, y, duration: 500, delay: 100 + i * 60, ease: 'Back.easeOut' });
    });
  }

  setCurrent(index: number): void {
    this.pulse?.stop();
    const icon = this.icons[index];
    if (!icon) return;
    const b = baseScale(icon);
    icon.setAlpha(1);
    this.scene.tweens.add({ targets: icon, scaleX: b.x, scaleY: b.y, duration: 300, ease: 'Back.easeOut' });
    this.scene.time.delayedCall(320, () => {
      if (this.icons[index] === icon) this.pulse = breathe(this.scene, icon, 0.1, 700);
    });
  }

  markDone(index: number): void {
    const icon = this.icons[index];
    if (!icon) return;
    this.pulse?.stop();
    this.pulse = undefined;
    this.scene.tweens.killTweensOf(icon);
    icon.setAlpha(1);
    const tick = addArt(this.scene, icon.x + 30, icon.y + 28, this.checkKey).setDepth(701);
    popIn(this.scene, tick, 0);
    stretch(this.scene, icon, 0.2);
    sparkleBurst(this.scene, icon.x, icon.y, 8);
  }
}
