import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { Bins } from '../../ui/Bins';
import { doneButton } from '../../ui/DoneButton';
import type { Accessory } from '../types';
import { GarageStep } from './GarageStep';

/**
 * ACCESSORIES: bins of stickers and extras on both sides (stars, flames, a flag, a
 * horn...). Drag one onto the vehicle: it sticks where it's dropped (kept on the
 * body). The green check appears after a couple; a fully decorated vehicle finishes
 * by itself.
 */
export class AccessoryStep extends GarageStep {
  private bins!: Bins<Accessory>;
  private held?: { img: Phaser.GameObjects.Image; item: Accessory };
  private total = 0;
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const { scene } = this;
    const a = this.recipe.accessories;
    this.bins = new Bins(scene, a.items, a.bin, (fn) => this.onCleanup(fn));
    if (a.voice.intro) app.voice.say(a.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.img.setPosition(pt.x, pt.y - 60);
      if (this.scene.time.now - this.lastTrail > 70) {
        this.lastTrail = this.scene.time.now;
        trailSparkle(this.scene, pt.x, pt.y - 60);
      }
    });
    this.onInput('pointerup', () => this.drop());
    this.ctx.setHint((count) => {
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say(a.doneHint);
        return;
      }
      const item = Phaser.Utils.Array.GetRandom(a.items);
      this.ctx.hand.showDrag(item.bin, { x: this.vehicle.x, y: this.vehicle.y - 40 }, item.key);
      if (a.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(a.voice.hint);
    });
    this.onCleanup(() => {
      this.held?.img.destroy();
      this.button?.destroy();
    });
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding || this.held) return;
    const item = this.bins.pick(pt.x, pt.y);
    if (!item) return;
    const img = addArt(this.scene, pt.x, pt.y - 60, item.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.1, scaleY: b.y * 1.1, duration: 160, ease: 'Back.easeOut' });
    this.held = { img, item };
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    this.ctx.hand.hide();
  }

  private drop(): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    const { img, item } = held;
    const a = this.recipe.accessories;
    const b = baseScale(img);
    if (this.isEnding || this.total >= a.maxPieces || !this.vehicle.hits(img.x, img.y, 80)) {
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({ targets: img, x: item.bin.x, y: item.bin.y - 20, scale: b.x * 0.4, alpha: 0, duration: 420, onComplete: () => img.destroy() });
      return;
    }
    // Stick it where it was dropped, kept on the body.
    const l = this.vehicle.toLocal(img.x, img.y);
    const r = a.area;
    const x = Phaser.Math.Clamp(l.x, r.x, r.x + r.w);
    const y = Phaser.Math.Clamp(l.y, r.y, r.y + r.h);
    const angle = Phaser.Math.Between(-15, 15);
    const w = this.vehicle.toWorld(x, y);
    this.scene.tweens.add({
      targets: img,
      x: w.x,
      y: w.y,
      scaleX: b.x * a.pieceScale * this.vehicle.container.scaleX,
      scaleY: b.y * a.pieceScale * this.vehicle.container.scaleX,
      angle,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        img.destroy();
        const stuck = this.vehicle.stick(item.key, x, y, a.pieceScale, angle);
        squash(this.scene, stuck, 0.3);
      },
    });
    this.total++;
    app.audio.playSfx('pop');
    app.audio.playSfx('note', { pitch: Math.pow(2, Math.min(this.total - 1, 12) / 12) });
    app.haptics.play('medium');
    sparkleBurst(this.scene, w.x, w.y, 8);
    if (item.voice) app.voice.say(item.voice);
    if (this.total === a.minPieces) this.button = doneButton(this.scene, () => this.done());
    if (this.total >= a.maxPieces) this.scene.time.delayedCall(900, () => this.done());
  }

  private done(): void {
    if (this.held || !this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    stretch(this.scene, this.vehicle.container, 0.06);
    sparkleBurst(this.scene, this.vehicle.x, this.vehicle.y, 24);
    if (this.recipe.accessories.voice.done) app.voice.say(this.recipe.accessories.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.bins.hide();
    this.scene.time.delayedCall(1600, () => this.finish());
  }
}
