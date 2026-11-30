import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { bob, breathe, idleWiggle, popIn, squash, stretch } from '../fx/juice';
import { confettiBurst, crumbs, sparkleBurst, trailSparkle } from '../fx/particles';
import { DESIGN, RENDER_SCALE } from '../layout';
import { imageSize } from '../../manifests/images';
import { addTableFront } from '../ui/Backdrop';
import { PuppetBear } from '../ui/PuppetBear';
import { BakeryStep } from './BakeryStep';
import type { Cupcake } from './Pan';
import type { FrostingColor } from './types';
import type { PlaceItem } from '../cooking/types';

/** A big green "I'm done" button (appears once enough has been done). */
function doneButton(scene: Phaser.Scene, onTap: () => void): Phaser.GameObjects.Image {
  const btn = addArt(scene, DESIGN.cx, 1090, 'ui.done-button').setDepth(600);
  popIn(scene, btn, 300);
  scene.time.delayedCall(800, () => {
    breathe(scene, btn, 0.07, 700);
    bob(scene, btn, 10, 1100);
  });
  btn.setInteractive({
    hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.35),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
  });
  btn.on('pointerup', onTap);
  return btn;
}

/**
 * FROST: a row of piping bags in different colors. Tap a color, then frost any
 * cupcake: each one can be a different color (or several!). A cupcake that's
 * mostly frosted fills in the rest by itself. All frosted = done.
 */
export class FrostStep extends BakeryStep {
  private bags: Array<{ color: FrostingColor; parts: Phaser.GameObjects.Container; home: { x: number; y: number } }> = [];
  private tool?: Phaser.GameObjects.Container;
  private color!: FrostingColor;
  private holding = false;
  private last?: { x: number; y: number };
  private lastSound = 0;

  start(): void {
    const { scene } = this;
    const f = this.recipe.frost;
    this.color = f.colors[0];
    const gap = 1000 / f.colors.length;
    f.colors.forEach((color, i) => {
      const home = { x: 1435, y: 150 + gap * (i + 0.5) };
      const parts = this.makeBag(color, home.x, home.y, 0.55).setDepth(300);
      popIn(scene, parts, 100 + i * 80);
      this.onCleanup(idleWiggle(scene, parts, 1800, 5000));
      this.bags.push({ color, parts, home });
    });
    if (f.voice.intro) app.voice.say(f.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown || !this.tool) return;
      const pt = this.stagePoint(p);
      this.placeTool(pt);
      this.paintAlong(pt);
    });
    this.onInput('pointerup', () => this.release());
    this.ctx.setHint((count) => {
      const c = this.pan.cupcakes.find((x) => !x.frosted);
      if (!c) return;
      const bag = this.bags[count % this.bags.length];
      const w = this.pan.worldOf(c);
      this.ctx.hand.showDrag(bag.home, w);
      if (f.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(f.voice.hint);
    });
    this.onCleanup(() => {
      this.bags.forEach((b) => b.parts.destroy());
      this.tool?.destroy();
    });
  }

  private makeBag(color: FrostingColor, x: number, y: number, scale: number): Phaser.GameObjects.Container {
    const f = this.recipe.frost;
    const fill = addArt(this.scene, 0, 0, f.bagFill).setTint(color.color);
    const body = addArt(this.scene, 0, 0, f.bagBody);
    const c = this.scene.add.container(x, y, [fill, body]).setScale(scale);
    setBaseScale(c, scale);
    return c;
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding) return;
    // Picked a color?
    const bag = this.bags.find((b) => Phaser.Math.Distance.Between(pt.x, pt.y, b.home.x, b.home.y) < 95);
    if (bag) {
      this.color = bag.color;
      stretch(this.scene, bag.parts, 0.2);
      app.audio.playSfx('pickup');
      app.voice.say(bag.color.voice);
    } else if (!this.pan.cupcakeAt(pt.x, pt.y, 1.4)) return;
    // Pick up a bag of the chosen color; its tip goes under the finger.
    this.tool?.destroy();
    this.tool = this.makeBag(this.color, pt.x, pt.y, 0.8).setDepth(450).setAngle(-10);
    popIn(this.scene, this.tool, 0, 200);
    this.holding = true;
    this.last = undefined;
    this.placeTool(pt);
    this.ctx.hand.hide();
    this.paintAlong(pt);
  }

  private placeTool(pt: { x: number; y: number }): void {
    const t = this.recipe.frost.bagTip;
    const s = this.tool!.scaleX;
    this.tool!.setPosition(pt.x - t.x * s, pt.y - t.y * s - 10);
  }

  private release(): void {
    if (!this.holding) return;
    this.holding = false;
    const tool = this.tool;
    this.tool = undefined;
    if (tool) this.scene.tweens.add({ targets: tool, scale: 0, alpha: 0, duration: 200, onComplete: () => tool.destroy() });
  }

  /** Paint frosting from the last point to this one, on whichever cupcake it's over. */
  private paintAlong(pt: { x: number; y: number }): void {
    const from = this.last ?? pt;
    const dist = Phaser.Math.Distance.Between(from.x, from.y, pt.x, pt.y);
    const steps = Math.max(1, Math.ceil(dist / 12));
    const touched = new Set<Cupcake>();
    for (let i = 1; i <= steps; i++) {
      const x = Phaser.Math.Linear(from.x, pt.x, i / steps);
      const y = Phaser.Math.Linear(from.y, pt.y, i / steps);
      const c = this.pan.cupcakeAt(x, y, 1.05);
      if (!c || c.frosted) continue;
      const l = this.pan.toLocal(c, x, y);
      this.blob(c, l.x, l.y, this.color.color);
      touched.add(c);
    }
    this.last = pt;
    for (const c of touched) {
      c.commit('frost');
      c.frostColor = this.color.color;
      if (c.grids.frost.fraction >= this.recipe.frost.target) this.cupcakeDone(c);
    }
    if (touched.size && this.scene.time.now - this.lastSound > 180) {
      this.lastSound = this.scene.time.now;
      app.audio.playSfx('splat', { pitch: 0.9 + Math.random() * 0.3, volume: 0.5 });
    }
  }

  private blob(c: Cupcake, x: number, y: number, tint: number): void {
    const r = imageSize(this.recipe.frost.brush).width / 2;
    const limit = this.recipe.pan.innerRadius - r * 0.6;
    const d = Math.hypot(x, y);
    if (d > limit) {
      x *= limit / d;
      y *= limit / d;
    }
    c.stamp('frost', this.recipe.frost.brush, x, y, { tint, angle: Math.random() * 360, scale: 0.9 + Math.random() * 0.3 });
    c.grids.frost.mark(x, y, r * 0.95);
  }

  private cupcakeDone(c: Cupcake): void {
    c.frosted = true;
    for (const g of c.grids.frost.uncovered()) this.blob(c, g.x, g.y, c.frostColor);
    c.commit('frost');
    const w = this.pan.worldOf(c);
    squash(this.scene, c.container, 0.15);
    sparkleBurst(this.scene, w.x, w.y, 14);
    app.audio.playSfx('sparkle');
    app.haptics.play('medium');
    if (this.pan.cupcakes.every((x) => x.frosted)) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.release();
    this.ctx.hand.hide();
    app.haptics.play('success');
    if (this.recipe.frost.voice.done) app.voice.say(this.recipe.frost.voice.done);
    this.bags.forEach((b, i) => this.scene.tweens.add({ targets: b.parts, x: '+=260', alpha: 0, duration: 350, delay: 300 + i * 50 }));
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}

/**
 * SPRINKLES: shake the sprinkle jar over the cupcakes; sprinkles land on
 * whichever cupcake is underneath. A check button appears after a little
 * shaking; lots of sprinkles finishes by itself.
 */
export class SprinkleStep extends BakeryStep {
  private jar!: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private lastDrop = 0;
  private lastSound = 0;
  private dropped = 0;
  private button?: Phaser.GameObjects.Image;

  start(): void {
    const { scene } = this;
    const s = this.recipe.sprinkles;
    this.jar = addArt(scene, s.jarHome.x, s.jarHome.y, s.jar).setDepth(450);
    popIn(scene, this.jar, 100);
    if (s.voice.intro) app.voice.say(s.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const onJar = Phaser.Math.Distance.Between(pt.x, pt.y, this.jar.x, this.jar.y) < 200;
      if (!onJar && !this.pan.cupcakeAt(pt.x, pt.y, 1.6)) return;
      this.holding = true;
      this.grab = onJar ? { x: this.jar.x - pt.x, y: this.jar.y - pt.y } : { x: 0, y: -120 };
      this.scene.tweens.killTweensOf(this.jar);
      this.jar.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      this.ctx.hand.hide();
      app.audio.playSfx('pickup');
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.holding || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.jar.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
    });
    this.onInput('pointerup', () => {
      if (!this.holding) return;
      this.holding = false;
      this.scene.tweens.add({ targets: this.jar, x: s.jarHome.x, y: s.jarHome.y, angle: 0, duration: 400, ease: 'Sine.easeInOut' });
    });
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.jar.destroy();
      this.button?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        return;
      }
      this.ctx.hand.showDrag(s.jarHome, { x: this.pan.x, y: this.pan.y - 120 });
      if (s.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(s.voice.hint);
    });
  }

  private update(time: number): void {
    if (!this.holding || this.isEnding || time - this.lastDrop < 50) return;
    this.lastDrop = time;
    this.jar.angle = 150 + Math.sin(time / 45) * 10; // upside down, shaking
    const tip = { x: this.jar.x, y: this.jar.y + 70 };
    const s = this.recipe.sprinkles;
    for (let i = 0; i < 3; i++) {
      const x = tip.x + Phaser.Math.Between(-55, 55);
      const y = tip.y + Phaser.Math.Between(20, 110);
      const key = Phaser.Utils.Array.GetRandom(s.brushes);
      const bit = addArt(this.scene, tip.x, tip.y, key).setDepth(440).setAngle(Math.random() * 360);
      this.scene.tweens.add({ targets: bit, x, y, angle: bit.angle + 150, duration: 200, ease: 'Quad.easeIn', onComplete: () => bit.destroy() });
      this.scene.time.delayedCall(190, () => {
        const c = this.pan.cupcakeAt(x, y, 1.0);
        if (!c || this.isEnding) return;
        const l = this.pan.toLocal(c, x, y);
        const lim = this.recipe.pan.innerRadius - 10;
        const d = Math.hypot(l.x, l.y);
        const k = d > lim ? lim / d : 1;
        c.stamp('sprinkles', key, l.x * k, l.y * k, { angle: Math.random() * 360 });
        c.commit('sprinkles');
        c.grids.sprinkles.mark(l.x * k, l.y * k, 22);
        this.landed();
      });
    }
    if (time - this.lastSound > 250) {
      this.lastSound = time;
      app.audio.playSfx('sprinkle', { volume: 0.5, pitch: 0.9 + Math.random() * 0.3 });
    }
  }

  private landed(): void {
    this.dropped++;
    if (this.dropped === 40) {
      this.button = doneButton(this.scene, () => this.done());
    }
    const avg = this.pan.cupcakes.reduce((a, c) => a + c.grids.sprinkles.fraction, 0) / this.pan.cupcakes.length;
    if (avg >= this.recipe.sprinkles.target) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.holding = false;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    sparkleBurst(this.scene, this.pan.x, this.pan.y, 26);
    if (this.recipe.sprinkles.voice.done) app.voice.say(this.recipe.sprinkles.voice.done);
    this.scene.tweens.add({ targets: [this.jar, this.button].filter(Boolean), alpha: 0, y: '+=80', duration: 400 });
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}

/**
 * TREATS: bins of treats on both sides. Drag one onto any cupcake: it pops onto
 * the cupcake it's dropped on. The voice counts and names them. Check button after
 * a few; a full pan finishes by itself.
 */
export class TreatsStep extends BakeryStep {
  private bins: Array<{ item: PlaceItem; parts: Phaser.GameObjects.Image[]; top: Phaser.GameObjects.Image }> = [];
  private held?: { img: Phaser.GameObjects.Image; item: PlaceItem };
  private counts = new Map<string, number>();
  private total = 0;
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const { scene } = this;
    const t = this.recipe.treats;
    t.items.forEach((item, i) => {
      const { x, y } = item.bin;
      const back = addArt(scene, x, y, t.bin.back).setDepth(140);
      const samples = [
        { x: -55, y: -18 },
        { x: 0, y: -30 },
        { x: 55, y: -16 },
        { x: -25, y: -2 },
        { x: 30, y: 0 },
      ].map((o) => addArt(scene, x + o.x, y + o.y, item.key).setDepth(145).setAngle(Phaser.Math.Between(-25, 25)));
      const front = addArt(scene, x, y + 38, t.bin.front).setDepth(150);
      const parts = [back, ...samples, front];
      parts.forEach((p) => popIn(scene, p, 80 + i * 70));
      this.onCleanup(idleWiggle(scene, samples[1], 1500, 4500));
      this.bins.push({ item, parts, top: samples[1] });
    });
    if (t.voice.intro) app.voice.say(t.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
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
        app.voice.say(t.doneHint);
        return;
      }
      const bin = Phaser.Utils.Array.GetRandom(this.bins);
      const c = Phaser.Utils.Array.GetRandom(this.pan.cupcakes);
      this.ctx.hand.showDrag(bin.item.bin, this.pan.worldOf(c), bin.item.key);
      if (t.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(t.voice.hint);
    });
    this.onCleanup(() => {
      this.bins.forEach((b) => b.parts.forEach((p) => p.destroy()));
      this.held?.img.destroy();
      this.button?.destroy();
    });
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding || this.held) return;
    const bin = this.bins.find((b) => Phaser.Math.Distance.Between(pt.x, pt.y, b.item.bin.x, b.item.bin.y - 10) < 150);
    if (!bin) return;
    const img = addArt(this.scene, pt.x, pt.y - 60, bin.item.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.15, scaleY: b.y * 1.15, duration: 160, ease: 'Back.easeOut' });
    squash(this.scene, bin.top, 0.2);
    this.held = { img, item: bin.item };
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    this.ctx.hand.hide();
  }

  private drop(): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    const { img, item } = held;
    const c = this.pan.cupcakeAt(img.x, img.y + 30, 1.7);
    const b = baseScale(img);
    if (!c || this.isEnding) {
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({ targets: img, x: item.bin.x, y: item.bin.y - 20, scale: b.x * 0.4, alpha: 0, duration: 420, onComplete: () => img.destroy() });
      return;
    }
    // Onto that cupcake, kept inside its top.
    const l = this.pan.toLocal(c, img.x, img.y + 30);
    const lim = this.recipe.pan.innerRadius - 26;
    const d = Math.hypot(l.x, l.y);
    const k = d > lim ? lim / d : 1;
    const target = { x: l.x * k, y: l.y * k };
    const w = this.pan.worldOf(c);
    const s = this.recipe.treats.pieceScale * this.pan.scale;
    this.scene.tweens.add({
      targets: img,
      x: w.x + target.x * this.pan.scale,
      y: w.y + target.y * this.pan.scale,
      scaleX: b.x * s,
      scaleY: b.y * s,
      angle: Phaser.Math.Between(-30, 30),
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Move it into the cupcake so it travels with it.
        img.setPosition(target.x, target.y).setScale(b.x * this.recipe.treats.pieceScale).setDepth(0);
        c.pieces.add(img);
        squash(this.scene, img, 0.3);
      },
    });
    this.counted(item, w);
  }

  private counted(item: PlaceItem, at: { x: number; y: number }): void {
    const t = this.recipe.treats;
    const n = (this.counts.get(item.id) ?? 0) + 1;
    this.counts.set(item.id, n);
    this.total++;
    app.audio.playSfx('pop');
    app.audio.playSfx('note', { pitch: Math.pow(2, Math.min(n - 1, 12) / 12) });
    app.haptics.play('medium');
    sparkleBurst(this.scene, at.x, at.y, 8);
    app.voice.say(item.voice);
    if (this.total === t.minPieces) this.button = doneButton(this.scene, () => this.done());
    if (this.total >= t.maxPieces) this.scene.time.delayedCall(900, () => this.done());
  }

  private done(): void {
    if (this.held || !this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    stretch(this.scene, this.pan.container, 0.08);
    sparkleBurst(this.scene, this.pan.x, this.pan.y, 30);
    if (this.recipe.treats.voice.done) app.voice.say(this.recipe.treats.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.bins.forEach((b, i) => this.scene.tweens.add({ targets: b.parts, alpha: 0, y: '+=80', duration: 350, delay: 300 + i * 40 }));
    this.scene.time.delayedCall(1700, () => this.finish());
  }
}

/**
 * SERVE: the bear sits at the table. Every cupcake waits on the table; drag
 * whichever one you like to Bear's plate and he eats it (chomp, chomp...), then
 * claps. Keep feeding him the others if you want.
 */
export class BakeryServeStep extends BakeryStep {
  private bear!: PuppetBear;
  private plate!: Phaser.GameObjects.Image;
  private treats: Phaser.GameObjects.Container[] = [];
  private homes = new Map<Phaser.GameObjects.Container, { x: number; y: number }>();
  private held?: Phaser.GameObjects.Container;
  private grab = { x: 0, y: 0 };
  private eating = false;
  private fed = 0;

  start(): void {
    const { scene, pan } = this;
    const s = this.recipe.serve;
    this.bear = new PuppetBear(scene, s.customer.x, s.customer.y);
    this.bear.container.setDepth(90);
    popIn(scene, this.bear.container, 0, 600);
    addTableFront(scene, s.backdrop, s.tableY, 95);
    this.plate = addArt(scene, s.plate.x, s.plate.y, s.plate.key).setDepth(120);
    popIn(scene, this.plate, 250);
    app.audio.playSfx('boing');

    // Each cupcake becomes its own picture and hops onto the table.
    pan.cupcakes.forEach((c, i) => {
      const key = `bakery.served.${i}`;
      c.flatten(key);
      const w = pan.worldOf(c);
      const t = scene.add.container(w.x, w.y, [scene.add.image(0, 0, key).setScale(1 / RENDER_SCALE)]).setDepth(110).setScale(pan.scale);
      const home = s.waitAt[i % s.waitAt.length];
      this.homes.set(t, home);
      this.treats.push(t);
      scene.tweens.add({
        targets: t,
        x: home.x,
        y: home.y,
        scale: s.waitScale,
        duration: 650,
        delay: i * 90,
        ease: 'Back.easeOut',
        onComplete: () => setBaseScale(t, s.waitScale),
      });
    });
    pan.container.setVisible(false);
    if (s.voice.intro) scene.time.delayedCall(500, () => app.voice.say(s.voice.intro!, { interrupt: false }));

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      this.bear.watch(this.held.x, this.held.y);
    });
    this.onInput('pointerup', () => this.release());
    this.ctx.setHint((count) => {
      const t = this.treats[0];
      if (!t || this.eating) return;
      this.ctx.hand.showDrag({ x: t.x, y: t.y }, { x: s.plate.x, y: s.plate.y });
      if (s.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(s.voice.hint);
    });
  }

  private press(pt: { x: number; y: number }): void {
    if (this.eating || this.held) return;
    let best: Phaser.GameObjects.Container | undefined;
    let bestD = 160;
    for (const t of this.treats) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, t.x, t.y);
      if (d < bestD) {
        best = t;
        bestD = d;
      }
    }
    if (!best) {
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.bear.container.x, this.bear.container.y) < 220) {
        stretch(this.scene, this.bear.container, 0.1);
        app.audio.playSfx('boing', { pitch: 1.3, volume: 0.6 });
      }
      return;
    }
    this.held = best;
    this.grab = { x: best.x - pt.x, y: best.y - pt.y - 30 };
    this.scene.tweens.killTweensOf(best);
    best.setDepth(500);
    const b = baseScale(best);
    this.scene.tweens.add({ targets: best, scale: b.x * 1.15, duration: 140, ease: 'Back.easeOut' });
    this.bear.mouthOpen();
    this.bear.reach(true);
    this.bear.watch(best.x, best.y);
    app.audio.playSfx('pickup');
    this.ctx.hand.hide();
  }

  private release(): void {
    const t = this.held;
    if (!t) return;
    this.held = undefined;
    this.bear.reach(false);
    this.bear.stopWatching();
    const s = this.recipe.serve;
    const b = baseScale(t);
    if (Phaser.Math.Distance.Between(t.x, t.y, s.plate.x, s.plate.y) < 300) {
      this.treats = this.treats.filter((x) => x !== t);
      t.setDepth(130);
      app.audio.playSfx('pop');
      this.scene.tweens.add({ targets: t, x: s.plate.x, y: s.plate.y - 30, scale: b.x, duration: 260, ease: 'Back.easeOut', onComplete: () => this.eat(t) });
    } else {
      this.bear.mouthClosed();
      const home = this.homes.get(t)!;
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({ targets: t, x: home.x, y: home.y, scale: b.x, duration: 450, ease: 'Sine.easeInOut', onComplete: () => t.setDepth(110) });
    }
  }

  private eat(t: Phaser.GameObjects.Container): void {
    const { scene } = this;
    const s = this.recipe.serve;
    this.eating = true;
    const gap = 520;
    for (let i = 0; i < s.chomps; i++) {
      scene.time.delayedCall(250 + i * gap, () => {
        this.bear.mouthOpen();
        this.bear.nod();
        scene.time.delayedCall(180, () => {
          this.bear.mouthClosed();
          app.audio.playSfx('chomp', { pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
          const left = 1 - (i + 1) / s.chomps;
          scene.tweens.add({ targets: t, scale: baseScale(t).x * Math.max(0.05, left), duration: 120 });
          crumbs(scene, t.x, t.y - 10, 'chars.crumb', 5);
        });
      });
    }
    scene.time.delayedCall(250 + s.chomps * gap + 150, () => {
      t.destroy();
      this.yum();
    });
  }

  private yum(): void {
    const { scene } = this;
    const s = this.recipe.serve;
    this.bear.happy();
    stretch(scene, this.bear.container, 0.15, 600);
    app.audio.playSfx('yum');
    scene.time.delayedCall(500, () => app.audio.playSfx('cheer'));
    app.haptics.play('success');
    confettiBurst(scene, this.bear.container.x, this.bear.container.y - 120, 60);
    sparkleBurst(scene, this.bear.container.x, this.bear.container.y - 160, 20);
    app.voice.say(s.yumVoice);
    this.fed++;
    scene.time.delayedCall(1800, () => {
      this.bear.normal();
      this.eating = false;
      if (this.fed === 1) this.finish();
    });
  }
}
