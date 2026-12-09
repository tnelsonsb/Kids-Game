import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { bob, popIn } from '../fx/juice';
import { RENDER_SCALE } from '../layout';

/** The ring picture's size (fx.ring is 96 stage px). */
const RING = 96 * RENDER_SCALE;

export interface PickerItem {
  key: string;
  /** Tint for white pictures (the paint colors). */
  tint?: number;
}

/**
 * A COLUMN OF BIG BUTTONS to pick one from: the paint colors down the right side, the
 * tools down the left. The chosen one is bigger, has a ring and gently bobs. The hit area
 * is generous (the whole slot), so a toddler's tap always lands on something.
 */
export class Picker {
  readonly items: Phaser.GameObjects.Image[] = [];
  private ring: Phaser.GameObjects.Image;
  private bobTween?: Phaser.Tweens.Tween;
  private _selected = -1;
  private slot: number;
  private homeY: number[] = [];

  constructor(
    private scene: Phaser.Scene,
    list: PickerItem[],
    readonly x: number,
    top: number,
    bottom: number,
    private size: number,
    depth = 500,
  ) {
    this.slot = list.length > 1 ? (bottom - top) / (list.length - 1) : 0;
    this.ring = scene.add.image(x, top, 'fx.ring').setDepth(depth - 1).setAlpha(0);
    list.forEach((item, i) => {
      const img = addArt(scene, x, top + i * this.slot, item.key).setDepth(depth);
      const k = size / Math.max(img.width, img.height);
      img.setScale(k);
      setBaseScale(img, k);
      if (item.tint !== undefined) img.setTint(item.tint);
      popIn(scene, img, 150 + i * 70);
      this.items.push(img);
      this.homeY.push(img.y);
    });
  }

  get selected(): number {
    return this._selected;
  }

  /** Which button is at this stage point (-1 = none). Anywhere in its slot counts. */
  hit(x: number, y: number): number {
    const half = Math.max(this.size * 0.75, this.slot / 2);
    let best = -1;
    let bestD = Infinity;
    this.items.forEach((img, i) => {
      if (!img.visible) return;
      const dx = Math.abs(x - img.x);
      const dy = Math.abs(y - img.y);
      if (dx > this.size * 0.8 || dy > half) return;
      if (dy < bestD) {
        best = i;
        bestD = dy;
      }
    });
    return best;
  }

  /** Makes this one the chosen one (bigger, ring, bobbing). */
  select(i: number, juice = true): void {
    const prev = this.items[this._selected];
    if (prev) {
      this.bobTween?.stop();
      const b = baseScale(prev);
      this.scene.tweens.add({ targets: prev, scaleX: b.x, scaleY: b.y, y: this.homeY[this._selected], duration: 180 });
    }
    this._selected = i;
    const img = this.items[i];
    if (!img) return;
    const b = baseScale(img);
    this.scene.tweens.add({ targets: img, scaleX: { from: b.x * (juice ? 0.9 : 1.28), to: b.x * 1.28 }, scaleY: { from: b.y * (juice ? 0.9 : 1.28), to: b.y * 1.28 }, duration: 260, ease: 'Back.easeOut' });
    this.ring.setPosition(img.x, img.y).setAlpha(0.95).setScale((this.size * 1.5) / RING);
    this.scene.tweens.add({ targets: this.ring, scale: { from: (this.size * 1.1) / RING, to: (this.size * 1.5) / RING }, duration: 220, ease: 'Back.easeOut' });
    this.bobTween = bob(this.scene, img, 6, 900);
  }

  setVisible(on: boolean): void {
    this.items.forEach((img) => img.setVisible(on));
    this.ring.setVisible(on);
  }

  destroy(): void {
    this.bobTween?.stop();
    this.items.forEach((img) => img.destroy());
    this.ring.destroy();
  }
}
