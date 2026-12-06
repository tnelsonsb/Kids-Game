import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import type { Spot } from '../Garden';
import type { PickStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/**
 * PICK: the basket comes out. The child taps (or pulls) each plant: it wiggles, then the
 * whole vegetable pops out of the ground, says its name and flies into the basket.
 * Everything picked = a big cheer.
 */
export class PickStep extends FarmStep<PickStepConfig> {
  private pending = new Set<Spot>();

  start(): void {
    const { cfg } = this;
    const garden = this.farm.garden;
    this.farm.harvest; // (it appears now)
    app.voice.say(cfg.voice.intro);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      // The plants stand up from the soil: aim a bit above each spot.
      const s = garden.nearest({ x: pt.x, y: pt.y + 50 }, this.ready, 220);
      if (!s) return;
      this.ctx.hand.hide();
      this.pick(s);
    });

    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      const s = garden.first(this.ready);
      if (!s) return;
      const pt = garden.point(s);
      this.ctx.hand.showTap(pt.x, pt.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private ready = (s: Spot): boolean => s.growth >= 1 && !s.picked && !this.pending.has(s);

  private pick(s: Spot): void {
    const { scene } = this;
    const garden = this.farm.garden;
    this.pending.add(s);
    // A wiggle first (it's stuck in the soil!), then out it comes.
    const plant = s.plant;
    if (plant) scene.tweens.add({ targets: plant, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2 });
    app.audio.playSfx('scrape', { volume: 0.5 });
    app.haptics.play('light');
    scene.time.delayedCall(420, () => {
      this.pending.delete(s);
      const veg = s.veg!;
      const img = garden.pull(s);
      if (!img) return;
      app.audio.playSfx('pop');
      app.haptics.play('medium');
      app.voice.say(veg.voice);
      sparkleBurst(scene, s.x, s.y - 60, 10);
      scene.tweens.add({
        targets: img,
        y: img.y - 170,
        angle: 360,
        duration: 520,
        ease: 'Back.easeOut',
        onComplete: () => {
          squash(scene, img, 0.15);
          scene.time.delayedCall(250, () =>
            this.farm.harvest.drop(img, () => {
              app.audio.playSfx('thud', { volume: 0.5 });
              if (garden.spots.every((x) => x.picked || !x.veg)) this.done();
            }),
          );
        },
      });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const at = this.farm.harvest.at;
    this.ctx.hand.hide();
    squash(scene, this.farm.harvest.front, 0.18);
    sparkleBurst(scene, at.x, at.y - 60, 24);
    confettiBurst(scene, at.x, at.y - 200);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(3000, () => this.finish());
  }
}
