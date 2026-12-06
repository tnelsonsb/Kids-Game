import type Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { popIn, squash } from '../fx/juice';
import type { Point } from './types';

/** Depths: things dropped in go between the back and the front. */
const D = { back: 60, front: 66 };

/** The harvest basket's pictures and where it sits (recipe.harvest). */
export interface BasketSpec {
  back: string;
  front: string;
  at: Point;
}

/**
 * THE HARVEST BASKET in front of Bear: picked vegetables and found eggs fly into it and
 * settle in a little pile (between its back and front pictures, so they sit inside).
 */
export class Basket {
  readonly back: Phaser.GameObjects.Image;
  readonly front: Phaser.GameObjects.Image;
  private inside = 0;

  constructor(
    private scene: Phaser.Scene,
    private spec: BasketSpec,
  ) {
    this.back = addArt(scene, spec.at.x, spec.at.y - 30, spec.back).setDepth(D.back);
    this.front = addArt(scene, spec.at.x, spec.at.y, spec.front).setDepth(D.front);
    popIn(scene, this.back);
    popIn(scene, this.front);
  }

  get at(): Point {
    return this.spec.at;
  }

  /** How many things are in it. */
  get count(): number {
    return this.inside;
  }

  /** Something lands in the basket (shrinking to `size` of its size), then `done`. */
  drop(img: Phaser.GameObjects.Image, done?: () => void, size = 0.75): void {
    const i = this.inside++;
    const at = this.spec.at;
    const x = at.x - 90 + (i % 4) * 60 + (Math.floor(i / 4) % 2) * 30;
    const y = at.y - 50 - Math.min(3, Math.floor(i / 4)) * 22;
    const b = baseScale(img);
    img.setDepth(D.back + 1 + Math.min(i, 80) * 0.05);
    this.scene.tweens.add({
      targets: img,
      x,
      y,
      angle: -30 + (i % 4) * 20,
      scaleX: b.x * size,
      scaleY: b.y * size,
      duration: 650,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        setBaseScale(img, b.x * size, b.y * size);
        squash(this.scene, this.front, 0.12);
        done?.();
      },
    });
  }
}
