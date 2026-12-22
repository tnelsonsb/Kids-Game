import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import type { Buildable } from '../decorate/types';
import { groundShadow } from '../three/groundShadow';
import { layerFor, type Trail } from '../three/mode';
import { Lights } from './Lights';
import type { Point } from './types';

/**
 * Where the tree's branches are, as parts of the picture's height (the drawing is 520 x 640:
 * the top tip at 40, the lowest branches at 560, 260 px either side of the middle there).
 */
const SHAPE = { top: 1 - 40 / 640, bottom: 90 / 640, half: 260 / 640, tip: 24 / 640 };

/**
 * THE CHRISTMAS TREE: a container whose (0, 0) is the bottom of the trunk, so it tips over
 * and stands up around its trunk. Lights, ornaments and the star go inside it and move with
 * it. It's a Buildable, so the shared "stick things on" step can decorate it.
 */
export class DecoTree implements Buildable {
  readonly container: Phaser.GameObjects.Container;
  readonly image: Phaser.GameObjects.Image;
  /** Its lights (they live inside the tree). */
  readonly lights: Lights;
  /** The wire the lights hang on (under the bulbs); in 3D a real one. */
  private wire: Phaser.GameObjects.Graphics;
  private wire3d?: Trail;
  color = 0xffffff;
  painted = false;

  constructor(
    private scene: Phaser.Scene,
    key: string,
    x: number,
    y: number,
    scale: number,
    bulb: string,
    colors: number[],
    depth = 100,
  ) {
    this.image = addArt(scene, 0, 0, key).setOrigin(0.5, 1);
    this.wire = scene.add.graphics();
    this.container = scene.add.container(x, y, [this.image, this.wire]).setDepth(depth).setScale(scale);
    setBaseScale(this.container, scale);
    this.lights = new Lights(scene, bulb, colors, this.container);
    this.wire3d = layerFor(scene)?.makeTrail(scene, 'wire');
    if (this.wire3d) this.container.add(this.wire3d.container);
    // (In 3D: its shadow, only while it stands.)
    groundShadow(scene, this.container, { width: 420, height: 90, feet: 0 }, () => (Math.abs(this.container.angle) < 2 ? undefined : null));
  }

  /** A piece of wire from one light to the next (own units), drooping a little between them. */
  string(from: Point, to: Point): void {
    const k = 1 / Math.abs(this.container.scaleX);
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2 + 14 * k;
    const pts = [from];
    for (let t = 0.25; t <= 1.001; t += 0.25) {
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      pts.push({ x: a * from.x + b * mx + c * to.x, y: a * from.y + b * my + c * to.y });
    }
    if (this.wire3d) {
      this.wire3d.lift();
      pts.forEach((p) => this.wire3d!.draw(p.x, p.y, 3 * k));
      return;
    }
    const w = this.wire;
    w.lineStyle(5 * k, 0x2b4a2b, 1);
    w.beginPath();
    w.moveTo(from.x, from.y);
    pts.slice(1).forEach((p) => w.lineTo(p.x, p.y));
    w.strokePath();
  }

  /** The picture's height in the tree's own units. */
  get height(): number {
    return this.image.displayHeight;
  }

  /** The top of the branches (own units, y is negative = up). */
  get topY(): number {
    return -this.height * SHAPE.top;
  }

  /** The lowest branches (own units). */
  get bottomY(): number {
    return -this.height * SHAPE.bottom;
  }

  /** How far the branches reach either side at height `y` (own units). */
  halfWidthAt(y: number): number {
    const t = Phaser.Math.Clamp((y - this.topY) / (this.bottomY - this.topY), 0, 1);
    const H = this.height;
    return H * SHAPE.tip + t * H * (SHAPE.half - SHAPE.tip);
  }

  get middle(): Point {
    return this.toWorld(0, (this.topY + this.bottomY) / 2);
  }

  /** The very top, on the stage (where the star goes). */
  get top(): Point {
    return this.toWorld(0, this.topY);
  }

  /** Is this stage point on the branches? (`pad` in stage px makes it more generous.) */
  hits(x: number, y: number, pad = 0): boolean {
    const l = this.toLocal(x, y);
    const p = pad / Math.abs(this.container.scaleX);
    if (l.y < this.topY - p || l.y > this.bottomY + p) return false;
    return Math.abs(l.x) <= this.halfWidthAt(l.y) + p;
  }

  /** The tree keeps its green. */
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
    const p = this.container.getWorldTransformMatrix().applyInverse(x, y);
    return { x: p.x, y: p.y };
  }

  toWorld(x: number, y: number): Point {
    const m = this.container.getWorldTransformMatrix();
    return { x: m.getX(x, y), y: m.getY(x, y) };
  }

  destroy(): void {
    this.lights.destroy();
    this.container.destroy();
  }
}
