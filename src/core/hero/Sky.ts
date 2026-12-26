import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { puff } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { createHero, type Hero, heroFeet, lastCape } from './Hero';
import type { Arch } from './Arch';
import type { BabyBird, NestTree } from './NestTree';
import { sized } from './sized';
import type { GroundSpec, HeroRecipe, Look, Point } from './types';

/** How far up, down and to the sides she may fly (stage px, her hips). */
const ROOM = { left: 300, right: 1250, top: 430, bottom: 960 };

/**
 * THE SKY (what stays there all game long): Kite, who stands on her hill or flies wherever the finger goes, the clouds
 * far away, the ducklings sitting on her, and the piece of ground that is in view just now.
 */
export class Sky {
  readonly hero: Hero;
  /** Who sits where on her (Hero.seat). */
  readonly riders: Array<{ img: Phaser.GameObjects.Image; seat: number }> = [];
  /** How fast she flies along (stage px a second): the clouds go by. */
  speed = 0;
  target = 0;
  /** How fast everything goes down (she shoots up), stage px a second. */
  fall = 0;
  /** Flying: where she is and where she wants to be. */
  readonly at: Point = { x: 0, y: 0 };
  readonly to: Point = { x: 0, y: 0 };
  readonly room = { ...ROOM };
  flying = false;
  /** What the steps of one game leave for each other: the star pictures so far, the rainbow, the tree with the nests. */
  readonly found: string[] = [];
  arch?: Arch;
  tree?: NestTree;
  /** The baby birds on board, in the order they hopped on. */
  readonly passengers: BabyBird[] = [];

  private v = { x: 0, y: 0 };
  private view: Look;
  private far: Array<{ img: Phaser.GameObjects.Image; slow: number }> = [];
  private ground?: Phaser.GameObjects.Image;
  private hopping = 0;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    const s = r.sky!;
    this.view = { zoom: 1, x: s.hero.x, roofY: s.hero.y };
    const wide = VIEW_EDGE.right - VIEW_EDGE.left;
    for (let i = 0; i < s.far.count; i++) {
      const slow = 0.22 + (i % 3) * 0.12;
      const img = sized(addArt(scene, VIEW_EDGE.left + ((i + 0.3) * wide) / s.far.count, 180 + ((i * 397) % 760), s.far.keys[i % s.far.keys.length]), 0.5 + slow * 0.9);
      this.far.push({ img: img.setDepth(-60 + i).setAlpha(0.85), slow });
    }
    this.hero = createHero(scene, 0, 0, r.hero, { scale: r.scale, cape: lastCape(r) });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 210, height: 46, feet: heroFeet(r.hero) }, () => (this.flying ? null : this.view.roofY + 6));
    if (s.hill) this.ground = this.lay(s.hill).setY(s.hill.bottom);

    const tick = (_t: number, delta: number) => this.tick(Math.min(delta, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    this.tick(0);
    // (In these games she is up in the air from the start.)
    if (!s.hill) this.takeOff(s.hero);
  }

  /** Look at her from closer by, while she stands (undefined = her usual place). */
  look(to: Look | undefined, ms: number): void {
    const v = to ?? { zoom: 1, x: this.r.sky!.hero.x, roofY: this.r.sky!.hero.y };
    this.scene.tweens.killTweensOf(this.view);
    if (!ms) Object.assign(this.view, v);
    else this.scene.tweens.add({ targets: this.view, ...v, duration: ms, ease: 'Sine.easeInOut' });
    this.tick(0);
  }

  // --- the ground ----------------------------------------------------------------------------------------

  private lay(g: GroundSpec): Phaser.GameObjects.Image {
    return addArt(this.scene, 800, g.bottom, g.key).setOrigin(0.5, 1).setDepth(5);
  }
  /** A piece of ground slides in from below. `with_` = things that stand on it and come along. */
  slideIn(g: GroundSpec, ms: number, with_: Phaser.GameObjects.Image[] = [], from = 700): Phaser.GameObjects.Image {
    this.ground?.destroy();
    this.ground = this.lay(g);
    for (const o of [this.ground, ...with_]) {
      o.y += from;
      this.scene.tweens.add({ targets: o, y: o.y - from, duration: ms, ease: 'Sine.easeOut' });
    }
    return this.ground;
  }
  /** ...and out again. */
  slideOut(ms: number, with_: Phaser.GameObjects.Image[] = []): void {
    const g = this.ground;
    this.ground = undefined;
    if (g) this.scene.tweens.add({ targets: [g, ...with_], y: '+=800', duration: ms, ease: 'Sine.easeIn', onComplete: () => [g, ...with_].forEach((o) => o.destroy()) });
  }

  // --- flying ----------------------------------------------------------------------------------------------

  /** Off the ground: from now on she flies. */
  takeOff(to: Point): void {
    const c = this.hero.container;
    Object.assign(this.at, { x: c.x, y: c.y });
    this.v = { x: 0, y: 0 };
    this.flying = true;
    this.steer(to);
    this.hero.pose('soar');
  }
  /** She flies there (as far as there is room). */
  steer(p: Point): void {
    this.to.x = Phaser.Math.Clamp(p.x, this.room.left, this.room.right);
    this.to.y = Phaser.Math.Clamp(p.y, this.room.top, this.room.bottom);
  }
  /** Down on her feet, right here. */
  touchDown(p: Point): void {
    this.flying = false;
    Object.assign(this.view, { zoom: 1, x: p.x, roofY: p.y });
    // (Facing us, wings wide: everybody on them can be seen.)
    this.hero.pose('show');
    this.hero.lean(0);
    this.hero.land();
    puff(this.scene, p.x, p.y, 0xffffff, 12);
    app.audio.playSfx('thud', { volume: 0.4, pitch: 1.3 });
  }
  /** Is this spot on her? */
  hits(p: Point): boolean {
    const c = this.hero.container;
    return Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y - 90) < 190;
  }

  /** A little hop of everyone on board (a tap on her, a bump). */
  jiggle(): void {
    this.hopping = 1;
  }

  private tick(dt: number): void {
    const { hero, at, to, v } = this;
    const c = hero.container;
    this.speed += (this.target - this.speed) * (1 - Math.exp(-dt / 0.5));
    for (const { img, slow } of this.far) {
      img.x -= this.speed * slow * dt;
      img.y += this.fall * slow * 1.6 * dt;
      const half = img.displayWidth / 2 + 20;
      if (img.x < VIEW_EDGE.left - half) img.x = VIEW_EDGE.right + half;
      if (img.y > 1330) img.y -= 1460;
      if (img.y < -130) img.y += 1460;
    }
    const k = this.r.scale * (this.flying ? 1 : this.view.zoom);
    if (this.flying) {
      // Gently after the finger: never a jerk.
      for (const a of ['x', 'y'] as const) {
        const want = Phaser.Math.Clamp((to[a] - at[a]) * 3.4, -760, 760);
        v[a] += (want - v[a]) * Math.min(1, dt * 7);
        at[a] += v[a] * dt;
      }
      c.setPosition(at.x, at.y + 9 * Math.sin(this.scene.time.now / 460)).setScale(k);
      hero.lean(Phaser.Math.Clamp(-v.y * 0.0009 - 0.05, -0.45, 0.45));
    } else c.setPosition(this.view.x, this.view.roofY - heroFeet(this.r.hero) * k).setScale(k);
    setBaseScale(c, k);
    hero.wind.x = this.flying ? this.speed : 0;

    this.hopping = Math.max(0, this.hopping - dt / 0.45);
    this.riders.forEach(({ img, seat }, i) => {
      const p = hero.seat(seat);
      const up = 26 * Math.sin(Math.PI * this.hopping) + 3 * Math.sin(this.scene.time.now / 260 + i * 2);
      img.setPosition(p.x, p.y - img.displayHeight * 0.34 - up).setDepth(c.depth + (seat === 2 ? 2 : seat === 3 && !this.flying ? -1 : 1));
    });
  }
}
