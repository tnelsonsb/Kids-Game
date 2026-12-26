import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { sized } from '../sized';
import type { SneezeStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** A CLOUD WITH A TICKLY NOSE: ah... ah... CHOO! Paint everywhere, and out tumbles a purple duckling. */
export class SneezeStep extends SkyStep<SneezeStepConfig> {
  private cloud!: Phaser.GameObjects.Image;
  private n = 0;
  private busy = true;
  private friends: Phaser.GameObjects.Image[] = [];

  start(): void {
    const { scene, cfg, sky } = this;
    Object.assign(sky.room, { left: 130, right: 1420, top: 330, bottom: 1060 });
    sky.steer({ x: cfg.at.x + 430, y: cfg.at.y + 60 });
    this.cloud = sized(addArt(scene, -500, cfg.at.y, cfg.cloud).setDepth(40), 1.7);
    scene.tweens.add({ targets: this.cloud, x: cfg.at.x, duration: 1500, ease: 'Back.easeOut', onComplete: () => (this.busy = false) });
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => {
      const p = this.stagePoint(e);
      this.ctx.hand.hide();
      if (this.isEnding) return;
      if (Math.abs(p.x - this.cloud.x) < 320 && Math.abs(p.y - this.cloud.y) < 230) return this.tickle();
      if (sky.hits(p)) this.poke();
      else sky.steer(p);
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) this.tickle();
      else this.ctx.hand.showTap(this.cloud.x, this.cloud.y + 40);
    });
    this.onCleanup(() => {
      for (const o of [this.cloud, ...this.friends]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private tickle(): void {
    if (this.busy) return;
    const { scene, cfg, cloud } = this;
    this.busy = true;
    if (this.n++ >= 2) return this.choo();
    const s = baseScale(cloud);
    const k = 1 + 0.09 * this.n;
    app.audio.playSfx('rise', { pitch: 0.8 + this.n * 0.2 });
    app.haptics.play('light');
    app.voice.say(cfg.voice.ah);
    scene.tweens.add({ targets: cloud, scaleX: s.x * k, scaleY: s.y * k * 1.05, angle: -6, duration: 600, ease: 'Sine.easeInOut', onComplete: () => {
      scene.tweens.add({ targets: cloud, angle: { from: -6, to: -3 }, duration: 70, yoyo: true, repeat: 4 });
      this.busy = false;
    } });
  }

  private choo(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, cloud, sky } = this;
    const s = baseScale(cloud);
    scene.tweens.killTweensOf(cloud);
    app.voice.say(cfg.voice.choo);
    scene.tweens.chain({ targets: cloud, tweens: [{ scaleX: s.x * 1.3, scaleY: s.y * 1.3, angle: -10, duration: 420, ease: 'Sine.easeIn' }, { scaleX: s.x * 1.15, scaleY: s.y * 0.7, angle: 8, duration: 130 }, { scaleX: s.x, scaleY: s.y, angle: 0, duration: 500, ease: 'Back.easeOut' }] });
    scene.time.delayedCall(480, () => {
      app.audio.playSfx('spray');
      app.audio.playSfx('splat');
      app.audio.playSfx('whoosh', { pitch: 0.7 });
      app.haptics.play('medium');
      for (let i = 0; i < 18; i++) puff(scene, cloud.x + 60 + ((i * 61) % 480), cloud.y - 130 + ((i * 97) % 330), cfg.paints[i % cfg.paints.length], 6);
      sky.steer({ x: 1420, y: 420 });
      sky.hero.loop();
      this.duckling();
    });
  }
  private duckling(): void {
    const { scene, cfg, cloud, sky } = this;
    const at = { x: cloud.x + 40, y: cloud.y + 40 };
    const duck = sized(addArt(scene, at.x, at.y, cfg.duck).setDepth(130), 1.35);
    this.friends.push(duck);
    // Up in the air it goes, and down again under an umbrella.
    scene.tweens.add({ targets: duck, y: 260, x: at.x + 130, angle: 720, duration: 900, ease: 'Quad.easeOut', onComplete: () => {
      duck.setAngle(0);
      const u = addArt(scene, duck.x + 12, duck.y - 128, cfg.umbrella).setDepth(129);
      this.friends.push(u);
      popIn(scene, u, 0, 300);
      app.audio.playSfx('pop');
      app.audio.playSfx('quack', { pitch: 1.2 });
      app.voice.say(cfg.voice.duck);
      scene.tweens.addCounter({ from: 0, to: 1, duration: 2600, ease: 'Sine.easeInOut', onUpdate: (tw) => {
        if (!duck.active) return;
        const k = tw.getValue() ?? 1;
        const sway = Math.sin(k * 9.4);
        duck.setPosition(at.x + 130 + 60 * sway, 260 + 470 * k).setAngle(sway * 9);
        u.setPosition(duck.x + 12, duck.y - 128).setAngle(sway * 11);
      } });
      sky.steer({ x: at.x + 420, y: 760 });
      sky.hero.happy(true);
    } });
    scene.time.delayedCall(3500, () => {
      app.audio.playSfx('cheer', { volume: 0.7 });
      app.audio.playSfx('quack', { pitch: 1.3 });
      app.voice.say(cfg.voice.done, { interrupt: false });
      confettiBurst(scene, 800, 480, 50);
      sparkleBurst(scene, duck.x, duck.y, 20);
      sky.hero.loop();
    });
    scene.time.delayedCall(6300, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
