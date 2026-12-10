import Phaser from 'phaser';
import { app } from '../../../app/context';
import { wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import type { PlayStepConfig } from '../types';
import { WinterStep } from './WinterStep';

/**
 * PLAY: the snowman (or the tree) is finished and comes alive. Tap it: it hops and
 * wiggles, snow puffs off it, it giggles. After a few taps everybody cheers.
 * Tapping Bear makes him hop too.
 */
export class PlayStep extends WinterStep<PlayStepConfig> {
  private taps = 0;

  start(): void {
    const { cfg } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const target = this.target;
      if (target.hits(pt.x, pt.y, 80)) this.tickle(pt);
      else if (Phaser.Math.Distance.Between(pt.x, pt.y, this.winter.bear.container.x, this.winter.bear.container.y - 80) < 150) {
        this.winter.bear.hop(30);
        app.audio.playSfx('boing', { pitch: 1.2 });
      }
    });
    this.ctx.setHint((count) => {
      const m = this.target.middle;
      this.ctx.hand.showTap(m.x, m.y);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private get target() {
    return this.cfg.target === 'tree' ? this.winter.tree : this.winter.snowman();
  }

  private tickle(pt: { x: number; y: number }): void {
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.taps++;
    if (cfg.target === 'snowman') this.winter.snowman().wiggle();
    else wobble(scene, this.winter.tree.container, 4);
    puff(scene, pt.x, pt.y, 0xffffff, 10);
    sparkleBurst(scene, pt.x, pt.y, 8);
    app.audio.playSfx('boing', { pitch: 0.9 + Math.random() * 0.4 });
    app.audio.playSfx('jingle', { volume: 0.5 });
    app.haptics.play('medium');
    if (this.taps >= cfg.taps) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const m = this.target.middle;
    scene.time.delayedCall(400, () => {
      confettiBurst(scene, m.x, m.y - 100, 60);
      app.audio.playSfx('cheer');
      app.voice.say(cfg.voice.done);
      this.winter.cheerBear();
      this.winter.bear.wave(1500);
    });
    scene.time.delayedCall(2600, () => this.finish());
  }
}
