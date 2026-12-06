import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { popIn, squash } from '../fx/juice';
import { puff } from '../fx/particles';
import type { GardenLayout, Point, VegSpec } from './types';

/** Soil-colored puffs when digging and covering. */
export const SOIL = 0x9a6a3f;

/** Depths: the bed, then (back to front) hole, wet soil, the covering mound, the plant. */
const D = { bed: 40, hole: 41, wet: 42, mound: 43, plant: 45 };

/** One planting spot and what has happened to it so far. */
export interface Spot extends Point {
  dug: boolean;
  veg?: VegSpec;
  wet: boolean;
  /** 0 = nothing showing, then growing (0..1), 1 = ready to pick. */
  growth: number;
  picked: boolean;
  hole?: Phaser.GameObjects.Image;
  mound?: Phaser.GameObjects.Image;
  wetImg?: Phaser.GameObjects.Image;
  plant?: Phaser.GameObjects.Image;
  sway?: Phaser.Tweens.Tween;
}

/**
 * THE VEGETABLE BED: a row of spots that stays on screen from one garden step to the
 * next. Each spot goes: dug → seeds in, covered → watered (a sprout) → growing leaves →
 * ready (the vegetable's top peeks out of the soil) → picked. The steps decide WHEN; this
 * does the pictures.
 */
export class Garden {
  readonly spots: Spot[];
  private bed: Phaser.GameObjects.Image;

  constructor(
    private scene: Phaser.Scene,
    readonly layout: GardenLayout,
  ) {
    this.bed = addArt(scene, layout.bed.x, layout.bed.y, layout.bed.key).setDepth(D.bed);
    popIn(scene, this.bed, 150);
    this.spots = layout.spots.map((p) => ({ x: p.x, y: p.y, dug: false, wet: false, growth: 0, picked: false }));
  }

  /** The spot nearest a touch that passes `test`, if it's within `reach`. */
  nearest(pt: Point, test: (s: Spot) => boolean, reach = 200): Spot | undefined {
    let best: Spot | undefined;
    let bestD = reach;
    for (const s of this.spots) {
      if (!test(s)) continue;
      // (Up and down count less: the bed is a long thin row.)
      const d = Math.hypot(pt.x - s.x, (pt.y - s.y) * 0.6);
      if (d < bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  }

  /** The first spot (left to right) that passes `test`. */
  first(test: (s: Spot) => boolean): Spot | undefined {
    return this.spots.find(test);
  }

  /** A hole appears in the soil. */
  dig(s: Spot): void {
    s.dug = true;
    s.hole = addArt(this.scene, s.x, s.y, this.layout.art.hole).setDepth(D.hole);
    popIn(this.scene, s.hole, 0, 300);
    puff(this.scene, s.x, s.y - 10, SOIL, 8);
  }

  /** Seeds fall into the hole and soil covers them. */
  plant(s: Spot, veg: VegSpec, from: Point, done?: () => void): void {
    s.veg = veg;
    const { scene } = this;
    for (let i = 0; i < 3; i++) {
      const seed = addArt(scene, from.x, from.y, this.layout.art.seeds).setDepth(D.mound + 1);
      const b = baseScale(seed);
      seed.setScale(b.x * 0.5);
      scene.tweens.add({
        targets: seed,
        x: s.x + (i - 1) * 22,
        y: s.y - 4,
        scale: b.x * 0.4,
        duration: 420 + i * 70,
        ease: 'Quad.easeIn',
        onComplete: () => seed.destroy(),
      });
    }
    scene.time.delayedCall(600, () => {
      s.hole?.setVisible(false);
      s.mound = addArt(scene, s.x, s.y - 6, this.layout.art.mound).setDepth(D.mound);
      popIn(scene, s.mound, 0, 320);
      puff(scene, s.x, s.y - 14, SOIL, 6);
      done?.();
    });
  }

  /** The soil goes dark and wet, and a little sprout pops up. */
  water(s: Spot): void {
    s.wet = true;
    const { scene } = this;
    s.wetImg = addArt(scene, s.x, s.y + 2, this.layout.art.wet).setDepth(D.wet).setAlpha(0);
    scene.tweens.add({ targets: s.wetImg, alpha: 1, duration: 400 });
    if (s.mound) squash(scene, s.mound, 0.1);
    scene.time.delayedCall(350, () => this.setGrowth(s, 0.01));
  }

  /**
   * How grown a plant is (0..1). Under 1: green leaves that get bigger. At 1: the
   * vegetable's top shows above the soil, ready to pick.
   */
  setGrowth(s: Spot, g: number): void {
    if (!s.veg || s.picked) return;
    const { scene } = this;
    const was = s.growth;
    s.growth = Math.min(1, g);
    const ready = s.growth >= 1;
    const key = ready ? s.veg.top : was <= 0 ? this.layout.art.sprout : this.layout.art.leaves;
    const fresh = !s.plant || s.plant.texture.key !== key;
    if (fresh) {
      s.sway?.remove();
      s.plant?.destroy();
      const img = addArt(scene, s.x, s.y, key).setDepth(D.plant);
      // Stands on the soil: the bottom (or, for the ready top, its soil line) on the spot.
      img.setOrigin(0.5, ready ? s.veg.soilLine / img.displayHeight : 0.92);
      img.y = s.y - (ready ? 2 : 4);
      if (ready) {
        const k = this.layout.vegScale ?? 1;
        img.setScale(img.scaleX * k, img.scaleY * k);
        setBaseScale(img, img.scaleX, img.scaleY);
        // The vegetable's top has its own soil lip: the covering mound goes.
        if (s.mound) scene.tweens.add({ targets: s.mound, alpha: 0, duration: 300 });
      }
      s.plant = img;
    }
    const img = s.plant!;
    // (The picture's full size, remembered once: the base scale changes as it grows.)
    if (fresh) img.setData('fullScale', baseScale(img));
    const full = img.getData('fullScale') as { x: number; y: number };
    // Leaves grow from small to full size between the first and the last tap.
    const size = ready || key === this.layout.art.sprout ? 1 : 0.6 + 0.4 * s.growth;
    const tx = full.x * size;
    const ty = full.y * size;
    setBaseScale(img, tx, ty);
    if (fresh) img.setScale(tx * 0.2, ty * 0.2);
    scene.tweens.add({ targets: img, scaleX: tx, scaleY: ty, duration: 420, ease: 'Back.easeOut' });
    // Every plant sways gently in the breeze (something always moves).
    if (fresh) {
      s.sway = scene.tweens.add({
        targets: img,
        angle: { from: -3, to: 3 },
        duration: 1300 + Math.random() * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: Math.random() * 400,
      });
    }
  }

  /**
   * Pull it up: the top is swapped for the whole vegetable (lined up at the soil line, so
   * it looks like one piece coming out). The caller flies it to the basket.
   */
  pull(s: Spot): Phaser.GameObjects.Image | undefined {
    if (!s.veg || s.growth < 1 || s.picked) return undefined;
    s.picked = true;
    s.sway?.remove();
    s.plant?.destroy();
    s.plant = undefined;
    const img = addArt(this.scene, s.x, s.y - 2, s.veg.whole).setDepth(D.plant);
    img.setOrigin(0.5, s.veg.soilLine / img.displayHeight);
    const k = this.layout.vegScale ?? 1;
    img.setScale(img.scaleX * k, img.scaleY * k);
    setBaseScale(img, img.scaleX, img.scaleY);
    // The soil smooths over where it was.
    if (s.mound) this.scene.tweens.add({ targets: s.mound, alpha: 0.35, duration: 500 });
    puff(this.scene, s.x, s.y - 10, SOIL, 8);
    return img;
  }

  /** Where the hint hand points for a spot (a bit above, on the plant if there is one). */
  point(s: Spot): Point {
    return { x: s.x, y: s.y - (s.growth >= 1 ? 60 : 20) };
  }
}
