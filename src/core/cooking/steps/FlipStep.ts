import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { bob, popIn, squash, stretch } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { FlipStepConfig } from '../types';
import { Step } from './Step';

/**
 * FLIP: the batter sizzles on the griddle and little bubbles rise and pop. When it's
 * ready the spatula appears: ONE touch anywhere on the pancake (or the spatula) flips
 * it high into the air, and it lands golden side up. Touching it before it's ready
 * just makes it jiggle and sizzle (nothing is ever wrong).
 */
export class FlipStep extends Step<FlipStepConfig> {
  private ready = false;
  private bubbles: Phaser.GameObjects.Image[] = [];
  private spatula?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg, dish } = this;
    this.ctx.setBoardVisible(true);
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // Sizzle, sizzle... and bubbles, until it's flipped.
    const sizzle = scene.time.addEvent({ delay: 650, loop: true, callback: () => app.audio.playSfx('sizzle', { volume: 0.35, pitch: 0.9 + Math.random() * 0.2 }) });
    const bubbling = scene.time.addEvent({ delay: 160, loop: true, callback: () => this.bubble() });
    this.onCleanup(() => {
      sizzle.remove();
      bubbling.remove();
      this.spatula?.destroy();
      for (const b of this.bubbles) b.destroy();
    });

    scene.time.delayedCall(cfg.cookMs, () => this.becomeReady());

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isFinished) return;
      const p = this.stagePoint(pointer);
      const onDish = Phaser.Math.Distance.Between(p.x, p.y, dish.x, dish.y) < dish.radius * 1.25;
      const onSpatula = this.spatula && Phaser.Math.Distance.Between(p.x, p.y, this.spatula.x, this.spatula.y) < 220;
      if (!onDish && !onSpatula) return;
      if (this.ready) this.flip();
      else {
        squash(scene, dish.container, 0.06, 260);
        app.audio.playSfx('sizzle', { volume: 0.6 });
      }
    });

    this.ctx.setHint((count) => {
      if (!this.ready) return;
      if (this.spatula) this.ctx.hand.showDrag({ x: this.spatula.x, y: this.spatula.y }, { x: dish.x, y: dish.y });
      else this.ctx.hand.showTap(dish.x, dish.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint ?? cfg.readyVoice);
    });
  }

  /** One bubble pops up somewhere on the batter, grows, then pops. */
  private bubble(): void {
    const { scene, dish } = this;
    if (this.isFinished || this.bubbles.length > 14) return;
    const a = Math.random() * Math.PI * 2;
    const r = dish.baseImage.displayWidth * 0.42 * Math.sqrt(Math.random());
    const b = addArt(scene, Math.cos(a) * r, Math.sin(a) * r, this.cfg.bubble);
    const full = b.scaleX * Phaser.Math.FloatBetween(0.6, 1.2);
    b.setScale(0);
    dish.container.add(b);
    this.bubbles.push(b);
    scene.tweens.add({ targets: b, scale: full, duration: 500, ease: 'Back.easeOut' });
    scene.time.delayedCall(Phaser.Math.Between(700, 1500), () => {
      if (!b.active) return;
      scene.tweens.add({
        targets: b,
        scale: full * 1.5,
        alpha: 0,
        duration: 140,
        onComplete: () => {
          this.bubbles = this.bubbles.filter((x) => x !== b);
          b.destroy();
        },
      });
      if (Math.random() < 0.35) app.audio.playSfx('pop', { volume: 0.25, pitch: 1.4 + Math.random() * 0.4 });
    });
  }

  private becomeReady(): void {
    if (this.isFinished) return;
    const { scene, cfg } = this;
    this.ready = true;
    this.spatula = addArt(scene, cfg.spatula.home.x, cfg.spatula.home.y, cfg.spatula.key).setDepth(300);
    popIn(scene, this.spatula, 0, 500);
    scene.time.delayedCall(600, () => this.spatula?.active && bob(scene, this.spatula, 10, 900));
    app.audio.playSfx('ding');
    app.voice.say(cfg.readyVoice);
  }

  /** Up it goes, spinning over, and lands golden side up. */
  private flip(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, dish } = this;
    this.ctx.hand.hide();
    const c = dish.container;
    const homeY = c.y;
    app.audio.playSfx('whoosh');
    app.haptics.play('medium');

    // The spatula slides under the pancake and gives it a push.
    if (this.spatula) {
      scene.tweens.killTweensOf(this.spatula);
      scene.tweens.add({ targets: this.spatula, x: dish.x + 120, y: dish.y + 60, angle: -30, duration: 200, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: this.spatula, alpha: 0, delay: 600, duration: 300 });
    }

    // Edge-on halfway through the turn: that's when the cooked side swaps in.
    let swapped = false;
    const spin = { t: 0 };
    scene.tweens.add({
      targets: spin,
      t: 1,
      delay: 150,
      duration: 900,
      onUpdate: () => {
        c.scaleY = Math.max(0.04, Math.abs(Math.cos(spin.t * Math.PI)));
        c.y = homeY - Math.sin(spin.t * Math.PI) * 330;
        if (!swapped && spin.t >= 0.5) {
          swapped = true;
          dish.setBaseKey(cfg.cooked);
          for (const b of this.bubbles.splice(0)) b.destroy();
        }
      },
      onComplete: () => {
        c.setScale(1).setY(homeY);
        squash(scene, c, 0.18, 500);
        app.audio.playSfx('clunk');
        app.audio.playSfx('sizzle', { volume: 0.5 });
        app.haptics.play('success');
        sparkleBurst(scene, dish.x, dish.y, 24);
        app.audio.playSfx('sparkle');
        app.voice.say(cfg.flipVoice);
        scene.time.delayedCall(700, () => stretch(scene, c, 0.12, 500));
        scene.time.delayedCall(1900, () => this.finish());
      },
    });
  }
}
