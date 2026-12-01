import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { DrinkStep } from './DrinkStep';

/**
 * MILK: move the carton to the blender and it pours. Very forgiving: dragging it near
 * the blender, letting go near it, or just tapping the carton or the blender all
 * work. The carton glides into the right spot before tipping, so the milk lands in
 * the jar.
 */
export class MilkStep extends DrinkStep {
  private carton!: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private busy = false;

  start(): void {
    const m = this.recipe.milk;
    const { jar } = this.ctx;
    this.carton = addArt(this.scene, m.home.x, m.home.y, m.key).setDepth(300);
    popIn(this.scene, this.carton, 100);
    if (m.voice.intro) app.voice.say(m.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.carton.x, this.carton.y) < 220) {
        this.holding = true;
        this.downAt = pt;
        this.grab = { x: this.carton.x - pt.x, y: this.carton.y - pt.y };
        this.scene.tweens.killTweensOf(this.carton);
        app.audio.playSfx('pickup');
        this.ctx.hand.hide();
      } else if (Math.abs(pt.x - jar.x) < 220 && Math.abs(pt.y - jar.y) < 300) {
        this.ctx.hand.hide();
        this.pour();
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || this.busy) return;
      const pt = this.stagePoint(p);
      this.carton.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      const spot = this.pourSpot();
      if (Phaser.Math.Distance.Between(this.carton.x, this.carton.y, spot.x, spot.y) < 260) this.pour();
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      this.holding = false;
      if (this.busy) return;
      const pt = this.stagePoint(p);
      const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
      const nearJar = Phaser.Math.Distance.Between(this.carton.x, this.carton.y, jar.x, jar.y) < 480;
      if (tapped || nearJar) this.pour();
      else this.scene.tweens.add({ targets: this.carton, x: m.home.x, y: m.home.y, duration: 400 });
    });
    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showDrag(m.home, this.pourSpot());
      if (m.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(m.voice.hint);
    });
    this.onCleanup(() => this.carton.destroy());
  }

  /** Where the carton's middle goes to pour (up and to the right of the jar). */
  private pourSpot(): { x: number; y: number } {
    const { jar } = this.ctx;
    return { x: jar.x + 140, y: jar.y - 220 };
  }

  /** The carton's spout (the blue cap at its top) on the stage. */
  private spout(): { x: number; y: number } {
    const ly = -126; // the cap is 126 above the carton's middle (it's shown at its normal size)
    const a = Phaser.Math.DegToRad(this.carton.angle);
    return { x: this.carton.x - ly * Math.sin(a), y: this.carton.y + ly * Math.cos(a) };
  }

  private pour(): void {
    if (this.busy || this.isEnding) return;
    this.busy = true;
    this.holding = false;
    const { scene } = this;
    const { jar } = this.ctx;
    const m = this.recipe.milk;
    const spot = this.pourSpot();
    scene.tweens.killTweensOf(this.carton);
    scene.tweens.add({
      targets: this.carton,
      x: spot.x,
      y: spot.y,
      duration: 350,
      ease: 'Sine.easeOut',
      onComplete: () => {
        jar.color = m.color;
        scene.tweens.add({ targets: this.carton, angle: -70, duration: 320, ease: 'Sine.easeInOut' });
        const stream = scene.add.graphics().setDepth(250);
        const lvl = { v: jar.level };
        app.audio.playSfx('splat', { volume: 0.6 });
        jar.wave = 0.6;
        scene.tweens.add({
          targets: lvl,
          v: 0.82,
          delay: 280,
          duration: 1500,
          onUpdate: () => {
            jar.level = lvl.v;
            const s = this.spout();
            const ty = jar.y + jar.surfaceY();
            const w = 20;
            stream.clear().fillStyle(m.color, 1).lineStyle(4, 0x4a2c1d, 0.8);
            stream.fillRoundedRect(s.x - w / 2, s.y, w, Math.max(10, ty - s.y), w / 2).strokeRoundedRect(s.x - w / 2, s.y, w, Math.max(10, ty - s.y), w / 2);
          },
          onComplete: () => {
            stream.destroy();
            jar.wave = 0;
            this.done();
          },
        });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    sparkleBurst(this.scene, this.ctx.jar.x, this.ctx.jar.y - 100, 16);
    if (this.recipe.milk.voice.done) app.voice.say(this.recipe.milk.voice.done);
    this.scene.tweens.add({ targets: this.carton, x: 1800, angle: 0, duration: 600, ease: 'Back.easeIn' });
    this.scene.time.delayedCall(1300, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------
