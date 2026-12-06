import Phaser from 'phaser';
import { app } from '../../../app/context';
import { setBaseScale } from '../../art';
import { squash } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import type { Animal } from '../Animal';
import { TRACTOR_OFF_LEFT, TRACTOR_OFF_RIGHT } from '../Tractor';
import type { DeliverStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** The animals stand in front of the tractor's path. */
const ANIMAL_DEPTH = 80;

/**
 * DELIVER THE HAY: the animals come out of the barn and wait in a row on the field. The
 * tractor drives in with its load and stops by the first one. A tap (anywhere) drops a
 * bale for it: it munches, hearts, says thank you in its own way, and the tractor drives
 * on to the next. Everyone fed = a big cheer, and off the tractor goes.
 */
export class DeliverStep extends FarmStep<DeliverStepConfig> {
  private animals: Animal[] = [];
  private stop = 0;
  private busy = true;

  start(): void {
    const { scene, cfg } = this;
    const f = this.farm.recipe.farm;
    const spec = this.farm.recipe.tractor!;
    const tractor = this.farm.tractor;
    app.voice.say(cfg.voice.intro, { interrupt: false });

    // The animals come out one by one and line up.
    cfg.stops.forEach((s, i) => {
      scene.time.delayedCall(200 + i * 700, () => {
        const a = this.farm.animal(s.animal);
        setBaseScale(a.container, s.scale);
        a.comeOut(f.barnDoor, s.x, cfg.groundY, 1300, () => {
          a.container.setDepth(ANIMAL_DEPTH + i * 0.1);
          a.speak();
        });
        a.container.setDepth(ANIMAL_DEPTH + i * 0.1);
        this.animals[i] = a;
      });
    });

    // Then the tractor drives in to the first animal.
    tractor.park(TRACTOR_OFF_LEFT, spec.yardY);
    scene.time.delayedCall(400 + cfg.stops.length * 700, () => this.driveToStop());

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      this.ctx.hand.hide();
      // Tapping an animal that already had its hay: it says hello again.
      const fed = this.animals.slice(0, this.stop).find((a) => a.hits(pt.x, pt.y, 10));
      if (fed) {
        fed.speak();
        fed.hop(24);
        return;
      }
      this.give();
    });

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const a = this.animals[this.stop];
      if (!a) return;
      this.ctx.hand.showTap(tractor.x + cfg.trailerX, spec.yardY - 120);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
      else a.speak();
    });
  }

  /** The tractor drives to the next animal (its trailer stops next to it). */
  private driveToStop(): void {
    const { scene, cfg } = this;
    const s = cfg.stops[this.stop];
    const tractor = this.farm.tractor;
    this.busy = true;
    app.audio.playSfx('vroom', { volume: 0.7 });
    tractor.vehicle.driveTo(s.x - cfg.trailerX, this.stop === 0 ? 2400 : 1300, () => {
      squash(scene, tractor.container, 0.04);
      this.animals[this.stop]?.watch({ x: tractor.x + cfg.trailerX, y: tractor.container.y - 120 });
      this.busy = false;
    });
  }

  /** A bale rolls off the trailer to the animal; it munches. */
  private give(): void {
    const { scene, cfg } = this;
    const tractor = this.farm.tractor;
    const a = this.animals[this.stop];
    const bale = tractor.unload();
    if (!a) return;
    this.busy = true;
    const i = this.stop;
    const m = a.mouthPoint();
    const land = { x: Phaser.Math.Clamp(m.x + (a.container.scaleX < 0 ? 70 : -70), 100, DESIGN.width - 100), y: cfg.groundY - 30 };
    app.audio.playSfx('whoosh');
    app.haptics.play('light');
    const eat = () => {
      a.watch(undefined);
      a.open(true);
      a.chew(3, () => {
        a.hearts(4);
        a.speak();
        a.hop(30);
        this.farm.bear.happy();
        scene.time.delayedCall(2000, () => this.farm.bear.normal());
        app.audio.playSfx('yum', { volume: 0.7 });
        sparkleBurst(scene, a.facePoint().x, a.facePoint().y, 14);
        this.stop++;
        if (this.stop >= cfg.stops.length) scene.time.delayedCall(900, () => this.done());
        else scene.time.delayedCall(900, () => this.driveToStop());
      });
    };
    if (!bale) return eat();
    bale.setDepth(ANIMAL_DEPTH + i * 0.1 + 0.05);
    scene.tweens.add({ targets: bale, x: land.x, duration: 600, ease: 'Sine.easeInOut' });
    scene.tweens.add({
      targets: bale,
      y: { from: bale.y, to: bale.y - 120 },
      duration: 260,
      ease: 'Sine.easeOut',
      onComplete: () =>
        scene.tweens.add({
          targets: bale,
          y: land.y,
          duration: 340,
          ease: 'Bounce.easeOut',
          onComplete: () => {
            app.audio.playSfx('thud', { volume: 0.7 });
            puff(scene, land.x, land.y + 20, 0xf2c94c, 6);
            // It gets eaten up (smaller and smaller, then gone).
            scene.tweens.add({ targets: bale, scaleX: bale.scaleX * 0.3, scaleY: bale.scaleY * 0.3, alpha: 0, delay: 300, duration: 1400, onComplete: () => bale.destroy() });
            eat();
          },
        }),
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.animals.forEach((a, i) =>
      scene.time.delayedCall(i * 180, () => {
        a.hop(50);
        a.hearts(2);
        a.speak();
      }),
    );
    confettiBurst(scene, DESIGN.cx, 400);
    sparkleBurst(scene, DESIGN.cx, 700, 30);
    app.audio.playSfx('cheer');
    app.audio.playSfx('honk');
    app.haptics.play('success');
    this.farm.bear.happy();
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(1500, () => {
      app.audio.playSfx('vroom');
      this.farm.tractor.vehicle.driveTo(TRACTOR_OFF_RIGHT, 2200);
    });
    scene.time.delayedCall(3400, () => this.finish());
  }
}
