import Phaser from 'phaser';
import { addArt } from '../art';
import { bob, breathe, popIn } from '../fx/juice';
import { DESIGN } from '../layout';

/**
 * The big green "I'm done" check button, bottom middle. It breathes and bobs to say
 * "tap me", with a generous round hit area. Used whenever a child decides when a
 * step is finished (toppings, sprinkles, decorations...).
 */
export function doneButton(scene: Phaser.Scene, onTap: () => void): Phaser.GameObjects.Image {
  const btn = addArt(scene, DESIGN.cx, 1090, 'ui.done-button').setDepth(600);
  popIn(scene, btn, 300);
  scene.time.delayedCall(800, () => {
    if (!btn.active) return;
    breathe(scene, btn, 0.07, 700);
    bob(scene, btn, 10, 1100);
  });
  btn.setInteractive({
    hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.35),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
  });
  btn.on('pointerup', onTap);
  return btn;
}
