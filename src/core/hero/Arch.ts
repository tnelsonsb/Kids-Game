import Phaser from 'phaser';
import { addArt } from '../art';
import type { ArchSpec, Point } from './types';

/** Each stripe is this much smaller than the one outside it (so they fit into each other without a gap). */
const NEXT = 0.9;
/** The picture of one stripe: how wide it is, and from its middle to the middle of the stripe (stage px at size 1). */
const PIC = { w: 1000, r: 470 };
const EMPTY = 0xd3deee;

/** THE RAINBOW that is painted stripe by stripe: one white picture in six sizes, an empty one and a colored one on top. */
export class Arch {
  private empty: Phaser.GameObjects.Image[] = [];
  private full: Phaser.GameObjects.Image[] = [];
  private feet: Phaser.GameObjects.Image[] = [];

  constructor(
    private scene: Phaser.Scene,
    private a: ArchSpec,
    colors: number[],
  ) {
    colors.forEach((color, i) => {
      const make = (depth: number, tint: number) => {
        const img = addArt(scene, a.x, a.y, a.key).setOrigin(0.5, 1).setDepth(depth + i * 0.1).setTint(tint);
        const k = this.radius(i) / PIC.r;
        return img.setScale(img.scaleX * k, img.scaleY * k);
      };
      this.empty.push(make(10, EMPTY));
      this.full.push(make(12, color).setVisible(false));
    });
    for (const s of [-1, 1]) this.feet.push(addArt(scene, a.x + s * this.radius(1.6), a.y + 6, a.foot).setDepth(16));
  }

  radius(i: number): number {
    return this.a.radius * NEXT ** i;
  }
  /** The spot on stripe i, from the left foot (0) to the right one (1). */
  point(i: number, t: number): Point {
    const r = this.radius(i);
    return { x: this.a.x - r * Math.cos(Math.PI * t), y: this.a.y - r * Math.sin(Math.PI * t) };
  }
  /** The empty stripe blinks: this one is next. */
  next(i?: number): void {
    this.empty.forEach((img, n) => {
      this.scene.tweens.killTweensOf(img);
      img.setAlpha(1);
      if (n === i) this.scene.tweens.add({ targets: img, alpha: 0.25, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }
  /** Painted from the left up to here (stage x). */
  paint(i: number, x: number): void {
    const img = this.full[i];
    const wide = (PIC.w * this.radius(i)) / PIC.r;
    const part = Phaser.Math.Clamp((x - (this.a.x - wide / 2)) / wide, 0, 1);
    img.setVisible(part > 0.005).setCrop(0, 0, img.frame.width * part, img.frame.height);
  }
  /** All of it. */
  fill(i: number): void {
    this.full[i].setVisible(true).setCrop();
  }
  hits(p: Point): boolean {
    const d = Phaser.Math.Distance.Between(p.x, p.y, this.a.x, this.a.y);
    return p.y < this.a.y + 60 && d < this.a.radius + 70 && d > this.radius(6) - 60;
  }
}
