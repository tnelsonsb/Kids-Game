import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { bob, popIn, wobble } from '../../fx/juice';
import { confettiBurst, sparkleBurst, trailSparkle } from '../../fx/particles';
import { Canvas } from '../Canvas';
import { D } from '../Studio';
import type { ScratchActor, ScratchStepConfig } from '../types';
import { StudioStep } from './StudioStep';

/** How big a rub is (radius, stage px): generous, so it goes quickly. */
const RUB = 64;
/** Rub off this much of the cover and the rest melts away by itself. */
const ENOUGH = 0.6;
/** The cover is split into squares this big to measure how much is rubbed off. */
const CELL = 40;

/**
 * SCRATCH PICTURE: the paper is covered in a dark, starry "magic" layer. Rubbing it with a
 * finger wipes it away (with twinkles), and a picture appears underneath. Once most of it
 * is uncovered, the rest melts away and the picture comes alive: the rocket blasts off, the
 * fish swim, the balloon floats up...
 */
export class ScratchStep extends StudioStep<ScratchStepConfig> {
  private cover!: Canvas;
  private picture!: Phaser.GameObjects.Image;
  private actors: Array<{ img: Phaser.GameObjects.Image; spec: ScratchActor }> = [];
  private cells: boolean[] = [];
  private cols = 0;
  private rubbed = 0;
  private last?: { x: number; y: number };
  private lastSound = 0;
  private lastTrail = 0;
  private revealed = false;

  start(): void {
    const { scene, cfg } = this;
    const studio = this.studio;
    const p = this.ctx.recipe.paper;
    studio.paper;
    studio.hidePalette();
    const left = p.x - p.width / 2;
    const top = p.y - p.height / 2;

    // The picture and its actors (under the cover).
    this.picture = addArt(scene, p.x, p.y, cfg.picture).setDepth(D.page);
    this.picture.setScale((p.width - 12) / this.picture.width, (p.height - 12) / this.picture.height);
    cfg.actors.forEach((a) => {
      const img = addArt(scene, left + a.at.x, top + a.at.y, a.key).setDepth(D.page + 1);
      if (a.scale) setBaseScale(img, img.scaleX * a.scale);
      this.actors.push({ img, spec: a });
    });

    // The cover: dark color with stars.
    this.cover = new Canvas(scene, p.x, p.y, p.width - 12, p.height - 12).setDepth(D.lines);
    this.cover.fill(cfg.cover);
    for (let i = 0; i < 46; i++) {
      this.cover.stamp(
        'fx.star',
        this.cover.left + Math.random() * this.cover.width,
        this.cover.top + Math.random() * this.cover.height,
        14 + Math.random() * 30,
        Math.random() * 70,
        Phaser.Utils.Array.GetRandom([0xffffff, 0xffe066, 0xc9b6ff]),
      );
    }
    this.cover.image.setAlpha(0);
    scene.tweens.add({ targets: this.cover.image, alpha: 1, duration: 400 });
    this.cols = Math.ceil(this.cover.width / CELL);
    this.cells = new Array(this.cols * Math.ceil(this.cover.height / CELL)).fill(false);

    this.onCleanup(() => {
      this.cover.destroy();
      this.picture.destroy();
      this.actors.forEach((a) => a.img.destroy());
    });
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (ptr: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(ptr);
      if (this.revealed) return this.tickle(pt.x, pt.y);
      if (this.isEnding || !this.cover.contains(pt.x, pt.y, 40)) return;
      this.ctx.hand.hide();
      this.last = this.cover.clamp(pt);
      this.rub(this.last, this.last);
    });
    this.onInput('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.last || !ptr.isDown || this.revealed) return;
      const pt = this.cover.clamp(this.stagePoint(ptr));
      this.rub(this.last, pt);
      this.last = pt;
    });
    this.onInput('pointerup', () => (this.last = undefined));

    this.ctx.setHint((count) => {
      if (this.isEnding || this.revealed) return;
      // Show a rub across a part still covered.
      const i = this.cells.findIndex((c, k) => !c && k % this.cols > 2 && k % this.cols < this.cols - 3);
      const cx = i < 0 ? p.x : this.cover.left + ((i % this.cols) + 0.5) * CELL;
      const cy = i < 0 ? p.y : this.cover.top + (Math.floor(i / this.cols) + 0.5) * CELL;
      this.ctx.hand.showDrag({ x: cx - 180, y: cy }, { x: cx + 180, y: cy + 40 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private rub(a: { x: number; y: number }, b: { x: number; y: number }): void {
    const { scene } = this;
    this.cover.erase(a.x, a.y, RUB);
    Canvas.along(a, b, 14, (x, y) => {
      this.cover.erase(x, y, RUB);
      this.mark(x, y);
    });
    this.mark(a.x, a.y);
    const d = Phaser.Math.Distance.BetweenPoints(a, b);
    if (scene.time.now - this.lastTrail > 70) {
      this.lastTrail = scene.time.now;
      trailSparkle(scene, b.x, b.y);
    }
    if (d > 2 && scene.time.now - this.lastSound > 110) {
      this.lastSound = scene.time.now;
      app.audio.playSfx('scratch', { volume: 0.5, pitch: 0.9 + Math.min(0.4, d / 80) });
      app.haptics.play('light');
    }
    if (this.rubbed / this.cells.length >= ENOUGH) this.reveal();
  }

  /** Marks the squares under a rub as uncovered. */
  private mark(x: number, y: number): void {
    const lx = x - this.cover.left;
    const ly = y - this.cover.top;
    const r = RUB * 0.8;
    const rows = this.cells.length / this.cols;
    for (let row = Math.max(0, Math.floor((ly - r) / CELL)); row <= Math.min(rows - 1, Math.floor((ly + r) / CELL)); row++) {
      for (let col = Math.max(0, Math.floor((lx - r) / CELL)); col <= Math.min(this.cols - 1, Math.floor((lx + r) / CELL)); col++) {
        const k = row * this.cols + col;
        if (this.cells[k]) continue;
        const dx = (col + 0.5) * CELL - lx;
        const dy = (row + 0.5) * CELL - ly;
        if (dx * dx + dy * dy <= r * r) {
          this.cells[k] = true;
          this.rubbed++;
        }
      }
    }
  }

  /** Enough rubbed: the rest melts away and the picture comes alive. */
  private reveal(): void {
    if (this.revealed || !this.beginEnding()) return;
    this.revealed = true;
    const { scene, cfg } = this;
    const p = this.ctx.recipe.paper;
    this.ctx.hand.hide();
    scene.tweens.add({ targets: this.cover.image, alpha: 0, duration: 700 });
    for (let k = 0; k < 6; k++) scene.time.delayedCall(k * 110, () => sparkleBurst(scene, p.x + Phaser.Math.Between(-420, 420), p.y + Phaser.Math.Between(-280, 280), 10));
    app.audio.playSfx('sparkle');
    app.audio.playSfx('rise');
    app.haptics.play('success');
    scene.time.delayedCall(600, () => {
      this.actors.forEach((a, i) => scene.time.delayedCall(i * 250, () => this.animate(a.img, a.spec)));
      confettiBurst(scene, p.x, p.y - 250, 50);
      app.audio.playSfx('cheer');
      this.studio.cheerBear();
      app.voice.say(cfg.voice.done);
    });
    scene.time.delayedCall(4200, () => this.finish());
  }

  private animate(img: Phaser.GameObjects.Image, spec: ScratchActor): void {
    const { scene } = this;
    const b = baseScale(img);
    switch (spec.move) {
      case 'fly-up':
        app.audio.playSfx('whoosh');
        scene.tweens.add({ targets: img, y: img.y + 20, duration: 120, yoyo: true, repeat: 3 });
        scene.tweens.add({ targets: img, y: -400, delay: 600, duration: 1800, ease: 'Quad.easeIn' });
        scene.time.addEvent({ delay: 60, repeat: 30, startAt: 0, callback: () => trailSparkle(scene, img.x, img.y + img.displayHeight * 0.45) });
        break;
      case 'swim': {
        const x0 = img.x;
        scene.tweens.add({ targets: img, x: x0 + 160, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => img.setFlipX(!img.flipX), onRepeat: () => img.setFlipX(!img.flipX) });
        bob(scene, img, 14, 900);
        break;
      }
      case 'float':
        scene.tweens.add({ targets: img, y: img.y - 90, duration: 2200, ease: 'Sine.easeOut', onComplete: () => bob(scene, img, 12, 1300) });
        break;
      case 'bob':
        popIn(scene, img);
        scene.time.delayedCall(500, () => bob(scene, img, 12, 1100));
        break;
      case 'spin':
        scene.tweens.add({ targets: img, angle: 360, duration: 2400, repeat: -1 });
        break;
      case 'twinkle':
        scene.tweens.add({ targets: img, scaleX: b.x * 1.25, scaleY: b.y * 1.25, alpha: 0.7, duration: 500, yoyo: true, repeat: -1, delay: Math.random() * 400 });
        break;
    }
  }

  /** After the reveal: tapping a thing in the picture makes it wiggle. */
  private tickle(x: number, y: number): void {
    const a = this.actors.find((t) => t.img.getBounds().contains(x, y));
    if (!a) return;
    wobble(this.scene, a.img, 12);
    sparkleBurst(this.scene, x, y, 8);
    app.audio.playSfx('boing', { volume: 0.5 });
  }
}
