import Phaser from 'phaser';
import { addArt } from '../art';
import { DESIGN, RENDER_SCALE } from '../layout';

/**
 * The kitchen background plus slowly drifting soft light "bubbles", so the
 * screen is never completely still. It is drawn larger than the stage so
 * wider iPads never see an edge.
 */
export function addBackdrop(scene: Phaser.Scene, key = 'bg.kitchen', bubbles = 7): void {
  addArt(scene, DESIGN.cx, DESIGN.cy, key).setDepth(-100);

  for (let i = 0; i < bubbles; i++) {
    const x = Phaser.Math.Between(-150, DESIGN.width + 150);
    const y = Phaser.Math.Between(60, 700);
    const size = Phaser.Math.FloatBetween(0.9, 2.6) / RENDER_SCALE;
    const dot = scene.add
      .image(x, y, 'fx.dot')
      .setScale(size)
      .setAlpha(Phaser.Math.FloatBetween(0.08, 0.18))
      .setDepth(-90);
    scene.tweens.add({
      targets: dot,
      x: x + Phaser.Math.Between(-120, 120),
      y: y + Phaser.Math.Between(-80, 80),
      duration: Phaser.Math.Between(6000, 11000),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
