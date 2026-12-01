import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { Bins } from '../../ui/Bins';
import { doneButton } from '../../ui/DoneButton';
import type { Decoration } from '../types';
import { DrinkStep } from './DrinkStep';

/** DECORATE: drag decorations onto the glass: a straw, an umbrella, cream, fruit... */
export class DecorateStep extends DrinkStep {
  private baskets!: Bins<Decoration>;
  private held?: { img: Phaser.GameObjects.Image; item: Decoration };
  private count = 0;
  private hasStraw = false;
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const { scene } = this;
    const { glass } = this.ctx;
    const g = this.recipe.glass;
    const d = this.recipe.decorate;
    // The blender's job is done: make sure it's gone.
    [this.ctx.jar.container, this.ctx.base, this.ctx.button].forEach((o) => {
      scene.tweens.killTweensOf(o);
      o.setVisible(false);
    });
    scene.tweens.add({
      targets: glass.container,
      x: g.decorateAt.x,
      y: g.decorateAt.y,
      scale: g.decorateScale,
      duration: 600,
      ease: 'Back.easeOut',
      onComplete: () => setBaseScale(glass.container, g.decorateScale),
    });
    this.baskets = new Bins(scene, d.items, d.bin, (fn) => this.onCleanup(fn), { samples: 3, sampleScale: 0.8 });
    if (d.voice.intro) app.voice.say(d.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || this.held) return;
      const pt = this.stagePoint(p);
      const item = this.baskets.pick(pt.x, pt.y);
      if (!item) return;
      const img = addArt(scene, pt.x, pt.y - 60, item.key).setDepth(500);
      const b = baseScale(img);
      img.setScale(b.x * 0.5);
      scene.tweens.add({ targets: img, scaleX: b.x, scaleY: b.y, duration: 160, ease: 'Back.easeOut' });
      this.held = { img, item };
      app.audio.playSfx('pickup');
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.img.setPosition(pt.x, pt.y - 60);
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, pt.x, pt.y - 60);
      }
    });
    this.onInput('pointerup', () => this.drop());
    this.ctx.setHint((count) => {
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say(d.doneHint);
        return;
      }
      const item = Phaser.Utils.Array.GetRandom(d.items);
      this.ctx.hand.showDrag(item.bin, { x: glass.x, y: glass.y - 200 }, item.key);
      if (d.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(d.voice.hint);
    });
    this.onCleanup(() => {
      this.held?.img.destroy();
      this.button?.destroy();
    });
  }

  private drop(): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    const { img, item } = held;
    const { glass } = this.ctx;
    const s = glass.container.scaleX;
    const local = { x: (img.x - glass.x) / s, y: (img.y - glass.y) / s };
    const near = Math.abs(local.x) < 220 && local.y > glass.shape.top - 260 && local.y < glass.shape.bottom;
    const b = baseScale(img);
    if (!near || this.isEnding) {
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({ targets: img, x: item.bin.x, y: item.bin.y, alpha: 0, scale: b.x * 0.4, duration: 400, onComplete: () => img.destroy() });
      return;
    }
    // Where it goes on the glass (glass-local).
    const top = glass.surfaceY();
    const hw = glass.halfWidthAt(top);
    let at: { x: number; y: number; angle: number; inside: boolean };
    if (item.spot === 'straw') {
      at = { x: hw * 0.35, y: top - 60, angle: 12, inside: true };
      if (this.hasStraw) at.x = -hw * 0.3;
      this.hasStraw = true;
    } else if (item.spot === 'rim') {
      const side = local.x < 0 ? -1 : 1;
      at = { x: side * (glass.shape.topHalf + 6), y: glass.shape.top + 16, angle: side * 25, inside: false };
    } else {
      at = { x: Phaser.Math.Clamp(local.x, -hw + 30, hw - 30), y: glass.shape.top - 20 - this.count * 3, angle: Phaser.Math.Between(-15, 15), inside: false };
    }
    this.scene.tweens.add({
      targets: img,
      x: glass.x + at.x * s,
      y: glass.y + at.y * s,
      angle: at.angle,
      duration: 220,
      ease: 'Back.easeOut',
      onComplete: () => {
        img.setPosition(at.x, at.y).setScale(b.x / 1).setDepth(0);
        (at.inside ? glass.inside : glass.onTop).add(img);
        squash(this.scene, img, 0.25);
      },
    });
    this.count++;
    app.audio.playSfx('pop');
    app.audio.playSfx('note', { pitch: Math.pow(2, Math.min(this.count, 12) / 12) });
    app.haptics.play('medium');
    sparkleBurst(this.scene, img.x, img.y, 8);
    app.voice.say(item.voice);
    const d = this.recipe.decorate;
    if (this.count === d.minPieces) this.button = doneButton(this.scene, () => this.done());
    if (this.count >= d.maxPieces) this.scene.time.delayedCall(800, () => this.done());
  }

  private done(): void {
    if (this.held || !this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    stretch(this.scene, this.ctx.glass.container, 0.08);
    sparkleBurst(this.scene, this.ctx.glass.x, this.ctx.glass.y, 28);
    if (this.recipe.decorate.voice.done) app.voice.say(this.recipe.decorate.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250 });
    this.baskets.hide();
    this.scene.time.delayedCall(1600, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------
