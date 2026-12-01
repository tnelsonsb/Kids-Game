import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { idleWiggle, popIn, squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { doneButton } from '../../ui/DoneButton';
import type { PaintColor } from '../types';
import { GarageStep } from './GarageStep';

/**
 * PAINT: paint cans in two columns on the right. Drag a can onto the vehicle (or tap
 * a can, then the vehicle): the whole body turns that color at once, with a splash.
 * Another color just replaces it; change it as often as you like. A green check
 * appears after the first coat; tapping it finishes.
 */
export class PaintStep extends GarageStep {
  private cans: Array<{ color: PaintColor; parts: Phaser.GameObjects.Container; home: { x: number; y: number } }> = [];
  private color?: PaintColor;
  private tool?: Phaser.GameObjects.Container;
  private holding = false;
  private button?: Phaser.GameObjects.Image;

  start(): void {
    const { scene } = this;
    const p = this.recipe.paint;
    const at = p.cansAt;
    const cols = at.columns.length;
    const rows = Math.ceil(p.colors.length / cols);
    p.colors.forEach((color, i) => {
      const row = Math.floor(i / cols);
      const home = { x: at.columns[i % cols], y: at.top + (row * (at.bottom - at.top)) / Math.max(1, rows - 1) };
      const parts = this.makeCan(color, home.x, home.y, 0.8).setDepth(300);
      popIn(scene, parts, 100 + i * 70);
      this.onCleanup(idleWiggle(scene, parts, 1800, 5000));
      this.cans.push({ color, parts, home });
    });
    if (p.voice.intro) app.voice.say(p.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (ptr: Phaser.Input.Pointer) => this.press(this.stagePoint(ptr)));
    this.onInput('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.holding || !ptr.isDown || !this.tool) return;
      const pt = this.stagePoint(ptr);
      this.tool.setPosition(pt.x, pt.y - 40);
      // Over the vehicle: it changes color right away.
      if (this.vehicle.hits(pt.x, pt.y)) this.paintAt(pt);
    });
    this.onInput('pointerup', (ptr: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      const pt = this.stagePoint(ptr);
      if (this.vehicle.hits(pt.x, pt.y, 40)) this.paintAt(pt);
      this.release();
    });
    this.ctx.setHint((count) => {
      if (this.button && count % 3 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say(p.doneHint);
        return;
      }
      const can = this.cans[count % this.cans.length];
      this.ctx.hand.showDrag(can.home, { x: this.vehicle.x, y: this.vehicle.y - 40 });
      if (p.voice.hint && (count === 1 || count % 3 === 1)) app.voice.say(p.voice.hint);
    });
    this.onCleanup(() => {
      this.cans.forEach((c) => c.parts.destroy());
      this.tool?.destroy();
      this.button?.destroy();
    });
  }

  private makeCan(color: PaintColor, x: number, y: number, scale: number): Phaser.GameObjects.Container {
    const p = this.recipe.paint;
    const body = addArt(this.scene, 0, 0, p.canBody);
    const paint = addArt(this.scene, 0, 0, p.canPaint).setTint(color.color);
    const c = this.scene.add.container(x, y, [body, paint]).setScale(scale);
    setBaseScale(c, scale);
    return c;
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding) return;
    const can = this.cans.find((c) => Phaser.Math.Distance.Between(pt.x, pt.y, c.home.x, c.home.y) < 100);
    if (can) {
      this.color = can.color;
      stretch(this.scene, can.parts, 0.2);
      app.audio.playSfx('pickup');
      app.voice.say(can.color.voice);
    } else if (!this.color || !this.vehicle.hits(pt.x, pt.y, 40)) return;
    // Carry a can of the chosen color under the finger.
    this.tool?.destroy();
    this.tool = this.makeCan(this.color!, pt.x, pt.y - 40, 0.9).setDepth(450).setAngle(-20);
    popIn(this.scene, this.tool, 0, 200);
    this.holding = true;
    this.ctx.hand.hide();
    if (this.vehicle.hits(pt.x, pt.y)) this.paintAt(pt);
  }

  private release(): void {
    this.holding = false;
    const tool = this.tool;
    this.tool = undefined;
    if (tool) this.scene.tweens.add({ targets: tool, scale: 0, alpha: 0, duration: 200, onComplete: () => tool.destroy() });
  }

  /** Splash! The whole body turns the carried color (nothing happens if it already is). */
  private paintAt(pt: { x: number; y: number }): void {
    const c = this.color;
    if (!c || (this.vehicle.painted && this.vehicle.color === c.color)) return;
    this.vehicle.paint(c.color);
    this.tool?.setAngle(-70);
    puff(this.scene, pt.x, pt.y, c.color, 14);
    sparkleBurst(this.scene, this.vehicle.x, this.vehicle.y - 60, 16);
    squash(this.scene, this.vehicle.container, 0.07);
    app.audio.playSfx('splat', { pitch: 0.9 + Math.random() * 0.3 });
    app.haptics.play('medium');
    if (!this.button) {
      this.button = doneButton(this.scene, () => this.done());
    }
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.release();
    this.ctx.hand.hide();
    app.haptics.play('success');
    app.audio.playSfx('sparkle');
    if (this.recipe.paint.voice.done) app.voice.say(this.recipe.paint.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.cans.forEach((c, i) => this.scene.tweens.add({ targets: c.parts, x: '+=300', alpha: 0, duration: 350, delay: 200 + i * 40 }));
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}
