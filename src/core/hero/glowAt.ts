import type Phaser from 'phaser';
import { addGlow } from '../winter/Lights';

/** A soft light that breathes: "here!" Call the returned function to put it out. */
export function glowAt(scene: Phaser.Scene, x: number, y: number, size: number, depth: number): () => void {
  const g = addGlow(scene, x, y, size, 0xffe066).setDepth(depth).setAlpha(0.7);
  scene.tweens.add({ targets: g, alpha: 0.25, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return () => {
    scene.tweens.killTweensOf(g);
    g.destroy();
  };
}
