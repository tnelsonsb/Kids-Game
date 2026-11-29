import Phaser from 'phaser';
import { app } from '../../app/context';
import { tapRipple } from '../fx/particles';

/**
 * "Every touch gets a response." A ripple appears wherever a finger lands.
 * If the touch didn't hit anything interactive, a soft tick sound plays too,
 * so even random taps feel acknowledged.
 */
export function installTapFeedback(scene: Phaser.Scene): void {
  scene.input.on(
    Phaser.Input.Events.POINTER_DOWN,
    (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      const p = pointer.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
      tapRipple(scene, p.x, p.y);
      if (over.length === 0) {
        app.audio.playSfx('tap', { pitch: 0.9 + Math.random() * 0.3 });
        app.haptics.play('light');
      }
    },
  );
}
