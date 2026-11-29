import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, breathe, idleWiggle, popIn, squash, stretch } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { imageSize } from '../../../manifests/images';
import { DESIGN } from '../../layout';
import type { PlaceItem, PlaceStepConfig } from '../types';
import { Step } from './Step';

interface Bin {
  item: PlaceItem;
  parts: Phaser.GameObjects.GameObject[];
  samples: Phaser.GameObjects.Image[];
}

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
  private bins: Bin[] = [];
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
    cfg.items.forEach((item, i) => this.makeBin(item, i));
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
      const bin = Phaser.Utils.Array.GetRandom(this.bins);
      const d = this.dish;
      this.ctx.hand.showDrag(bin.item.bin, { x: d.x + Phaser.Math.Between(-80, 80), y: d.y + Phaser.Math.Between(-60, 60) }, bin.item.key);
      if (cfg.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(cfg.voice.hint);
    });

    this.onCleanup(() => {
      for (const b of this.bins) for (const p of b.parts) p.destroy();
      this.held?.img.destroy();
      this.doneButton?.destroy();
    });
  }

  private makeBin(item: PlaceItem, index: number): void {
    const { scene, cfg } = this;
    const { x, y } = item.bin;
    const back = addArt(scene, x, y, cfg.bin.back).setDepth(140);
    const samples: Phaser.GameObjects.Image[] = [];
    const offsets = [
      { x: -55, y: -18 },
      { x: 0, y: -30 },
      { x: 55, y: -16 },
      { x: -25, y: -2 },
      { x: 30, y: 0 },
    ];
    for (const o of offsets) {
      const s = addArt(scene, x + o.x, y + o.y, item.key).setDepth(145).setAngle(Phaser.Math.Between(-25, 25));
      samples.push(s);
    }
    const front = addArt(scene, x, y + 38, cfg.bin.front).setDepth(150);
    const parts = [back, ...samples, front];
    parts.forEach((p) => popIn(scene, p as Phaser.GameObjects.Image, 80 + index * 70));
    // The top sample wiggles now and then: "pick me!"
    const stop = idleWiggle(scene, samples[1], 1500, 4500);
    this.onCleanup(stop);
    this.bins.push({ item, parts, samples });
  }

  private press(pointer: Phaser.Input.Pointer): void {
    if (this.isFinished || this.held) return;
    const p = this.stagePoint(pointer);
    // Generous: anywhere within 150 px of a bin's center picks from it.
    let best: Bin | undefined;
    let bestD = 150;
    for (const b of this.bins) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, b.item.bin.x, b.item.bin.y - 10);
      if (d < bestD) {
        best = b;
        bestD = d;
      }
    }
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
    const img = addArt(this.scene, p.x, p.y - this.lift, best.item.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5, b.y * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.25, scaleY: b.y * 1.25, duration: 160, ease: 'Back.easeOut' });
    squash(this.scene, best.samples[1], 0.2);
    this.held = { img, item: best.item };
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

    const spot = this.findSpot(img.x, img.y, imageSize(item.key).width / 2);
    this.placed.push(spot);
    const target = d.toStage(spot.x, spot.y);
    this.scene.tweens.add({
      targets: img,
      x: target.x,
      y: target.y,
      scaleX: b.x,
      scaleY: b.y,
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
    const btn = addArt(this.scene, DESIGN.cx, 1085, 'ui.done-button').setDepth(600);
    this.doneButton = btn;
    popIn(this.scene, btn, 300);
    this.scene.time.delayedCall(800, () => {
      breathe(this.scene, btn, 0.07, 700);
      bob(this.scene, btn, 10, 1100);
    });
    btn.setInteractive({
      hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.35),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
    });
    btn.on('pointerup', () => this.done());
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
    this.bins.forEach((b, i) =>
      this.scene.tweens.add({
        targets: b.parts,
        alpha: 0,
        y: '+=80',
        duration: 350,
        delay: 300 + i * 40,
      }),
    );
    this.scene.time.delayedCall(1700, () => this.finish());
  }
}
