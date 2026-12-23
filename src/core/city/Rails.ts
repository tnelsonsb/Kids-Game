import type Phaser from 'phaser';
import { addArt } from '../art';
import { VIEW_EDGE } from '../layout';

/** One piece of rail repeats after this many stage px. */
const PIECE = 240;
/** Where the near rail's top is in the picture (px from its middle). */
const RAIL_Y = 17;

type Thing = Phaser.GameObjects.Image | Phaser.GameObjects.Container;

/**
 * THE RAILWAY LINE: rails right across the screen (wider than any screen), and the things
 * along it that roll past while the train itself stays in one place. `add()` stands something
 * along the line; `scroll()` slides it all. Things far away roll past slower (`speed`).
 */
export class Rails {
  /** How far the train has driven (stage px). */
  distance = 0;
  private pieces: Phaser.GameObjects.Image[] = [];
  private things: Array<{ o: Thing; at: number; speed: number; half: number }> = [];

  constructor(
    scene: Phaser.Scene,
    key: string,
    /** The top of the near rail. */
    readonly y: number,
    depth = 30,
  ) {
    for (let x = VIEW_EDGE.left - PIECE; x < VIEW_EDGE.right + PIECE; x += PIECE) this.pieces.push(addArt(scene, x, y - RAIL_Y, key).setDepth(depth));
  }

  /** It is at stage x `at` when the train has driven nothing yet. */
  add<O extends Thing>(o: O, at: number, speed = 1): O {
    const half = 'displayWidth' in o ? o.displayWidth / 2 : 0;
    const t = { o, at, speed, half };
    this.things.push(t);
    this.place(t);
    return o;
  }

  scroll(dx: number): void {
    this.distance += dx;
    for (const t of this.things) this.place(t);
    const wide = this.pieces.length * PIECE;
    for (const p of this.pieces) {
      p.x -= dx;
      if (p.x < VIEW_EDGE.left - PIECE) p.x += wide;
    }
  }

  private place(t: { o: Thing; at: number; speed: number; half: number }): void {
    t.o.x = t.at - this.distance * t.speed;
    // (What nobody can see is not drawn.)
    t.o.setVisible(t.o.x > VIEW_EDGE.left - t.half - 60 && t.o.x < VIEW_EDGE.right + t.half + 60);
  }

  /** The things along the line go; the rails stay. */
  clear(): void {
    for (const t of this.things) t.o.destroy();
    this.things = [];
    this.distance = 0;
  }

  destroy(): void {
    this.clear();
    for (const p of this.pieces) p.destroy();
    this.pieces = [];
  }
}
