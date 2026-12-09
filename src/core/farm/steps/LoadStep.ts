import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash, wobble } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { TRACTOR_OFF_LEFT, TRACTOR_OFF_RIGHT } from '../Tractor';
import type { LoadStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** How many bales the voice can count to (common.count.1 .. 5). */
const MAX_COUNT = 5;

/**
 * LOAD THE HAY: the tractor comes back along the path with the trailer and stops. The
 * child taps (or drags) a hay bale on the field: up it flies onto the trailer, counted
 * aloud. Every bale on = done.
 */
export class LoadStep extends FarmStep<LoadStepConfig> {
  private busy = true;
  private loaded = 0;
  private flying = new Set<Phaser.GameObjects.Image>();

  start(): void {
    const { scene, cfg } = this;
    const spec = this.farm.recipe.tractor!;
    const tractor = this.farm.tractor;
    tractor.hitch(cfg.trailer);
    tractor.park(TRACTOR_OFF_LEFT, spec.yardY);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    // The bales hop up the field, away from the bottom edge of the screen (a swipe that
    // starts down there opens the iPad's Dock instead of reaching the game).
    if (cfg.baleY !== undefined) {
      const y = cfg.baleY;
      this.farm.bales.forEach((b, i) => {
        if (b.y <= y) return;
        scene.tweens.add({ targets: b, y: y - 60, duration: 260, delay: 500 + i * 120, ease: 'Sine.easeOut', onComplete: () =>
          scene.tweens.add({ targets: b, y, duration: 300, ease: 'Bounce.easeOut' }) });
        scene.time.delayedCall(500 + i * 120, () => app.audio.playSfx('boing', { volume: 0.4, pitch: 0.9 + i * 0.06 }));
      });
    }
    scene.time.delayedCall(300, () => {
      app.audio.playSfx('vroom');
      tractor.vehicle.driveTo(cfg.park, 2400, () => {
        squash(scene, tractor.container, 0.05);
        this.busy = false;
      });
    });
    // The bales on the field give a little wiggle now and then (tap me!).
    const wiggle = scene.time.addEvent({
      delay: 2400,
      loop: true,
      callback: () => {
        const left = this.waiting;
        if (left.length) wobble(scene, Phaser.Utils.Array.GetRandom(left), 6);
      },
    });
    this.onCleanup(() => wiggle.remove());

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      // The bale under (or nearest to) the finger.
      let best: Phaser.GameObjects.Image | undefined;
      let bestD = 180;
      for (const b of this.waiting) {
        const d = b.getBounds().contains(pt.x, pt.y) ? 0 : Phaser.Math.Distance.Between(pt.x, pt.y, b.x, b.y);
        if (d < bestD) {
          best = b;
          bestD = d;
        }
      }
      if (best) {
        this.ctx.hand.hide();
        this.lift(best);
      } else if (tractor.container.getBounds().contains(pt.x, pt.y)) {
        app.audio.playSfx('honk');
        tractor.vehicle.hop(16);
      }
    });

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const b = this.waiting[0];
      if (!b) return;
      this.ctx.hand.showTap(b.x, b.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });

    // (No bales on the field? Then there's nothing to load: carry on.)
    if (!this.farm.bales.length) scene.time.delayedCall(3000, () => this.done());
  }

  /** Bales still lying on the field. */
  private get waiting(): Phaser.GameObjects.Image[] {
    return this.farm.bales.filter((b) => !this.flying.has(b));
  }

  /** Up it flies onto the trailer. */
  private lift(bale: Phaser.GameObjects.Image): void {
    const { scene, cfg } = this;
    const tractor = this.farm.tractor;
    this.flying.add(bale);
    const slot = cfg.deck[Math.min(this.loaded, cfg.deck.length - 1)];
    this.loaded++;
    const n = this.loaded;
    const to = { x: tractor.x + slot.x, y: tractor.container.y + slot.y };
    app.audio.playSfx('whoosh');
    app.haptics.play('light');
    bale.setDepth(400);
    scene.tweens.add({ targets: bale, x: to.x, duration: 650, ease: 'Sine.easeInOut' });
    scene.tweens.add({
      targets: bale,
      y: { from: bale.y, to: Math.min(bale.y, to.y) - 160 },
      duration: 325,
      yoyo: true,
      ease: 'Sine.easeOut',
      onComplete: () => {
        bale.setY(to.y);
        tractor.load(bale, slot);
        squash(scene, tractor.container, 0.04);
        sparkleBurst(scene, to.x, to.y, 8);
        app.audio.playSfx('thud', { volume: 0.7 });
        app.voice.say(`common.count.${Math.min(n, MAX_COUNT)}`);
        // (The bale is on the trailer now, not on the field.)
        const i = this.farm.bales.indexOf(bale);
        if (i >= 0) this.farm.bales.splice(i, 1);
        this.flying.delete(bale);
        if (!this.farm.bales.length) scene.time.delayedCall(600, () => this.done());
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.bear.happy();
    scene.time.delayedCall(2600, () => this.farm.bear.normal());
    app.voice.say(cfg.voice.done);
    // Off it drives with its load (the next step brings it back in from the left).
    scene.time.delayedCall(1500, () => {
      app.audio.playSfx('vroom');
      this.farm.tractor.vehicle.driveTo(TRACTOR_OFF_RIGHT, 2000, () => this.finish());
    });
  }
}
