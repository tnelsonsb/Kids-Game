import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { idleWiggle, popIn } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import type { Spot } from '../Garden';
import type { PlantStepConfig, VegSpec } from '../types';
import { FarmStep } from './FarmStep';

/** A press that moves less than this (stage px) is a tap: the seeds fly to a hole by themselves. */
const TAP_MOVE = 40;

/**
 * PLANT: seed packets stand below the bed. The child drags one to a hole (or just taps
 * it: its seeds go into the next empty hole). Any seed in any hole; soil covers them.
 * Every hole planted = done.
 */
export class PlantStep extends FarmStep<PlantStepConfig> {
  private packets: Array<{ img: Phaser.GameObjects.Image; veg: VegSpec; stopWiggle: () => void }> = [];
  private held?: { img: Phaser.GameObjects.Image; veg: VegSpec; from: { x: number; y: number } };
  private pending = new Set<Spot>();
  private lastTrail = 0;

  start(): void {
    const { scene, cfg } = this;
    const garden = this.farm.garden;
    const L = garden.layout;
    L.veg.forEach((veg, i) => {
      const at = L.packets[i];
      const img = addArt(scene, at.x, at.y, veg.packet).setDepth(200);
      popIn(scene, img, 200 + i * 120);
      this.packets.push({ img, veg, stopWiggle: idleWiggle(scene, img) });
    });
    this.onCleanup(() => {
      this.packets.forEach((p) => p.stopWiggle());
      this.held?.img.destroy();
    });
    app.voice.say(cfg.voice.intro);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.img.setPosition(pt.x, pt.y - 70);
      this.farm.bear.watch(pt.x, pt.y);
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, pt.x, pt.y - 70);
      }
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => this.drop(this.stagePoint(p)));

    this.ctx.setHint((count) => {
      if (this.isEnding || this.held) return;
      const s = garden.first(this.free);
      if (!s) return;
      const pk = this.packets[(count - 1) % this.packets.length];
      this.ctx.hand.showDrag({ x: pk.img.x, y: pk.img.y }, { x: s.x, y: s.y - 30 }, pk.veg.packet);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private free = (x: Spot): boolean => x.dug && !x.veg && !this.pending.has(x);

  private press(pt: { x: number; y: number }): void {
    if (this.held || this.isEnding) return;
    let best: (typeof this.packets)[number] | undefined;
    let bestD = 130;
    for (const pk of this.packets) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, pk.img.x, pk.img.y);
      if (d < bestD) {
        best = pk;
        bestD = d;
      }
    }
    if (!best) return;
    // A copy of the packet comes up under the finger; the real one stays (any number of plantings).
    const img = addArt(this.scene, pt.x, pt.y - 70, best.veg.packet).setDepth(500);
    const b = baseScale(img);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.1, scaleY: b.y * 1.1, duration: 160, ease: 'Back.easeOut' });
    this.held = { img, veg: best.veg, from: pt };
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    app.voice.say(best.veg.voice);
    this.ctx.hand.hide();
  }

  private drop(pt: { x: number; y: number }): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    this.farm.bear.stopWatching();
    const garden = this.farm.garden;
    const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, held.from.x, held.from.y) < TAP_MOVE;
    // A tap: the next empty hole. A drag: the hole nearest the packet (very generous:
    // anywhere above the packets counts).
    const at = { x: held.img.x, y: held.img.y + 70 };
    const s = tapped
      ? garden.first(this.free)
      : (garden.nearest(at, this.free, 320) ?? (at.y < held.from.y - 60 ? garden.nearest(at, this.free, 9999) : undefined));
    if (!s || this.isEnding) {
      app.audio.playSfx('dropBack');
      const pk = this.packets.find((p) => p.veg === held.veg)!;
      this.scene.tweens.add({ targets: held.img, x: pk.img.x, y: pk.img.y, alpha: 0, duration: 380, onComplete: () => held.img.destroy() });
      return;
    }
    this.sow(held.img, held.veg, s);
  }

  /** The packet flies over the hole, tips, and the seeds pour in; soil covers them. */
  private sow(img: Phaser.GameObjects.Image, veg: VegSpec, s: Spot): void {
    const { scene } = this;
    this.pending.add(s);
    const tip = { x: s.x + 40, y: s.y - 150 };
    scene.tweens.add({
      targets: img,
      x: tip.x,
      y: tip.y,
      angle: -110,
      duration: 360,
      ease: 'Sine.easeOut',
      onComplete: () => {
        app.audio.playSfx('sprinkle');
        app.haptics.play('light');
        this.farm.garden.plant(s, veg, { x: s.x + 10, y: s.y - 120 }, () => {
          this.pending.delete(s);
          app.audio.playSfx('pop', { volume: 0.7 });
          sparkleBurst(scene, s.x, s.y - 30, 6);
          if (this.farm.garden.spots.every((x) => x.veg)) this.done();
        });
        scene.tweens.add({ targets: img, alpha: 0, y: tip.y - 40, delay: 350, duration: 300, onComplete: () => img.destroy() });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    // The packets are tidied away.
    this.packets.forEach((pk, i) => {
      pk.stopWiggle();
      scene.tweens.add({ targets: pk.img, y: pk.img.y + 300, alpha: 0, delay: 500 + i * 80, duration: 400, ease: 'Back.easeIn', onComplete: () => pk.img.destroy() });
    });
    scene.time.delayedCall(2000, () => this.finish());
  }
}
