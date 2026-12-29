import type Phaser from 'phaser';
import { app } from '../../app/context';
import { puff } from '../fx/particles';

const DOWN = 1900;

/** Things that fly apart, fall, bounce a little and roll out: a tower after a poke. Call tick() every frame. */
export class Tumble {
  private things: Array<{ img: Phaser.GameObjects.Image; vx: number; vy: number; spin: number; floor: number }> = [];
  private quiet = 0;

  constructor(private scene: Phaser.Scene) {}

  /** `floor` = where its middle comes to rest (stage y). */
  add(img: Phaser.GameObjects.Image, vx: number, vy: number, floor: number): void {
    this.scene.tweens.killTweensOf(img);
    this.things.push({ img, vx, vy, spin: vx * 0.55, floor });
  }
  tick(dt: number): void {
    this.quiet -= dt;
    for (const t of this.things) {
      if (!t.img.active) continue;
      t.vy += DOWN * dt;
      t.img.x += t.vx * dt;
      t.img.y += t.vy * dt;
      t.img.angle += t.spin * dt;
      if (t.img.y < t.floor || t.vy < 0) continue;
      if (t.vy > 260 && this.quiet < 0) {
        this.quiet = 0.07;
        app.audio.playSfx('thud', { volume: 0.5, pitch: 0.9 + Math.random() * 0.5 });
        puff(this.scene, t.img.x, t.floor + 40, 0xffffff, 5);
      }
      t.img.y = t.floor;
      t.vy = t.vy > 160 ? -t.vy * 0.42 : 0;
      t.vx *= 0.7;
      t.spin *= 0.6;
    }
  }
}
