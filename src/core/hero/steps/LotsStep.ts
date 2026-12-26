import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { BUBBLE_PX } from '../Blower';
import { sized } from '../sized';
import type { LotsStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

interface Bubble {
  img: Phaser.GameObjects.Image;
  toy?: Phaser.GameObjects.Image;
  wide: number;
  speed: number;
  x: number;
  phase: number;
}

/** BUBBLES EVERYWHERE: they rise past from below, over and over. Tap them or slide a finger through: pop, pop, pop! */
export class LotsStep extends HeroStep<LotsStepConfig> {
  private bubbles: Bubble[] = [];
  private popped = 0;
  private t = 0;
  private fallen?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg, lane } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    lane.hero.pose('blow');
    this.bubbles = Array.from({ length: cfg.count }, (_, i) => {
      const wide = i ? Phaser.Math.Between(120, 260) : 290;
      const x = 330 + ((i * 7) % cfg.count) * (1160 / (cfg.count - 1));
      const y = 1330 + ((i * 5) % cfg.count) * 55;
      const toy = i ? undefined : sized(addArt(scene, x, y, cfg.inside.key).setDepth(139), cfg.inside.scale);
      return { img: sized(addArt(scene, x, y, cfg.bubble).setDepth(140 + i), wide / BUBBLE_PX), toy, wide, speed: 210 - wide * 0.4 + ((i * 3) % 5) * 9, x, phase: i };
    });
    const pop = (p: Phaser.Input.Pointer) => this.at(this.stagePoint(p));
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      pop(p);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => p.isDown && pop(p));
    const tick = (_t: number, ms: number) => this.tick(Math.min(ms, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      if (this.fallen) scene.tweens.killTweensOf(this.fallen);
      for (const o of [this.fallen, ...this.bubbles.flatMap((b) => [b.img, b.toy])]) o?.destroy();
    });
    this.ctx.setHint((count) => {
      const seen = this.bubbles.filter((b) => b.img.y < 1080 && b.img.y > 230);
      if (this.isEnding || !seen.length) return;
      app.voice.say(cfg.voice.hint);
      // (After a while a few pop by themselves.)
      if (count > 2) seen.slice(0, 4).forEach((b, i) => scene.time.delayedCall(i * 200, () => this.pop(b)));
      else this.ctx.hand.showTap(seen[0].img.x, seen[0].img.y);
    });
  }

  private tick(dt: number): void {
    this.t += dt;
    for (const b of this.bubbles) {
      b.img.y -= b.speed * dt;
      if (b.img.y < -b.wide) b.img.y = 1200 + b.wide;
      b.img.x = b.x + 34 * Math.sin(this.t * 1.2 + b.phase);
      b.toy?.setPosition(b.img.x, b.img.y);
    }
  }
  private at(p: Point): void {
    for (const b of [...this.bubbles]) if (Phaser.Math.Distance.BetweenPoints(b.img, p) < Math.max(100, b.wide / 2 + 20)) this.pop(b);
  }
  private pop(b: Bubble): void {
    const i = this.bubbles.indexOf(b);
    if (i < 0) return;
    const { scene, cfg, lane } = this;
    this.bubbles.splice(i, 1);
    this.popped++;
    app.audio.playSfx('pop', { pitch: 1.7 - b.wide / 320 });
    app.haptics.play('light');
    sparkleBurst(scene, b.img.x, b.img.y, 9);
    b.img.destroy();
    if (b.toy) {
      this.fallen = b.toy;
      app.audio.playSfx(cfg.inside.sfx);
      scene.tweens.add({ targets: b.toy, y: 1040, duration: 800, ease: 'Bounce.easeOut' });
    }
    if (this.popped % 5 === 3) app.voice.say(cfg.voice.more, { interrupt: false });
    if (this.popped % 4 === 0) lane.hero.jump();
    if (this.bubbles.length || !this.beginEnding()) return;
    lane.hero.pose('cheer');
    lane.hero.happy(true);
    app.audio.playSfx('cheer', { volume: 0.7 });
    app.voice.say(cfg.voice.done, { interrupt: false });
    confettiBurst(scene, 800, 480, 45);
    scene.time.delayedCall(2300, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      this.finish();
    });
  }
}
