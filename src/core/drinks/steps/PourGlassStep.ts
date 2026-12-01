import Phaser from 'phaser';
import { app } from '../../../app/context';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { DrinkStep } from './DrinkStep';

/**
 * POUR: move the blender to the glass and it pours. Very forgiving: dragging it
 * anywhere near the glass, letting go near it, or just tapping the blender or the
 * glass all work. The blender always glides into the right spot before tipping,
 * so the smoothie lands in the glass.
 */
export class PourGlassStep extends DrinkStep {
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private busy = false;

  start(): void {
    const { glass, jar } = this.ctx;
    const g = this.recipe.glass;
    glass.container.setPosition(g.pourAt.x, g.pourAt.y).setVisible(true);
    glass.color = jar.color;
    popIn(this.scene, glass.container, 0, 500);
    jar.container.setDepth(300);
    if (this.recipe.pour.voice.intro) app.voice.say(this.recipe.pour.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Math.abs(pt.x - jar.x) < 220 && Math.abs(pt.y - jar.y) < 300) {
        this.holding = true;
        this.downAt = pt;
        this.grab = { x: jar.x - pt.x, y: jar.y - pt.y };
        this.scene.tweens.killTweensOf(jar.container);
        app.audio.playSfx('pickup');
        this.ctx.hand.hide();
      } else if (Phaser.Math.Distance.Between(pt.x, pt.y, glass.x, glass.y) < 260) {
        this.ctx.hand.hide();
        this.pour();
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || this.busy) return;
      const pt = this.stagePoint(p);
      jar.container.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      // Close enough to the glass: it takes over and pours.
      const spot = this.pourSpot();
      if (Phaser.Math.Distance.Between(jar.x, jar.y, spot.x, spot.y) < 280) this.pour();
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      this.holding = false;
      if (this.busy) return;
      const pt = this.stagePoint(p);
      const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
      const nearGlass = Phaser.Math.Distance.Between(jar.x, jar.y, glass.x, glass.y) < 520;
      if (tapped || nearGlass) this.pour();
      else this.goHome();
    });
    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showDrag({ x: jar.x, y: jar.y }, this.pourSpot());
      const v = this.recipe.pour.voice;
      if (v.hint && (count === 1 || count % 2 === 0)) app.voice.say(v.hint);
    });
  }

  /** Where the blender's middle goes to pour (up and to the left of the glass). */
  private pourSpot(): { x: number; y: number } {
    const { glass } = this.ctx;
    return { x: glass.x - 190, y: glass.y - 330 };
  }

  /** The blender's pouring lip (top right corner of the jar) on the stage. */
  private lip(): { x: number; y: number } {
    const { jar } = this.ctx;
    const a = Phaser.Math.DegToRad(jar.container.angle);
    const lx = jar.shape.topHalf + 6;
    const ly = jar.shape.top - 6;
    return { x: jar.x + lx * Math.cos(a) - ly * Math.sin(a), y: jar.y + lx * Math.sin(a) + ly * Math.cos(a) };
  }

  private goHome(): void {
    const b = this.recipe.blender;
    this.scene.tweens.add({ targets: this.ctx.jar.container, x: b.x, y: b.y, angle: 0, duration: 450 });
  }

  /** Glide into the pouring spot, tip, pour until the glass is full. */
  private pour(): void {
    if (this.busy || this.isEnding) return;
    this.busy = true;
    this.holding = false;
    const { scene } = this;
    const { glass, jar } = this.ctx;
    const spot = this.pourSpot();
    scene.tweens.killTweensOf(jar.container);
    scene.tweens.add({
      targets: jar.container,
      x: spot.x,
      y: spot.y,
      duration: 350,
      ease: 'Sine.easeOut',
      onComplete: () => {
        scene.tweens.add({ targets: jar.container, angle: 55, duration: 320, ease: 'Sine.easeInOut' });
        const stream = scene.add.graphics().setDepth(280);
        const t = { p: 0 };
        const jarStart = jar.level;
        app.audio.playSfx('splat', { volume: 0.6 });
        glass.wave = 0.6;
        scene.tweens.add({
          targets: t,
          p: 1,
          delay: 280,
          duration: 1600,
          onUpdate: () => {
            glass.level = 0.85 * t.p;
            jar.level = jarStart * (1 - t.p * 0.95);
            const l = this.lip();
            const ty = glass.y + glass.surfaceY() * glass.container.scaleY;
            const w = 22;
            stream.clear().fillStyle(glass.color, 1).lineStyle(4, 0x4a2c1d, 0.8);
            stream.fillRoundedRect(l.x - w / 2, l.y, w, Math.max(10, ty - l.y), w / 2).strokeRoundedRect(l.x - w / 2, l.y, w, Math.max(10, ty - l.y), w / 2);
          },
          onComplete: () => {
            stream.destroy();
            glass.wave = 0;
            this.done();
          },
        });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene } = this;
    const { glass, jar } = this.ctx;
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    sparkleBurst(scene, glass.x, glass.y - 80, 20);
    squash(scene, glass.container, 0.1);
    if (this.recipe.pour.voice.done) app.voice.say(this.recipe.pour.voice.done);
    const blender = [jar.container, this.ctx.base, this.ctx.button];
    scene.tweens.add({ targets: blender, alpha: 0, duration: 500, delay: 300, onComplete: () => blender.forEach((o) => o.setVisible(false)) });
    scene.time.delayedCall(1400, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------
