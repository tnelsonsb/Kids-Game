import Phaser from 'phaser';
import { app } from '../../../app/context';
import { VIEW_EDGE } from '../../layout';
import { Flyby } from '../Flyby';
import type { TakeOffStepConfig } from '../types';
import { CityStep } from './CityStep';

/** How fast the plane rolls (stage px per second) when a finger is down, and near the end. */
const SLOW = 380;
const FAST = 1150;
/** It rolls on this long after the finger lets go (ms). */
const ROLL_ON = 900;
/** From here on it goes by itself: nothing can stop the take-off any more. */
const LAST = 900;

/**
 * TAKE OFF: slide (or hold, or tap) and the plane rolls down the runway, faster and faster. At the end
 * its nose comes up by itself... up, up, and away!
 */
export class TakeOffStep extends CityStep<TakeOffStepConfig> {
  private going = false;
  private finger?: number;
  private until = 0;
  private speed = 0;
  private flyby!: Flyby;
  private roared = 0;

  start(): void {
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    this.city.completePlane();
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.flyby = new Flyby(scene, cfg.along);
    plane.ground = ground;
    plane.foldWheels(false, 0);
    plane.place(VIEW_EDGE.left - 480 * cfg.size, ground, cfg.size);
    plane.driveTo(cfg.x, 1900, () => {
      this.going = true;
      bear.wave(900);
    }, 'Quad.easeOut');

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      this.finger = this.stagePoint(p).x;
      this.until = scene.time.now + ROLL_ON;
      this.ctx.hand.hide();
      app.haptics.play('light');
      if (plane.hits(this.stagePoint(p))) plane.poke();
      else app.audio.playSfx('tick');
      this.roar();
      plane.puff();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown && this.finger !== undefined) this.finger = this.stagePoint(p).x;
    });
    this.onInput('pointerup', () => {
      if (this.finger !== undefined) this.until = scene.time.now + ROLL_ON;
      this.finger = undefined;
    });
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.flyby.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.going || this.finger !== undefined) return;
      const y = ground - 40;
      this.ctx.hand.showDrag({ x: cfg.x - 200, y }, { x: cfg.x + 420, y });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** The jets (not over and over with every tap). */
  private roar(): void {
    const now = this.scene.time.now;
    if (now - this.roared < 1700) return;
    this.roared = now;
    app.audio.playSfx('jet', { pitch: 0.8 + 0.5 * Math.min(1, this.flyby.distance / this.cfg.distance), volume: 0.6 });
  }

  private update(time: number, delta: number): void {
    if (!this.going) return;
    const { cfg } = this;
    const { plane } = this.city;
    const left = cfg.distance - this.flyby.distance;
    const far = Phaser.Math.Clamp(this.flyby.distance / cfg.distance, 0, 1);
    let want = 0;
    if (this.finger !== undefined) want = Phaser.Math.Linear(SLOW, FAST, Math.max(far, Phaser.Math.Clamp((this.finger - 500) / 1000, 0, 0.6)));
    else if (time < this.until) want = Phaser.Math.Linear(SLOW, FAST, far * 0.7);
    if (left < LAST || this.isEnding) want = FAST;
    this.speed += (want - this.speed) * Math.min(1, delta / (want > this.speed ? 600 : 900));
    const dx = (this.speed * delta) / 1000;
    if (dx > 0.05) this.flyby.scroll(dx);
    if (this.isEnding) return;
    plane.rumble(this.flyby.distance, this.ctx.recipe.plane!.groundY, Math.min(1.6, this.speed / 500));
    if (this.speed > 300) this.roar();
    if (left <= 0) this.lift();
  }

  /** Nose up, and off the ground. */
  private lift(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    this.ctx.hand.hide();
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('jet');
    app.haptics.play('success');
    plane.puff(8);
    plane.cheer();
    bear.happy();
    const t = { v: 0 };
    scene.time.delayedCall(900, () => plane.foldWheels(true));
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: 3000,
      ease: 'Quad.easeIn',
      onUpdate: () => {
        const nose = Math.min(1, t.v * 9);
        plane.place(cfg.x + t.v * 620, ground - t.v * 1250, cfg.size, -15 * nose);
      },
      onComplete: () => this.finish(),
    });
  }
}
