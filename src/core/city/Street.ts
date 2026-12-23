import type Phaser from 'phaser';
import { addArt } from '../art';
import { VIEW_EDGE } from '../layout';
import type { StreetSpec } from './types';

/** How far apart the white dashes on the road are. */
const DASH = 240;
/** A picture this far past the edge of the widest screen is not drawn. */
const MARGIN = 320;

/**
 * THE STREET that rolls past while the truck drives (it stays in one place): houses at the
 * stops, trees and lamps in between, white dashes on the road. Everything is made once, at
 * its place along the street; `scroll()` slides it all. Things that stand along the street
 * for a while (the bins) are added with `add()`.
 */
export class Street {
  /** How far the truck has driven (stage px). */
  distance = 0;
  private things: Array<{ o: Phaser.GameObjects.Image | Phaser.GameObjects.Container; at: number }> = [];
  private dashes: Phaser.GameObjects.Image[] = [];

  constructor(
    private scene: Phaser.Scene,
    readonly spec: StreetSpec,
    /** Stage x of the thing at a stop when the truck has stopped there. */
    private stopX: number,
  ) {
    for (let x = VIEW_EDGE.left - DASH; x < VIEW_EDGE.right + DASH; x += DASH) this.dashes.push(addArt(scene, x, spec.dashY, spec.dash).setDepth(30));
    const put = (key: string, at: number) => this.add(addArt(scene, 0, spec.houseY, key).setOrigin(0.5, 1).setDepth(40), at);
    spec.houses.forEach((key, i) => put(key, this.stopAt(i) + this.stopX + 170));
    // Trees and lamps fill the gaps, also before the first house and after the last one.
    const end = this.stopAt(spec.houses.length - 1) + this.stopX + 170;
    let n = 0;
    for (let at = VIEW_EDGE.left - 60; at < end + VIEW_EDGE.right; at += 250) {
      if (spec.houses.some((_, i) => Math.abs(at - (this.stopAt(i) + this.stopX + 170)) < 300)) continue;
      put(spec.between[n++ % spec.between.length], at);
    }
    this.scroll(0);
  }

  /** How far the truck drives to get to stop `i`. */
  stopAt(i: number): number {
    return this.spec.first + i * this.spec.gap;
  }

  /** Stand something along the street, at this stage x when the truck has driven `at - x`. */
  add(o: Phaser.GameObjects.Image | Phaser.GameObjects.Container, at: number): void {
    this.things.push({ o, at });
    o.x = at - this.distance;
  }

  /** Slide it all along by `dx`. */
  scroll(dx: number): void {
    this.distance += dx;
    for (const t of this.things) {
      if (dx || !t.o.visible) t.o.x = t.at - this.distance;
      t.o.setVisible(t.o.x > VIEW_EDGE.left - MARGIN && t.o.x < VIEW_EDGE.right + MARGIN);
    }
    const wide = this.dashes.length * DASH;
    for (const d of this.dashes) {
      d.x -= dx;
      if (d.x < VIEW_EDGE.left - DASH) d.x += wide;
    }
  }

  /** It moved by itself (a bin hopped): from now on this is its place along the street. */
  settle(o: Phaser.GameObjects.Container): void {
    const t = this.things.find((q) => q.o === o);
    if (t) t.at = o.x + this.distance;
  }

  destroy(): void {
    for (const t of this.things) {
      this.scene.tweens.killTweensOf(t.o);
      t.o.destroy();
    }
    for (const d of this.dashes) d.destroy();
    this.things = [];
    this.dashes = [];
  }
}
