import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { puff } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { createHero, type Hero, heroFeet, lastCape } from './Hero';
import { Mole } from './Mole';
import type { HeroRecipe, LaneSpec, Look } from './types';

/**
 * THE STREET (what stays there all game long): the hero on her skates, the Giggle Gang, the friends, and houses,
 * trees and lamps that slide past while she skates (`speed`). She stays on the screen; the street moves.
 */
export class Lane {
  readonly hero: Hero;
  readonly moles: Mole[];
  /** The friends who come later (GiveStep), so the party has them too. */
  friends: Phaser.GameObjects.Image[] = [];
  /** How fast the street goes by (stage px a second), and how fast it should. */
  speed = 0;
  target = 0;
  /** Things that lie on the road and slide past with it. */
  readonly onRoad: Array<Phaser.GameObjects.Image | Phaser.GameObjects.Container> = [];
  /** She rides along the path herself (SkateStep), and the street stands still. */
  rolling = false;
  /** How far the hero is off the ground (stage px). */
  up = 0;

  private s: LaneSpec;
  private along: Phaser.GameObjects.Image[];
  private view: Look;
  private hopping?: Phaser.Tweens.Tween;
  private rolled = 0;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    const s = (this.s = r.lane!);
    this.view = { zoom: 1, x: s.hero.x, roofY: s.hero.y };
    // (Enough of them for the widest screen, and one more waiting outside.)
    const n = Math.max(s.along.length, Math.ceil((VIEW_EDGE.right - VIEW_EDGE.left) / s.gap) + 2);
    this.along = Array.from({ length: Math.ceil(n / s.along.length) * s.along.length }, (_, i) => addArt(scene, VIEW_EDGE.left + i * s.gap, s.houseY, s.along[i % s.along.length]).setOrigin(0.5, 1).setDepth(5));
    this.hero = createHero(scene, 0, 0, r.hero, { scale: r.scale, cape: lastCape(r) });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 210, height: 46, feet: heroFeet(r.hero) }, () => this.view.roofY + 6);
    this.moles = Array.from({ length: s.mole.colors }, (_, i) => new Mole(scene, VIEW_EDGE.left - 400, s.hero.y, i, s.mole.scale));
    this.moles.forEach((m) => m.container.setVisible(false));

    const tick = (_t: number, delta: number) => this.tick(Math.min(delta, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    this.tick(0);
  }

  /** Look at her from closer by, or let her go somewhere else (undefined = back to her usual place). */
  look(to: Look | undefined, ms: number): void {
    const v = to ?? { zoom: 1, x: this.s.hero.x, roofY: this.s.hero.y };
    this.scene.tweens.killTweensOf(this.view);
    if (!ms) Object.assign(this.view, v);
    else this.scene.tweens.add({ targets: this.view, ...v, duration: ms, ease: 'Sine.easeInOut' });
    this.tick(0);
  }
  get at(): Look {
    return this.view;
  }

  /** Up and over! false = she is in the air already. */
  hop(ms: number, high: number): boolean {
    if (this.hopping?.isPlaying()) return false;
    this.hero.jump();
    this.hero.pose('fly');
    this.hero.happy(true);
    this.hopping = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tw) => {
        const t = tw.getValue() ?? 1;
        this.up = 4 * t * (1 - t) * high;
      },
      onComplete: () => {
        this.up = 0;
        this.hero.pose(this.rolling || this.target > 0 ? 'skate' : 'stand');
        this.hero.happy(false);
        this.hero.jump();
        puff(this.scene, this.view.x, this.view.roofY, 0xffffff, 6);
        app.audio.playSfx('thud', { volume: 0.4, pitch: 1.3 });
      },
    });
    return true;
  }

  private tick(delta: number): void {
    const dt = delta / 1000;
    this.speed = Phaser.Math.Linear(this.speed, this.target, 1 - Math.exp(-delta / 350));
    if (Math.abs(this.speed) < 4 && !this.target) this.speed = 0;
    const dx = this.speed * dt;
    const wide = this.along.length * this.s.gap;
    for (const o of this.along) {
      o.x -= dx;
      if (o.x < VIEW_EDGE.left - this.s.gap) o.x += wide;
    }
    for (const o of this.onRoad) if (o.active) o.x -= dx;
    // The sound of her wheels.
    this.rolled += dx;
    if (this.rolled > 260) {
      this.rolled = 0;
      if (!this.up) app.audio.playSfx('skate', { pitch: 0.92 + Math.random() * 0.16 });
    }
    const { zoom, x, roofY } = this.view;
    const c = this.hero.container;
    const k = this.r.scale * zoom;
    c.setPosition(x, roofY - heroFeet(this.r.hero) * k - this.up).setScale(k);
    setBaseScale(c, k);
    this.hero.wind.x = this.speed * 1.4;
  }
}
