import Phaser from 'phaser';
import { app } from '../../../app/context';
import { baseScale } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { Blower, BUBBLE_PX } from '../Blower';
import type { GiantStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/** So wide is the bubble at the start and when it swallows her (stage px). */
const SIZE = { from: 150, to: 560 };

/** THE GIANT BUBBLE: hold the button, it grows and grows... and Scoot is inside. Up she floats. Tap it, and down she comes. */
export class GiantStep extends HeroStep<GiantStepConfig> {
  private blower!: Blower;
  private held = 0;
  private state: 'blow' | 'up' | 'float' | 'end' = 'blow';
  private ball?: Phaser.GameObjects.Image;
  private t = 0;

  start(): void {
    const { scene, cfg, lane } = this;
    lane.hero.pose('stand');
    this.blower = new Blower(scene, lane, cfg.bubble, cfg.button);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.stagePoint(p);
      this.ctx.hand.hide();
      // (Anywhere near counts: she drifts about.)
      if (this.state === 'float' && Phaser.Math.Distance.BetweenPoints(at, lane.hero.container) < 420) this.pop();
      else if (this.state === 'blow' && this.blower.hits(at)) this.blower.press();
      else if (this.state === 'blow') lane.hero.jump();
    });
    for (const e of ['pointerup', 'pointerupoutside']) this.onInput(e, () => this.blower.release());
    const tick = (_t: number, ms: number) => this.tick(Math.min(ms, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      scene.tweens.killTweensOf(lane);
      lane.up = 0;
      this.blower.destroy();
      this.ball?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.state === 'blow') {
        app.voice.say(cfg.voice.hint);
        this.ctx.hand.showTap(cfg.button.x, cfg.button.y);
      } else if (this.state === 'float') {
        app.voice.say(cfg.voice.tap);
        if (count > 3) this.pop();
        else this.ctx.hand.showTap(lane.hero.container.x, lane.hero.container.y);
      }
    });
  }

  private tick(ms: number): void {
    const { cfg, lane } = this;
    this.t += ms / 1000;
    if (this.state === 'blow') {
      const on = this.blower.tick(ms);
      if (on) this.held += ms;
      if (this.held) this.blower.grow(SIZE.from + (SIZE.to - SIZE.from) * Math.min(1, this.held / cfg.holdMs));
      lane.hero.pose(on ? 'blow' : 'stand');
      if (this.held >= cfg.holdMs) this.swallow();
      return;
    }
    if (!this.ball) return;
    // The bubble stays around her, and wobbles.
    const c = lane.hero.container;
    const s = baseScale(this.ball);
    const k = SIZE.to / BUBBLE_PX;
    const wob = 1 + 0.03 * Math.sin(this.t * 6);
    const near = this.state === 'up' ? 0.16 : 1;
    this.ball.setPosition(Phaser.Math.Linear(this.ball.x, c.x, near), Phaser.Math.Linear(this.ball.y, c.y - 50, near)).setScale(s.x * k * wob, (s.y * k) / wob);
  }

  /** Bloop: over her head, and up. */
  private swallow(): void {
    const { scene, cfg, lane } = this;
    this.state = 'up';
    this.ball = this.blower.take();
    this.blower.hide();
    app.audio.playSfx('bubble', { pitch: 0.5 });
    app.audio.playSfx('boing', { pitch: 0.7 });
    app.haptics.play('medium');
    app.voice.say(cfg.voice.up);
    lane.hero.pose('fly');
    lane.hero.happy(true);
    lane.look({ zoom: 1, x: 860, roofY: lane.at.roofY }, 3200);
    scene.tweens.add({ targets: lane, up: 400, duration: 2600, delay: 500, ease: 'Sine.easeInOut', onComplete: () => {
      this.state = 'float';
      scene.tweens.add({ targets: lane, up: 470, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } });
  }
  private pop(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    this.state = 'end';
    const { hero } = lane;
    app.audio.playSfx('pop', { pitch: 0.6 });
    app.audio.playSfx('splash', { volume: 0.5 });
    app.haptics.play('success');
    sparkleBurst(scene, hero.container.x, hero.container.y, 40);
    this.ball?.destroy();
    this.ball = undefined;
    scene.tweens.killTweensOf(lane);
    hero.loop();
    scene.tweens.add({ targets: lane, up: 0, duration: 1000, ease: 'Quad.easeIn', onComplete: () => {
      hero.land();
      hero.pose('cheer');
      puff(scene, lane.at.x, lane.at.roofY, 0xffffff, 10);
      app.audio.playSfx('boing');
      app.audio.playSfx('cheer', { volume: 0.7 });
      app.voice.say(cfg.voice.done, { interrupt: false });
      confettiBurst(scene, 800, 480, 50);
    } });
    scene.time.delayedCall(3700, () => {
      hero.pose('stand');
      hero.happy(false);
      this.finish();
    });
  }
}
