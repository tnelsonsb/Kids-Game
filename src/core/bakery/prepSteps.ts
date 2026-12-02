import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { popIn, squash } from '../fx/juice';
import { sparkleBurst } from '../fx/particles';
import { Oven } from '../ui/Oven';
import { BakeryStep } from './BakeryStep';
import type { Cupcake } from './Pan';

/**
 * POUR: the bowl (now seen from the side) and the cupcake pan. Drag the bowl over
 * a cup and it tips and pours until that cup is full. Tapping a cup also works:
 * the bowl flies over and pours. Counts each full cup out loud.
 */
export class PourStep extends BakeryStep {
  private bowl!: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private pouring = false;
  private filled = 0;

  start(): void {
    const { scene, pan } = this;
    const v = this.recipe.pour.voice;
    pan.container.setVisible(true).setPosition(this.recipe.pour.panAt.x, this.recipe.pour.panAt.y);
    popIn(scene, pan.container, 0, 600);
    this.bowl = addArt(scene, this.recipe.pour.home.x, this.recipe.pour.home.y, this.recipe.pour.bowl).setDepth(300);
    popIn(scene, this.bowl, 300, 500);
    if (v.intro) app.voice.say(v.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.pouring || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.bowl.x, this.bowl.y) < 220) {
        this.holding = true;
        this.grab = { x: this.bowl.x - pt.x, y: this.bowl.y - pt.y };
        this.scene.tweens.killTweensOf(this.bowl);
        app.audio.playSfx('pickup');
        this.ctx.hand.hide();
        return;
      }
      // Tapped a cup: the bowl comes over and pours.
      const c = pan.cupcakeAt(pt.x, pt.y, 1.4);
      if (c && c.fill < 1) this.flyAndPour(c);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || this.pouring) return;
      const pt = this.stagePoint(p);
      this.bowl.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      const spout = this.spout();
      const c = pan.cupcakeAt(spout.x, spout.y + 80, 1.3);
      if (c && c.fill < 1) this.pourInto(c);
    });
    this.onInput('pointerup', () => {
      if (!this.holding) return;
      this.holding = false;
      if (!this.pouring) this.goHome();
    });
    this.ctx.setHint((count) => {
      const c = pan.cupcakes.find((x) => x.fill < 1);
      if (!c || this.pouring) return;
      const w = pan.worldOf(c);
      this.ctx.hand.showDrag({ x: this.bowl.x, y: this.bowl.y }, { x: w.x + 170, y: w.y - 90 });
      if (v.hint && (count === 1 || count % 2 === 0)) app.voice.say(v.hint);
    });
    this.onCleanup(() => this.bowl.destroy());
  }

  /** The spout (left lip of the bowl) on the stage. */
  private spout(): { x: number; y: number } {
    // The spout is near the top-left corner of the picture: 186 left, 68 up from its middle.
    const k = this.bowl.displayWidth / 380;
    const lx = -186 * k;
    const ly = -68 * k;
    const a = Phaser.Math.DegToRad(this.bowl.angle);
    return { x: this.bowl.x + lx * Math.cos(a) - ly * Math.sin(a), y: this.bowl.y + lx * Math.sin(a) + ly * Math.cos(a) };
  }

  private flyAndPour(c: Cupcake): void {
    const w = this.pan.worldOf(c);
    this.ctx.hand.hide();
    this.pouring = true;
    this.scene.tweens.add({
      targets: this.bowl,
      x: w.x + 170,
      y: w.y - 110,
      duration: 350,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.pouring = false;
        this.pourInto(c);
      },
    });
  }

  private pourInto(c: Cupcake): void {
    if (this.pouring) return;
    this.pouring = true;
    const { scene } = this;
    const w = this.pan.worldOf(c);
    // Tip the bowl, a stream of batter, the cup fills up.
    scene.tweens.add({ targets: this.bowl, angle: -38, duration: 220, ease: 'Sine.easeOut' });
    const stream = scene.add.graphics().setDepth(250);
    const fill = { p: c.fill };
    app.audio.playSfx('splat', { volume: 0.7 });
    scene.tweens.add({
      targets: fill,
      p: 1,
      delay: 200,
      duration: 750,
      onUpdate: () => {
        c.setFill(fill.p);
        const s = this.spout();
        stream.clear().fillStyle(0xfff0b8, 1).lineStyle(4, 0x4a2c1d, 1);
        stream.fillRoundedRect(s.x - 9, s.y, 18, Math.max(10, w.y - s.y), 9).strokeRoundedRect(s.x - 9, s.y, 18, Math.max(10, w.y - s.y), 9);
      },
      onComplete: () => {
        stream.destroy();
        squash(scene, c.container, 0.15);
        sparkleBurst(scene, w.x, w.y, 10);
        app.audio.playSfx('pop');
        this.filled++;
        app.voice.sayNumber(this.filled);
        scene.tweens.add({
          targets: this.bowl,
          angle: 0,
          duration: 220,
          onComplete: () => {
            this.pouring = false;
            if (this.filled >= this.pan.cupcakes.length) this.done();
            else if (!this.holding) this.goHome();
          },
        });
      },
    });
  }

  private goHome(): void {
    this.scene.tweens.add({ targets: this.bowl, x: this.recipe.pour.home.x, y: this.recipe.pour.home.y, angle: 0, duration: 450, ease: 'Sine.easeInOut' });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.holding = false;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    sparkleBurst(this.scene, this.pan.x, this.pan.y, 24);
    if (this.recipe.pour.voice.done) app.voice.say(this.recipe.pour.voice.done, { interrupt: false });
    this.scene.tweens.add({ targets: this.bowl, x: 1800, y: this.bowl.y - 100, angle: 20, duration: 600, ease: 'Back.easeIn' });
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}

/**
 * BAKE: slide the pan into the oven (drag it, or just tap it). The door closes,
 * it glows, steam puffs, the timer spins, the cupcakes turn golden, DING, and
 * the pan comes back out. (The oven itself is shared: core/ui/Oven.)
 */
export class BakeStep extends BakeryStep {
  private oven!: Oven;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private inOven = false;

  start(): void {
    const { scene, pan } = this;
    const b = this.recipe.bake;
    this.oven = new Oven(scene, b.oven, b.x, b.y, b.doorAt, b.timerAt, { x: b.x + b.slot.x, y: b.y + b.slot.y });
    this.onCleanup(() => this.oven.destroy());

    scene.tweens.add({
      targets: pan.container,
      x: b.waitAt.x,
      y: b.waitAt.y,
      scale: b.waitScale,
      duration: 700,
      ease: 'Back.easeInOut',
      onComplete: () => setBaseScale(pan.container, b.waitScale),
    });
    if (b.voice.intro) app.voice.say(b.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      if (this.inOven) {
        if (Phaser.Math.Distance.Between(pt.x, pt.y, this.oven.body.x, this.oven.body.y) < 420) this.oven.poke();
        return;
      }
      if (Phaser.Math.Distance.Between(pt.x, pt.y, pan.x, pan.y) > 330 * pan.scale + 60) return;
      this.holding = true;
      this.downAt = pt;
      this.grab = { x: pan.x - pt.x, y: pan.y - pt.y };
      this.scene.tweens.killTweensOf(pan.container);
      pan.container.setDepth(500);
      app.audio.playSfx('pickup');
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown) return;
      const pt = this.stagePoint(p);
      pan.container.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      this.holding = false;
      const pt = this.stagePoint(p);
      const slot = this.oven.slot;
      const tap = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 20;
      if (tap || Phaser.Math.Distance.Between(pan.x, pan.y, slot.x, slot.y) < 360) this.putIn();
      else {
        app.audio.playSfx('dropBack');
        this.scene.tweens.add({ targets: pan.container, x: b.waitAt.x, y: b.waitAt.y, duration: 450, ease: 'Sine.easeInOut', onComplete: () => pan.container.setDepth(100) });
      }
    });
    this.ctx.setHint((count) => {
      if (this.inOven) return;
      this.ctx.hand.showDrag({ x: b.waitAt.x, y: b.waitAt.y }, this.oven.slot);
      if (b.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(b.voice.hint);
    });
  }

  private putIn(): void {
    if (!this.beginEnding()) return;
    this.inOven = true;
    const { scene, pan } = this;
    const b = this.recipe.bake;
    const slot = this.oven.slot;
    pan.container.setDepth(210);
    app.audio.playSfx('whoosh');
    scene.tweens.add({ targets: pan.container, x: slot.x, y: slot.y, scale: b.slotScale, duration: 380, ease: 'Cubic.easeOut', onComplete: () => this.bake() });
  }

  private bake(): void {
    const { scene, pan } = this;
    const b = this.recipe.bake;
    // The cupcakes rise and turn golden, one after another.
    pan.cupcakes.forEach((c, i) =>
      scene.tweens.add({ targets: c.bakedImage, alpha: 1, duration: b.durationMs * 0.5, delay: b.durationMs * (0.15 + i * 0.08) }),
    );
    this.oven.bake({ durationMs: b.durationMs, glow: b.glow, voice: b.bakingVoice }, () => {
      // Every cupcake comes out fully golden, whatever happened while baking.
      for (const c of pan.cupcakes) {
        scene.tweens.killTweensOf(c.bakedImage);
        c.bakedImage.setAlpha(1);
      }
      if (b.voice.done) app.voice.say(b.voice.done);
      // Back out to the counter, full size.
      const cfg = this.recipe.pan;
      scene.tweens.add({
        targets: pan.container,
        x: cfg.x,
        y: cfg.y,
        scale: 1,
        delay: 400,
        duration: 650,
        ease: 'Back.easeOut',
        onComplete: () => {
          setBaseScale(pan.container, 1);
          pan.container.setDepth(100);
          sparkleBurst(scene, pan.x, pan.y, 24);
          this.oven.slideAway(0);
          scene.time.delayedCall(700, () => this.finish());
        },
      });
    });
  }
}
