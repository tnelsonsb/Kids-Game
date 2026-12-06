import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { breathe, popIn, squash, wobble } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { GrowStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** Taps closer together than this only wiggle the sun (the plants are still growing). */
const COOLDOWN = 700;

/**
 * GROW: a big smiling sun comes out. Every tap (anywhere) makes it shine: warm sparkles
 * rain on the bed and every plant grows a bit. On the last tap the vegetables' tops
 * peek out of the soil, ready to pick.
 */
export class GrowStep extends FarmStep<GrowStepConfig> {
  private sun!: Phaser.GameObjects.Image;
  private taps = 0;
  private lastTap = -COOLDOWN;
  private ready = false;

  start(): void {
    const { scene, cfg } = this;
    this.sun = addArt(scene, cfg.sun.at.x, cfg.sun.at.y, cfg.sun.key).setDepth(30);
    popIn(scene, this.sun, 200, 600);
    scene.time.delayedCall(900, () => {
      if (!this.sun.active) return;
      breathe(scene, this.sun, 0.04, 1100);
      this.ready = true;
    });
    // The sun turns slowly (something always moves).
    scene.tweens.add({ targets: this.sun, angle: { from: -6, to: 6 }, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.onCleanup(() => {
      scene.tweens.killTweensOf(this.sun);
      this.sun.destroy();
    });
    app.voice.say(cfg.voice.intro);

    this.onInput('pointerdown', () => this.shine());

    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      this.ctx.hand.showTap(this.sun.x, this.sun.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private shine(): void {
    if (this.isEnding || !this.ready) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    squash(scene, this.sun, 0.12);
    app.haptics.play('light');
    if (scene.time.now - this.lastTap < COOLDOWN) {
      wobble(scene, this.sun, 8);
      app.audio.playSfx('tap', { volume: 0.5 });
      return;
    }
    this.lastTap = scene.time.now;
    this.taps++;
    app.audio.playSfx('rise', { pitch: 0.9 + this.taps * 0.1 });
    sparkleBurst(scene, this.sun.x, this.sun.y, 16, [0xffffff, 0xffe066, 0xffc23d]);
    const garden = this.farm.garden;
    const g = this.taps / cfg.taps;
    garden.spots.forEach((s, i) => {
      // Warm sunshine floats down onto each plant, then it grows.
      this.sunbeam(s.x, s.y - 40, i * 60);
      scene.time.delayedCall(450 + i * 60, () => garden.setGrowth(s, g));
    });
    if (this.taps >= cfg.taps) scene.time.delayedCall(900, () => this.done());
    else if (cfg.voice.grow) app.voice.say(cfg.voice.grow);
  }

  /** A little glowing ball that floats from the sun down to a plant. */
  private sunbeam(x: number, y: number, delay: number): void {
    const { scene } = this;
    const dot = scene.add.image(this.sun.x, this.sun.y, 'fx.star').setTint(0xffe066).setDepth(310).setScale(0.3).setAlpha(0);
    scene.tweens.add({
      targets: dot,
      x,
      y,
      alpha: { from: 1, to: 0.9 },
      angle: 180,
      delay,
      duration: 450,
      ease: 'Sine.easeIn',
      onComplete: () => {
        sparkleBurst(scene, x, y, 5, [0xffffff, 0xffe066]);
        dot.destroy();
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    const b = baseScale(this.sun);
    scene.tweens.add({ targets: this.sun, y: this.sun.y - 40, scaleX: b.x * 0.8, scaleY: b.y * 0.8, delay: 1400, duration: 600, ease: 'Sine.easeInOut' });
    scene.time.delayedCall(2600, () => this.finish());
  }
}
