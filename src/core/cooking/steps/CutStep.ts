import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import type { CutStepConfig } from '../types';
import { Step } from './Step';

type Axis = 'across' | 'down';

/**
 * CUT: swipe the cutter (or just a finger) across the food.
 * Any long-ish swipe counts and snaps to a neat straight cut.
 * First cut: "Two halves!" Second cut: "Four quarters!"
 *
 * The food becomes 4 quarter pieces (each a cropped copy of one picture of
 * the whole dish), which the serve step then uses.
 */
export class CutStep extends Step<CutStepConfig> {
  private cutter!: Phaser.GameObjects.Container;
  private wheel?: Phaser.GameObjects.Image;
  private slices: Array<{ c: Phaser.GameObjects.Container; sx: number; sy: number }> = [];
  private done = new Set<Axis>();
  private holding = false;
  private stroke: Array<{ x: number; y: number }> = [];
  private last = { x: 0, y: 0 };
  private readonly lift = 50;

  start(): void {
    const { scene, cfg } = this;
    this.ctx.setBoardVisible(true);
    this.makeSlices();

    const { home, wheelAt } = cfg.cutter;
    const handle = addArt(scene, 0, 0, cfg.cutter.handle);
    // A pizza cutter has a wheel that spins; a knife doesn't.
    this.wheel = cfg.cutter.wheel ? addArt(scene, wheelAt.x, wheelAt.y, cfg.cutter.wheel) : undefined;
    this.cutter = scene.add.container(home.x, home.y, this.wheel ? [handle, this.wheel] : [handle]).setDepth(450);
    setBaseScale(this.cutter, 1);
    popIn(scene, this.cutter, 200);
    this.onCleanup(() => this.cutter.destroy());

    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.press(pointer));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.holding && pointer.isDown) this.moveTo(this.stagePoint(pointer));
    });
    this.onInput('pointerup', () => this.release());

    this.ctx.setHint((count) => {
      const d = this.dish;
      const r = d.radius + 50;
      const axis: Axis = this.done.has('down') ? 'across' : 'down';
      if (axis === 'down') this.ctx.hand.showDrag({ x: d.x, y: d.y - r }, { x: d.x, y: d.y + r });
      else this.ctx.hand.showDrag({ x: d.x - r, y: d.y }, { x: d.x + r, y: d.y });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  /** Snapshot the dish and replace it with 4 quarter pieces in the same spot. */
  private makeSlices(): void {
    const { scene } = this;
    const d = this.dish;
    const key = 'cooking.final';
    const size = d.flatten(key);
    const px = Math.round(size * RENDER_SCALE);
    const q = size / 4;
    for (const sy of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const img = scene.add.image(-sx * q, -sy * q, key).setScale(1 / RENDER_SCALE);
        img.setCrop(sx < 0 ? 0 : px / 2, sy < 0 ? 0 : px / 2, px / 2, px / 2);
        const c = scene.add.container(d.x + sx * q, d.y + sy * q, [img]).setDepth(110);
        setBaseScale(c, 1);
        this.slices.push({ c, sx, sy });
      }
    }
    d.setVisible(false);
    this.ctx.shared.slices = this.slices.map((s) => s.c);
  }

  private press(pointer: Phaser.Input.Pointer): void {
    if (this.isFinished) return;
    const p = this.stagePoint(pointer);
    const d = this.dish;
    const nearCutter = Phaser.Math.Distance.Between(p.x, p.y, this.cutter.x, this.cutter.y) < 200;
    const onFood = Phaser.Math.Distance.Between(p.x, p.y, d.x, d.y) < d.radius * 1.3;
    if (!nearCutter && !onFood) return;
    this.holding = true;
    this.stroke = [];
    this.scene.tweens.killTweensOf(this.cutter);
    this.cutter.setScale(1.1);
    this.last = p;
    app.audio.playSfx('pickup');
    this.moveTo(p);
  }

  private moveTo(p: { x: number; y: number }): void {
    const { wheelAt } = this.cfg.cutter;
    const wx = p.x;
    const wy = p.y - this.lift;
    this.cutter.setPosition(wx - wheelAt.x * 1.1, wy - wheelAt.y * 1.1);
    if (this.wheel) this.wheel.angle += Phaser.Math.Distance.Between(p.x, p.y, this.last.x, this.last.y) * 2;
    this.last = p;

    const d = this.dish;
    if (Phaser.Math.Distance.Between(wx, wy, d.x, d.y) < d.radius + 40) {
      this.stroke.push({ x: wx, y: wy });
      this.checkCut();
    }
  }

  /** A cut happens once the stroke has travelled most of the way across. */
  private checkCut(): void {
    if (this.stroke.length < 2) return;
    const xs = this.stroke.map((s) => s.x);
    const ys = this.stroke.map((s) => s.y);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const spanY = Math.max(...ys) - Math.min(...ys);
    const need = this.dish.radius * 1.1; // a bit more than halfway across = generous
    if (Math.max(spanX, spanY) < need) return;
    let axis: Axis = spanX >= spanY ? 'across' : 'down';
    if (this.done.has(axis)) axis = axis === 'across' ? 'down' : 'across';
    if (this.done.has(axis)) return;
    this.stroke = [];
    this.cut(axis);
  }

  private cut(axis: Axis): void {
    const { scene, cfg } = this;
    const d = this.dish;
    this.done.add(axis);
    const r = d.radius;

    // A bright "slash" line along the cut.
    const g = scene.add.graphics().setDepth(460);
    g.lineStyle(12, 0xffffff, 0.95);
    if (axis === 'across') g.lineBetween(d.x - r, d.y, d.x + r, d.y);
    else g.lineBetween(d.x, d.y - r, d.x, d.y + r);
    scene.tweens.add({ targets: g, alpha: 0, duration: 450, onComplete: () => g.destroy() });

    // The pieces slide apart.
    for (const s of this.slices) {
      const move = axis === 'across' ? { y: s.c.y + s.sy * 14 } : { x: s.c.x + s.sx * 14 };
      scene.tweens.add({ targets: s.c, ...move, duration: 380, ease: 'Back.easeOut' });
    }
    app.audio.playSfx(cfg.sound);
    app.audio.playSfx('squish', { volume: 0.5, pitch: 1.3 });
    app.haptics.play('medium');
    sparkleBurst(scene, d.x, d.y, 10);

    if (this.done.size === 1) {
      app.voice.say(cfg.halvesVoice);
    } else {
      app.voice.say(cfg.quartersVoice);
      this.finishCutting();
    }
  }

  private finishCutting(): void {
    if (!this.beginEnding()) return;
    this.holding = false;
    this.ctx.hand.hide();
    const { scene } = this;
    scene.time.delayedCall(400, () => {
      for (const s of this.slices) squash(scene, s.c, 0.12);
      sparkleBurst(scene, this.dish.x, this.dish.y, 24);
      app.audio.playSfx('sparkle');
    });
    scene.tweens.add({ targets: this.cutter, alpha: 0, x: '+=250', duration: 450, delay: 600 });
    scene.time.delayedCall(2400, () => this.finish());
  }

  private release(): void {
    if (!this.holding) return;
    this.holding = false;
    this.stroke = [];
    if (this.isFinished) return;
    const { home } = this.cfg.cutter;
    const b = baseScale(this.cutter);
    this.scene.tweens.add({ targets: this.cutter, x: home.x, y: home.y, scale: b.x, duration: 450, ease: 'Sine.easeInOut' });
  }
}
