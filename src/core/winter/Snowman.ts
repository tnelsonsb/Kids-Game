import type Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import type { Buildable } from '../decorate/types';
import { groundShadow } from '../three/groundShadow';
import { setToy } from '../three/Model3D';
import type { Point } from './types';

/** How much each snowball sinks into the one below (part of its own size). */
const SINK = 0.16;

/** In 3D: a snowball is a real ball; the things stuck on go in front of it. */
export const SNOW_3D = { yaw: 0, pitch: 0, side: 0, seat: 0, front: 1.6, whole: true };

/**
 * THE SNOWMAN: a stack of snowballs in a container whose (0, 0) is the bottom of the
 * snowman. Rolled snowballs are added one by one (each lands on top of the last); then it's
 * a Buildable, so the shared "stick things on" step dresses it (eyes, nose, hat, scarf...).
 */
export class Snowman implements Buildable {
  readonly container: Phaser.GameObjects.Container;
  readonly balls: Array<{ img: Phaser.GameObjects.Image; r: number; y: number }> = [];
  color = 0xffffff;
  painted = false;

  constructor(
    private scene: Phaser.Scene,
    readonly base: Point,
    depth = 100,
  ) {
    this.container = scene.add.container(base.x, base.y).setDepth(depth);
    setBaseScale(this.container, 1);
    setToy(this.container, SNOW_3D);
  }

  /** Where the next snowball of size `size` (stage px across) sits, on the stage. */
  nextSpot(size: number): Point {
    const r = size / 2;
    const top = this.balls.length ? this.balls[this.balls.length - 1].y - this.balls[this.balls.length - 1].r : 0;
    const y = top - r + (this.balls.length ? r * SINK * 2 : 0);
    return { x: this.base.x, y: this.base.y + y };
  }

  /** A rolled snowball joins the stack (it should already be at its nextSpot()). */
  addBall(img: Phaser.GameObjects.Image, size: number): void {
    if (!this.balls.length) groundShadow(this.scene, this.container, { width: size * 1.15, height: 80, feet: 0 }, () => this.base.y);
    const spot = this.nextSpot(size);
    const local = { x: 0, y: spot.y - this.base.y };
    this.container.add(img);
    img.setPosition(local.x, local.y).setAngle(img.angle % 360);
    setBaseScale(img, img.scaleX, img.scaleY);
    this.balls.push({ img, r: size / 2, y: local.y });
  }

  /** The middle snowball (or the top one so far), on the stage. */
  get middle(): Point {
    const b = this.balls[Math.min(1, this.balls.length - 1)];
    return b ? { x: this.base.x, y: this.base.y + b.y } : this.base;
  }

  /** The top of the head, on the stage. */
  get top(): Point {
    const b = this.balls[this.balls.length - 1];
    return b ? { x: this.base.x, y: this.base.y + b.y - b.r } : this.base;
  }

  hits(x: number, y: number, pad = 0): boolean {
    const l = this.toLocal(x, y);
    return this.balls.some((b) => Math.hypot(l.x, l.y - b.y) <= b.r + pad);
  }

  paint(color: number): void {
    this.color = color;
  }

  stick(key: string, x: number, y: number, scale: number, angle = 0): Phaser.GameObjects.Image {
    const img = addArt(this.scene, x, y, key);
    const s = img.scaleX * scale;
    img.setScale(s).setAngle(angle);
    setBaseScale(img, s);
    this.container.add(img);
    return img;
  }

  toLocal(x: number, y: number): Point {
    const c = this.container;
    return { x: (x - c.x) / c.scaleX, y: (y - c.y) / c.scaleY };
  }

  toWorld(x: number, y: number): Point {
    const c = this.container;
    return { x: c.x + x * c.scaleX, y: c.y + y * c.scaleY };
  }

  /** A happy wiggle and hop (the snowman is alive!). */
  wiggle(): void {
    const c = this.container;
    const b = baseScale(c);
    this.scene.tweens.killTweensOf(c);
    c.setPosition(this.base.x, this.base.y).setAngle(0).setScale(b.x, b.y);
    this.scene.tweens.add({ targets: c, y: this.base.y - 60, scaleY: b.y * 1.06, duration: 180, yoyo: true, ease: 'Quad.easeOut' });
    this.scene.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => c.setAngle(0) });
  }
}
