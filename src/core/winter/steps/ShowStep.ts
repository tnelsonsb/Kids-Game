import Phaser from 'phaser';
import { app } from '../../../app/context';
import { confettiBurst, sparkleBurst, tapRipple } from '../../fx/particles';
import type { ShowStepConfig } from '../types';
import { WinterStep } from './WinterStep';

/** How fast the color change spreads out from the finger (ms per stage px). */
const SPREAD = 0.7;

/**
 * THE LIGHT SHOW: tap anywhere and every light in the street changes color, in a wave
 * that spreads out from the finger (with a jingle). After a few taps, a big finish.
 */
export class ShowStep extends WinterStep<ShowStepConfig> {
  private taps = 0;
  private palette = 0;
  private lastTap = 0;

  start(): void {
    const { cfg } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const now = this.scene.time.now;
      if (now - this.lastTap < 250) return;
      this.lastTap = now;
      this.wave(this.stagePoint(p));
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showTap(800, 600);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private wave(pt: { x: number; y: number }): void {
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.taps++;
    this.palette++;
    const colors = this.ctx.recipe.lightColors;
    tapRipple(scene, pt.x, pt.y);
    sparkleBurst(scene, pt.x, pt.y, 10);
    app.audio.playSfx('jingle');
    app.audio.playSfx('note', { pitch: Math.pow(2, ((this.taps * 4) % 13) / 12) });
    app.haptics.play('light');
    this.winter.bear.hop(20);
    // Every light, in order of how far it is from the finger.
    for (const lights of this.winter.allLights) {
      lights.bulbs.forEach((b, i) => {
        const m = b.img.getWorldTransformMatrix();
        const d = Phaser.Math.Distance.Between(pt.x, pt.y, m.tx, m.ty);
        // (Each tap: all one color, or a rainbow pattern every other time.)
        const color = this.taps % 2 ? colors[this.palette % colors.length] : colors[(i + this.palette) % colors.length];
        scene.time.delayedCall(d * SPREAD, () => b.img.active && lights.recolor(b, color));
      });
    }
    if (this.taps >= cfg.taps) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    scene.time.delayedCall(900, () => {
      confettiBurst(scene, 800, 400, 70);
      app.audio.playSfx('cheer');
      app.voice.say(cfg.voice.done);
      this.winter.cheerBear();
      this.winter.bear.wave(1500);
    });
    scene.time.delayedCall(3200, () => this.finish());
  }
}
