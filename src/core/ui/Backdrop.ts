import Phaser from 'phaser';
import { addArt } from '../art';
import { DESIGN, RENDER_SCALE } from '../layout';

/**
 * The kitchen background plus slowly drifting soft light "bubbles", so the
 * screen is never completely still. It is drawn larger than the stage so
 * wider iPads never see an edge.
 */
export function addBackdrop(scene: Phaser.Scene, key = 'bg.kitchen', bubbles = 7): Phaser.GameObjects.Image {
  const bg = addArt(scene, DESIGN.cx, DESIGN.cy, key).setDepth(-100);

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
  return bg;
}

/** Cross-fades to a different background picture. Returns the new one. */
export function switchBackdrop(
  scene: Phaser.Scene,
  current: Phaser.GameObjects.Image,
  key: string,
  duration = 600,
): Phaser.GameObjects.Image {
  if (current.texture.key === key) return current;
  const next = addArt(scene, DESIGN.cx, DESIGN.cy, key).setDepth(-99).setAlpha(0);
  scene.tweens.add({
    targets: next,
    alpha: 1,
    duration,
    onComplete: () => {
      current.destroy();
      next.setDepth(-100);
    },
  });
  return next;
}

/**
 * Draws the part of a backdrop below `tableY` again, in front of whatever sits behind
 * the table (a customer), so they look seated at it. Fades in with the room.
 */
export function addTableFront(scene: Phaser.Scene, key: string, tableY: number, depth: number): Phaser.GameObjects.Image {
  const front = addArt(scene, DESIGN.cx, DESIGN.cy, key).setDepth(depth);
  const top = front.y - front.displayHeight / 2;
  const fy = ((tableY - top) / front.displayHeight) * front.frame.height;
  front.setCrop(0, fy, front.frame.width, front.frame.height - fy);
  front.setAlpha(0);
  scene.tweens.add({ targets: front, alpha: 1, duration: 500 });
  return front;
}
