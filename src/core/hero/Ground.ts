import Phaser from 'phaser';
import { app } from '../../app/context';
import { setBaseScale } from '../art';
import { groundShadow } from '../three/groundShadow';
import { createHero, type Hero, heroFeet, lastCape } from './Hero';
import type { TeamRope } from './TeamRope';
import type { HeroRecipe, Look, Point } from './types';

/** How high his hands are when he holds something over his head, from the ground (stage px at size 1). */
const OVERHEAD = 400;

/**
 * SOLID GROUND (what stays there all game long): Tug, who stands or stomps around on a street, a hill or in a river.
 * The place itself is only a background picture (each step's `backdrop`).
 */
export class Ground {
  readonly hero: Hero;
  /** How big he is (1 = as in the recipe), and where his feet are. */
  readonly at: Look;
  /** Tug of War: the rope and who holds it (made by the first step, stays). */
  rope?: TeamRope;
  private stomped = 0;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    this.at = this.home;
    this.hero = createHero(scene, 0, 0, r.hero, { scale: r.scale, cape: lastCape(r) });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 270, height: 56, feet: heroFeet(r.hero) }, () => this.at.roofY + 6);
    const tick = (_t: number, delta: number) => this.tick(Math.min(delta, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    this.tick(0);
  }
  private get home(): Look {
    return { zoom: 1, x: this.r.ground!.x, roofY: this.r.ground!.y };
  }

  /** Look at him from closer by (undefined = back to his usual place). */
  look(to: Look | undefined, ms: number): void {
    const v = to ?? this.home;
    this.scene.tweens.killTweensOf(this.at);
    if (!ms) Object.assign(this.at, v);
    else this.scene.tweens.add({ targets: this.at, ...v, duration: ms, ease: 'Sine.easeInOut' });
    this.tick(0);
  }
  /** Right there, at once. */
  stand(p: Point): void {
    this.look({ zoom: 1, x: p.x, roofY: p.y }, 0);
  }
  /** Stomp, stomp, over there. */
  walk(x: number, ms: number, then?: () => void): void {
    this.scene.tweens.killTweensOf(this.at);
    this.scene.tweens.add({ targets: this.at, x, duration: ms, ease: 'Sine.easeInOut', onComplete: then });
  }
  /** Where the bottom of a thing is that he holds over his head (stage y). */
  get overhead(): number {
    return this.at.roofY - OVERHEAD * this.r.scale * this.at.zoom;
  }

  private last = 0;
  private tick(dt: number): void {
    const { zoom, x, roofY } = this.at;
    const c = this.hero.container;
    const k = this.r.scale * zoom;
    // (The sound of his steps, and a little bounce.)
    const moved = Math.abs(x - this.last);
    this.last = x;
    if (dt && moved > 0.5 && moved < 60) this.stomped += moved;
    if (this.stomped > 130) {
      this.stomped = 0;
      app.audio.playSfx('thud', { volume: 0.25, pitch: 0.9 + Math.random() * 0.2 });
    }
    c.setPosition(x, roofY - heroFeet(this.r.hero) * k - 10 * Math.sin((this.stomped / 130) * Math.PI)).setScale(k);
    setBaseScale(c, k);
  }
}
