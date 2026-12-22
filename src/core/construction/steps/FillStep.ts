import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { layerFor } from '../../three/mode';
import { HoldButton } from '../../ui/HoldButton';
import type { FillStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

const WATER = 0x4fbff5;
const WATER_LIGHT = 0x9fe0ff;
const INK = 0x4a2c1d;
/** How long the water runs by itself at the start (ms), sweeping across the pool. */
const AUTO_MS = 1300;
/** How big the water starts (a puddle at the bottom) before it fills up. */
const START = 0.3;

type P = { x: number; y: number };

/**
 * FILL THE POOL: a hose lies by the pool. Touch anywhere and water arcs out of it into
 * the pool, landing under the finger (it can only land IN the pool: never wrong);
 * sliding moves the splash, tapping gives a little squirt. The water rises until the
 * pool is full. Like the cement pour, it STARTS BY ITSELF so the child sees what
 * happens, then the hand says "your turn".
 */
export class FillStep extends ConstructionStep<FillStepConfig> {
  private hold!: HoldButton;
  private hose!: Phaser.GameObjects.Image;
  private water!: Phaser.GameObjects.Image;
  private stream!: Phaser.GameObjects.Graphics;
  private target!: P;
  private aiming = false;
  private auto = 0;
  private busy = true;
  private lastSplash = 0;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    this.hose = addArt(scene, cfg.hose.at.x, cfg.hose.at.y, cfg.hose.key).setDepth(60);
    popIn(scene, this.hose, 200, 500);
    this.water = addArt(scene, cfg.water.at.x, cfg.water.at.y, cfg.water.key).setDepth(51).setAlpha(0);
    this.setLevel(0);
    this.stream = scene.add.graphics().setDepth(59);
    this.hold = new HoldButton(scene, undefined, cfg.fillMs, 600);
    this.target = { ...cfg.pool.at };
    scene.time.delayedCall(900, () => {
      app.audio.playSfx('pop');
      this.busy = false;
      this.auto = AUTO_MS;
      this.hold.press();
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.target = this.landing(this.stagePoint(p));
      this.aiming = true;
      this.hold.press();
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.aiming && p.isDown) this.target = this.landing(this.stagePoint(p));
    });
    this.onInput('pointerup', () => {
      this.aiming = false;
      if (this.auto <= 0) this.hold.release();
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.stream.destroy();
      this.hose.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy || this.auto > 0) return;
      this.ctx.hand.showTap(cfg.pool.at.x, cfg.pool.at.y);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where water lands for a touch here: the nearest spot inside the pool. */
  private landing(pt: P): P {
    const { at, rx, ry } = this.cfg.pool;
    const dx = (pt.x - at.x) / rx;
    const dy = (pt.y - at.y) / ry;
    const d = Math.hypot(dx, dy);
    if (d <= 1) return pt;
    return { x: at.x + (dx / d) * rx, y: at.y + (dy / d) * ry };
  }

  /** The water at fill level p (0..1): a puddle that grows to the brim. */
  private setLevel(p: number): void {
    const b = baseScale(this.water);
    const s = START + (1 - START) * p;
    this.water.setScale(b.x * s, b.y * s).setAlpha(Math.min(1, 0.4 + p * 2));
  }

  private update(time: number, delta: number): void {
    if (this.busy || this.isEnding) return;
    const { cfg } = this;
    if (this.auto > 0) {
      // Running by itself: the splash sweeps across the pool (unless a finger took over).
      this.auto -= delta;
      if (!this.aiming) {
        const { at, rx } = cfg.pool;
        const t = 1 - Math.max(0, this.auto) / AUTO_MS;
        this.target = { x: at.x + rx * 0.7 - t * rx * 1.4, y: at.y };
      }
      if (this.auto <= 0 && !this.aiming) {
        this.hold.release();
        this.ctx.hand.showTap(cfg.pool.at.x, cfg.pool.at.y);
        if (cfg.voice.hint) app.voice.say(cfg.voice.hint, { interrupt: false });
      }
    }
    const on = this.hold.tick(delta);
    this.stream.clear();
    if (!on) return;
    this.drawStream(cfg.hose.nozzle, this.target, time);
    if (time - this.lastSplash > 120) {
      this.lastSplash = time;
      puff(this.scene, this.target.x, this.target.y - 6, Math.random() < 0.5 ? WATER : WATER_LIGHT, 3);
    }
    if (time - this.lastSound > 320) {
      this.lastSound = time;
      app.audio.playSfx('splash', { volume: 0.45, pitch: 0.9 + Math.random() * 0.3 });
      app.haptics.play('light');
    }
    this.setLevel(this.hold.progress);
    if (this.hold.progress >= 1) this.done();
  }

  /** An arc of water from the nozzle up a little and down into the pool. */
  private drawStream(from: P, to: P, time: number): void {
    const wob = Math.sin(time / 80) * 6;
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(from.x, from.y),
      new Phaser.Math.Vector2((from.x + to.x) / 2, Math.min(from.y, to.y) - 140 + wob),
      new Phaser.Math.Vector2(to.x, to.y),
    );
    const pts = curve.getPoints(20);
    // (3D has no ink outlines: a deeper blue edge instead.)
    if (layerFor(this.scene)) this.stream.lineStyle(19, 0x2f9bd6, 1).strokePoints(pts);
    else this.stream.lineStyle(20, INK, 0.5).strokePoints(pts);
    this.stream.lineStyle(14, WATER, 1).strokePoints(pts);
    this.stream.lineStyle(5, WATER_LIGHT, 1).strokePoints(pts);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.stream.clear();
    this.setLevel(1);
    squash(scene, this.water, 0.08);
    sparkleBurst(scene, cfg.pool.at.x, cfg.pool.at.y - 20, 28);
    app.audio.playSfx('sparkle');
    app.audio.playSfx('splash');
    app.haptics.play('success');
    this.site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    // The hose is tidied away (the crane needs the space).
    scene.tweens.add({ targets: this.hose, alpha: 0, scale: this.hose.scale * 0.6, delay: 800, duration: 400 });
    scene.time.delayedCall(1800, () => this.finish());
  }
}
