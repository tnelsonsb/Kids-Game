import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { CoverageGrid } from '../cooking/CoverageGrid';
import { RENDER_SCALE as R } from '../layout';
import { type FoodPaint, layerFor } from '../three/mode';
import { AS_3D } from '../three/Model3D';
import type { BakeryRecipe } from './types';

type Layer = 'frost' | 'sprinkles';

/**
 * ONE CUPCAKE in the pan: a paper cup, raw batter (grows as it's poured), a baked
 * top (fades in in the oven), its own frosting and sprinkle paint layers, and its
 * own treats. Each one can be decorated differently.
 * Coordinates passed in are relative to the cupcake's center.
 */
export class Cupcake {
  readonly container: Phaser.GameObjects.Container;
  readonly pieces: Phaser.GameObjects.Container;
  readonly grids: Record<Layer, CoverageGrid>;
  /** 0 = empty cup ... 1 = full of batter. */
  fill = 0;
  frosted = false;
  /** The frosting color used last on this cupcake (for filling in the gaps). */
  frostColor = 0xffffff;
  private batter: Phaser.GameObjects.Image;
  private baked: Phaser.GameObjects.Image;
  /** (In 3D the sprinkles are painted by the 3D side, and the frosting is one real swirl that takes the color.) */
  private layers: Record<Layer, { tex?: Phaser.Textures.DynamicTexture; paint?: FoodPaint; img: Phaser.GameObjects.Image }>;
  /** Its width in the pan (px). */
  readonly size: number;

  constructor(
    private scene: Phaser.Scene,
    readonly index: number,
    x: number,
    y: number,
    cfg: BakeryRecipe['pan'],
    keyPrefix: string,
  ) {
    const cup = addArt(scene, 0, 0, cfg.cup);
    this.size = cup.displayWidth;
    this.batter = addArt(scene, 0, 0, cfg.batter).setVisible(false);
    this.baked = addArt(scene, 0, 0, cfg.baked).setAlpha(0);
    const px = Math.round(this.size * R);
    const layer3d = layerFor(scene);
    const layer = (id: Layer): { tex?: Phaser.Textures.DynamicTexture; paint?: FoodPaint; img: Phaser.GameObjects.Image } => {
      if (layer3d && id === 'frost') return { img: addArt(scene, 0, 0, cfg.baked).setData(AS_3D, cfg.frosting3d).setVisible(false) };
      if (layer3d) {
        const paint = layer3d.makePaint(scene, this.size);
        return { paint, img: paint.image };
      }
      const key = `${keyPrefix}.${id}.${index}`;
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const tex = scene.textures.addDynamicTexture(key, px, px)!;
      return { tex, img: scene.add.image(0, 0, key).setScale(1 / R) };
    };
    this.layers = { frost: layer('frost'), sprinkles: layer('sprinkles') };
    this.pieces = scene.add.container(0, 0);
    this.container = scene.add.container(x, y, [cup, this.batter, this.baked, this.layers.frost.img, this.layers.sprinkles.img, this.pieces]);
    setBaseScale(this.container, 1);
    this.grids = { frost: new CoverageGrid(cfg.innerRadius, 18), sprinkles: new CoverageGrid(cfg.innerRadius, 18) };
  }

  setFill(p: number): void {
    this.fill = p;
    this.batter.setVisible(p > 0);
    const b = this.batter.getData('baseScaleX') as number;
    this.batter.setScale(b * (0.25 + 0.75 * p));
  }

  get bakedImage(): Phaser.GameObjects.Image {
    return this.baked;
  }

  /** Stamp a brush picture onto one of this cupcake's paint layers (local coords). */
  stamp(layer: Layer, key: string, x: number, y: number, opts: { tint?: number; angle?: number; scale?: number } = {}): void {
    const half = this.size / 2;
    const l = this.layers[layer];
    if (l.paint) return l.paint.stamp(key, x, y, opts);
    if (!l.tex) {
      l.img.setTint(opts.tint ?? 0xffffff).setVisible(true);
      return;
    }
    l.tex.stamp(key, undefined, (half + x) * R, (half + y) * R, {
      angle: opts.angle ?? 0,
      scale: opts.scale ?? 1,
      tint: opts.tint ?? 0xffffff,
    });
  }

  /** Wipe one paint layer clean (a new frosting color replaces the old one). */
  clearLayer(layer: Layer): void {
    this.layers[layer].tex?.clear();
  }

  commit(layer: Layer): void {
    this.layers[layer].paint?.commit();
    this.layers[layer].tex?.render();
  }

  /** Bakes the whole cupcake into one picture (for serving). */
  flatten(key: string): void {
    const px = Math.round(this.size * R);
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    const tex = this.scene.textures.addDynamicTexture(key, px, px)!;
    const layer3d = layerFor(this.scene);
    if (layer3d) return layer3d.snapshot(key, this.container, this.size);
    const c = px / 2;
    for (const obj of this.container.list) {
      if (obj === this.pieces) continue;
      const o = obj as Phaser.GameObjects.Image;
      if (!o.visible || o.alpha <= 0) continue;
      tex.stamp(o.texture.key, undefined, c + o.x * R, c + o.y * R, { scaleX: o.scaleX * R, scaleY: o.scaleY * R, alpha: o.alpha });
    }
    for (const p of this.pieces.list as Phaser.GameObjects.Image[]) {
      tex.stamp(p.texture.key, undefined, c + p.x * R, c + p.y * R, { angle: p.angle, scaleX: p.scaleX * R, scaleY: p.scaleY * R });
    }
    tex.render();
  }
}

/**
 * THE PAN: holds the cupcakes. It moves around (to the oven and back) and every
 * cupcake moves with it.
 */
export class Pan {
  readonly container: Phaser.GameObjects.Container;
  readonly cupcakes: Cupcake[];

  constructor(
    scene: Phaser.Scene,
    readonly cfg: BakeryRecipe['pan'],
    keyPrefix: string,
  ) {
    const img = addArt(scene, 0, 0, cfg.key);
    this.cupcakes = cfg.cups.map((c, i) => new Cupcake(scene, i, c.x, c.y, cfg, keyPrefix));
    this.container = scene.add.container(cfg.x, cfg.y, [img, ...this.cupcakes.map((c) => c.container)]).setDepth(100);
    setBaseScale(this.container, 1);
  }

  get x(): number {
    return this.container.x;
  }
  get y(): number {
    return this.container.y;
  }
  get scale(): number {
    return this.container.scaleX;
  }

  /** Where a cupcake's center is on the stage. */
  worldOf(c: Cupcake): { x: number; y: number } {
    return { x: this.x + c.container.x * this.scale, y: this.y + c.container.y * this.scale };
  }

  /** A stage point in a cupcake's own coordinates. */
  toLocal(c: Cupcake, x: number, y: number): { x: number; y: number } {
    const w = this.worldOf(c);
    return { x: (x - w.x) / this.scale, y: (y - w.y) / this.scale };
  }

  /** The cupcake under a stage point (with some slack around the cup), if any. */
  cupcakeAt(x: number, y: number, slack = 1.3): Cupcake | undefined {
    let best: Cupcake | undefined;
    let bestD = this.cfg.innerRadius * this.scale * slack;
    for (const c of this.cupcakes) {
      const w = this.worldOf(c);
      const d = Phaser.Math.Distance.Between(x, y, w.x, w.y);
      if (d < bestD) {
        best = c;
        bestD = d;
      }
    }
    return best;
  }
}
