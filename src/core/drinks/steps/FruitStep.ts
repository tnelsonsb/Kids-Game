import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { Bins } from '../../ui/Bins';
import { doneButton } from '../../ui/DoneButton';
import type { Fruit } from '../types';
import { DrinkStep } from './DrinkStep';

/** FRUITS: drag fruit from the baskets into the blender jar. They tumble in and stack up. */
export class FruitStep extends DrinkStep {
  private baskets!: Bins<Fruit>;
  private held?: { img: Phaser.GameObjects.Image; fruit: Fruit };
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const f = this.recipe.fruits;
    this.baskets = new Bins(this.scene, f.items, f.bin, (fn) => this.onCleanup(fn), { samples: 3, sampleScale: 0.8 });
    if (f.voice.intro) app.voice.say(f.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || this.held) return;
      const pt = this.stagePoint(p);
      const fruit = this.baskets.pick(pt.x, pt.y);
      if (!fruit) return;
      const img = addArt(this.scene, pt.x, pt.y - 60, fruit.key).setDepth(500);
      const b = baseScale(img);
      img.setScale(b.x * 0.5);
      this.scene.tweens.add({ targets: img, scaleX: b.x * 1.1, scaleY: b.y * 1.1, duration: 160, ease: 'Back.easeOut' });
      this.held = { img, fruit };
      app.audio.playSfx('pickup');
      this.ctx.hand.hide();
    });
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
        app.voice.say(f.doneHint);
        return;
      }
      const fruit = Phaser.Utils.Array.GetRandom(f.items);
      this.ctx.hand.showDrag(fruit.bin, { x: this.ctx.jar.x, y: this.ctx.jar.y - 120 }, fruit.key);
      if (f.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(f.voice.hint);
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
    const { img, fruit } = held;
    const jar = this.ctx.jar;
    // Very generous: anywhere over the blender (jar, base, or the air above it) counts,
    // checked at the fruit and at the finger just under it. Only the baskets' columns don't.
    const over = (x: number, y: number) => Math.abs(x - jar.x) < 420 && y < jar.y + 420;
    const near = over(img.x, img.y) || over(img.x, img.y + 60);
    if (!near || this.isEnding || this.ctx.fruits.length >= this.recipe.fruits.maxPieces) {
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({ targets: img, x: fruit.bin.x, y: fruit.bin.y, alpha: 0, scale: baseScale(img).x * 0.4, duration: 400, onComplete: () => img.destroy() });
      return;
    }
    // Into the jar: it falls in and lands on the pile.
    const n = this.ctx.fruits.length;
    this.ctx.fruits.push(fruit);
    const s = jar.shape;
    const row = Math.floor(n / 3);
    const y = s.bottom - 50 - row * 62;
    const hw = jar.halfWidthAt(y) - 50;
    const x = ((n % 3) - 1) * hw * 0.9 + Phaser.Math.Between(-12, 12);
    const b = baseScale(img);
    this.scene.tweens.add({
      targets: img,
      x: jar.x + x,
      y: jar.y + y,
      scaleX: b.x * this.recipe.fruits.scaleInJar,
      scaleY: b.y * this.recipe.fruits.scaleInJar,
      angle: Phaser.Math.Between(-40, 40),
      duration: 380,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        img.setPosition(x, y).setDepth(0);
        jar.inside.add(img);
      },
    });
    app.audio.playSfx('pop');
    app.audio.playSfx('note', { pitch: Math.pow(2, Math.min(n, 12) / 12) });
    app.haptics.play('medium');
    app.voice.say(fruit.voice);
    const f = this.recipe.fruits;
    if (this.ctx.fruits.length === f.minPieces) this.button = doneButton(this.scene, () => this.done());
    if (this.ctx.fruits.length >= f.maxPieces) this.scene.time.delayedCall(700, () => this.done());
  }

  private done(): void {
    if (this.held || !this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    sparkleBurst(this.scene, this.ctx.jar.x, this.ctx.jar.y, 20);
    if (this.recipe.fruits.voice.done) app.voice.say(this.recipe.fruits.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250 });
    this.baskets.hide();
    this.scene.time.delayedCall(1400, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------
