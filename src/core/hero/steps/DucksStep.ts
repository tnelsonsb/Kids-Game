import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { sized } from '../sized';
import type { DucksStepConfig } from '../types';
import { SkyStep } from './SkyStep';

const NEAR = 250;

/**
 * THE DUCKLINGS float down under their little umbrellas, one at a time. Kite flies close (or a tap on the duckling:
 * she flies there), and it hops onto her. One that's almost at the bottom gets a puff of wind and goes up again, so
 * none is ever lost. The last one lands on her head... and has her mask on.
 */
export class DucksStep extends SkyStep<DucksStepConfig> {
  private one?: { duck: Phaser.GameObjects.Image; umbrella: Phaser.GameObjects.Image; x: number; y: number; up: number; t: number };
  private n = 0;

  /** Her head is the last one's place; before that: wing, wing, and one further out. */
  private static readonly SEATS = [0, 1, 3, 2];

  start(): void {
    const { cfg, sky, scene } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.target = 170;
    // (Lower than before: there has to be room for a duckling on her head.)
    sky.room.top = 560;
    this.steering();
    scene.time.delayedCall(900, () => this.next());
    this.everyFrame((dt) => this.float(dt));
    this.onCleanup(() => {
      this.one?.duck.destroy();
      this.one?.umbrella.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.one || this.held) return;
      const { x, y } = this.one;
      this.ctx.hand.showDrag({ x: sky.at.x, y: sky.at.y - 60 }, { x, y: Math.max(330, y) });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private next(): void {
    const { cfg, scene } = this;
    const x = cfg.xs[this.n];
    const { scale } = this.ctx.recipe.sky!.duck!;
    this.one = {
      x,
      y: -160,
      up: 0,
      t: 0,
      umbrella: sized(addArt(scene, x, -300, cfg.umbrellas[this.n % cfg.umbrellas.length]).setDepth(118), 1.05),
      duck: sized(addArt(scene, x, -160, cfg.duck).setDepth(120), scale),
    };
    app.audio.playSfx('quack', { pitch: 1.35, volume: 0.6 });
  }

  private float(dt: number): void {
    const { one, cfg, sky, scene } = this;
    if (!one) return;
    one.t += dt;
    // Quickly into view, then slowly.
    one.y += (one.up > 0 ? -420 : one.y < 250 ? 260 : cfg.sink) * dt;
    one.up -= dt;
    if (one.y > 930 && one.up <= 0) {
      one.up = 1.1;
      app.audio.playSfx('whoosh', { pitch: 1.3, volume: 0.5 });
      for (const dx of [-60, 0, 60]) puff(scene, one.x + dx, one.y + 130, 0xffffff, 6);
    }
    const sway = Math.sin(one.t * 1.7);
    const x = one.x + 55 * sway;
    one.duck.setPosition(x - 8 * sway, one.y).setAngle(sway * 9);
    one.umbrella.setPosition(x + 10 * sway, one.y - 118).setAngle(sway * 12);
    const c = sky.hero.container;
    if (one.y > 200 && Phaser.Math.Distance.Between(x, one.y, c.x, c.y - 90) < NEAR) this.catch();
  }

  private catch(): void {
    const { scene, cfg, sky } = this;
    const { duck, umbrella } = this.one!;
    this.one = undefined;
    const n = this.n++;
    const last = this.n === cfg.xs.length;
    this.ctx.hand.hide();
    app.audio.playSfx('pop');
    app.audio.playSfx('quack', { pitch: 1.25 });
    app.haptics.play('success');
    sky.hero.happy(true);
    // The umbrella flies away by itself.
    scene.tweens.add({ targets: umbrella, x: umbrella.x + 260, y: -260, angle: 200, duration: 1500, ease: 'Sine.easeIn', onComplete: () => umbrella.destroy() });
    const from = { x: duck.x, y: duck.y, angle: duck.angle };
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 480,
      ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        const s = sky.hero.seat(DucksStep.SEATS[n]);
        duck.setPosition(Phaser.Math.Linear(from.x, s.x, k), Phaser.Math.Linear(from.y, s.y - duck.displayHeight * 0.34, k) - 110 * Math.sin(k * Math.PI)).setAngle(from.angle * (1 - k));
      },
      onComplete: () => {
        sky.riders.push({ img: duck, seat: DucksStep.SEATS[n] });
        sky.jiggle();
        sky.hero.land();
        sparkleBurst(scene, duck.x, duck.y, 16);
        app.audio.playSfx('boing', { pitch: 1.3, volume: 0.6 });
        if (last) return this.mask(duck);
        app.voice.say(cfg.voice.got);
        scene.time.delayedCall(1100, () => sky.hero.happy(false));
        scene.time.delayedCall(900, () => !this.isEnding && this.next());
      },
    });
  }

  /** Who is wearing Kite's mask? */
  private mask(duck: Phaser.GameObjects.Image): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    const c = sky.hero.container;
    scene.time.delayedCall(700, () => {
      const { scaleX, scaleY } = duck;
      const other = addArt(scene, 0, 0, cfg.masked);
      duck.setTexture(other.texture.key, other.frame.name).setScale(scaleX, scaleY);
      other.destroy();
      sky.hero.wear('mask', false);
      sky.hero.happy(false);
      puff(scene, duck.x, duck.y, 0xffffff, 12);
      sparkleBurst(scene, duck.x, duck.y, 20);
      app.audio.playSfx('giggle', { pitch: 1.2 });
      app.audio.playSfx('quack', { pitch: 1.1 });
      app.voice.say(cfg.voice.mask);
      sky.jiggle();
    });
    scene.time.delayedCall(3700, () => {
      sky.hero.happy(true);
      sky.jiggle();
      app.audio.playSfx('cheer');
      confettiBurst(scene, c.x, c.y - 60);
      app.voice.say(cfg.voice.done);
    });
    scene.time.delayedCall(6100, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
