import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { idleWiggle, popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import type { RainStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** From heavy and gray to all rained out. */
const GRAY = new Phaser.Display.Color(0x9f, 0xb2, 0xd2);
const WHITE = new Phaser.Display.Color(255, 255, 255);

/**
 * THE RAIN CLOUD: slide a finger (or tap a few times) and Kite pushes the cloud over the thirsty garden. Then every
 * tap makes it rain: a flower wakes up and smiles, and the cloud gets lighter. At the end: a rainbow.
 */
export class RainStep extends SkyStep<RainStepConfig> {
  private cloud!: Phaser.GameObjects.Image;
  private flowers: Phaser.GameObjects.Image[] = [];
  private bow?: Phaser.GameObjects.Image;
  private x = 0;
  private goal = 0;
  private there = false;
  private ready = false;
  private awake = 0;
  private busy = 0;

  start(): void {
    const { scene, cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.target = 0;
    this.x = this.goal = cfg.cloud.from.x;
    this.flowers = cfg.flowers.map((f) => addArt(scene, f.x, f.y, cfg.sad).setOrigin(0.5, 1).setDepth(20 + f.y / 100));
    sky.slideIn(cfg.garden, 1300, this.flowers);
    this.cloud = addArt(scene, this.x, cfg.cloud.from.y, cfg.cloud.key).setDepth(112).setTint(GRAY.color);
    popIn(scene, this.cloud, 500, 600);
    sky.steer({ x: this.x - 330, y: cfg.cloud.from.y + 130 });
    scene.time.delayedCall(1300, () => {
      this.ready = true;
      sky.hero.pose('push');
    });

    const reach = (e: Phaser.Input.Pointer) => (this.goal = Phaser.Math.Clamp(Math.max(this.goal, this.stagePoint(e).x), cfg.cloud.from.x, cfg.cloud.to));
    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      if (this.isEnding || !this.ready) return;
      app.haptics.play('light');
      if (this.there) return this.rain();
      this.held = true;
      app.audio.playSfx('whoosh', { volume: 0.5, pitch: 0.9 });
      const b = baseScale(this.cloud);
      scene.tweens.add({ targets: this.cloud, scaleX: b.x * 0.92, scaleY: b.y * 1.08, duration: 110, yoyo: true });
      // (A tap is a push, too.)
      this.goal = Math.min(cfg.cloud.to, this.goal + 210);
      reach(e);
    });
    this.onInput('pointermove', (e: Phaser.Input.Pointer) => e.isDown && this.held && !this.there && reach(e));
    this.onInput('pointerup', () => (this.held = false));
    this.everyFrame((dt) => this.push(dt));
    this.onCleanup(() => {
      this.cloud.destroy();
      this.bow?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.ready) return;
      const talk = count === 1 || count % 2 === 0;
      if (this.there) {
        this.ctx.hand.showTap(this.cloud.x + 40, this.cloud.y + 40);
        if (talk) app.voice.say(cfg.voice.tapHint);
      } else {
        this.ctx.hand.showDrag({ x: this.x, y: this.cloud.y + 30 }, { x: cfg.cloud.to, y: this.cloud.y + 30 });
        if (talk) app.voice.say(cfg.voice.hint);
      }
    });
  }

  private push(dt: number): void {
    const { sky, cfg } = this;
    if (this.there || !this.ready) return;
    // (Heavy: it follows slowly.)
    const step = Phaser.Math.Clamp((this.goal - this.x) * 2.6, 0, 420) * dt;
    this.x += step;
    this.cloud.x = this.x;
    this.cloud.y = cfg.cloud.from.y + 8 * Math.sin(this.scene.time.now / 500);
    sky.steer({ x: this.x - 330, y: cfg.cloud.from.y + 130 });
    if (cfg.cloud.to - this.x < 25) this.arrive();
  }

  private arrive(): void {
    const { cfg, sky, scene } = this;
    this.there = true;
    this.held = false;
    sky.hero.pose('soar');
    sky.steer({ x: cfg.cloud.to - 480, y: cfg.cloud.from.y + 190 });
    app.audio.playSfx('ding');
    sparkleBurst(scene, this.cloud.x, this.cloud.y, 16);
    app.voice.say(cfg.voice.tap);
    this.onCleanup(idleWiggle(scene, this.cloud, 1600, 3200));
  }

  private rain(): void {
    const { scene, cfg, cloud } = this;
    const now = scene.time.now;
    const b = baseScale(cloud);
    scene.tweens.killTweensOf(cloud);
    cloud.setScale(b.x, b.y).setAngle(0);
    scene.tweens.add({ targets: cloud, scaleX: b.x * 1.1, scaleY: b.y * 0.84, duration: 120, yoyo: true, ease: 'Sine.easeInOut' });
    // (Wild tapping: the drops can keep up, but not a hundred at once.)
    if (now < this.busy) return app.audio.playSfx('pop', { pitch: 1.3, volume: 0.5 });
    this.busy = now + 420;
    app.audio.playSfx('rain');
    const n = this.awake++;
    for (let i = 0; i < 12; i++) {
      const x = cloud.x - 230 + i * 42;
      const d = addArt(scene, x, cloud.y + 100, cfg.drop).setDepth(60).setVisible(false);
      scene.tweens.add({ targets: d, y: cfg.flowers[0].y - 60 - (i % 3) * 22, delay: ((i * 5) % 12) * 32, duration: 430, ease: 'Quad.easeIn', onStart: () => d.setVisible(true), onComplete: () => d.destroy() });
    }
    const grey = Phaser.Display.Color.Interpolate.ColorWithColor(GRAY, WHITE, cfg.flowers.length, this.awake);
    cloud.setTint(Phaser.Display.Color.GetColor(grey.r, grey.g, grey.b));
    if (n % 2 === 0 && n < cfg.flowers.length - 1) app.voice.say(cfg.voice.drops);
    scene.time.delayedCall(520, () => this.wake(n));
    if (this.awake === cfg.flowers.length) this.done();
  }

  /** Up comes its head: a smile. */
  private wake(n: number): void {
    const { scene, cfg } = this;
    const old = this.flowers[n];
    if (!old.active) return;
    const f = (this.flowers[n] = addArt(scene, old.x, old.y, cfg.flowers[n].key).setOrigin(0.5, 1).setDepth(old.depth));
    old.destroy();
    const s = baseScale(f);
    f.setScale(s.x * 0.8, s.y * 0.35);
    scene.tweens.add({ targets: f, scaleX: s.x, scaleY: s.y, duration: 650, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: f, angle: { from: -4, to: 4 }, duration: 900 + n * 70, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    puff(scene, f.x, f.y, 0x9fe0ff, 6);
    sparkleBurst(scene, f.x, f.y - 190, 12);
    app.audio.playSfx('rise', { pitch: 1 + n * 0.08, volume: 0.7 });
    app.haptics.play('success');
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    this.ctx.hand.hide();
    scene.time.delayedCall(1300, () => {
      const r = cfg.rainbow;
      this.bow = addArt(scene, r.x, r.y, r.key).setDepth(2).setAlpha(0);
      const s = baseScale(this.bow);
      this.bow.setScale(s.x, s.y * 0.8);
      scene.tweens.add({ targets: this.bow, alpha: 0.92, scaleY: s.y, duration: 900, ease: 'Sine.easeOut' });
      app.audio.playSfx('cheer');
      app.voice.say(cfg.voice.done);
      sky.hero.happy(true);
      sky.jiggle();
      confettiBurst(scene, 1050, 500);
    });
    scene.time.delayedCall(4900, () => {
      sky.hero.happy(false);
      this.flowers.forEach((f) => scene.tweens.killTweensOf(f));
      sky.slideOut(900, this.flowers);
      sky.target = 260;
      scene.tweens.add({ targets: this.cloud, y: -260, duration: 900, ease: 'Sine.easeIn' });
      scene.tweens.add({ targets: this.bow, alpha: 0, duration: 800, onComplete: () => this.finish() });
    });
  }
}
