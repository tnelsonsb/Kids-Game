import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { squash } from '../../fx/juice';
import { confettiBurst, puff } from '../../fx/particles';
import { sized } from '../sized';
import type { DonutStepConfig, Point } from '../types';
import { StrongStep } from './StrongStep';

/** How far in front of him the donut is. */
const ARMS = 205;

/**
 * THE DONUT rolls off the bakery's roof and down the hill. Tug stops it. Every tap (anywhere) pushes it up a bit; when
 * nobody taps it slips back a little, never far. At the top one big push sends it back onto the roof.
 */
export class DonutStep extends StrongStep<DonutStepConfig> {
  private donut!: Phaser.GameObjects.Image;
  private bakery!: Phaser.GameObjects.Image;
  private x = 0;
  private to = 0;
  private best = 0;
  private pushed = 0;
  private rest = 0;
  private ready = false;

  start(): void {
    const { scene, cfg, ground } = this;
    const b = cfg.bakery;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.bakery = sized(addArt(scene, b.x, b.y, b.key).setOrigin(0.5, 1).setDepth(20), b.scale);
    this.donut = sized(addArt(scene, b.x, this.roof, cfg.donut.key).setDepth(105), cfg.donut.scale);
    this.onCleanup(() => [this.bakery, this.donut].forEach((o) => o.destroy()));
    ground.stand({ x: cfg.from - ARMS, y: this.line(cfg.from - ARMS) });
    // It wobbles... and off it rolls!
    scene.tweens.add({ targets: this.donut, angle: { from: -7, to: 7 }, duration: 260, yoyo: true, repeat: 1 });
    app.audio.playSfx('tick');
    scene.time.delayedCall(1100, () => this.fall());

    this.onInput('pointerdown', () => this.push());
    this.everyFrame((dt) => this.tick(dt));
    this.ctx.setHint((count) => {
      if (!this.ready || this.isEnding) return;
      this.ctx.hand.showTap(this.donut.x + 20, this.donut.y + 20);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private get roof(): number {
    return this.cfg.bakery.roof - this.cfg.donut.radius;
  }
  /** How high the hill is there (stage y). */
  private line(x: number): number {
    const h = this.cfg.hill;
    const i = Math.max(1, h.findIndex((p) => p.x >= x));
    const [a, b] = [h[i - 1], h[i]];
    return Phaser.Math.Linear(a.y, b.y, (x - a.x) / (b.x - a.x));
  }
  /** The donut's middle when it touches the hill at x: straight out from the slope. */
  private on(x: number): Point {
    const slope = (this.line(x + 40) - this.line(x - 40)) / 80;
    const k = this.cfg.donut.radius / Math.hypot(1, slope);
    return { x: x + slope * k, y: this.line(x) - k };
  }
  private roll(x: number): void {
    this.x = x;
    this.donut.setPosition(this.on(x).x, this.on(x).y).setAngle(((x - this.cfg.from) / this.cfg.donut.radius) * 57.3);
  }

  private fall(): void {
    const { scene, cfg, ground } = this;
    const from = { x: this.donut.x, y: this.donut.y };
    const land = this.on(cfg.to);
    ground.hero.pose('shove');
    app.audio.playSfx('whoosh', { pitch: 0.7 });
    scene.tweens.addCounter({ from: 0, to: 1, duration: 620, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (this.donut.active) this.donut.setPosition(Phaser.Math.Linear(from.x, land.x, k), Phaser.Math.Linear(from.y, land.y, k * k) - 60 * Math.sin(k * Math.PI)).setAngle(-160 * k);
    }, onComplete: () => {
      app.audio.playSfx('boing', { pitch: 0.7 });
      puff(scene, land.x, land.y + cfg.donut.radius, 0xffffff, 8);
      app.audio.playSfx('rumble', { volume: 0.5 });
      scene.tweens.addCounter({ from: cfg.to, to: cfg.from, duration: 1150, ease: 'Quad.easeIn', onUpdate: (tw) => this.donut.active && this.roll(tw.getValue() ?? cfg.from), onComplete: () => {
        // Got it!
        this.to = this.best = cfg.from;
        this.ready = true;
        app.audio.playSfx('thud');
        app.haptics.play('medium');
        ground.hero.land();
        ground.hero.pose('shove');
        this.ctx.hand.showTap(this.donut.x + 20, this.donut.y + 20);
      } });
    } });
  }

  private push(): void {
    if (!this.ready || this.isEnding) return;
    const { cfg, ground } = this;
    this.ctx.hand.hide();
    this.pushed++;
    this.rest = 0;
    this.to = Math.min(cfg.to, Math.max(this.to, this.best - 20) + (cfg.to - cfg.from) / cfg.pushes);
    this.best = Math.max(this.best, this.to);
    ground.hero.crouch(0.35);
    this.scene.time.delayedCall(110, () => ground.hero.jump());
    app.audio.playSfx('note', { pitch: 2 ** (Math.min(12, this.pushed) / 10), volume: 0.7 });
    app.audio.playSfx('thud', { volume: 0.4, pitch: 1.2 });
    app.haptics.play('light');
    puff(this.scene, ground.at.x - 40, ground.at.roofY, 0xffffff, 5);
    if (this.pushed % 3 === 1) app.voice.say(cfg.voice.push);
  }

  private tick(dt: number): void {
    if (!this.ready || this.isEnding) return;
    const { cfg, ground } = this;
    this.rest += dt;
    if (this.rest > 1.4) this.to = Math.max(cfg.from, this.best - 34, this.to - 22 * dt);
    this.roll(this.x + (this.to - this.x) * (1 - Math.exp(-dt * 7)));
    ground.at.x = this.x - ARMS;
    ground.at.roofY = this.line(ground.at.x);
    if (this.x > cfg.to - 6) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground, donut } = this;
    ground.hero.jump();
    ground.hero.pose('lift');
    app.audio.playSfx('whoosh');
    const from = { x: donut.x, y: donut.y, a: donut.angle };
    scene.tweens.addCounter({ from: 0, to: 1, duration: 850, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (donut.active) donut.setPosition(Phaser.Math.Linear(from.x, cfg.bakery.x, k), Phaser.Math.Linear(from.y, this.roof, k) - 4 * k * (1 - k) * 110).setAngle(Phaser.Math.Linear(from.a, 0, k));
    }, onComplete: () => {
      app.audio.playSfx('boing');
      app.audio.playSfx('cheer');
      app.haptics.play('success');
      squash(scene, this.bakery, 0.07);
      scene.tweens.add({ targets: donut, y: this.roof - 45, duration: 180, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
      confettiBurst(scene, cfg.bakery.x - 100, 480);
      app.voice.say(cfg.voice.done);
      ground.hero.pose('cheer');
      ground.hero.happy(true);
    } });
    scene.time.delayedCall(3300, () => {
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
