import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { doneButton } from '../../ui/DoneButton';
import { Canvas } from '../Canvas';
import { Picker } from '../Picker';
import { D } from '../Studio';
import type { DrawStepConfig, ToolSpec } from '../types';
import { StudioStep } from './StudioStep';

/** Brush sizes (radius, stage px): fat, so a toddler's line shows up well. */
const CRAYON = 20;
const RAINBOW = 24;
const SPARKLE = 17;
/** How big a stamp is, and how far apart stamps land when the finger slides. */
const STAMP_SIZE = 130;
const STAMP_GAP = 120;
/** How far the finger may start outside the paper and still draw (at its edge). */
const MARGIN = 50;
/** The tool column on the left (from the top down, above Bear). */
const TOOLS = { x: 140, top: 300, gap: 140, size: 120 };

/**
 * DRAW: the child draws on the paper with one finger. Colors down the right side (tap one:
 * its name is said), tools down the left when there's more than one (crayon, rainbow brush,
 * sparkle brush, stamps). Every stroke scribbles softly; there's nothing to get wrong.
 * After a bit of drawing the green check appears (the child decides when it's finished).
 */
export class DrawStep extends StudioStep<DrawStepConfig> {
  private tools?: Picker;
  private tool!: ToolSpec;
  private last?: { x: number; y: number };
  private lastStamp?: { x: number; y: number };
  private drawing = false;
  private ink = 0;
  private hue = Math.random();
  private lastSound = 0;
  private lastTrail = 0;
  private done?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const studio = this.studio;
    studio.canvas;
    studio.palette.setVisible(true);
    this.tool = cfg.tools[0];
    if (cfg.tools.length > 1) {
      this.tools = new Picker(scene, cfg.tools.map((t) => ({ key: t.icon })), TOOLS.x, TOOLS.top, TOOLS.top + (cfg.tools.length - 1) * TOOLS.gap, TOOLS.size, D.tools);
      this.tools.select(0, false);
      this.onCleanup(() => this.tools?.destroy());
    }
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      if (studio.pickColor(pt.x, pt.y)) return;
      const t = this.tools?.hit(pt.x, pt.y) ?? -1;
      if (t >= 0) return this.pickTool(t);
      if (!studio.canvas.contains(pt.x, pt.y, MARGIN)) return;
      this.ctx.hand.hide();
      this.drawing = true;
      const at = studio.canvas.clamp(pt);
      this.last = at;
      if (this.tool.kind === 'stamp') {
        this.lastStamp = at;
        this.plop(at.x, at.y);
      } else {
        this.paint(at, at);
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.drawing || !p.isDown || this.isEnding || !this.last) return;
      const at = studio.canvas.clamp(this.stagePoint(p));
      if (this.tool.kind === 'stamp') {
        if (this.lastStamp && Phaser.Math.Distance.BetweenPoints(at, this.lastStamp) >= STAMP_GAP) {
          this.lastStamp = at;
          this.plop(at.x, at.y);
        }
      } else {
        this.paint(this.last, at);
      }
      this.last = at;
    });
    this.onInput('pointerup', () => {
      this.drawing = false;
      this.last = undefined;
    });

    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      if (this.done) {
        this.ctx.hand.showTap(this.done.x, this.done.y);
        if (count % 2 === 1) app.voice.say('common.doneHint');
        return;
      }
      const c = studio.canvas;
      // A wavy line across the paper.
      this.ctx.hand.showDrag({ x: c.x - c.width * 0.3, y: c.y + 40 }, { x: c.x + c.width * 0.3, y: c.y - 60 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private pickTool(i: number): void {
    if (!this.tools) return;
    if (i !== this.tools.selected) this.tools.select(i);
    this.tool = this.cfg.tools[i];
    app.voice.say(this.tool.voice);
    app.audio.playSfx('pickup');
    app.haptics.play('light');
  }

  /** A stretch of line with the brush in hand. */
  private paint(a: { x: number; y: number }, b: { x: number; y: number }): void {
    const { scene } = this;
    const c = this.studio.canvas;
    const color = this.studio.color;
    const d = Phaser.Math.Distance.BetweenPoints(a, b);
    switch (this.tool.kind) {
      case 'crayon':
        c.dot(a.x, a.y, CRAYON, color);
        Canvas.along(a, b, 5, (x, y) => c.dot(x, y, CRAYON, color));
        break;
      case 'rainbow':
        Canvas.along(a, b, 5, (x, y) => {
          this.hue = (this.hue + 0.004) % 1;
          c.dot(x, y, RAINBOW, Phaser.Display.Color.HSVToRGB(this.hue, 0.75, 1).color, 1, 'soft');
        });
        if (d === 0) c.dot(a.x, a.y, RAINBOW, Phaser.Display.Color.HSVToRGB(this.hue, 0.75, 1).color, 1, 'soft');
        break;
      case 'sparkle':
        Canvas.along(a, b, 5, (x, y) => {
          c.dot(x, y, SPARKLE, color, 0.9, 'soft');
          c.dot(x, y, SPARKLE * 0.4, 0xffffff, 0.8, 'soft');
        });
        if (d === 0) c.dot(a.x, a.y, SPARKLE, color, 0.9, 'soft');
        // Little stars scattered along the line, and twinkles in the air.
        if (Math.random() < Math.min(1, d / 45)) {
          c.stamp('fx.star', b.x + Phaser.Math.Between(-30, 30), b.y + Phaser.Math.Between(-30, 30), Phaser.Math.Between(22, 40), Phaser.Math.Between(0, 70), Phaser.Utils.Array.GetRandom([0xffe066, 0xffffff, 0xffb3e6, color]));
        }
        if (scene.time.now - this.lastTrail > 60) {
          this.lastTrail = scene.time.now;
          trailSparkle(scene, b.x, b.y);
        }
        break;
      default:
        break;
    }
    this.addInk(d);
    if (d > 2 && scene.time.now - this.lastSound > 110) {
      this.lastSound = scene.time.now;
      app.audio.playSfx(this.tool.kind === 'crayon' ? 'crayon' : 'brush', { volume: 0.5, pitch: 0.85 + Math.min(0.4, d / 80) });
    }
  }

  /** A stamp lands: it pops up big, then settles into the drawing. */
  private plop(x: number, y: number): void {
    if (this.tool.kind !== 'stamp') return;
    const { scene } = this;
    const shape = this.tool.shape;
    const color = this.studio.color;
    const angle = Phaser.Math.Between(-18, 18);
    const img = addArt(scene, x, y, shape).setTint(color).setAngle(angle).setDepth(D.drawing + 1);
    const k = STAMP_SIZE / Math.max(img.width, img.height);
    img.setScale(k * 1.5).setAlpha(0.6);
    scene.tweens.add({
      targets: img,
      scale: k,
      alpha: 1,
      duration: 160,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.studio.canvas.stamp(shape, x, y, STAMP_SIZE, angle, color);
        img.destroy();
      },
    });
    sparkleBurst(scene, x, y, 6);
    app.audio.playSfx('stamp', { pitch: 0.9 + Math.random() * 0.25 });
    app.haptics.play('light');
    this.addInk(150);
  }

  private addInk(d: number): void {
    this.ink += d;
    if (!this.done && this.ink >= this.cfg.ink) {
      this.done = doneButton(this.scene, () => this.finishDrawing());
      this.onCleanup(() => this.done?.destroy());
    }
  }

  private finishDrawing(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.done?.disableInteractive();
    if (this.done) {
      scene.tweens.killTweensOf(this.done);
      scene.tweens.add({ targets: this.done, scale: 0, duration: 250, ease: 'Back.easeIn', onComplete: () => this.done?.destroy() });
    }
    const c = this.studio.canvas;
    sparkleBurst(scene, c.x, c.y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.studio.cheerBear();
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(1800, () => this.finish());
  }
}

