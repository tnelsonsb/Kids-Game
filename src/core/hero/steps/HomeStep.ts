import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { bob, popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { sized } from '../sized';
import type { HomeStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** She sinks this fast by herself (stage px a second). */
const SINK = 38;

/**
 * HOME: slide the finger down and Kite comes down to the pond (slowly by herself, too). She lands softly, and the
 * ducklings hop into the water one by one, to their mama: a tap sends the next one, and one that waits too long goes
 * by itself. Then the other three heroes are there to cheer.
 */
export class HomeStep extends SkyStep<HomeStepConfig> {
  private mama!: Phaser.GameObjects.Image;
  private pond!: Phaser.GameObjects.Image;
  private phase: 'down' | 'hop' | 'done' = 'down';
  private ready = false;
  private home: Phaser.GameObjects.Image[] = [];
  private waits = 0;
  private hopping = false;

  start(): void {
    const { scene, cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.target = 60;
    sky.room.bottom = cfg.land.y;
    sky.room.left = sky.room.right = cfg.land.x;
    sky.steer({ x: cfg.land.x, y: 480 });
    this.mama = addArt(scene, cfg.mama.x, cfg.mama.y, cfg.mama.key).setDepth(30);
    this.pond = sky.slideIn(cfg.pond, 1500, [this.mama]);
    scene.time.delayedCall(1500, () => {
      this.ready = true;
      bob(scene, this.mama, 7, 1300);
      app.audio.playSfx('quack', { pitch: 0.8 });
    });
    this.steering((p) => {
      if (this.phase === 'down') return !this.ready;
      const i = this.home.findIndex((d) => Phaser.Math.Distance.Between(p.x, p.y, d.x, d.y) < 85);
      if (this.phase === 'hop') this.hop();
      else if (i >= 0) this.splash(this.home[i]);
      return true;
    });
    this.everyFrame((dt) => this.tick(dt));
    this.ctx.setHint((count) => {
      if (this.phase === 'done' || !this.ready || this.held) return;
      if (this.phase === 'down') {
        this.ctx.hand.showDrag({ x: cfg.land.x + 40, y: sky.at.y }, { x: cfg.land.x + 40, y: cfg.land.y - 60 });
        if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
      }
    });
  }

  private tick(dt: number): void {
    const { sky, cfg, scene } = this;
    if (!this.ready) return;
    if (this.phase === 'down') {
      if (!this.held) sky.steer({ x: cfg.land.x, y: sky.to.y + SINK * dt });
      if (sky.at.y > cfg.land.y - 235) this.land();
    } else if (this.phase === 'hop' && !this.hopping && scene.time.now > this.waits) this.hop();
  }

  private land(): void {
    const { sky, cfg, scene } = this;
    this.phase = 'hop';
    this.held = false;
    this.hopping = true;
    this.ctx.hand.hide();
    sky.target = 0;
    sky.touchDown(cfg.land);
    sky.jiggle();
    app.haptics.play('medium');
    scene.time.delayedCall(900, () => {
      this.hopping = false;
      this.waits = scene.time.now + 2400;
      const next = sky.riders[0]?.img;
      if (next) this.ctx.hand.showTap(next.x + 20, next.y + 20);
    });
  }

  /** The next duckling: up, over, splash. */
  private hop(): void {
    const { scene, cfg, sky } = this;
    if (this.hopping || !sky.riders.length) return;
    this.hopping = true;
    this.ctx.hand.hide();
    const d = sky.riders.shift()!.img;
    const n = this.home.length;
    const to = cfg.spots[n];
    this.home.push(d);
    app.audio.playSfx('boing', { pitch: 1.3 });
    app.audio.playSfx('quack', { pitch: 1.3 });
    if (n % 2 === 0) app.voice.say(cfg.voice.hop);
    const from = { x: d.x, y: d.y };
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 850,
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        d.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - 4 * k * (1 - k) * 270).setAngle(360 * Phaser.Math.Easing.Sine.InOut(k));
      },
      onComplete: () => {
        d.setAngle(0).setDepth(20 + to.y / 100);
        this.splash(d);
        bob(scene, d, 6, 900 + n * 90);
        sparkleBurst(scene, cfg.mama.x, cfg.mama.y - 130, 8, [0xff7fae, 0xffb3cf]);
        this.hopping = false;
        this.waits = scene.time.now + 1700;
        if (!sky.riders.length) this.done();
      },
    });
  }

  private splash(d: Phaser.GameObjects.Image): void {
    app.audio.playSfx('splash', { pitch: 1.2 });
    app.audio.playSfx('quack', { pitch: 1.2 + Math.random() * 0.2, volume: 0.6 });
    app.haptics.play('light');
    for (const dx of [-45, 0, 45]) puff(this.scene, d.x + dx, d.y + 40, 0xbfeaff, 6);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    this.phase = 'done';
    sky.hero.pose('cheer');
    sky.hero.happy(true);
    scene.time.delayedCall(700, () => {
      app.voice.say(cfg.voice.done);
      app.audio.playSfx('cheer');
      confettiBurst(scene, 800, 620);
      cfg.friends.forEach((f, i) => {
        const o = sized(addArt(scene, f.x, f.y, f.key).setOrigin(0.5, 1).setDepth(this.pond.depth + 3), f.scale);
        popIn(scene, o, i * 220, 500);
        scene.time.delayedCall(700 + i * 220, () => bob(scene, o, 16, 420 + i * 40));
      });
    });
    scene.time.delayedCall(3600, () => this.finish());
  }
}
