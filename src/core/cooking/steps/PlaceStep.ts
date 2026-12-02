import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { imageSize } from '../../../manifests/images';
import { Bins } from '../../ui/Bins';
import { doneButton } from '../../ui/DoneButton';
import type { PlaceItem, PlaceStepConfig } from '../types';
import { Step } from './Step';

/**
 * PLACE: drag pieces (toppings) from bins onto the dish.
 *
 * - Press on a bin and a fresh piece appears under your finger.
 * - Drop anywhere near the food and it pops neatly into place (never on top of
 *   another piece if there's room).
 * - The voice counts each kind and names it: "Two!" "Black olive!"
 * - After a few pieces a big green check appears: tap it when you're done.
 */
export class PlaceStep extends Step<PlaceStepConfig> {
  private bins!: Bins<PlaceItem>;
  private held?: { img: Phaser.GameObjects.Image; item: PlaceItem };
  private placed: Array<{ x: number; y: number; r: number }> = [];
  private counts = new Map<string, number>();
  private total = 0;
  private doneButton?: Phaser.GameObjects.Image;
  private readonly lift = 60;
  private lastTrail = 0;

  start(): void {
    const { cfg } = this;
    this.ctx.setBoardVisible(true);
    this.bins = new Bins(this.scene, cfg.items, cfg.bin, (fn) => this.onCleanup(fn));
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.press(pointer));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.held || !pointer.isDown) return;
      const p = this.stagePoint(pointer);
      const img = this.held.img;
      const dx = p.x - img.x;
      img.setPosition(p.x, p.y - this.lift);
      img.angle = Phaser.Math.Linear(img.angle, Phaser.Math.Clamp(dx * 0.6, -14, 14), 0.3);
      if (this.scene.time.now - this.lastTrail > 70) {
        this.lastTrail = this.scene.time.now;
        trailSparkle(this.scene, img.x, img.y);
      }
    });
    this.onInput('pointerup', () => this.drop());

    this.ctx.setHint((count) => {
      if (this.doneButton && this.total >= cfg.minPieces && count % 2 === 0) {
        this.ctx.hand.showTap(this.doneButton.x, this.doneButton.y);
        app.voice.say(cfg.doneHint);
        return;
      }
      const item = Phaser.Utils.Array.GetRandom(cfg.items);
      const d = this.dish;
      this.ctx.hand.showDrag(item.bin, { x: d.x + Phaser.Math.Between(-80, 80), y: d.y + Phaser.Math.Between(-60, 60) }, item.key);
      if (cfg.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(cfg.voice.hint);
    });

    this.onCleanup(() => {
      this.held?.img.destroy();
      this.doneButton?.destroy();
    });
  }

  private press(pointer: Phaser.Input.Pointer): void {
    if (this.isFinished || this.held) return;
    const p = this.stagePoint(pointer);
    // Generous: anywhere near a bin picks from it.
    const best = this.bins.pick(p.x, p.y);
    if (!best) {
      // Tapping a placed piece makes it jump happily.
      const local = this.dish.toLocal(p.x, p.y);
      for (const piece of this.dish.pieces.list as Phaser.GameObjects.Image[]) {
        if (Phaser.Math.Distance.Between(local.x, local.y, piece.x, piece.y) < 45) {
          stretch(this.scene, piece, 0.25);
          app.audio.playSfx('boing', { volume: 0.6 });
          return;
        }
      }
      return;
    }
    const img = addArt(this.scene, p.x, p.y - this.lift, best.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5, b.y * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.25, scaleY: b.y * 1.25, duration: 160, ease: 'Back.easeOut' });
    this.held = { img, item: best };
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    this.ctx.hand.hide();
  }

  private drop(): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    const { img, item } = held;
    const d = this.dish;
    const dist = Phaser.Math.Distance.Between(img.x, img.y, d.x, d.y);
    const b = baseScale(img);

    if (dist > d.radius + 150 || this.isFinished) {
      // Not near the food: float back into its bin and vanish.
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({
        targets: img,
        x: item.bin.x,
        y: item.bin.y - 20,
        scaleX: b.x * 0.4,
        scaleY: b.y * 0.4,
        alpha: 0,
        angle: 0,
        duration: 420,
        ease: 'Sine.easeInOut',
        onComplete: () => img.destroy(),
      });
      return;
    }

    // Pieces can land bigger than their base size (e.g. toppings on a big pancake).
    const size = this.cfg.pieceScale ?? 1;
    const spot = this.findSpot(img.x, img.y, (imageSize(item.key).width / 2) * size);
    this.placed.push(spot);
    const target = d.toStage(spot.x, spot.y);
    if (size !== 1) setBaseScale(img, b.x * size, b.y * size);
    this.scene.tweens.add({
      targets: img,
      x: target.x,
      y: target.y,
      scaleX: b.x * size,
      scaleY: b.y * size,
      angle: Phaser.Math.Between(-30, 30),
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.dish.adoptPiece(img);
        squash(this.scene, img, 0.3);
      },
    });
    this.counted(item, target);
  }

  /** A free spot on the food near where it was dropped (dish-local). */
  private findSpot(sx: number, sy: number, r: number): { x: number; y: number; r: number } {
    const limit = this.dish.pieceRadius - r * 0.6;
    const want = this.dish.toLocal(sx, sy);
    const clamp = (x: number, y: number) => {
      const d = Math.hypot(x, y);
      return d > limit ? { x: (x * limit) / d, y: (y * limit) / d } : { x, y };
    };
    const free = (x: number, y: number) => this.placed.every((p) => Math.hypot(p.x - x, p.y - y) > (p.r + r) * 0.75);
    const best = clamp(want.x, want.y);
    if (free(best.x, best.y)) return { ...best, r };
    // Spiral outwards looking for room; if the pizza is full, overlapping is fine.
    for (let ring = 1; ring <= 8; ring++) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2 + ring;
        const c = clamp(want.x + Math.cos(ang) * ring * r * 0.6, want.y + Math.sin(ang) * ring * r * 0.6);
        if (free(c.x, c.y)) return { ...c, r };
      }
    }
    return { ...best, r };
  }

  private counted(item: PlaceItem, at: { x: number; y: number }): void {
    const n = (this.counts.get(item.id) ?? 0) + 1;
    this.counts.set(item.id, n);
    this.total++;
    app.audio.playSfx('pop');
    app.audio.playSfx('note', { pitch: Math.pow(2, Math.min(n - 1, 12) / 12) });
    app.haptics.play('medium');
    sparkleBurst(this.scene, at.x, at.y, 8);
    // "One!" then "Red pepperoni!" (counting stops being spoken after ten).
    if (n <= 10) {
      app.voice.sayNumber(n);
      app.voice.say(item.voice, { interrupt: false });
    } else {
      app.voice.say(item.voice);
    }

    if (this.total === this.cfg.minPieces) this.showDoneButton();
    if (this.total >= this.cfg.maxPieces) this.scene.time.delayedCall(900, () => this.done());
  }

  private showDoneButton(): void {
    this.doneButton = doneButton(this.scene, () => this.done());
  }

  private done(): void {
    if (this.held || !this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    if (this.doneButton) {
      this.scene.tweens.killTweensOf(this.doneButton);
      this.scene.tweens.add({ targets: this.doneButton, scale: 0, duration: 250, ease: 'Back.easeIn' });
    }
    stretch(this.scene, this.dish.container, 0.12);
    sparkleBurst(this.scene, this.dish.x, this.dish.y, 30);
    if (this.cfg.voice.done) app.voice.say(this.cfg.voice.done);
    // Bins tidy away.
    this.bins.hide();
    this.scene.time.delayedCall(1700, () => this.finish());
  }
}
