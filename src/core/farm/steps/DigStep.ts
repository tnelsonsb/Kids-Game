import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { sparkleBurst } from '../../fx/particles';
import type { Spot } from '../Garden';
import type { DigStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/**
 * DIG: the child taps the bed (anywhere near a spot counts; a tap far away digs the next
 * spot anyway): the spade comes down, digs twice, and leaves a hole. Every spot dug = done.
 */
export class DigStep extends FarmStep<DigStepConfig> {
  private spade!: Phaser.GameObjects.Image;
  /** Spots being dug right now (quick taps go to the next one). */
  private pending = new Set<Spot>();

  start(): void {
    const { scene, cfg } = this;
    const garden = this.farm.garden;
    // The spade waits over the first spot.
    const s0 = garden.spots[0];
    this.spade = addArt(scene, s0.x + 40, s0.y - 170, cfg.spade).setDepth(300).setOrigin(0.5, 0.95).setAngle(15).setAlpha(0);
    scene.tweens.add({ targets: this.spade, alpha: 1, duration: 300 });
    this.onCleanup(() => this.spade.destroy());
    app.voice.say(cfg.voice.intro);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      // Near a spot: that one. Anywhere else low on the screen: the next one.
      const s = garden.nearest(pt, this.free) ?? (pt.y > 600 ? garden.first(this.free) : undefined);
      if (!s) return;
      this.ctx.hand.hide();
      this.dig(s);
    });

    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      const s = garden.first(this.free);
      if (!s) return;
      const pt = garden.point(s);
      this.ctx.hand.showTap(pt.x, pt.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private free = (x: Spot): boolean => !x.dug && !this.pending.has(x);

  private dig(s: Spot): void {
    const { scene } = this;
    const garden = this.farm.garden;
    this.pending.add(s);
    const sp = this.spade;
    scene.tweens.killTweensOf(sp);
    const b = baseScale(sp);
    sp.setScale(b.x, b.y).setAlpha(1);
    app.audio.playSfx('whoosh', { volume: 0.5 });
    scene.tweens.chain({
      targets: sp,
      tweens: [
        { x: s.x + 30, y: s.y - 150, angle: 15, duration: 220, ease: 'Sine.easeOut' },
        { y: s.y - 20, angle: 5, duration: 160, ease: 'Quad.easeIn' },
        { y: s.y - 120, angle: 30, duration: 200, ease: 'Sine.easeOut' },
        { y: s.y - 20, angle: 5, duration: 160, ease: 'Quad.easeIn' },
        { y: s.y - 160, angle: 35, duration: 260, ease: 'Sine.easeOut' },
      ],
    });
    scene.time.delayedCall(380, () => {
      app.audio.playSfx('scrape', { volume: 0.6 });
      app.haptics.play('light');
    });
    scene.time.delayedCall(740, () => {
      app.audio.playSfx('scrape', { volume: 0.7, pitch: 1.15 });
      app.haptics.play('medium');
      this.pending.delete(s);
      garden.dig(s);
      if (garden.spots.every((x) => x.dug)) this.done();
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
    for (const s of this.farm.garden.spots) sparkleBurst(scene, s.x, s.y - 20, 8);
    scene.tweens.add({ targets: this.spade, alpha: 0, y: this.spade.y - 80, delay: 600, duration: 400 });
    scene.time.delayedCall(2000, () => this.finish());
  }
}
