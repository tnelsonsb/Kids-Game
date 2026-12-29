import Phaser from 'phaser';
import { createHero, type Hero, lastCape } from './Hero';
import type { HeroRecipe, Point } from './types';

/** Zip hangs this far above the finger, and never higher or lower than this (stage px). */
const RANGE = [420, 860];

/**
 * THE TOWER'S WALL, from close by: Zip hangs on his rope beside the windows (these belong to the step), and looks where
 * the finger rubs: up, down, and a little to that side.
 */
export class Wall {
  readonly hero: Hero;
  private to: Point = { x: 800, y: 600 };
  private side = 0;

  constructor(scene: Phaser.Scene, r: HeroRecipe) {
    this.hero = createHero(scene, this.to.x, -300, r.hero, { scale: r.scale, cape: lastCape(r) });
    const c = this.hero.container.setDepth(100);
    this.hero.pose('hang');
    this.hero.grab(this.to.x, -700);
    const tick = (time: number, delta: number) => {
      const k = Math.min(1, delta / 260);
      const sway = 26 * Math.sin(time / 1100);
      c.x += (this.to.x + sway + this.side * 40 - c.x) * k;
      c.y += (this.to.y - c.y) * k;
      this.hero.lean((c.x - this.to.x) / 420);
      this.hero.grab(this.to.x, -420);
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
  }
  look(): void {}

  /** He hangs at this x from now on. */
  hangAt(x: number): void {
    this.to.x = x;
  }
  /** The finger is here. */
  watch(p: Point): void {
    this.to.y = Phaser.Math.Clamp(p.y, RANGE[0], RANGE[1]);
    this.side = Phaser.Math.Clamp((p.x - this.to.x) / 400, -1, 1);
  }
  rest(): void {
    this.side = 0;
  }
}
