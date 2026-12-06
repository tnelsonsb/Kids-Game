import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { Spot } from '../Garden';
import type { Point, WaterStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** Where the spout's tip is in the can picture (0..1): the can turns around it and water pours from it. */
const SPOUT = { x: 16 / 320, y: 40 / 220 };
/** The spout sits this far up-left of the finger, so the finger holds the can's body. */
const GRIP = { x: -130, y: -120 };
/** How high above a spot the spout pours from. */
const POUR_HEIGHT = 190;
/** Water lands on a spot when the spout is this close to it, side to side. */
const REACH = 120;
const TAP_MOVE = 40;
const WATER = 0x5bc0f5;

/**
 * WATER: the watering can stands by the bed. The child picks it up and moves it over the
 * seeds: water sprinkles down and, after a moment, a sprout pops up. Or just tap a spot
 * (or the can): it flies over by itself and waters the next one. Every plant watered = done.
 */
export class WaterStep extends FarmStep<WaterStepConfig> {
  private can!: Phaser.GameObjects.Image;
  private grabbed?: { from: Point; moved: boolean };
  /** Watering by itself (after a tap): the spot it's doing. */
  private auto?: Spot;
  private poured = new Map<Spot, number>();
  private lastDrop = 0;
  private lastSound = 0;
  private restTimer?: Phaser.Time.TimerEvent;

  start(): void {
    const { scene, cfg } = this;
    this.can = addArt(scene, cfg.can.at.x, cfg.can.at.y, cfg.can.key).setOrigin(SPOUT.x, SPOUT.y).setDepth(300);
    popIn(scene, this.can, 200);
    this.onCleanup(() => this.can.destroy());
    app.voice.say(cfg.voice.intro);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.grabbed || !p.isDown) return;
      const pt = this.stagePoint(p);
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.grabbed.from.x, this.grabbed.from.y) > TAP_MOVE) this.grabbed.moved = true;
      this.can.setPosition(pt.x + GRIP.x, pt.y + GRIP.y);
    });
    this.onInput('pointerup', () => this.release());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));

    this.ctx.setHint((count) => {
      if (this.isEnding || this.grabbed || this.auto) return;
      const s = this.farm.garden.first(this.dry);
      if (!s) return;
      const body = this.body();
      this.ctx.hand.showDrag(body, { x: s.x - GRIP.x, y: s.y - POUR_HEIGHT - GRIP.y });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private dry = (s: Spot): boolean => !!s.veg && !s.wet;

  /** The middle of the can's body (where a finger holds it). */
  private body(): Point {
    return { x: this.can.x - GRIP.x, y: this.can.y - GRIP.y };
  }

  private press(pt: Point): void {
    if (this.isEnding || this.grabbed) return;
    this.ctx.hand.hide();
    const b = this.body();
    if (Phaser.Math.Distance.Between(pt.x, pt.y, b.x, b.y) < 190) {
      // Picked up.
      this.auto = undefined;
      this.restTimer?.remove();
      this.scene.tweens.killTweensOf(this.can);
      this.grabbed = { from: pt, moved: false };
      this.can.setPosition(pt.x + GRIP.x, pt.y + GRIP.y);
      app.audio.playSfx('pickup');
      app.haptics.play('light');
      return;
    }
    // A tap on (or near) a seed: the can flies over and waters it.
    const s = this.farm.garden.nearest(pt, this.dry, 220);
    if (s) this.flyTo(s);
  }

  private release(): void {
    const g = this.grabbed;
    if (!g) return;
    this.grabbed = undefined;
    // Just a tap on the can: it waters the next seed by itself.
    if (!g.moved) {
      const s = this.farm.garden.first(this.dry);
      if (s) return this.flyTo(s);
    }
    this.restSoon();
  }

  private flyTo(s: Spot): void {
    this.auto = undefined;
    this.restTimer?.remove();
    this.scene.tweens.killTweensOf(this.can);
    this.scene.tweens.add({
      targets: this.can,
      x: s.x + 10,
      y: s.y - POUR_HEIGHT,
      duration: 450,
      ease: 'Sine.easeInOut',
      onComplete: () => (this.auto = s),
    });
  }

  /** After a moment with nothing to do, the can goes back to its place. */
  private restSoon(): void {
    this.restTimer?.remove();
    this.restTimer = this.scene.time.delayedCall(900, () => {
      if (this.grabbed || this.auto || this.isEnding) return;
      this.scene.tweens.add({ targets: this.can, x: this.cfg.can.at.x, y: this.cfg.can.at.y, angle: 0, duration: 500, ease: 'Sine.easeInOut' });
    });
  }

  private update(time: number, delta: number): void {
    if (this.isEnding) return;
    // Which spot is under the spout (a dry one, close enough)?
    let s: Spot | undefined;
    if (this.auto) s = this.auto;
    else if (this.grabbed) {
      const spout = { x: this.can.x, y: this.can.y };
      s = this.farm.garden.spots.find((x) => this.dry(x) && Math.abs(x.x - spout.x) < REACH && spout.y < x.y - 40);
    }
    const pouring = !!(this.auto || (this.grabbed && (this.grabbed.moved || s)));
    // The can tips forward while it's held over the bed or pouring.
    const tilt = pouring ? -28 : 0;
    this.can.angle += (tilt - this.can.angle) * Math.min(1, delta / 120);
    if (!pouring) return;

    // Water sprinkles from the spout.
    if (time - this.lastDrop > 45) {
      this.lastDrop = time;
      this.drop(s ? s.y - 10 : this.can.y + POUR_HEIGHT);
    }
    if (time - this.lastSound > 300) {
      this.lastSound = time;
      app.audio.playSfx('splash', { volume: 0.3, pitch: 1.1 + Math.random() * 0.3 });
    }
    if (!s) return;
    const t = (this.poured.get(s) ?? 0) + delta;
    this.poured.set(s, t);
    if (t >= this.cfg.pourMs) this.watered(s);
  }

  /** One drop of water falling from the spout to the ground. */
  private drop(groundY: number): void {
    const sx = this.can.x + Phaser.Math.Between(-14, 14);
    const sy = this.can.y + 10;
    const d = this.scene.add.image(sx, sy, 'fx.dot').setTint(Math.random() < 0.5 ? WATER : 0xa9e2ff).setDepth(299);
    d.setScale(Phaser.Math.FloatBetween(0.14, 0.24));
    this.scene.tweens.add({
      targets: d,
      x: sx + Phaser.Math.Between(-30, 10),
      y: groundY + Phaser.Math.Between(-8, 8),
      duration: 260 + Math.random() * 80,
      ease: 'Quad.easeIn',
      onComplete: () => d.destroy(),
    });
  }

  private watered(s: Spot): void {
    const garden = this.farm.garden;
    garden.water(s);
    app.audio.playSfx('pop');
    app.haptics.play('medium');
    sparkleBurst(this.scene, s.x, s.y - 40, 8);
    if (this.auto === s) {
      this.auto = undefined;
      this.restSoon();
    }
    if (garden.spots.every((x) => !x.veg || x.wet)) this.done();
    else if (this.cfg.voice.sprout) app.voice.say(this.cfg.voice.sprout);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.grabbed = undefined;
    this.auto = undefined;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    const b = baseScale(this.can);
    scene.tweens.add({ targets: this.can, angle: 0, x: cfg.can.at.x, y: cfg.can.at.y, delay: 300, duration: 500 });
    scene.tweens.add({ targets: this.can, alpha: 0, scale: b.x * 0.6, delay: 1000, duration: 400 });
    scene.time.delayedCall(2200, () => this.finish());
  }
}
