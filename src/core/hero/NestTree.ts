import type Phaser from 'phaser';
import { addArt } from '../art';
import { squash } from '../fx/juice';
import { sized } from './sized';
import type { NestTreeSpec, Point } from './types';

export type BirdLook = 'sit' | 'open' | 'sleep';
/** A baby bird: its three pictures (`key` + "-sit", "-open", "-sleep"), one of them showing. */
export class BabyBird {
  img: Phaser.GameObjects.Image;
  look: BirdLook = 'sit';
  fed = 0;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    private key: string,
    readonly scale: number,
  ) {
    this.img = sized(addArt(scene, x, y, `${key}-sit`), scale);
  }
  show(look: BirdLook): void {
    if (look === this.look) return;
    this.look = look;
    const { x, y, depth, angle } = this.img;
    this.scene.tweens.killTweensOf(this.img);
    this.img.destroy();
    this.img = sized(addArt(this.scene, x, y, `${this.key}-${look}`).setDepth(depth).setAngle(angle), this.scale);
  }
}

export interface Nest extends Point {
  img: Phaser.GameObjects.Image;
  bow: Phaser.GameObjects.Image;
  scale: number;
  voice: string;
  bird?: BabyBird;
}

/** THE TREE with the three nests: high, middle and low. It comes with the nests step and stays. */
export class NestTree {
  readonly nests: Nest[];
  readonly img: Phaser.GameObjects.Image;
  /** The biggest bird, on top of the little one. */
  big?: BabyBird;

  constructor(private scene: Phaser.Scene, t: NestTreeSpec, from: number, ms: number) {
    this.img = addArt(scene, t.x, t.bottom, t.key).setOrigin(0.5, 1).setDepth(20);
    this.nests = t.nests.map((n) => ({
      x: n.x,
      y: n.y,
      scale: n.scale,
      voice: n.voice,
      img: sized(addArt(scene, n.x, n.y, t.nest).setDepth(34), n.scale),
      bow: sized(addArt(scene, n.x, n.y + 14 * n.scale, t.bow).setDepth(35).setTint(n.color), 0.85 * Math.max(0.8, n.scale)),
    }));
    const all = [this.img, ...this.nests.flatMap((n) => [n.img, n.bow])];
    for (const o of all) {
      o.x += from;
      scene.tweens.add({ targets: o, x: o.x - from, duration: ms, ease: 'Sine.easeOut' });
    }
  }
  /** Where a bird sits in this nest. */
  seat(n: Nest, scale: number): Point {
    return { x: n.x, y: n.y - 32 * n.scale - 48 * scale };
  }
  bump(n: Nest): void {
    squash(this.scene, n.img, 0.12);
    squash(this.scene, n.bow, 0.12);
  }
}
