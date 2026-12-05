import Phaser from 'phaser';
import { addArt } from '../art';
import { DESIGN, RENDER_SCALE } from '../layout';

/**
 * The kitchen background plus slowly drifting soft light "bubbles", so the
 * screen is never completely still. It is drawn larger than the stage so
 * wider iPads never see an edge (phones also get mirrored sides: addWings).
 */
export function addBackdrop(scene: Phaser.Scene, key = 'bg.kitchen', bubbles = 7): Phaser.GameObjects.Image {
  const bg = addArt(scene, DESIGN.cx, DESIGN.cy, key).setDepth(-100);
  addWings(scene, bg);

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
  addWings(scene, next);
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
  addWings(scene, front, fy);
  scene.tweens.add({ targets: front, alpha: 1, duration: 500 });
  return front;
}

/**
 * PHONE SIDES: a background picture is 2000 wide, enough for every iPad, but an iPhone
 * held sideways shows about 2600. There a mirrored copy is added on each side, so the
 * picture simply carries on (mirroring makes the joins seamless). The copies follow the
 * picture's fade and depth and go when it goes. iPads skip this entirely.
 * `cropTop` = only the part below this line of the picture (for addTableFront).
 */
function addWings(scene: Phaser.Scene, main: Phaser.GameObjects.Image, cropTop = 0): void {
  const screenWidth = scene.scale.width / RENDER_SCALE; // in stage units
  if (screenWidth <= main.displayWidth + 4) return;
  const wings = [-1, 1].map((side) => {
    const w = scene.add
      .image(main.x + side * main.displayWidth, main.y, main.texture.key)
      .setScale(main.scaleX, main.scaleY)
      .setFlipX(true);
    if (cropTop > 0) w.setCrop(0, cropTop, w.frame.width, w.frame.height - cropTop);
    return w;
  });
  const follow = () => {
    for (const w of wings) w.setAlpha(main.alpha).setVisible(main.visible).setDepth(main.depth);
  };
  follow();
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  main.once(Phaser.GameObjects.Events.DESTROY, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow);
    wings.forEach((w) => w.destroy());
  });
}
