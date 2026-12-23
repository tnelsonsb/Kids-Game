import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { confettiBurst, puff } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import { Flyby } from '../Flyby';
import type { LandStepConfig } from '../types';
import { CityStep } from './CityStep';

/** How fast the ground goes by (stage px per second), and how fast the plane can go down. */
const SPEED = 760;
const SINK = 300;
/** Close to the ground it floats down softly, whatever the finger does. */
const SOFT = 130;

/**
 * LANDING at a sunny island: slide down, and the plane comes down with the finger. It also sinks a
 * little by itself, and the last bit is always slow: bump, bump... so soft! Nobody can land badly.
 */
export class LandStep extends CityStep<LandStepConfig> {
  private flyby!: Flyby;
  private going = false;
  private finger?: { from: number; high: number };
  /** How high it is above the ground, and how high it should be. */
  private high = 0;
  private want = 0;
  private lid = 0;
  private speed = SPEED;
  private down = false;

  start(): void {
    const { scene, cfg } = this;
    const { plane } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    this.city.completePlane();
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.flyby = new Flyby(scene, cfg.along);
    plane.ground = ground;
    plane.foldWheels(true, 0);
    this.high = this.want = this.lid = cfg.from;
    const at = { x: VIEW_EDGE.left - 480 * cfg.size };
    plane.place(at.x, ground - this.high, cfg.size);
    scene.tweens.add({
      targets: at,
      x: cfg.x,
      duration: 1800,
      ease: 'Quad.easeOut',
      onUpdate: () => plane.place(at.x, ground - this.high, cfg.size),
      onComplete: () => {
        this.going = true;
        plane.foldWheels(false);
        app.audio.playSfx('clunk', { volume: 0.5 });
      },
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      this.ctx.hand.hide();
      app.haptics.play('light');
      if (plane.hits(pt)) plane.poke();
      else app.audio.playSfx('whoosh', { volume: 0.35 });
      if (this.down || !this.going) return;
      this.finger = { from: pt.y, high: this.high };
      // (A tap is a little step down too.)
      this.want = Math.max(0, Math.min(this.want, this.high) - 90);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown || !this.finger || this.down) return;
      const slid = this.stagePoint(p).y - this.finger.from;
      if (Math.abs(slid) > 30) this.want = Phaser.Math.Clamp(this.finger.high - slid * 1.15, 0, cfg.from);
    });
    this.onInput('pointerup', () => (this.finger = undefined));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.flyby.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.down || !this.going || this.finger) return;
      const x = cfg.x + 60;
      this.ctx.hand.showDrag({ x, y: plane.middle.y }, { x, y: ground - 60 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private update(_time: number, delta: number): void {
    const { cfg } = this;
    const { plane } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    const dt = Math.min(50, delta) / 1000;
    if (this.down) this.speed = Math.max(0, this.speed - (SPEED / 2.6) * dt);
    if (this.speed > 0) this.flyby.scroll(this.speed * dt);
    if (this.down) {
      if (this.speed > 0) plane.rumble(this.flyby.distance, ground);
      else this.stopped();
      return;
    }
    if (!this.going) return;
    // It may never be higher than this: slowly down by itself.
    this.lid = Math.max(0, this.lid - (cfg.from / cfg.longest) * 1000 * dt);
    const to = Math.min(this.want, this.lid);
    const fall = Phaser.Math.Linear(60, SINK, Phaser.Math.Clamp(this.high / SOFT - 0.15, 0, 1));
    const step = Phaser.Math.Clamp((to - 6 - this.high) * 3 * dt, -fall * dt, 200 * dt);
    this.high = Math.max(0, this.high + step);
    // Nose a little down on the way, a little up just before the ground.
    const lean = this.high > SOFT ? Phaser.Math.Clamp((-step / dt) * 0.03, -6, 7) : -4 * (this.high / SOFT);
    const { container } = plane;
    plane.place(cfg.x, ground - this.high, cfg.size, container.angle + (lean - container.angle) * Math.min(1, dt * 5));
    if (this.high <= 0.5) this.touch();
  }

  /** Bump... bump! */
  private touch(): void {
    const { scene, cfg } = this;
    const { plane } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    this.ctx.hand.hide();
    this.going = false;
    const hop = { v: 0 };
    const bump = (loud: number) => {
      app.audio.playSfx('thud', { volume: loud });
      app.haptics.play('medium');
      for (const x of [-40, 250]) puff(scene, plane.spot({ x, y: 0 }).x, ground, 0xe8edf4, 5);
      plane.cheer();
    };
    bump(0.8);
    const angle = plane.container.angle;
    scene.tweens.add({
      targets: hop,
      v: 1,
      duration: 420,
      onUpdate: () => plane.place(cfg.x, ground - Math.sin(hop.v * Math.PI) * 26, cfg.size, angle * (1 - hop.v)),
      onComplete: () => {
        plane.place(cfg.x, ground, cfg.size);
        bump(0.5);
        this.down = true;
      },
    });
  }

  /** It stands still. We're here! */
  private stopped(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    plane.place(cfg.x, this.ctx.recipe.plane!.groundY, cfg.size);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    bear.happy();
    confettiBurst(scene, cfg.x, plane.middle.y - 100);
    plane.cheer();
    plane.openDoor(true);
    // And who hops out first? The duck!
    scene.time.delayedCall(900, () => {
      const door = plane.doorway;
      const ground = this.ctx.recipe.plane!.groundY + 60;
      const duck = addArt(scene, door.x, door.y, cfg.duck).setOrigin(0.5, 1).setDepth(140);
      this.onCleanup(() => duck.destroy());
      const s = baseScale(duck);
      duck.setScale(s.x * 0.6);
      const hop = (n: number) => {
        const from = { x: duck.x, y: duck.y, s: duck.scaleX };
        const t = { v: 0 };
        app.audio.playSfx(n % 2 ? 'boing' : 'quack', { volume: 0.7 });
        scene.tweens.add({
          targets: t,
          v: 1,
          duration: 480,
          onUpdate: () => {
            if (!duck.active) return;
            duck.setPosition(from.x + 95 * t.v, Phaser.Math.Linear(from.y, ground, t.v) - Math.sin(t.v * Math.PI) * 90);
            duck.setScale(Phaser.Math.Linear(from.s, s.x, t.v));
          },
          onComplete: () => duck.active && n < 3 && hop(n + 1),
        });
      };
      hop(0);
    });
    scene.time.delayedCall(2200, () => {
      bear.wave(1500);
      plane.cheer();
    });
    scene.time.delayedCall(3800, () => this.finish());
  }
}
