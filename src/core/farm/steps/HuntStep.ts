import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { HidingSpot, HuntStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** How many eggs the voice can count to (common.count.1 .. 5). */
const MAX_COUNT = 5;

interface Hidden {
  spot: HidingSpot;
  place: Phaser.GameObjects.Image;
  egg: Phaser.GameObjects.Image;
  found: boolean;
}

/**
 * EGG HUNT: hiding places stand around the farmyard, each with an egg behind it (the top
 * of the egg peeks out, so even the littlest ones can spot it, and now and then one
 * wiggles). Tap a hiding place (or near it): it wiggles, the egg pops up, is counted
 * aloud ("Three!") and flies into Bear's basket. Every egg found = done.
 */
export class HuntStep extends FarmStep<HuntStepConfig> {
  private hidden: Hidden[] = [];
  private found = 0;
  private busy = true;

  start(): void {
    const { scene, cfg } = this;
    this.farm.harvest; // (the basket is there)
    cfg.spots.forEach((spot, i) => {
      const place = addArt(scene, spot.x, spot.y, spot.key).setOrigin(0.5, 1).setDepth(50 + spot.y / 1000);
      // The egg stands behind it, a little to one side, its top peeking out.
      const egg = addArt(scene, spot.x + (i % 2 ? 26 : -26), spot.y - place.displayHeight + 34, cfg.egg)
        .setTint(spot.egg)
        .setDepth(place.depth - 0.001)
        .setAngle(i % 2 ? 8 : -8);
      popIn(scene, place, 150 + i * 120);
      popIn(scene, egg, 300 + i * 120);
      this.hidden.push({ spot, place, egg, found: false });
    });
    this.onCleanup(() => this.hidden.forEach((h) => h.place.destroy()));
    scene.time.delayedCall(400 + cfg.spots.length * 120, () => (this.busy = false));
    app.voice.say(cfg.voice.intro);

    // Every few seconds an egg that's still hiding gives a little wiggle.
    const wiggle = scene.time.addEvent({
      delay: 2600,
      loop: true,
      callback: () => {
        const left = this.hidden.filter((h) => !h.found);
        if (!left.length) return;
        wobble(scene, Phaser.Utils.Array.GetRandom(left).egg, 10);
      },
    });
    this.onCleanup(() => wiggle.remove());

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      const h = this.nearest(pt);
      if (!h) return;
      this.ctx.hand.hide();
      this.find(h);
    });

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const h = this.hidden.find((x) => !x.found);
      if (!h) return;
      this.ctx.hand.showTap(h.egg.x, h.egg.y + 20);
      wobble(scene, h.egg, 14);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** The hiding place a touch is on (or nearest to, if close). */
  private nearest(pt: { x: number; y: number }): Hidden | undefined {
    let best: Hidden | undefined;
    let bestD = 170;
    for (const h of this.hidden) {
      if (h.found) continue;
      const b = h.place.getBounds();
      const inside = Phaser.Geom.Rectangle.Contains(b, pt.x, pt.y) || h.egg.getBounds().contains(pt.x, pt.y);
      const d = inside ? 0 : Phaser.Math.Distance.Between(pt.x, pt.y, b.centerX, b.centerY);
      if (d < bestD) {
        best = h;
        bestD = d;
      }
    }
    return best;
  }

  private find(h: Hidden): void {
    const { scene } = this;
    h.found = true;
    this.found++;
    const n = this.found;
    squash(scene, h.place, 0.15);
    wobble(scene, h.place, 8);
    app.audio.playSfx('pop');
    app.haptics.play('medium');
    // The egg jumps up out of its hiding place, spins, and is counted.
    const egg = h.egg.setDepth(400);
    const b = baseScale(egg);
    scene.tweens.add({
      targets: egg,
      y: egg.y - 180,
      angle: 360,
      scaleX: b.x * 1.25,
      scaleY: b.y * 1.25,
      duration: 480,
      ease: 'Back.easeOut',
      onComplete: () => {
        sparkleBurst(scene, egg.x, egg.y, 12);
        app.audio.playSfx('ding', { pitch: 0.9 + n * 0.08 });
        app.voice.say(`common.count.${Math.min(n, MAX_COUNT)}`);
        scene.time.delayedCall(300, () =>
          this.farm.harvest.drop(
            egg,
            () => {
              app.audio.playSfx('tick', { volume: 0.6 });
              if (this.hidden.every((x) => x.found)) this.done();
            },
            0.6,
          ),
        );
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const at = this.farm.harvest.at;
    this.ctx.hand.hide();
    squash(scene, this.farm.harvest.front, 0.15);
    sparkleBurst(scene, at.x, at.y - 60, 20);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    // The hiding places tidy away for the next round.
    this.hidden.forEach((h, i) =>
      scene.tweens.add({ targets: h.place, alpha: 0, scaleY: 0, delay: 900 + i * 80, duration: 350, ease: 'Back.easeIn' }),
    );
    scene.time.delayedCall(2600, () => this.finish());
  }
}
