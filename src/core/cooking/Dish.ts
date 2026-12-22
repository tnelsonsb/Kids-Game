import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { RENDER_SCALE } from '../layout';
import { type FoodPaint, layerFor } from '../three/mode';
import type { DishConfig } from './types';

const R = RENDER_SCALE;

export interface StampOptions {
  angle?: number;
  /** Size multiplier relative to the brush image's manifest size. */
  scale?: number;
  tint?: number;
  alpha?: number;
}

/**
 * The food being made (a pizza, a taco, a cupcake...), built in layers:
 *
 *   base       the dough/tortilla/cake, which can grow through stages
 *   layers     "paint" surfaces you can stamp onto (sauce, cheese)
 *   overlays   pictures that fade in later (melted cheese)
 *   pieces     things placed on top (toppings)
 *   tops       a lid over everything (the top slice of a sandwich)
 *
 * It's a Phaser Container, so the whole thing moves/scales as one.
 * Coordinates passed in are "dish-local": (0, 0) is the dish's center.
 */
export class Dish {
  readonly container: Phaser.GameObjects.Container;
  readonly pieces: Phaser.GameObjects.Container;
  private tops: Phaser.GameObjects.Container;
  private base: Phaser.GameObjects.Image;
  /** (In 3D a layer is painted by the 3D side instead: `paint`.) */
  private layers = new Map<string, { tex?: Phaser.Textures.DynamicTexture; paint?: FoodPaint; img: Phaser.GameObjects.Image; radius: number }>();
  private overlays = new Map<string, Phaser.GameObjects.Image>();
  private stage = -1;
  /** Full-size diameter (finished base), stage px. */
  readonly size: number;

  constructor(
    private scene: Phaser.Scene,
    private cfg: DishConfig,
    texturePrefix: string,
  ) {
    const last = cfg.baseStages[cfg.baseStages.length - 1];
    this.size = Math.max(last.width, last.height);
    this.container = scene.add.container(cfg.x, cfg.y).setDepth(100);
    setBaseScale(this.container, 1);

    this.base = scene.add.image(0, 0, cfg.baseStages[0].key);
    this.container.add(this.base);

    const px = Math.round(this.size * R);
    for (const layer of cfg.layers) {
      const paint = layerFor(scene)?.makePaint(scene, this.size);
      if (paint) {
        this.container.add(paint.image);
        this.layers.set(layer.id, { paint, img: paint.image, radius: layer.radius });
        continue;
      }
      const key = `${texturePrefix}.layer.${layer.id}`;
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const tex = scene.textures.addDynamicTexture(key, px, px)!;
      const img = scene.add.image(0, 0, key).setScale(1 / R);
      this.container.add(img);
      this.layers.set(layer.id, { tex, img, radius: layer.radius });
    }
    for (const o of cfg.overlays) {
      const img = scene.add.image(0, 0, o.key).setAlpha(0);
      img.setDisplaySize(o.size, o.size);
      this.container.add(img);
      this.overlays.set(o.id, img);
    }
    this.pieces = scene.add.container(0, 0);
    this.tops = scene.add.container(0, 0);
    this.container.add([this.pieces, this.tops]);
    this.setGrowth(0);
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

  /** Radius of the base as it currently looks on stage. */
  get radius(): number {
    return (this.base.displayWidth / 2) * this.container.scaleX;
  }

  /** 0 = first base stage (dough ball) ... 1 = finished (flat pizza). */
  setGrowth(p: number): boolean {
    const stages = this.cfg.baseStages;
    const first = stages[0];
    const last = stages[stages.length - 1];
    const index = Math.min(stages.length - 1, Math.floor(p * stages.length * 0.999));
    const changed = index !== this.stage;
    if (changed) {
      this.stage = index;
      this.base.setTexture(stages[index].key);
    }
    const s = stages[index];
    const w = Phaser.Math.Linear(first.width, last.width, p);
    this.base.setDisplaySize(w, w * (s.height / s.width));
    setBaseScale(this.base, this.base.scaleX, this.base.scaleY);
    return changed;
  }

  /** Show a different picture for the base at the same size (e.g. the pancake's cooked side). */
  setBaseKey(key: string): void {
    const w = this.base.displayWidth;
    const h = this.base.displayHeight;
    this.base.setTexture(key).setDisplaySize(w, h);
    setBaseScale(this.base, this.base.scaleX, this.base.scaleY);
  }

  /** Put a lid over everything (the top slice of bread), centered, at its manifest size. */
  addTop(key: string): Phaser.GameObjects.Image {
    const img = addArt(this.scene, 0, 0, key);
    this.tops.add(img);
    return img;
  }

  get baseImage(): Phaser.GameObjects.Image {
    return this.base;
  }

  /** How far from the center placed pieces may sit (keeps them off the crust). */
  get pieceRadius(): number {
    return this.cfg.pieceRadius;
  }

  layerRadius(id: string): number {
    return this.layers.get(id)?.radius ?? this.size / 2;
  }

  /** Stamp a brush picture onto a paint layer. Call `commit(layer)` after a batch. */
  stamp(layerId: string, key: string, x: number, y: number, opts: StampOptions = {}): void {
    const layer = this.layers.get(layerId);
    if (!layer) return;
    if (layer.paint) return layer.paint.stamp(key, x, y, opts);
    const half = this.size / 2;
    // Brush textures are drawn at R x their manifest size, matching this texture's resolution.
    layer.tex!.stamp(key, undefined, (half + x) * R, (half + y) * R, {
      angle: opts.angle ?? 0,
      scale: opts.scale ?? 1,
      tint: opts.tint ?? 0xffffff,
      alpha: opts.alpha ?? 1,
    });
  }

  commit(layerId: string): void {
    const layer = this.layers.get(layerId);
    layer?.paint?.commit();
    layer?.tex?.render();
  }

  layerImage(id: string): Phaser.GameObjects.Image | undefined {
    return this.layers.get(id)?.img;
  }

  overlay(id: string): Phaser.GameObjects.Image | undefined {
    return this.overlays.get(id);
  }

  /** Converts a stage point to dish-local coordinates. */
  toLocal(x: number, y: number): { x: number; y: number } {
    return { x: (x - this.container.x) / this.container.scaleX, y: (y - this.container.y) / this.container.scaleY };
  }

  toStage(x: number, y: number): { x: number; y: number } {
    return { x: this.container.x + x * this.container.scaleX, y: this.container.y + y * this.container.scaleY };
  }

  /** Moves a placed piece into the dish (keeping where it is on screen). */
  adoptPiece(piece: Phaser.GameObjects.Image): void {
    const local = this.toLocal(piece.x, piece.y);
    const b = baseScale(piece);
    piece.setPosition(local.x, local.y);
    piece.setScale(b.x / this.container.scaleX, b.y / this.container.scaleY);
    setBaseScale(piece, piece.scaleX, piece.scaleY);
    piece.setDepth(0);
    this.pieces.add(piece);
  }

  /** Tint the toppings (e.g. slightly toasted after baking). */
  tintPieces(color: number): void {
    for (const p of this.pieces.list as Phaser.GameObjects.Image[]) p.setTint(color);
  }

  /**
   * Bakes everything into one picture (a texture with the given key), used for
   * slicing and serving. Returns the texture's stage size.
   */
  flatten(key: string): number {
    const px = Math.round(this.size * R);
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    const tex = this.scene.textures.addDynamicTexture(key, px, px)!;
    const layer3d = layerFor(this.scene);
    if (layer3d) {
      layer3d.snapshot(key, this.container, this.size);
      return this.size;
    }
    const c = px / 2;
    const base = this.base;
    tex.stamp(base.texture.key, undefined, c, c, { scaleX: base.scaleX * R, scaleY: base.scaleY * R });
    for (const { img } of this.layers.values()) {
      if (img.visible && img.alpha > 0) tex.stamp(img.texture.key, undefined, c, c, { alpha: img.alpha });
    }
    for (const img of this.overlays.values()) {
      if (img.alpha > 0) tex.stamp(img.texture.key, undefined, c, c, { scaleX: img.scaleX * R, scaleY: img.scaleY * R, alpha: img.alpha });
    }
    for (const p of [...this.pieces.list, ...this.tops.list] as Phaser.GameObjects.Image[]) {
      tex.stamp(p.texture.key, undefined, c + p.x * R, c + p.y * R, {
        angle: p.angle,
        scaleX: p.scaleX * R,
        scaleY: p.scaleY * R,
        tint: p.tintTopLeft,
      });
    }
    tex.render();
    return this.size;
  }

  setVisible(v: boolean): void {
    this.container.setVisible(v);
  }

  destroy(): void {
    this.container.destroy();
  }
}
