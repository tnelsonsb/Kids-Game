import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { sized } from '../sized';
import type { MoonStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** THE SLEEPY MOON: tap him, and he snores so hard that Kite is blown away. After a few he wakes up, and smiles. */
export class MoonStep extends SkyStep<MoonStepConfig> {
  private moon!: Phaser.GameObjects.Image;
  private made: Phaser.GameObjects.Image[] = [];
  private n = 0;
  private busy = true;

  start(): void {
    const { scene, cfg, sky } = this;
    Object.assign(sky.room, { left: 200, right: 1700, top: 330, bottom: 1080 });
    sky.steer({ x: 1330, y: 800 });
    this.moon = addArt(scene, cfg.at.x, -400, cfg.asleep).setDepth(60);
    scene.tweens.add({ targets: this.moon, y: cfg.at.y, duration: 1600, ease: 'Back.easeOut', onComplete: () => (this.busy = false) });
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => {
      const p = this.stagePoint(e);
      this.ctx.hand.hide();
      if (this.isEnding) return;
      if (Phaser.Math.Distance.BetweenPoints(p, this.moon) < 330) return this.snore();
      if (sky.hits(p)) this.poke();
      else sky.steer({ x: Math.max(1050, p.x), y: p.y });
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) this.snore();
      else this.ctx.hand.showTap(cfg.at.x, cfg.at.y + 60);
    });
    this.onCleanup(() => {
      for (const o of [this.moon, ...this.made]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private snore(): void {
    if (this.busy) return;
    const { scene, cfg, sky, moon } = this;
    this.busy = true;
    if (this.n++ === cfg.snores) return this.wake();
    const s = baseScale(moon);
    // In... and out!
    app.audio.playSfx('rumble', { pitch: 0.8, volume: 0.6 });
    app.haptics.play('medium');
    scene.tweens.add({ targets: moon, scaleX: s.x * 1.14, scaleY: s.y * 1.14, angle: -5, duration: 700, ease: 'Sine.easeIn' });
    sky.steer({ x: 1150, y: 780 });
    scene.time.delayedCall(750, () => {
      app.audio.playSfx('whistle', { pitch: 0.7 });
      app.audio.playSfx('whoosh', { pitch: 0.7 });
      app.voice.say(cfg.voice.snore);
      scene.tweens.add({ targets: moon, scaleX: s.x * 0.95, scaleY: s.y * 0.95, angle: 3, duration: 380, ease: 'Sine.easeOut' });
      for (let i = 0; i < 7; i++) scene.time.delayedCall(i * 70, () => puff(scene, moon.x + 90 + i * 95, moon.y + 110 + (i % 3) * 34, 0xdfe6ff, 6));
      sky.steer({ x: 1700, y: 480 + (this.n % 2) * 380 });
      sky.hero.loop();
      sky.hero.happy(true);
    });
    scene.time.delayedCall(2000, () => {
      scene.tweens.add({ targets: moon, scaleX: s.x, scaleY: s.y, angle: 0, duration: 400, ease: 'Sine.easeInOut' });
      sky.steer({ x: 1330, y: 800 });
      sky.hero.happy(false);
      this.busy = false;
    });
  }

  private wake(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    const old = this.moon;
    this.moon = addArt(scene, old.x, old.y, cfg.awake).setDepth(60);
    old.destroy();
    popIn(scene, this.moon, 0, 400);
    app.audio.playSfx('pop', { pitch: 0.7 });
    app.audio.playSfx('sparkle');
    sparkleBurst(scene, this.moon.x, this.moon.y, 30);
    app.voice.say(cfg.voice.awake);
    sky.hero.happy(true);
    // The pictures of tonight come back to say good night.
    sky.found.slice(-3).forEach((name, i) => {
      const o = sized(addArt(scene, [250, 640, 1060][i], [980, 1060, 1000][i], cfg.pic + name).setDepth(70 + i), 0.36);
      this.made.push(o);
      popIn(scene, o, 900 + i * 250);
      scene.time.delayedCall(1700 + i * 250, () => o.active && bob(scene, o, 14, 700 + i * 90));
    });
    scene.time.delayedCall(1900, () => {
      sky.hero.loop();
      app.audio.playSfx('cheer', { volume: 0.6 });
      app.voice.say(cfg.voice.done, { interrupt: false });
      confettiBurst(scene, 800, 480, 45);
    });
    scene.time.delayedCall(4900, () => this.finish());
  }
}
