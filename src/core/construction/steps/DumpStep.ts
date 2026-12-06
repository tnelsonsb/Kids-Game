import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { HoldButton } from '../../ui/HoldButton';
import type { DumpStepConfig } from '../types';
import { OFF_STAGE } from '../Site';
import { ConstructionStep } from './ConstructionStep';

/** The dirt starts sliding out once the bed is this far up (0..1 of the whole hold). */
const SLIDE_FROM = 0.3;

/**
 * DUMP THE DIRT: bye-bye digger (it trundles off with a wave), the full dump truck
 * drives round to the corner of the lot with Bear at the wheel, and a big green
 * button pops up. Holding it (or the truck; tapping works too) lifts the bed bit by
 * bit; the dirt slides out of the back into a heap. Letting go just pauses: the bed
 * never drops back on its own. Then the truck drives off.
 */
export class DumpStep extends ConstructionStep<DumpStepConfig> {
  private busy = true;
  private hold!: HoldButton;
  private button!: Phaser.GameObjects.Image;
  private heapStage = -1;
  private lastClod = 0;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const truck = site.getTruck();
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // The digger (if there is one) has done its job: Bear waves, and it trundles off to the left.
    site.bear.hop();
    if (site.excavator) {
      app.audio.playSfx('rumble');
      site.excavator.goRest();
      site.excavator.driveTo(OFF_STAGE.left, 2600);
    }
    // The truck drives off to the right... and comes round from the left with Bear in it.
    truck.driveTo(OFF_STAGE.right, 1300, () => {
      truck.container.setX(OFF_STAGE.left);
      truck.seat(site.bear);
      if (!truck.hasDirt) truck.setDirt(cfg.fullDirt);
      scene.time.delayedCall(700, () => {
        app.audio.playSfx('vroom');
        truck.driveTo(cfg.parkX, 1800, () => {
          squash(scene, truck.container, 0.06);
          this.showButton();
        });
      });
    });

    this.button = addArt(scene, cfg.buttonAt.x, cfg.buttonAt.y, cfg.button).setDepth(110).setVisible(false);
    this.hold = new HoldButton(scene, this.button, cfg.holdMs);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      const onTruck = Math.abs(pt.x - truck.x) < 320 && Math.abs(pt.y - truck.container.y) < 220;
      if (!this.hold.hits(pt) && !onTruck) return;
      this.hold.press();
      this.ctx.hand.hide();
    });
    this.onInput('pointerup', () => this.hold.release());

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.hold.reset();
      this.button.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showTap(this.button.x, this.button.y - 40);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private showButton(): void {
    this.button.setVisible(true);
    popIn(this.scene, this.button, 0, 450);
    app.audio.playSfx('pop');
    this.busy = false;
  }

  private update(time: number, delta: number): void {
    if (this.busy || this.isEnding) return;
    const { cfg } = this;
    const truck = this.site.getTruck();
    if (!this.hold.tick(delta)) return;
    const p = this.hold.progress;
    const out = Phaser.Math.Clamp((p - SLIDE_FROM) / (1 - SLIDE_FROM), 0, 1);
    truck.setTilt(p * cfg.tilt, out);
    if (time - this.lastSound > 380) {
      this.lastSound = time;
      app.audio.playSfx('lift', { pitch: 0.9 + p * 0.4 });
    }
    if (out > 0) {
      // Clumps tumble out of the back onto the heap, which grows.
      if (time - this.lastClod > 160) {
        this.lastClod = time;
        this.tumble();
      }
      const stage = Math.min(cfg.heapStages.length - 1, Math.floor(out * cfg.heapStages.length));
      if (stage !== this.heapStage) {
        this.heapStage = stage;
        this.setHeap(cfg.heapStages[stage]);
      }
    }
    if (p >= 1) this.done();
  }

  private setHeap(key: string): void {
    const { scene, cfg } = this;
    const site = this.site;
    if (!site.heap) site.heap = addArt(scene, cfg.heap.x, cfg.heap.y, key).setDepth(85);
    else site.heap.setTexture(key);
    squash(scene, site.heap, 0.12);
    puff(scene, cfg.heap.x, cfg.heap.y + 40, cfg.dust ?? 0xc9935a, 6);
    app.audio.playSfx('thud', { volume: 0.7 });
    app.haptics.play('light');
  }

  /** One clump of dirt falls from the back of the bed onto the heap. */
  private tumble(): void {
    const { scene, cfg } = this;
    const from = this.site.getTruck().hinge;
    const clod = addArt(scene, from.x + Phaser.Math.Between(-10, 20), from.y - 30, cfg.clod ?? 'construction.clod').setDepth(88);
    scene.tweens.add({
      targets: clod,
      x: cfg.heap.x + Phaser.Math.Between(-60, 60),
      y: cfg.heap.y + Phaser.Math.Between(-20, 30),
      angle: Phaser.Math.Between(-200, 200),
      duration: 380,
      ease: 'Quad.easeIn',
      onComplete: () => clod.destroy(),
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const site = this.site;
    const truck = site.getTruck();
    this.ctx.hand.hide();
    this.setHeap(cfg.heapStages[cfg.heapStages.length - 1]);
    if (site.heap) stretch(scene, site.heap, 0.15);
    sparkleBurst(scene, cfg.heap.x, cfg.heap.y - 40, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    scene.tweens.add({ targets: this.button, alpha: 0, scale: this.button.scale * 0.5, duration: 300 });
    // Bed down, empty, and off it goes to the right.
    scene.time.delayedCall(700, () => {
      truck.setDirt();
      truck.tilt(0, 600);
    });
    scene.time.delayedCall(1500, () => {
      app.audio.playSfx('vroom');
      truck.driveTo(OFF_STAGE.right, 1600, () => this.finish());
    });
  }
}
