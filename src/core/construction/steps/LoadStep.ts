import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import type { LoadStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/**
 * LOAD THE DUMP TRUCK: the truck backs in (beep, beep!). Touch anywhere and the
 * excavator scoops a bucketful from the pile. Keep the finger down and the bucket
 * follows it; let go (or just tap) and it swings over to the truck and tips the dirt
 * into the bed. Every scoop is counted aloud ("One! Two!..."), the pile gets smaller
 * and the bed fuller. Taps while it's busy are remembered, so quick tappers never lose one.
 */
export class LoadStep extends ConstructionStep<LoadStepConfig> {
  private busy = true;
  private carrying = false;
  private queued = false;
  private loaded = 0;

  start(): void {
    const { scene, cfg } = this;
    const truck = this.site.getTruck();
    const park = this.ctx.recipe.site.truckPark;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    // (A job without a dig step starts with a full pile.)
    if (!this.site.pile?.visible) this.site.setPile(cfg.pileStages[cfg.pileStages.length - 1]);
    // Backing in: beep, beep, beep.
    const beeps = scene.time.addEvent({ delay: 420, repeat: 4, callback: () => app.audio.playSfx('beep') });
    truck.driveTo(park.x, 2000, () => {
      beeps.remove();
      squash(scene, truck.container, 0.06);
      if (cfg.arrive) app.voice.say(cfg.arrive, { interrupt: false });
      this.busy = false;
      if (this.queued) this.scoop();
    });

    this.onInput('pointerdown', () => {
      if (this.isEnding) return;
      this.ctx.hand.hide();
      if (this.busy) {
        this.queued = true;
        return;
      }
      this.scoop();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.carrying && p.isDown) this.site.getExcavator().reachTo(this.stagePoint(p));
    });
    this.onInput('pointerup', () => {
      if (!this.carrying) return;
      this.carrying = false;
      this.deliver();
    });

    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showDrag(this.pileTop, truck.bedTop);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
    this.onCleanup(() => this.site.getExcavator().goRest());
  }

  private get pileTop(): { x: number; y: number } {
    const p = this.ctx.recipe.site.pile;
    return { x: p.x, y: p.y - 10 };
  }

  /** The bucket dips into the pile and comes up full. */
  private scoop(): void {
    const { scene, cfg } = this;
    const ex = this.site.getExcavator();
    this.busy = true;
    this.queued = false;
    ex.swingTo(this.pileTop, 450, () => {
      ex.setFull(true);
      ex.wiggle();
      app.audio.playSfx('scrape');
      app.haptics.play('light');
      puff(scene, this.pileTop.x, this.pileTop.y + 20, 0xc9935a, 6);
      // The pile shrinks with each scoop (gone after the last one).
      const left = cfg.scoops - this.loaded - 1;
      const pile = this.site.pile;
      if (pile) {
        if (left <= 0) scene.tweens.add({ targets: pile, alpha: 0, scale: pile.scale * 0.6, duration: 300, onComplete: () => pile.setVisible(false) });
        else {
          pile.setTexture(cfg.pileStages[Math.ceil((left / cfg.scoops) * cfg.pileStages.length) - 1]);
          squash(scene, pile, 0.1);
        }
      }
      // Still holding? Then the bucket follows the finger until it lets go.
      const pointer = scene.input.activePointer;
      if (pointer.isDown) this.carrying = true;
      else this.deliver();
    });
  }

  /** Over to the truck, tip, and count. */
  private deliver(): void {
    const { scene, cfg } = this;
    const ex = this.site.getExcavator();
    const truck = this.site.getTruck();
    const bed = truck.bedTop;
    ex.swingTo({ x: bed.x, y: bed.y - 70 }, 650, () => {
      ex.tipOut(() => {
        ex.setFull(false);
        for (let i = 0; i < 3; i++) {
          const clod = addArt(scene, ex.scoop.x + (i - 1) * 30, ex.scoop.y + 20, 'construction.clod').setDepth(95);
          scene.tweens.add({ targets: clod, y: bed.y + 10, angle: 120, duration: 260 + i * 60, ease: 'Quad.easeIn', onComplete: () => clod.destroy() });
        }
        scene.time.delayedCall(300, () => {
          this.loaded++;
          const n = this.loaded;
          truck.setDirt(cfg.bedStages[Math.ceil((n / cfg.scoops) * cfg.bedStages.length) - 1]);
          truck.bump();
          puff(scene, bed.x, bed.y - 20, 0xc9935a, 8);
          app.audio.playSfx('thud');
          app.audio.playSfx('note', { pitch: 1 + (n - 1) * 0.125 });
          app.haptics.play('light');
          const say = cfg.count[n - 1];
          if (say) app.voice.say(say);
        });
      });
      scene.time.delayedCall(1100, () => {
        if (this.loaded >= cfg.scoops) {
          this.done();
          return;
        }
        this.busy = false;
        ex.goRest();
        if (this.queued) this.scoop();
      });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const truck = this.site.getTruck();
    this.ctx.hand.hide();
    this.site.getExcavator().goRest();
    stretch(scene, truck.container, 0.06);
    sparkleBurst(scene, truck.bedTop.x, truck.bedTop.y - 60, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done, { interrupt: false });
    scene.time.delayedCall(2000, () => this.finish());
  }
}
