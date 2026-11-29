import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { imageSize } from '../../../manifests/images';
import { CoverageGrid } from '../CoverageGrid';
import type { CoverStepConfig } from '../types';
import { Step } from './Step';

/**
 * COVER: paint (sauce) or sprinkle (cheese) until the dish is covered enough.
 *
 * - Touching the tool OR the food picks the tool up: no precise grabbing needed.
 * - The tool floats a little above the finger so the child can see it working.
 * - Once "covered enough" (generous), the last gaps fill in by themselves.
 */
export class CoverStep extends Step<CoverStepConfig> {
  private tool!: Phaser.GameObjects.Image;
  private holderFront?: Phaser.GameObjects.Image;
  private holderBack?: Phaser.GameObjects.Image;
  private grid!: CoverageGrid;
  private holding = false;
  private lastStamp?: { x: number; y: number };
  private lastSound = 0;
  private lastSprinkle = 0;
  private readonly lift = 70;

  start(): void {
    const { scene, cfg } = this;
    this.grid = new CoverageGrid(this.dish.layerRadius(cfg.layer) - 6);
    this.ctx.setBoardVisible(true);

    if (cfg.holder) {
      this.holderBack = addArt(scene, cfg.holder.x, cfg.holder.y, cfg.holder.back).setDepth(140);
      this.holderFront = addArt(scene, cfg.holder.x, cfg.holder.y + 40, cfg.holder.front).setDepth(160);
      popIn(scene, this.holderBack, 0);
      popIn(scene, this.holderFront, 0);
    }
    this.tool = addArt(scene, cfg.tool.home.x, cfg.tool.home.y, cfg.tool.key).setDepth(150);
    popIn(scene, this.tool, 120);
    this.onCleanup(() => {
      this.tool.destroy();
      this.holderBack?.destroy();
      this.holderFront?.destroy();
    });

    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.grab(pointer));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.holding && pointer.isDown) this.moveTo(pointer);
    });
    this.onInput('pointerup', () => this.release());
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));

    this.ctx.setHint((count) => {
      const d = this.dish;
      this.ctx.hand.showDrag(cfg.tool.home, { x: d.x - d.radius * 0.3, y: d.y + d.radius * 0.2 }, cfg.tool.key);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private grab(pointer: Phaser.Input.Pointer): void {
    if (this.isFinished) return;
    const p = this.stagePoint(pointer);
    const nearTool = Phaser.Math.Distance.Between(p.x, p.y, this.tool.x, this.tool.y) < 190;
    const onDish = Phaser.Math.Distance.Between(p.x, p.y, this.dish.x, this.dish.y) < this.dish.radius * 1.15;
    if (!nearTool && !onDish) return;
    this.holding = true;
    this.lastStamp = undefined;
    this.scene.tweens.killTweensOf(this.tool);
    const b = baseScale(this.tool);
    this.tool.setDepth(450);
    this.scene.tweens.add({
      targets: this.tool,
      scaleX: b.x * 1.1,
      scaleY: b.y * 1.1,
      angle: this.cfg.tool.tilt ?? 0,
      duration: 140,
      ease: 'Back.easeOut',
    });
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    this.moveTo(pointer);
  }

  /** Puts the tool's tip just above the finger. */
  private moveTo(pointer: Phaser.Input.Pointer): void {
    const p = this.stagePoint(pointer);
    const tipX = p.x;
    const tipY = p.y - this.lift;
    this.tool.setPosition(tipX - this.cfg.tool.tip.x, tipY - this.cfg.tool.tip.y);
    if (this.cfg.mode === 'paint') this.paintTo(tipX, tipY);
  }

  private tipPoint(): { x: number; y: number } {
    return { x: this.tool.x + this.cfg.tool.tip.x, y: this.tool.y + this.cfg.tool.tip.y };
  }

  private release(): void {
    if (!this.holding) return;
    this.holding = false;
    if (this.isFinished) return;
    this.sendToolHome();
  }

  private sendToolHome(): void {
    const b = baseScale(this.tool);
    this.scene.tweens.add({
      targets: this.tool,
      x: this.cfg.tool.home.x,
      y: this.cfg.tool.home.y,
      scaleX: b.x,
      scaleY: b.y,
      angle: 0,
      duration: 450,
      ease: 'Sine.easeInOut',
      onComplete: () => this.tool.setDepth(150),
    });
  }

  // --- painting ---------------------------------------------------------------

  private paintTo(x: number, y: number): void {
    const local = this.dish.toLocal(x, y);
    const maxR = this.grid.radius + 30;
    if (Math.hypot(local.x, local.y) > maxR) {
      this.lastStamp = undefined;
      return;
    }
    const spacing = this.cfg.spacing ?? 22;
    const from = this.lastStamp ?? local;
    const dist = Phaser.Math.Distance.Between(from.x, from.y, local.x, local.y);
    const steps = Math.max(1, Math.ceil(dist / spacing));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.stampAt(Phaser.Math.Linear(from.x, local.x, t), Phaser.Math.Linear(from.y, local.y, t));
    }
    this.lastStamp = local;
    this.dish.commit(this.cfg.layer);
    this.afterStamp();
  }

  private stampAt(lx: number, ly: number): void {
    const density = this.cfg.density ?? 1;
    for (let i = 0; i < density; i++) {
      const key = Phaser.Utils.Array.GetRandom(this.cfg.brushes);
      const brushR = imageSize(key).width / 2;
      const jitter = density > 1 ? brushR * 0.7 : 0;
      let x = lx + Phaser.Math.FloatBetween(-jitter, jitter);
      let y = ly + Phaser.Math.FloatBetween(-jitter, jitter);
      // Keep it inside the layer (off the crust).
      const limit = this.dish.layerRadius(this.cfg.layer) - brushR * 0.75;
      const d = Math.hypot(x, y);
      if (d > limit) {
        x *= limit / d;
        y *= limit / d;
      }
      this.dish.stamp(this.cfg.layer, key, x, y, {
        angle: Math.random() * 360,
        scale: 0.85 + Math.random() * 0.35,
      });
      this.grid.mark(x, y, brushR * 0.95);
    }
  }

  // --- sprinkling ---------------------------------------------------------------

  private update(time: number): void {
    if (this.cfg.mode !== 'sprinkle' || !this.holding || this.isFinished) return;
    if (time - this.lastSprinkle < 45) return;
    this.lastSprinkle = time;
    const tip = this.tipPoint();
    const local = this.dish.toLocal(tip.x, tip.y);
    // A little shake of the bowl while pouring.
    this.tool.angle = (this.cfg.tool.tilt ?? 0) + Math.sin(time / 50) * 6;
    this.dropBits(tip, local);
  }

  private dropBits(tip: { x: number; y: number }, local: { x: number; y: number }): void {
    const overDish = Math.hypot(local.x, local.y) < this.grid.radius + 80;
    for (let i = 0; i < 3; i++) {
      const ox = Phaser.Math.Between(-60, 60);
      const oy = Phaser.Math.Between(10, 80);
      const key = Phaser.Utils.Array.GetRandom(this.cfg.brushes);
      // A falling piece you can see...
      const bit = addArt(this.scene, tip.x + ox * 0.3, tip.y, key).setDepth(440).setAngle(Math.random() * 360);
      this.scene.tweens.add({
        targets: bit,
        x: tip.x + ox,
        y: tip.y + oy,
        angle: bit.angle + 120,
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => bit.destroy(),
      });
      // ...and where it lands on the food, it sticks.
      if (overDish) {
        this.scene.time.delayedCall(210, () => {
          if (this.isFinished) return;
          this.stampAt(local.x + ox, local.y + oy);
          this.dish.commit(this.cfg.layer);
          this.afterStamp();
        });
      }
    }
  }

  // --- progress -------------------------------------------------------------------

  private afterStamp(): void {
    const now = this.scene.time.now;
    if (now - this.lastSound > (this.cfg.mode === 'paint' ? 170 : 260)) {
      this.lastSound = now;
      app.audio.playSfx(this.cfg.sound, { pitch: 0.85 + Math.random() * 0.3, volume: 0.6 });
    }
    if (this.grid.fraction >= this.cfg.target) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.holding = false;
    this.ctx.hand.hide();
    // Fill in the gaps quickly, in a little sweeping animation.
    const gaps = Phaser.Utils.Array.Shuffle(this.grid.uncovered());
    const batches = 8;
    for (let b = 0; b < batches; b++) {
      this.scene.time.delayedCall(b * 45, () => {
        for (let i = b; i < gaps.length; i += batches) this.stampAt(gaps[i].x, gaps[i].y);
        this.dish.commit(this.cfg.layer);
      });
    }
    squash(this.scene, this.dish.container, 0.08);
    sparkleBurst(this.scene, this.dish.x, this.dish.y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    if (this.cfg.voice.done) app.voice.say(this.cfg.voice.done);
    this.sendToolHome();
    this.scene.time.delayedCall(1500, () => {
      this.scene.tweens.add({
        targets: [this.tool, this.holderBack, this.holderFront].filter(Boolean),
        alpha: 0,
        y: '+=60',
        duration: 350,
        onComplete: () => this.finish(),
      });
    });
  }
}
