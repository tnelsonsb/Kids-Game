import type Phaser from 'phaser';
import { PuppetChef } from './PuppetChef';

/** What the chef can do (scenes only use these, so the chef can be swapped for a new one). */
export interface Chef {
  readonly container: Phaser.GameObjects.Container;
  setDepth(d: number): this;
  hitTest(x: number, y: number): boolean;
  cheer(): void;
  wave(): void;
  surprised(): void;
  tickle(): void;
  sleep(): void;
}

/**
 * Makes the chef (the shaded puppet chef, see PuppetChef.ts).
 * (x, y) is roughly his tummy; his feet are 170 * scale below.
 */
export function createChef(scene: Phaser.Scene, x: number, y: number, scale: number): Chef {
  return new PuppetChef(scene, x, y, scale);
}
