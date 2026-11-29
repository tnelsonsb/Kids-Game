import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { bob, breathe } from '../fx/juice';
import { sparkleBurst } from '../fx/particles';

/**
 * The big round "play" button. Breathes and bobs to invite a tap; squishes when
 * pressed. Fires on finger-UP (so a press-and-slide still counts, and audio
 * unlocks properly on iOS).
 */
export function createPlayButton(scene: Phaser.Scene, x: number, y: number, onPress: () => void): Phaser.GameObjects.Image {
  const btn = addArt(scene, x, y, 'ui.play-button');
  const b = baseScale(btn);
  const breathing = breathe(scene, btn, 0.06, 800);
  bob(scene, btn, 14, 1300);
  let pressed = false;
  let done = false;

  // Generous circle hit area: 30% bigger than the button.
  btn.setInteractive({
    hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.3),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
  });

  btn.on('pointerdown', () => {
    if (done) return;
    pressed = true;
    breathing.pause();
    scene.tweens.add({ targets: btn, scaleX: b.x * 1.12, scaleY: b.y * 0.86, duration: 90, ease: 'Sine.easeOut' });
    app.haptics.play('medium');
  });

  const release = () => {
    if (!pressed || done) return;
    pressed = false;
    done = true;
    app.audio.playSfx('pop');
    sparkleBurst(scene, btn.x, btn.y, 18);
    scene.tweens.add({
      targets: btn,
      scaleX: b.x * 1.25,
      scaleY: b.y * 1.25,
      duration: 260,
      ease: 'Back.easeOut',
      yoyo: true,
      onComplete: () => onPress(),
    });
  };
  btn.on('pointerup', release);
  // A finger that pressed and slid off the button still counts as a press.
  scene.input.on('pointerup', release);

  return btn;
}
