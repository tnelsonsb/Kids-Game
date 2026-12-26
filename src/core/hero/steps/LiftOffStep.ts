import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { breathe, popIn } from '../../fx/juice';
import { confettiBurst, puff, trailSparkle } from '../../fx/particles';
import type { LiftOffStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** This long and she is down as low as she goes (ms); so long, and she goes by herself. */
const FULL = 1500;
const LONGEST = 4500;

/**
 * LIFT OFF: hold the button (or anywhere) and Kite goes down, lower and lower; let go, and whoosh! A quick tap
 * works too: then she goes down by herself first.
 */
export class LiftOffStep extends SkyStep<LiftOffStepConfig> {
  private button!: Phaser.GameObjects.Image;
  private down = false;
  private started = false;
  private t = 0;
  private notes = 0;

  start(): void {
    const { scene, cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.button = addArt(scene, cfg.button.x, cfg.button.y, cfg.button.key).setDepth(620);
    popIn(scene, this.button);
    scene.time.delayedCall(500, () => !this.started && breathe(scene, this.button, 0.08, 700));
    this.onCleanup(() => this.button.destroy());
    this.onInput('pointerdown', () => {
      if (this.isEnding || this.down) return;
      this.down = true;
      this.ctx.hand.hide();
      app.haptics.play('medium');
      scene.tweens.killTweensOf(this.button);
      const b = baseScale(this.button);
      scene.tweens.add({ targets: this.button, scaleX: b.x * 1.06, scaleY: b.y * 0.84, duration: 90 });
      if (!this.started) app.voice.say(cfg.voice.hold);
      this.started = true;
    });
    this.onInput('pointerup', () => (this.down = false));
    this.everyFrame((dt) => {
      if (!this.started || this.isEnding) return;
      this.t += dt * 1000;
      const k = Math.min(1, this.t / FULL);
      sky.hero.crouch(0.72 * k + (k === 1 ? 0.03 * Math.sin(this.t / 28) : 0));
      if (this.t > this.notes * 280 && this.notes < 6) app.audio.playSfx('note', { pitch: 2 ** (this.notes++ / 6), volume: 0.6 });
      if ((!this.down && this.t > 900) || this.t > LONGEST) this.whoosh();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.started) return;
      this.ctx.hand.showTap(cfg.button.x + 30, cfg.button.y + 30);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private whoosh(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    const c = sky.hero.container;
    this.button.disableInteractive();
    scene.tweens.killTweensOf(this.button);
    scene.tweens.add({ targets: this.button, scale: 0, duration: 260, ease: 'Back.easeIn' });
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('whoosh', { pitch: 0.8 });
    app.audio.playSfx('flap');
    app.haptics.play('success');
    for (const dx of [-110, 0, 110]) puff(scene, c.x + dx, sky.at.y || c.y + 150, 0xffffff, 10);
    sky.hero.jump();
    sky.hero.happy(true);
    // Straight up; the hill falls away, and the clouds rush down.
    sky.room.top = 330;
    sky.takeOff({ x: cfg.up.x, y: 330 });
    sky.slideOut(900);
    scene.tweens.add({ targets: sky, fall: 2600, duration: 500, yoyo: true, hold: 700, ease: 'Sine.easeInOut', onComplete: () => (sky.fall = 0) });
    const trail = scene.time.addEvent({ delay: 45, repeat: 26, callback: () => trailSparkle(scene, c.x - 30, c.y + 110) });
    this.onCleanup(() => trail.remove());
    scene.time.delayedCall(700, () => sky.hero.loop());
    scene.time.delayedCall(1100, () => {
      app.audio.playSfx('cheer');
      confettiBurst(scene, c.x, c.y);
    });
    scene.time.delayedCall(1900, () => {
      sky.room.top = 430;
      sky.target = 520;
      sky.steer(cfg.up);
    });
    scene.time.delayedCall(2700, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
