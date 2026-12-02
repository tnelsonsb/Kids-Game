import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, popIn, squash } from '../../fx/juice';
import { crumbs, sparkleBurst, trailSparkle } from '../../fx/particles';
import type { LidStepConfig } from '../types';
import { Step } from './Step';

const LANDED_SCALE = 0.93;
const LANDED_ANGLE = -5;

/**
 * LID: the top slice of bread waits at the side. Drag it onto the sandwich (let go
 * anywhere near it), or just TAP it and it hops on by itself. Squish! Fillings near
 * the edge peek out from underneath.
 */
export class LidStep extends Step<LidStepConfig> {
  private lid!: Phaser.GameObjects.Image;
  private held = false;
  private downAt = { x: 0, y: 0 };
  private grab = { x: 0, y: 0 };
  private lastTrail = 0;

  start(): void {
    const { scene, cfg } = this;
    this.ctx.setBoardVisible(true);
    this.lid = addArt(scene, cfg.home.x, cfg.home.y, cfg.lid).setDepth(300);
    this.lid.setScale(this.lid.scaleX * cfg.homeScale);
    popIn(scene, this.lid, 150, 500);
    scene.time.delayedCall(700, () => !this.held && !this.isFinished && bob(scene, this.lid, 10, 1100));
    this.onCleanup(() => this.lid.destroy());
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.press(this.stagePoint(pointer)));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.held || !pointer.isDown) return;
      const p = this.stagePoint(pointer);
      this.lid.setPosition(p.x + this.grab.x, p.y + this.grab.y);
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, this.lid.x, this.lid.y);
      }
    });
    this.onInput('pointerup', (pointer: Phaser.Input.Pointer) => this.release(this.stagePoint(pointer)));

    this.ctx.setHint((count) => {
      if (this.held) return;
      this.ctx.hand.showDrag({ x: this.lid.x, y: this.lid.y }, { x: this.dish.x, y: this.dish.y });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private press(p: { x: number; y: number }): void {
    if (this.isFinished || this.held) return;
    const r = Math.max(170, this.lid.displayWidth * 0.7);
    if (Phaser.Math.Distance.Between(p.x, p.y, this.lid.x, this.lid.y) > r) return;
    this.held = true;
    this.downAt = p;
    this.grab = { x: this.lid.x - p.x, y: this.lid.y - p.y };
    this.scene.tweens.killTweensOf(this.lid);
    const b = baseScale(this.lid);
    this.scene.tweens.add({ targets: this.lid, scaleX: b.x * this.cfg.homeScale * 1.15, scaleY: b.y * this.cfg.homeScale * 1.15, duration: 140, ease: 'Back.easeOut' });
    app.audio.playSfx('pickup');
    app.haptics.play('light');
  }

  private release(p: { x: number; y: number }): void {
    if (!this.held) return;
    this.held = false;
    const tapped = Phaser.Math.Distance.Between(p.x, p.y, this.downAt.x, this.downAt.y) < 25;
    const near = Phaser.Math.Distance.Between(this.lid.x, this.lid.y, this.dish.x, this.dish.y) < this.dish.radius * 1.3;
    if (tapped || near) {
      this.putOn();
      return;
    }
    // Not close enough: back it goes, to try again.
    const b = baseScale(this.lid);
    app.audio.playSfx('dropBack');
    this.scene.tweens.add({ targets: this.lid, x: this.cfg.home.x, y: this.cfg.home.y, scaleX: b.x * this.cfg.homeScale, scaleY: b.y * this.cfg.homeScale, duration: 450, ease: 'Sine.easeInOut' });
  }

  /** It flies over, lands on top (squish!), and becomes part of the dish. */
  private putOn(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, dish } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('whoosh');
    const b = baseScale(this.lid);
    scene.tweens.add({
      targets: this.lid,
      x: dish.x,
      y: dish.y,
      scaleX: b.x * dish.scale * LANDED_SCALE,
      scaleY: b.y * dish.scale * LANDED_SCALE,
      angle: LANDED_ANGLE,
      duration: 420,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.lid.setVisible(false);
        // A little smaller and a little crooked, like a real sandwich: fillings peek out.
        const top = dish.addTop(cfg.lid).setAngle(LANDED_ANGLE);
        top.setScale(top.scaleX * LANDED_SCALE);
        squash(scene, dish.container, 0.2, 520);
        app.audio.playSfx(cfg.sound);
        app.audio.playSfx('boing', { volume: 0.5 });
        app.haptics.play('success');
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.6;
          crumbs(scene, dish.x + Math.cos(a) * dish.radius * 0.8, dish.y + Math.sin(a) * dish.radius * 0.8, 'chars.crumb', 4);
        }
        sparkleBurst(scene, dish.x, dish.y, 24);
        app.audio.playSfx('sparkle');
        if (cfg.voice.done) app.voice.say(cfg.voice.done);
        scene.time.delayedCall(1600, () => this.finish());
      },
    });
  }
}
