import type Phaser from 'phaser';
import { addArt } from '../art';
import { DESIGN } from '../layout';
import type { RoadSpec } from './types';

/** The part of the stage the road is laid over, piece by piece (the ends reach off screen). */
const FROM = 60;
const TO = DESIGN.width - 60;

/**
 * THE ROAD across the building lot, in layers: the dug road bed is there from the start,
 * then each step lays the next layer (gravel, smooth, the lines) in pieces from left to
 * right, wherever its vehicle has been. Every layer is one long picture; a piece is a
 * copy of it showing only its own stretch (setCrop), so nothing new has to load.
 * The first and last pieces also cover the road beyond the stage (wide phone screens).
 */
export class Road {
  private layers = new Map<string, Array<Phaser.GameObjects.Image | undefined>>();

  constructor(
    private scene: Phaser.Scene,
    private spec: RoadSpec,
  ) {
    addArt(scene, DESIGN.cx, spec.y, spec.base).setDepth(47);
  }

  get count(): number {
    return this.spec.segments;
  }

  /** The stretch of stage x that piece i covers. */
  range(i: number): [number, number] {
    const w = (TO - FROM) / this.spec.segments;
    return [FROM + i * w, FROM + (i + 1) * w];
  }

  /** The pieces that a tool reaching from x - half to x + half is over. */
  under(x: number, half: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.spec.segments; i++) {
      const [a, b] = this.range(i);
      if (x + half > a && x - half < b) out.push(i);
    }
    return out;
  }

  /** Lay piece i of a layer (picture key). True if it wasn't there yet. */
  lay(key: string, i: number): boolean {
    let pieces = this.layers.get(key);
    if (!pieces) {
      pieces = new Array(this.spec.segments).fill(undefined);
      this.layers.set(key, pieces);
    }
    if (pieces[i]) return false;
    const img = addArt(this.scene, DESIGN.cx, this.spec.y, key).setDepth(this.depthOf(key));
    const left = img.x - img.displayWidth / 2;
    const toFrame = img.frame.width / img.displayWidth;
    let [a, b] = this.range(i);
    if (i === 0) a = left;
    if (i === this.spec.segments - 1) b = left + img.displayWidth;
    img.setCrop((a - left) * toFrame, 0, (b - a) * toFrame, img.frame.height);
    pieces[i] = img;
    return true;
  }

  /** Take piece i of a layer away again (the farm's wheat, as it's cut). True if it was there. */
  unlay(key: string, i: number): boolean {
    const img = this.layers.get(key)?.[i];
    if (!img) return false;
    img.destroy();
    this.layers.get(key)![i] = undefined;
    return true;
  }

  /** Lay every piece of a layer that isn't there yet. */
  layAll(key: string): void {
    for (let i = 0; i < this.spec.segments; i++) this.lay(key, i);
  }

  /** How many pieces of a layer are down. */
  laid(key: string): number {
    return (this.layers.get(key) ?? []).filter(Boolean).length;
  }

  /** The first piece of a layer that isn't down yet (or -1). */
  firstMissing(key: string): number {
    const pieces = this.layers.get(key);
    if (!pieces) return 0;
    return pieces.findIndex((p) => !p);
  }

  private depthOf(key: string): number {
    // Layers stack in the order they were first laid (the first one just above the bed).
    return 47 + [...this.layers.keys()].indexOf(key) + 1;
  }
}
