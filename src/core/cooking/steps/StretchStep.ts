import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, squash, stretch } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { StretchStepConfig } from '../types';
import { Step } from './Step';

/**
 * STRETCH: rub or swipe on the dough and it grows, wobbles and squishes.
 * Taps count a little too, so even a tapper gets there.
 */
export class StretchStep extends Step<StretchStepConfig> {
  private travelled = 0;
  private active = false;
  private last = { x: 0, y: 0 };
  private lastSound = 0;
  private lastWobble = 0;

  start(): void {
    const { scene, dish } = this;
    dish.setGrowth(0);
    dish.setVisible(true);
    popIn(scene, dish.baseImage, 150, 500);
    this.ctx.setBoardVisible(true);
    if (this.cfg.voice.intro) app.voice.say(this.cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const p = this.stagePoint(pointer);
      if (!this.near(p)) return;
      this.active = true;
      this.last = p;
      this.addTravel(70, p); // a tap is worth a little
    });
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.active || !pointer.isDown) return;
      const p = this.stagePoint(pointer);
      const d = Phaser.Math.Distance.Between(p.x, p.y, this.last.x, this.last.y);
      this.last = p;
      if (d > 2 && this.near(p)) this.addTravel(Math.min(d, 90), p);
    });
    this.onInput('pointerup', () => (this.active = false));

    this.ctx.setHint((count) => {
      const r = Math.max(80, dish.radius);
      this.ctx.hand.showDrag({ x: dish.x - r, y: dish.y + 10 }, { x: dish.x + r, y: dish.y - 10 });
      if (this.cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(this.cfg.voice.hint);
    });
  }

  /** Generous: anywhere within 1.6x the dough's size counts. */
  private near(p: { x: number; y: number }): boolean {
    const r = Math.max(170, this.dish.radius * 1.6);
    return Phaser.Math.Distance.Between(p.x, p.y, this.dish.x, this.dish.y) < r;
  }

  private addTravel(d: number, p: { x: number; y: number }): void {
    if (this.isFinished) return;
    const now = this.scene.time.now;
    this.travelled += d;
    const progress = Math.min(1, this.travelled / this.cfg.rubDistance);
    const changedStage = this.dish.setGrowth(progress);

    if (changedStage) {
      stretch(this.scene, this.dish.container, 0.25, 520);
      app.audio.playSfx('pop');
      sparkleBurst(this.scene, this.dish.x, this.dish.y, 10);
    } else if (now - this.lastWobble > 140) {
      this.lastWobble = now;
      squash(this.scene, this.dish.container, 0.09, 300);
    }
    if (now - this.lastSound > 210) {
      this.lastSound = now;
      app.audio.playSfx(this.cfg.sound, { pitch: 0.8 + Math.random() * 0.45 });
      app.haptics.play('light');
      if (this.cfg.puff) this.puffAt(p);
    }
    if (progress >= 1) this.done();
  }

  private puffAt(p: { x: number; y: number }): void {
    const puff = addArt(this.scene, p.x, p.y, this.cfg.puff!).setDepth(400).setAlpha(0.85);
    const b = puff.scaleX;
    puff.setScale(b * 0.4);
    this.scene.tweens.add({
      targets: puff,
      scale: b * 1.2,
      alpha: 0,
      y: p.y - 40,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.active = false;
    this.ctx.hand.hide();
    const { scene, dish } = this;
    stretch(scene, dish.container, 0.3, 600);
    sparkleBurst(scene, dish.x, dish.y, 24);
    app.audio.playSfx('sparkle');
    if (this.cfg.voice.done) app.voice.say(this.cfg.voice.done);
    scene.time.delayedCall(1400, () => this.finish());
  }
}
