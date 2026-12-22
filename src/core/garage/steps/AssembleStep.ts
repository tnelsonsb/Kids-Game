import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { setToy } from '../../three/Model3D';
import type { AssemblyPart } from '../types';
import { VEHICLE_3D } from '../Vehicle';
import { GarageStep } from './GarageStep';

/**
 * ASSEMBLE: the frame waits on the lift. Parts come one at a time (body, wheels, the
 * special part) and wait, small, on the right. A faint outline shows where each one
 * goes. Drag it near (it's a strong magnet) or just tap it, and it flies into place
 * and snaps on: ratchet sound, sparkles, its name. All parts on = done.
 */
export class AssembleStep extends GarageStep {
  private index = 0;
  private loose?: Phaser.GameObjects.Container;
  private ghost?: Phaser.GameObjects.Container;
  private holding = false;
  private moved = 0;
  private grab = { x: 0, y: 0 };
  private flying = false;
  private lastTrail = 0;

  start(): void {
    const v = this.recipe.assembleVoice;
    if (v.intro) app.voice.say(v.intro, { interrupt: false });
    this.offer(0);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || this.flying || !this.loose) return;
      const pt = this.stagePoint(p);
      const near = Phaser.Math.Distance.Between(pt.x, pt.y, this.loose.x, this.loose.y) < 200;
      // Tapping where the part goes works too.
      if (!near && !this.vehicle.hits(pt.x, pt.y, 40)) return;
      this.holding = true;
      this.moved = 0;
      this.grab = near ? { x: this.loose.x - pt.x, y: this.loose.y - pt.y } : { x: 0, y: 0 };
      if (!near) return;
      this.scene.tweens.killTweensOf(this.loose);
      this.scene.tweens.add({ targets: this.loose, scale: 0.9, duration: 160, ease: 'Back.easeOut' });
      app.audio.playSfx('pickup');
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || !this.loose || this.flying) return;
      const pt = this.stagePoint(p);
      const to = { x: pt.x + this.grab.x, y: pt.y + this.grab.y };
      this.moved += Phaser.Math.Distance.Between(to.x, to.y, this.loose.x, this.loose.y);
      this.loose.setPosition(to.x, to.y);
      if (this.scene.time.now - this.lastTrail > 70) {
        this.lastTrail = this.scene.time.now;
        trailSparkle(this.scene, to.x, to.y);
      }
    });
    this.onInput('pointerup', () => {
      if (!this.holding || !this.loose) return;
      this.holding = false;
      const target = this.targetOf(this.parts[this.index]);
      const close = Phaser.Math.Distance.Between(this.loose.x, this.loose.y, target.x, target.y) < 340;
      // A tap (hardly moved) or a drop anywhere near: it flies home and snaps on.
      if (close || this.moved < 30 || this.vehicle.hits(this.loose.x, this.loose.y, 60)) this.snap();
      else {
        app.audio.playSfx('dropBack');
        const t = this.recipe.partTray;
        this.scene.tweens.add({ targets: this.loose, x: t.at.x, y: t.at.y, scale: t.scale, duration: 380, ease: 'Sine.easeOut' });
      }
    });
    this.ctx.setHint((count) => {
      if (!this.loose || this.flying) return;
      const target = this.targetOf(this.parts[this.index]);
      this.ctx.hand.showDrag({ x: this.loose.x, y: this.loose.y }, target);
      if (v.hint && (count === 1 || count % 2 === 1)) app.voice.say(v.hint);
    });
    this.onCleanup(() => {
      this.loose?.destroy();
      this.ghost?.destroy();
    });
  }

  private get parts(): AssemblyPart[] {
    return this.recipe.parts;
  }

  /** Where a part's middle sits on the stage once it's on (its first piece is the anchor). */
  private targetOf(part: AssemblyPart): { x: number; y: number } {
    const a = part.anchor ?? part.pieces[0].at;
    return this.vehicle.toWorld(a.x, a.y);
  }

  /** The next part appears on the right, with its faint outline on the vehicle. */
  private offer(i: number): void {
    const part = this.parts[i];
    if (!part) return;
    const { scene } = this;
    const anchor = part.anchor ?? part.pieces[0].at;
    const build = (alpha: number, tint?: number) => {
      const imgs = part.pieces.map((p) => {
        const img = addArt(scene, p.at.x - anchor.x, p.at.y - anchor.y, p.key).setAlpha(alpha);
        if (tint !== undefined) img.setTint(tint);
        else if (p.paint) img.setTint(this.vehicle.color);
        return img;
      });
      const c = scene.add.container(0, 0, imgs);
      setToy(c, { ...VEHICLE_3D, anchor, ghost: tint !== undefined });
      return c;
    };
    // The outline: a pale see-through copy, gently pulsing, where the part goes.
    const target = this.targetOf(part);
    this.ghost = build(0.28, 0x9fb0c2).setPosition(target.x, target.y).setDepth(99);
    scene.tweens.add({ targets: this.ghost, alpha: { from: 0.55, to: 1 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // The part itself, small, waiting on the right.
    const t = this.recipe.partTray;
    this.loose = build(1).setPosition(t.at.x, t.at.y).setDepth(300);
    setBaseScale(this.loose, t.scale);
    popIn(scene, this.loose, 200, 500);
    scene.time.delayedCall(900, () => {
      if (this.loose && !this.holding && !this.flying) scene.tweens.add({ targets: this.loose, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  /** The part flies to its place and snaps on. */
  private snap(): void {
    const loose = this.loose!;
    const part = this.parts[this.index];
    const target = this.targetOf(part);
    this.flying = true;
    this.ctx.hand.hide();
    this.scene.tweens.killTweensOf(loose);
    this.scene.tweens.add({
      targets: loose,
      x: target.x,
      y: target.y,
      scale: this.vehicle.container.scaleX,
      angle: 0,
      duration: 360,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        loose.destroy();
        this.loose = undefined;
        this.ghost?.destroy();
        this.ghost = undefined;
        for (const p of part.pieces) this.vehicle.add(p);
        squash(this.scene, this.vehicle.container, 0.08);
        sparkleBurst(this.scene, target.x, target.y, 14);
        app.audio.playSfx('ratchet');
        app.haptics.play('medium');
        if (part.voice) app.voice.say(part.voice);
        this.flying = false;
        this.index++;
        if (this.index >= this.parts.length) this.done();
        else this.scene.time.delayedCall(500, () => this.offer(this.index));
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    app.haptics.play('success');
    const v = this.recipe.assembleVoice;
    this.scene.time.delayedCall(700, () => {
      app.audio.playSfx('cheer');
      sparkleBurst(this.scene, this.vehicle.x, this.vehicle.y, 30);
      if (v.done) app.voice.say(v.done, { interrupt: false });
    });
    this.scene.time.delayedCall(2200, () => this.finish());
  }
}
