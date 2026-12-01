import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { breathe, popIn, squash, stretch } from '../fx/juice';
import { puff, sparkleBurst, trailSparkle } from '../fx/particles';
import { GameStep, type GameStepContext } from '../scenes/GameStep';
import { Bins } from '../ui/Bins';
import { doneButton } from '../ui/DoneButton';
import { BearTable, Feeder } from '../ui/ServeTable';
import type { Decoration, DrinkRecipe, Fruit } from './types';
import { lerpColor, mixFruitColors, type Vessel } from './Vessel';

export interface DrinkContext extends GameStepContext {
  recipe: DrinkRecipe;
  jar: Vessel;
  glass: Vessel;
  /** The blender base + button (moved/faded by steps). */
  base: Phaser.GameObjects.Image;
  button: Phaser.GameObjects.Image;
  /** Fruits put in the blender (decides the color). */
  fruits: Fruit[];
}

abstract class DrinkStep extends GameStep<DrinkContext> {
  protected get recipe(): DrinkRecipe {
    return this.ctx.recipe;
  }
}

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

/**
 * MILK: move the carton to the blender and it pours. Very forgiving: dragging it near
 * the blender, letting go near it, or just tapping the carton or the blender all
 * work. The carton glides into the right spot before tipping, so the milk lands in
 * the jar.
 */
export class MilkStep extends DrinkStep {
  private carton!: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private busy = false;

  start(): void {
    const m = this.recipe.milk;
    const { jar } = this.ctx;
    this.carton = addArt(this.scene, m.home.x, m.home.y, m.key).setDepth(300);
    popIn(this.scene, this.carton, 100);
    if (m.voice.intro) app.voice.say(m.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.carton.x, this.carton.y) < 220) {
        this.holding = true;
        this.downAt = pt;
        this.grab = { x: this.carton.x - pt.x, y: this.carton.y - pt.y };
        this.scene.tweens.killTweensOf(this.carton);
        app.audio.playSfx('pickup');
        this.ctx.hand.hide();
      } else if (Math.abs(pt.x - jar.x) < 220 && Math.abs(pt.y - jar.y) < 300) {
        this.ctx.hand.hide();
        this.pour();
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || this.busy) return;
      const pt = this.stagePoint(p);
      this.carton.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      const spot = this.pourSpot();
      if (Phaser.Math.Distance.Between(this.carton.x, this.carton.y, spot.x, spot.y) < 260) this.pour();
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      this.holding = false;
      if (this.busy) return;
      const pt = this.stagePoint(p);
      const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
      const nearJar = Phaser.Math.Distance.Between(this.carton.x, this.carton.y, jar.x, jar.y) < 480;
      if (tapped || nearJar) this.pour();
      else this.scene.tweens.add({ targets: this.carton, x: m.home.x, y: m.home.y, duration: 400 });
    });
    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showDrag(m.home, this.pourSpot());
      if (m.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(m.voice.hint);
    });
    this.onCleanup(() => this.carton.destroy());
  }

  /** Where the carton's middle goes to pour (up and to the right of the jar). */
  private pourSpot(): { x: number; y: number } {
    const { jar } = this.ctx;
    return { x: jar.x + 140, y: jar.y - 220 };
  }

  /** The carton's spout (the blue cap at its top) on the stage. */
  private spout(): { x: number; y: number } {
    const ly = -126; // the cap is 126 above the carton's middle (it's shown at its normal size)
    const a = Phaser.Math.DegToRad(this.carton.angle);
    return { x: this.carton.x - ly * Math.sin(a), y: this.carton.y + ly * Math.cos(a) };
  }

  private pour(): void {
    if (this.busy || this.isEnding) return;
    this.busy = true;
    this.holding = false;
    const { scene } = this;
    const { jar } = this.ctx;
    const m = this.recipe.milk;
    const spot = this.pourSpot();
    scene.tweens.killTweensOf(this.carton);
    scene.tweens.add({
      targets: this.carton,
      x: spot.x,
      y: spot.y,
      duration: 350,
      ease: 'Sine.easeOut',
      onComplete: () => {
        jar.color = m.color;
        scene.tweens.add({ targets: this.carton, angle: -70, duration: 320, ease: 'Sine.easeInOut' });
        const stream = scene.add.graphics().setDepth(250);
        const lvl = { v: jar.level };
        app.audio.playSfx('splat', { volume: 0.6 });
        jar.wave = 0.6;
        scene.tweens.add({
          targets: lvl,
          v: 0.82,
          delay: 280,
          duration: 1500,
          onUpdate: () => {
            jar.level = lvl.v;
            const s = this.spout();
            const ty = jar.y + jar.surfaceY();
            const w = 20;
            stream.clear().fillStyle(m.color, 1).lineStyle(4, 0x4a2c1d, 0.8);
            stream.fillRoundedRect(s.x - w / 2, s.y, w, Math.max(10, ty - s.y), w / 2).strokeRoundedRect(s.x - w / 2, s.y, w, Math.max(10, ty - s.y), w / 2);
          },
          onComplete: () => {
            stream.destroy();
            jar.wave = 0;
            this.done();
          },
        });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    sparkleBurst(this.scene, this.ctx.jar.x, this.ctx.jar.y - 100, 16);
    if (this.recipe.milk.voice.done) app.voice.say(this.recipe.milk.voice.done);
    this.scene.tweens.add({ targets: this.carton, x: 1800, angle: 0, duration: 600, ease: 'Back.easeIn' });
    this.scene.time.delayedCall(1300, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------

/**
 * BLEND: hold the big button (or the jar) to blend. The jar shakes and whirs, the
 * fruit spins and disappears, and the drink turns the color of the fruits chosen.
 * Letting go pauses; every tap blends a little.
 */
export class BlendStep extends DrinkStep {
  private holding = false;
  private progress = 0;
  private burstUntil = 0;
  private lastSound = 0;
  private target = 0xffffff;
  private start0 = 0xffffff;

  start(): void {
    const b = this.recipe.blend;
    const { jar, button } = this.ctx;
    this.start0 = jar.color;
    const fruitMix = mixFruitColors(this.ctx.fruits.map((f) => f.color));
    this.target = this.ctx.fruits.length ? lerpColor(fruitMix, this.recipe.milk.color, b.milkiness) : this.recipe.milk.color;
    breathe(this.scene, button, 0.1, 600);
    if (b.voice.intro) app.voice.say(b.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const onButton = Phaser.Math.Distance.Between(pt.x, pt.y, button.x, button.y) < 130;
      const onJar = Math.abs(pt.x - jar.x) < 200 && Math.abs(pt.y - jar.y) < 280;
      if (!onButton && !onJar) return;
      this.holding = true;
      this.burstUntil = this.scene.time.now + 700; // a quick tap still blends a bit
      const bs = baseScale(button);
      this.scene.tweens.add({ targets: button, scaleX: bs.x * 1.1, scaleY: bs.y * 0.8, duration: 80, yoyo: true });
      app.haptics.play('medium');
      this.ctx.hand.hide();
    });
    this.onInput('pointerup', () => (this.holding = false));
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.scene.tweens.killTweensOf(button);
      button.setScale(baseScale(button).x);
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
    const on = this.holding || time < this.burstUntil;
    if (!on) {
      jar.wave = Math.max(0, jar.wave - delta / 400);
      jar.container.setPosition(bl.x, bl.y).setAngle(0);
      return;
    }
    this.progress += delta;
    const p = Math.min(1, this.progress / this.recipe.blend.needMs);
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

/**
 * POUR: move the blender to the glass and it pours. Very forgiving: dragging it
 * anywhere near the glass, letting go near it, or just tapping the blender or the
 * glass all work. The blender always glides into the right spot before tipping,
 * so the smoothie lands in the glass.
 */
export class PourGlassStep extends DrinkStep {
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private busy = false;

  start(): void {
    const { glass, jar } = this.ctx;
    const g = this.recipe.glass;
    glass.container.setPosition(g.pourAt.x, g.pourAt.y).setVisible(true);
    glass.color = jar.color;
    popIn(this.scene, glass.container, 0, 500);
    jar.container.setDepth(300);
    if (this.recipe.pour.voice.intro) app.voice.say(this.recipe.pour.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Math.abs(pt.x - jar.x) < 220 && Math.abs(pt.y - jar.y) < 300) {
        this.holding = true;
        this.downAt = pt;
        this.grab = { x: jar.x - pt.x, y: jar.y - pt.y };
        this.scene.tweens.killTweensOf(jar.container);
        app.audio.playSfx('pickup');
        this.ctx.hand.hide();
      } else if (Phaser.Math.Distance.Between(pt.x, pt.y, glass.x, glass.y) < 260) {
        this.ctx.hand.hide();
        this.pour();
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || this.busy) return;
      const pt = this.stagePoint(p);
      jar.container.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      // Close enough to the glass: it takes over and pours.
      const spot = this.pourSpot();
      if (Phaser.Math.Distance.Between(jar.x, jar.y, spot.x, spot.y) < 280) this.pour();
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.holding) return;
      this.holding = false;
      if (this.busy) return;
      const pt = this.stagePoint(p);
      const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
      const nearGlass = Phaser.Math.Distance.Between(jar.x, jar.y, glass.x, glass.y) < 520;
      if (tapped || nearGlass) this.pour();
      else this.goHome();
    });
    this.ctx.setHint((count) => {
      if (this.busy) return;
      this.ctx.hand.showDrag({ x: jar.x, y: jar.y }, this.pourSpot());
      const v = this.recipe.pour.voice;
      if (v.hint && (count === 1 || count % 2 === 0)) app.voice.say(v.hint);
    });
  }

  /** Where the blender's middle goes to pour (up and to the left of the glass). */
  private pourSpot(): { x: number; y: number } {
    const { glass } = this.ctx;
    return { x: glass.x - 190, y: glass.y - 330 };
  }

  /** The blender's pouring lip (top right corner of the jar) on the stage. */
  private lip(): { x: number; y: number } {
    const { jar } = this.ctx;
    const a = Phaser.Math.DegToRad(jar.container.angle);
    const lx = jar.shape.topHalf + 6;
    const ly = jar.shape.top - 6;
    return { x: jar.x + lx * Math.cos(a) - ly * Math.sin(a), y: jar.y + lx * Math.sin(a) + ly * Math.cos(a) };
  }

  private goHome(): void {
    const b = this.recipe.blender;
    this.scene.tweens.add({ targets: this.ctx.jar.container, x: b.x, y: b.y, angle: 0, duration: 450 });
  }

  /** Glide into the pouring spot, tip, pour until the glass is full. */
  private pour(): void {
    if (this.busy || this.isEnding) return;
    this.busy = true;
    this.holding = false;
    const { scene } = this;
    const { glass, jar } = this.ctx;
    const spot = this.pourSpot();
    scene.tweens.killTweensOf(jar.container);
    scene.tweens.add({
      targets: jar.container,
      x: spot.x,
      y: spot.y,
      duration: 350,
      ease: 'Sine.easeOut',
      onComplete: () => {
        scene.tweens.add({ targets: jar.container, angle: 55, duration: 320, ease: 'Sine.easeInOut' });
        const stream = scene.add.graphics().setDepth(280);
        const t = { p: 0 };
        const jarStart = jar.level;
        app.audio.playSfx('splat', { volume: 0.6 });
        glass.wave = 0.6;
        scene.tweens.add({
          targets: t,
          p: 1,
          delay: 280,
          duration: 1600,
          onUpdate: () => {
            glass.level = 0.85 * t.p;
            jar.level = jarStart * (1 - t.p * 0.95);
            const l = this.lip();
            const ty = glass.y + glass.surfaceY() * glass.container.scaleY;
            const w = 22;
            stream.clear().fillStyle(glass.color, 1).lineStyle(4, 0x4a2c1d, 0.8);
            stream.fillRoundedRect(l.x - w / 2, l.y, w, Math.max(10, ty - l.y), w / 2).strokeRoundedRect(l.x - w / 2, l.y, w, Math.max(10, ty - l.y), w / 2);
          },
          onComplete: () => {
            stream.destroy();
            glass.wave = 0;
            this.done();
          },
        });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene } = this;
    const { glass, jar } = this.ctx;
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    sparkleBurst(scene, glass.x, glass.y - 80, 20);
    squash(scene, glass.container, 0.1);
    if (this.recipe.pour.voice.done) app.voice.say(this.recipe.pour.voice.done);
    const blender = [jar.container, this.ctx.base, this.ctx.button];
    scene.tweens.add({ targets: blender, alpha: 0, duration: 500, delay: 300, onComplete: () => blender.forEach((o) => o.setVisible(false)) });
    scene.time.delayedCall(1400, () => this.finish());
  }
}

// ------------------------------------------------------------------------------------------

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

/**
 * SERVE: give Bear the drink (drag it in front of him, or just tap it) and he sips
 * it through the straw: slurp, slurp... then cheers.
 */
export class SipStep extends DrinkStep {
  start(): void {
    const { scene } = this;
    const s = this.recipe.serve;
    const { glass } = this.ctx;
    const table = new BearTable(scene, { customer: s.customer, tableY: s.tableY, backdrop: s.backdrop, plate: { key: s.coaster, x: s.sipAt.x, y: s.sipAt.y + 130 * s.scale } });
    glass.container.setDepth(110);
    scene.tweens.add({ targets: glass.container, x: s.waitAt.x, y: s.waitAt.y, scale: s.scale, duration: 600, ease: 'Back.easeOut', onComplete: () => setBaseScale(glass.container, s.scale) });
    if (s.voice.intro) scene.time.delayedCall(500, () => app.voice.say(s.voice.intro!, { interrupt: false }));

    const feeder = new Feeder(scene, table, [glass.container], new Map([[glass.container, s.waitAt]]), s.sipAt, () => this.sip(table));
    feeder.listen((e, fn) => this.onInput(e, fn), (p) => this.stagePoint(p), () => this.ctx.hand.hide());
    this.ctx.setHint((count) => {
      if (feeder.busy) return;
      this.ctx.hand.showDrag({ x: glass.x, y: glass.y }, s.sipAt);
      if (s.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(s.voice.hint);
    });
  }

  /** Slurp, slurp: the drink goes down a bit with each sip. */
  private sip(table: BearTable): void {
    const { scene } = this;
    const s = this.recipe.serve;
    const { glass } = this.ctx;
    const bear = table.bear;
    glass.container.setDepth(110);
    const start = glass.level;
    for (let i = 0; i < s.sips; i++) {
      scene.time.delayedCall(400 + i * 650, () => {
        bear.mouthOpen();
        bear.nod();
        app.audio.playSfx('squish', { pitch: 0.55 + Math.random() * 0.15, volume: 0.8 });
        scene.tweens.add({ targets: glass, level: start * (1 - (i + 1) / s.sips), duration: 450 });
        puff(scene, glass.x, glass.y - 120, glass.color, 3);
        scene.time.delayedCall(300, () => bear.mouthClosed());
      });
    }
    scene.time.delayedCall(400 + s.sips * 650 + 200, () => table.celebrate(scene, s.yumVoice, () => this.finish()));
  }
}
