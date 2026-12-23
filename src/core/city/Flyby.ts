import type Phaser from 'phaser';
import { addArt } from '../art';
import { VIEW_EDGE } from '../layout';
import type { Along } from './types';

interface Row {
  imgs: Phaser.GameObjects.Image[];
  speed: number;
  gap: number;
  half: number;
}

/**
 * WHAT GOES PAST: rows of things (the runway's white dashes, lamps, palm trees, clouds) that slide by
 * while the plane stays in one place. A thing that leaves on the left comes in again on the right, so
 * the way can be as long as it likes and only a few pictures are ever needed.
 */
export class Flyby {
  distance = 0;
  private rows: Row[] = [];

  constructor(
    private scene: Phaser.Scene,
    along: Along[],
  ) {
    for (const a of along) this.add(a);
  }

  private add(a: Along): void {
    const { scene } = this;
    const row: Row = { imgs: [], speed: a.speed, gap: a.gap, half: 0 };
    const make = (x: number) => {
      const img = addArt(scene, x, a.y, a.key).setOrigin(0.5, 1).setDepth(a.near ? 160 : 20 + a.speed * 10);
      img.setScale(img.scaleX * (a.size ?? 1));
      row.half = img.displayWidth / 2;
      row.imgs.push(img);
    };
    make(VIEW_EDGE.left + (a.first ?? 0));
    // Enough of them that a new one is always waiting outside on the right.
    const n = Math.ceil((VIEW_EDGE.right - VIEW_EDGE.left + 2 * row.half) / a.gap) + 1;
    for (let i = 1; i < n; i++) make(VIEW_EDGE.left + (a.first ?? 0) + i * a.gap);
    this.rows.push(row);
    this.look(row);
  }

  scroll(dx: number): void {
    this.distance += dx;
    for (const row of this.rows) {
      const round = row.gap * row.imgs.length;
      for (const img of row.imgs) {
        img.x -= dx * row.speed;
        if (img.x < VIEW_EDGE.left - row.half - 20) img.x += round;
      }
      this.look(row);
    }
  }

  /** (What nobody can see is not drawn.) */
  private look(row: Row): void {
    for (const img of row.imgs) img.setVisible(img.x < VIEW_EDGE.right + row.half + 20);
  }

  destroy(): void {
    for (const row of this.rows) for (const img of row.imgs) img.destroy();
    this.rows = [];
  }
}
