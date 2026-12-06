import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash, stretch } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import type { MixStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/** A plain tap gives the drum a little push too. */
const TAP_SPIN = 120;

/**
 * MIX THE CEMENT: the cement mixer backs in behind the hole (beep, beep!) with Bear
 * at the wheel. Swirling the finger round and round (anywhere: the drum is big and
 * this is forgiving) spins the striped drum faster and faster, with a gloopy churn.
 */
export class MixStep extends ConstructionStep<MixStepConfig> {
  private busy = true;
  private down = false;
  private last?: { x: number; y: number };
  private spun = 0;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const mixer = site.getMixer();
    const park = this.ctx.recipe.site.mixerPark;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    const backIn = () => {
      mixer.seat(site.bear);
      // Backing in: beep, beep, beep.
      const beeps = scene.time.addEvent({ delay: 420, repeat: 5, callback: () => app.audio.playSfx('beep') });
      mixer.driveTo(park.x, 2400, () => {
        beeps.remove();
        squash(scene, mixer.container, 0.06);
        if (cfg.arrive) app.voice.say(cfg.arrive, { interrupt: false });
        this.busy = false;
      });
    };
    // A job without the dump truck still has the digger here: it takes the leftover
    // dirt away first (Bear drives it off, then comes back in the mixer).
    if (site.excavator?.container.visible) site.sendDiggerAway(backIn);
    else backIn();

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.down = true;
      this.last = this.stagePoint(p);
      this.ctx.hand.hide();
      this.turn(TAP_SPIN);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.down || !p.isDown || this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      const d = this.last ? Phaser.Math.Distance.Between(pt.x, pt.y, this.last.x, this.last.y) : 0;
      this.last = pt;
      this.turn(Math.min(d, 90));
    });
    this.onInput('pointerup', () => {
      this.down = false;
      this.last = undefined;
    });

    this.ctx.setHint((count) => {
      if (this.busy) return;
      const m = this.drumMiddle;
      this.ctx.hand.showDrag({ x: m.x - 150, y: m.y + 30 }, { x: m.x + 150, y: m.y - 30 });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private get drumMiddle(): { x: number; y: number } {
    return this.site.getMixer().drumMiddle;
  }

  private turn(d: number): void {
    const { scene, cfg } = this;
    const mixer = this.site.getMixer();
    mixer.spin(d);
    this.spun += d;
    const now = scene.time.now;
    if (now - this.lastSound > 260 && d > 2) {
      this.lastSound = now;
      app.audio.playSfx('churn', { pitch: 0.9 + Math.random() * 0.25 });
      app.haptics.play('light');
      // The whole truck rocks gently as the drum churns.
      scene.tweens.add({ targets: mixer.container, angle: { from: -0.8, to: 0 }, duration: 240, ease: 'Sine.easeOut' });
    }
    if (this.spun >= cfg.spinDistance) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const mixer = this.site.getMixer();
    this.down = false;
    this.ctx.hand.hide();
    // One last big whirl.
    scene.tweens.addCounter({ from: 0, to: 600, duration: 900, ease: 'Sine.easeOut', onUpdate: (tw) => mixer.spin((tw.getValue() ?? 0) * 0.04) });
    stretch(scene, mixer.container, 0.05);
    const m = this.drumMiddle;
    sparkleBurst(scene, m.x, m.y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    // (Short: the pour starts by itself right after, so the child sees what's next.)
    scene.time.delayedCall(1100, () => this.finish());
  }
}
