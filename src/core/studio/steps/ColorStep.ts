import Phaser from 'phaser';
import { app } from '../../../app/context';
import { baseScale, setBaseScale } from '../../art';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import { layerFor } from '../../three/mode';
import { doneButton } from '../../ui/DoneButton';
import { D } from '../Studio';
import type { ColorStepConfig } from '../types';
import { StudioStep } from './StudioStep';

const INK = '#4a2c1d';
/** Outline thickness (page px). */
const OUTLINE = 8;
/** Room around each part's picture (so its edge isn't cut off). */
const PAD = 6;
/** A tap that lands on a line or a gap still colors the part nearest to it, this far away. */
const REACH = [18, 36, 56];

interface Part {
  path: Path2D;
  img: Phaser.GameObjects.Image;
  key: string;
  color: number;
  colored: boolean;
  /** Where its sparkles go (page coordinates). */
  mid: { x: number; y: number };
  tween?: Phaser.Tweens.Tween;
}

/** The corners of a path's box, from its numbers (works for M, L, Q, C with absolute points). */
function box(d: string): { x: number; y: number; w: number; h: number } {
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]);
    x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]);
    y1 = Math.max(y1, n[i + 1]);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/**
 * In 3D every part looks like a soft cushion: darker toward its bottom right edge, lightest at
 * the top left. (It is drawn in white and grey; the color the child picks is laid over it.)
 */
function puff(c: CanvasRenderingContext2D, path: Path2D): void {
  const R = RENDER_SCALE;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(70,50,90,0.07)';
  c.fill(path);
  // Only the shadow of a line far away is used, so the line itself never shows.
  const far = 5000;
  c.translate(-far, 0);
  c.lineWidth = OUTLINE + 6;
  c.strokeStyle = '#000000';
  for (const [color, dx, dy, blur] of [['rgba(60,30,80,0.42)', -9, -11, 22], ['rgba(255,255,255,0.95)', 9, 10, 13]] as const) {
    Object.assign(c, { shadowColor: color, shadowBlur: blur * R, shadowOffsetX: (far + dx) * R, shadowOffsetY: dy * R });
    c.stroke(path);
  }
  c.restore();
}

/**
 * COLOR A PAGE: a big outlined picture on the paper. Pick a color, then tap any part (or
 * rub across it) and it fills with that color, with a splash. Every tap colors something:
 * a tap on a line colors the part next to it. Once about half is colored the green check
 * shows; coloring every part finishes it by itself. Then the picture wiggles happily.
 *
 * Each part is drawn in code from its outline (no picture files): white, then tinted.
 */
export class ColorStep extends StudioStep<ColorStepConfig> {
  private parts: Part[] = [];
  private page!: Phaser.GameObjects.Container;
  private lines!: Phaser.GameObjects.Image;
  private hitCtx!: CanvasRenderingContext2D;
  private keys: string[] = [];
  private rubbing = false;
  private lastPart = -1;
  private done?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const studio = this.studio;
    const p = this.ctx.recipe.paper;
    studio.paper;
    studio.palette.setVisible(true);
    this.build();
    this.page.setScale(0.6).setAlpha(0);
    setBaseScale(this.page, 1);
    scene.tweens.add({ targets: this.page, scale: 1, alpha: 1, duration: 450, ease: 'Back.easeOut' });
    app.audio.playSfx('whoosh');
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onCleanup(() => {
      this.page.destroy();
      for (const k of this.keys) scene.textures.remove(k);
    });

    this.onInput('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(ptr);
      if (studio.pickColor(pt.x, pt.y)) return;
      const i = this.find(pt.x - (p.x - p.width / 2), pt.y - (p.y - p.height / 2), true);
      if (i < 0) return;
      this.ctx.hand.hide();
      this.rubbing = true;
      this.lastPart = i;
      this.paint(i, pt);
    });
    this.onInput('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.rubbing || !ptr.isDown || this.isEnding) return;
      const pt = this.stagePoint(ptr);
      const i = this.find(pt.x - (p.x - p.width / 2), pt.y - (p.y - p.height / 2), false);
      if (i < 0 || i === this.lastPart) return;
      this.lastPart = i;
      this.paint(i, pt);
    });
    this.onInput('pointerup', () => {
      this.rubbing = false;
      this.lastPart = -1;
    });

    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      if (this.done && count % 3 === 0) {
        this.ctx.hand.showTap(this.done.x, this.done.y);
        app.voice.say('common.doneHint');
        return;
      }
      const left = this.parts.filter((x) => !x.colored);
      const target = left.length ? left[Math.floor(left.length / 2)] : this.parts[this.parts.length - 1];
      this.ctx.hand.showTap(p.x - p.width / 2 + target.mid.x, p.y - p.height / 2 + target.mid.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Draws the page: one white picture per part, the ink lines on top. */
  private build(): void {
    const { scene, cfg } = this;
    const p = this.ctx.recipe.paper;
    const R = RENDER_SCALE;
    const id = cfg.icon.replace(/\W/g, '-');
    this.page = scene.add.container(p.x, p.y).setDepth(D.page);
    cfg.page.parts.forEach((part, i) => {
      const b = box(part.d);
      const key = `studio.part.${id}.${i}`;
      this.keys.push(key);
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const w = Math.ceil((b.w + PAD * 2) * R);
      const h = Math.ceil((b.h + PAD * 2) * R);
      const t = scene.textures.createCanvas(key, w, h)!;
      const c = t.getContext();
      const path = new Path2D(part.d);
      c.setTransform(R, 0, 0, R, (PAD - b.x) * R, (PAD - b.y) * R);
      c.fillStyle = '#ffffff';
      c.fill(path);
      // (A bit of the outline too, so no white gap shows between the fill and the line.)
      c.lineWidth = OUTLINE;
      c.lineJoin = 'round';
      c.strokeStyle = '#ffffff';
      c.stroke(path);
      if (layerFor(scene)) puff(c, path);
      t.refresh();
      const color = cfg.page.start?.[i] ?? 0xffffff;
      const img = scene.add
        .image(b.x - PAD - p.width / 2, b.y - PAD - p.height / 2, key)
        .setOrigin(0, 0)
        .setScale(1 / R)
        .setTint(color);
      this.page.add(img);
      this.parts.push({ path, img, key, color, colored: false, mid: part.at ?? { x: b.x + b.w / 2, y: b.y + b.h / 2 } });
    });

    // The ink lines: every part's outline, then the details.
    const key = `studio.lines.${id}`;
    this.keys.push(key);
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, Math.ceil(p.width * R), Math.ceil(p.height * R))!;
    const c = t.getContext();
    c.setTransform(R, 0, 0, R, 0, 0);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = INK;
    c.fillStyle = INK;
    c.lineWidth = OUTLINE;
    // (In 3D the ink lies on top: it throws a soft little shadow.)
    if (layerFor(scene)) Object.assign(c, { shadowColor: 'rgba(60,30,30,0.35)', shadowBlur: 4 * R, shadowOffsetX: 1.5 * R, shadowOffsetY: 2.5 * R });
    for (const part of cfg.page.parts) c.stroke(new Path2D(part.d));
    for (const l of cfg.page.lines) {
      const path = new Path2D(l.d);
      if (l.fill) c.fill(path);
      else {
        c.lineWidth = l.width ?? 7;
        c.stroke(path);
      }
    }
    t.refresh();
    this.lines = scene.add.image(-p.width / 2, -p.height / 2, key).setOrigin(0, 0).setScale(1 / R);
    this.page.add(this.lines);
    // The lines' drawing board also answers "is this point inside that part?" (in page
    // coordinates, so without the sharpness scaling).
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.hitCtx = c;
  }

  /** The front-most part at this page point (-1 = none). `reach` = also look nearby. */
  private find(x: number, y: number, reach: boolean): number {
    const at = (px: number, py: number) => {
      for (let i = this.parts.length - 1; i >= 0; i--) if (this.hitCtx.isPointInPath(this.parts[i].path, px, py)) return i;
      return -1;
    };
    const i = at(x, y);
    if (i >= 0 || !reach) return i;
    for (const r of REACH) {
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const j = at(x + Math.cos(a) * r, y + Math.sin(a) * r);
        if (j >= 0) return j;
      }
    }
    return -1;
  }

  /** Fills part i with the chosen color (a quick blend from the old one, and a splash). */
  private paint(i: number, pt: { x: number; y: number }): void {
    const { scene } = this;
    const part = this.parts[i];
    const to = this.studio.color;
    if (part.color === to && part.colored) {
      // Same color again: just a little wiggle.
      sparkleBurst(scene, pt.x, pt.y, 4);
      return;
    }
    const from = Phaser.Display.Color.ValueToColor(part.color);
    const target = Phaser.Display.Color.ValueToColor(to);
    part.color = to;
    part.tween?.stop();
    part.tween = scene.tweens.addCounter({
      from: 0,
      to: 100,
      duration: 220,
      onUpdate: (tw) => {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, target, 100, tw.getValue() ?? 100);
        part.img.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
      },
    });
    sparkleBurst(scene, pt.x, pt.y, 8, [0xffffff, to]);
    app.audio.playSfx('splat', { volume: 0.45, pitch: 1.1 + Math.random() * 0.3 });
    app.haptics.play('light');
    const first = !part.colored;
    part.colored = true;
    if (!first) return;
    const n = this.parts.filter((x) => x.colored).length;
    if (!this.done && n >= this.parts.length / 2) {
      this.done = doneButton(scene, () => this.complete());
      this.onCleanup(() => this.done?.destroy());
    }
    if (n === this.parts.length) scene.time.delayedCall(500, () => this.complete());
  }

  /** The picture is finished: it wiggles and sparkles. */
  private complete(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const p = this.ctx.recipe.paper;
    this.ctx.hand.hide();
    if (this.done) {
      this.done.disableInteractive();
      scene.tweens.killTweensOf(this.done);
      scene.tweens.add({ targets: this.done, scale: 0, duration: 250, ease: 'Back.easeIn', onComplete: () => this.done?.destroy() });
    }
    const b = baseScale(this.page);
    scene.tweens.add({ targets: this.page, scaleX: b.x * 1.05, scaleY: b.y * 0.95, duration: 140, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this.page, angle: { from: -2, to: 2 }, duration: 160, yoyo: true, repeat: 3, onComplete: () => this.page.setAngle(0) });
    for (let k = 0; k < 6; k++) scene.time.delayedCall(k * 120, () => sparkleBurst(scene, p.x + Phaser.Math.Between(-400, 400), p.y + Phaser.Math.Between(-260, 260), 10));
    confettiBurst(scene, p.x, p.y - 250, 50);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.studio.cheerBear();
    app.voice.say(cfg.voice.done);
    // (The last page stays up behind the sticker; earlier ones fly away for the next.)
    const steps = this.ctx.recipe.steps;
    const last = steps[steps.length - 1] === cfg;
    scene.time.delayedCall(2600, () => {
      if (last) return this.finish();
      scene.tweens.add({ targets: this.page, alpha: 0, scale: 0.8, duration: 350, onComplete: () => this.finish() });
    });
  }
}
