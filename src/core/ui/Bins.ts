import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { idleWiggle, popIn, squash } from '../fx/juice';

export interface BinItem {
  id: string;
  key: string;
  /** Where its bin sits on the stage. */
  bin: { x: number; y: number };
}

/**
 * A row of bins (or baskets) full of things to drag: toppings, treats, fruit,
 * decorations. Each shows a few samples; the top one wiggles now and then ("pick
 * me!"). Pressing anywhere near a bin picks from it.
 */
export class Bins<T extends BinItem> {
  readonly parts: Phaser.GameObjects.Image[] = [];
  private tops = new Map<T, Phaser.GameObjects.Image>();

  constructor(
    private scene: Phaser.Scene,
    readonly items: T[],
    art: { back: string; front: string },
    onCleanup: (fn: () => void) => void,
    opts: { samples?: number; sampleScale?: number } = {},
  ) {
    // Samples sit high in the bin and the front panel is low and short, so little
    // ones can see what's inside each bin.
    const spots = [
      { x: -55, y: -42 },
      { x: 0, y: -56 },
      { x: 55, y: -40 },
      { x: -25, y: -22 },
      { x: 30, y: -20 },
    ].slice(0, opts.samples ?? 5);
    items.forEach((item, i) => {
      const { x, y } = item.bin;
      const back = addArt(scene, x, y, art.back).setDepth(140);
      const samples = spots.map((o) => {
        const s = addArt(scene, x + o.x, y + o.y, item.key).setDepth(145).setAngle(Phaser.Math.Between(-25, 25));
        s.setScale(s.scaleX * 1.1 * (opts.sampleScale ?? 1));
        setBaseScale(s, s.scaleX);
        return s;
      });
      const front = addArt(scene, x, y + 56, art.front).setDepth(150);
      front.setScale(front.scaleX, front.scaleY * 0.7);
      setBaseScale(front, front.scaleX, front.scaleY);
      const all = [back, ...samples, front];
      all.forEach((p) => popIn(scene, p, 80 + i * 70));
      this.parts.push(...all);
      this.tops.set(item, samples[Math.min(1, samples.length - 1)]);
      onCleanup(idleWiggle(scene, samples[Math.min(1, samples.length - 1)], 1500, 4500));
    });
    onCleanup(() => this.parts.forEach((p) => p.destroy()));
  }

  /** The item whose bin is under (or near) a stage point; its top sample squishes. */
  pick(x: number, y: number): T | undefined {
    const item = this.items.find((i) => Phaser.Math.Distance.Between(x, y, i.bin.x, i.bin.y - 10) < 150);
    if (item) squash(this.scene, this.tops.get(item)!, 0.2);
    return item;
  }

  /** The bins tidy away (slide down and fade). */
  hide(): void {
    this.scene.tweens.add({ targets: this.parts, alpha: 0, y: '+=80', duration: 350, delay: 300 });
  }
}
