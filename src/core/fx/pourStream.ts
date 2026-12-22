import type Phaser from 'phaser';
import { layerFor } from '../three/mode';

/** Something pouring straight down (milk, batter, a smoothie). */
export interface PourStream {
  /** It falls at `x`, from `y0` down to `y1` (stage px). */
  draw(x: number, y0: number, y1: number): void;
  destroy(): void;
}

/** In 3D the stream is a round, shiny one; in 2D a flat bar with an outline (`line` = how strong). */
export function pourStream(scene: Phaser.Scene, depth: number, color: number, width: number, line: number): PourStream {
  const trail = layerFor(scene)?.makeTrail(scene, 'pour', color);
  if (trail) {
    trail.container.setDepth(depth);
    return {
      draw: (x, y0, y1) => {
        trail.clear();
        trail.draw(x, y0, width / 2);
        trail.draw(x, Math.max(y0 + 10, y1), width / 2);
      },
      destroy: () => trail.destroy(),
    };
  }
  const g = scene.add.graphics().setDepth(depth);
  return {
    draw: (x, y0, y1) => {
      const h = Math.max(10, y1 - y0);
      g.clear().fillStyle(color, 1).lineStyle(4, 0x4a2c1d, line);
      g.fillRoundedRect(x - width / 2, y0, width, h, width / 2).strokeRoundedRect(x - width / 2, y0, width, h, width / 2);
    },
    destroy: () => g.destroy(),
  };
}
