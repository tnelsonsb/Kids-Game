import Phaser from 'phaser';
import { app } from '../../../app/context';
import { baseScale } from '../../art';
import { stretch } from '../../fx/juice';
import { HoldButton } from '../../ui/HoldButton';
import { puff, sparkleBurst } from '../../fx/particles';
import { lerpColor, mixFruitColors } from '../Vessel';
import { DrinkStep } from './DrinkStep';

/**
 * BLEND: hold the big button (or the jar) to blend. The jar shakes and whirs, the
 * fruit spins and disappears, and the drink turns the color of the fruits chosen.
 * Letting go pauses; every tap blends a little.
 */
export class BlendStep extends DrinkStep {
  private hold!: HoldButton;
  private lastSound = 0;
  private target = 0xffffff;
  private start0 = 0xffffff;

  start(): void {
    const b = this.recipe.blend;
    const { jar, button } = this.ctx;
    this.start0 = jar.color;
    const fruitMix = mixFruitColors(this.ctx.fruits.map((f) => f.color));
    this.target = this.ctx.fruits.length ? lerpColor(fruitMix, this.recipe.milk.color, b.milkiness) : this.recipe.milk.color;
    this.hold = new HoldButton(this.scene, button, b.needMs);
    if (b.voice.intro) app.voice.say(b.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const onJar = Math.abs(pt.x - jar.x) < 200 && Math.abs(pt.y - jar.y) < 280;
      if (!this.hold.hits(pt) && !onJar) return;
      this.hold.press(); // (a quick tap still blends a bit)
      this.ctx.hand.hide();
    });
    this.onInput('pointerup', () => this.hold.release());
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.hold.reset();
      jar.container.setPosition(this.recipe.blender.x, this.recipe.blender.y).setAngle(0);
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showTap(button.x, button.y);
      if (b.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(b.voice.hint);
    });
  }

  private update(time: number, delta: number): void {
    if (this.isEnding) return;
    const { jar } = this.ctx;
    const bl = this.recipe.blender;
    if (!this.hold.tick(delta)) {
      jar.wave = Math.max(0, jar.wave - delta / 400);
      jar.container.setPosition(bl.x, bl.y).setAngle(0);
      return;
    }
    const p = this.hold.progress;
    // Shake, whir, swirl.
    jar.container.setPosition(bl.x + Phaser.Math.Between(-5, 5), bl.y + Phaser.Math.Between(-3, 3)).setAngle(Phaser.Math.FloatBetween(-1.5, 1.5));
    jar.wave = 1;
    jar.color = lerpColor(this.start0, this.target, p);
    for (const f of jar.inside.list as Phaser.GameObjects.Image[]) {
      f.angle += delta * 0.6;
      const b = baseScale(f);
      const k = Math.max(0, 1 - p * 1.3);
      f.setScale(b.x * this.recipe.fruits.scaleInJar * k);
      f.x *= 0.995;
    }
    if (time - this.lastSound > 160) {
      this.lastSound = time;
      app.audio.playSfx('sizzle', { pitch: 1.6 + Math.random() * 0.3, volume: 0.45 });
      if (Math.random() < 0.4) puff(this.scene, jar.x + Phaser.Math.Between(-80, 80), jar.y - 160, this.target, 2);
    }
    if (p >= 1) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { jar } = this.ctx;
    jar.wave = 0;
    jar.color = this.target;
    jar.inside.removeAll(true);
    jar.container.setPosition(this.recipe.blender.x, this.recipe.blender.y).setAngle(0);
    stretch(this.scene, jar.container, 0.1);
    sparkleBurst(this.scene, jar.x, jar.y, 26);
    app.audio.playSfx('ding');
    app.haptics.play('success');
    if (this.recipe.blend.voice.done) app.voice.say(this.recipe.blend.voice.done);
    this.scene.time.delayedCall(1400, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------
