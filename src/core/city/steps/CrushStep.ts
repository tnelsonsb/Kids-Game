import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { GARBAGE_TRUCK as RIG } from '../rigs';
import { OFF_STAGE } from '../City';
import type { CrushStepConfig } from '../types';
import { CityStep } from './CityStep';

/** The lever's angles: resting, and pulled all the way. */
const UP = -34;
const DOWN = 46;
/** How far a finger pulls the lever all the way (stage px, in any direction). */
const PULL = 240;

/**
 * CRUSH THE LOAD: the truck comes closer, and a big lever with a red knob stands beside it.
 * Pull it (or just tap it: it pulls itself) and the press squeezes the load, squish! A few
 * pulls and it's small. Then Bear drives off to the recycling center.
 */
export class CrushStep extends CityStep<CrushStepConfig> {
  private busy = true;
  private pulls = 0;
  private from?: { x: number; y: number };
  private frac = 0;
  private lever!: Phaser.GameObjects.Image;
  private base!: Phaser.GameObjects.Image;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    const { truck } = this.city;
    const ground = this.ctx.recipe.truck.groundY;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    if (truck.fullness === 0) truck.setFull(1);

    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: truck.container,
      x: cfg.park.x,
      y: truck.standOn(ground + 40, cfg.park.scale),
      scale: cfg.park.scale,
      duration: 800,
      ease: 'Sine.easeInOut',
      onComplete: () => setBaseScale(truck.container, cfg.park.scale),
    });

    const at = cfg.lever.at;
    this.lever = addArt(scene, at.x, at.y - 40, cfg.lever.handle).setOrigin(RIG.leverOrigin.x, RIG.leverOrigin.y).setDepth(118).setAngle(UP).setVisible(false);
    this.base = addArt(scene, at.x, at.y, cfg.lever.base).setDepth(119).setVisible(false);
    scene.time.delayedCall(850, () => {
      this.lever.setVisible(true);
      this.base.setVisible(true);
      popIn(scene, this.base, 0, 400);
      popIn(scene, this.lever, 80, 450);
      app.audio.playSfx('pop');
      scene.time.delayedCall(500, () => (this.busy = false));
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (!this.near(pt) && !truck.hits(pt)) return;
      this.ctx.hand.hide();
      this.from = pt;
      this.frac = 0;
      app.audio.playSfx('ratchet', { volume: 0.7 });
      app.haptics.play('medium');
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.busy || !this.from || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.pullTo(Math.max(this.frac, Phaser.Math.Clamp(Phaser.Math.Distance.Between(pt.x, pt.y, this.from.x, this.from.y) / PULL, 0, 1)));
      if (this.frac >= 1) this.squish();
    });
    this.onInput('pointerup', () => {
      if (this.busy || !this.from) return;
      // Let go halfway, or only tapped: the lever goes the rest of the way by itself.
      this.busy = true;
      const t = { f: this.frac };
      scene.tweens.add({ targets: t, f: 1, duration: 420 * (1 - this.frac) + 60, ease: 'Sine.easeIn', onUpdate: () => this.pullTo(t.f), onComplete: () => this.squish() });
    });
    this.onCleanup(() => {
      this.lever.destroy();
      this.base.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      this.ctx.hand.showDrag(this.knob, { x: at.x + 190, y: at.y - 200 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where the red knob is now. */
  private get knob(): { x: number; y: number } {
    const a = Phaser.Math.DegToRad(this.lever.angle);
    return { x: this.lever.x + Math.sin(a) * 272, y: this.lever.y - Math.cos(a) * 272 };
  }

  private near(pt: { x: number; y: number }): boolean {
    const at = this.cfg.lever.at;
    return Math.abs(pt.x - at.x) < 290 && pt.y > at.y - 470 && pt.y < at.y + 140;
  }

  /** The lever this far down (0..1): the press moves along with it. */
  private pullTo(frac: number): void {
    this.frac = frac;
    this.lever.setAngle(Phaser.Math.Linear(UP, DOWN, frac));
    this.city.truck.setSqueeze((this.pulls + frac) / this.cfg.pulls);
    const now = this.scene.time.now;
    if (now - this.lastSound > 200) {
      this.lastSound = now;
      app.audio.playSfx('ratchet', { volume: 0.4, pitch: 0.8 + frac * 0.5 });
    }
  }

  /** All the way: squish! The lever springs back up. */
  private squish(): void {
    const { scene } = this;
    const { truck } = this.city;
    this.busy = true;
    this.from = undefined;
    this.pullTo(1);
    this.pulls++;
    this.frac = 0;
    const w = truck.window;
    app.audio.playSfx('squish', { pitch: 1.15 - this.pulls * 0.12 });
    app.audio.playSfx('clunk', { volume: 0.7 });
    app.haptics.play('medium');
    puff(scene, w.x - 60, w.y - 150, 0xfff1d6, 8);
    squash(scene, truck.container, 0.07);
    this.city.bear.nod();
    if (this.pulls >= this.cfg.pulls) {
      this.done();
      return;
    }
    scene.tweens.add({ targets: this.lever, angle: UP, duration: 420, delay: 120, ease: 'Back.easeOut', onComplete: () => (this.busy = false) });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { truck } = this.city;
    this.ctx.hand.hide();
    const w = truck.window;
    sparkleBurst(scene, w.x, w.y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.city.bear.happy();
    app.voice.say(cfg.voice.done);
    stretch(scene, this.lever, 0.1);
    // The press goes back; the load stays small.
    const t = { p: 1 };
    scene.tweens.add({ targets: t, p: 0, delay: 500, duration: 600, ease: 'Sine.easeInOut', onUpdate: () => truck.movePress(t.p) });
    scene.tweens.add({ targets: [this.lever, this.base], scale: 0, delay: 900, duration: 300, ease: 'Back.easeIn' });
    scene.time.delayedCall(1900, () => {
      app.audio.playSfx('honk');
      app.audio.playSfx('vroom');
      truck.driveTo(OFF_STAGE.right, 1700, () => this.finish());
    });
  }
}
