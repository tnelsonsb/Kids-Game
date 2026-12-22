import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { idleWiggle, popIn, squash, stretch } from '../fx/juice';
import { sparkleBurst, trailSparkle } from '../fx/particles';
import { RENDER_SCALE } from '../layout';
import { imageSize } from '../../manifests/images';
import { Bins } from '../ui/Bins';
import { doneButton } from '../ui/DoneButton';
import { BearTable, Feeder } from '../ui/ServeTable';
import { BakeryStep } from './BakeryStep';
import { CoverageGrid } from '../cooking/CoverageGrid';
import type { Cupcake } from './Pan';
import type { FrostingColor } from './types';
import type { PlaceItem } from '../cooking/types';

/**
 * FROST: big piping bags in different colors (two columns on the right). Drag a
 * bag onto a cupcake (or tap a color, then a cupcake): its whole top fills with that
 * color at once. Another color replaces it (colors never mix). After two, a green
 * check appears: tapping it frosts the others in cheerful colors. All frosted = done.
 */
export class FrostStep extends BakeryStep {
  private bags: Array<{ color: FrostingColor; parts: Phaser.GameObjects.Container; home: { x: number; y: number } }> = [];
  private tool?: Phaser.GameObjects.Container;
  private color!: FrostingColor;
  private holding = false;
  private button?: Phaser.GameObjects.Image;
  /** Spots that cover a whole cupcake top with frosting blobs. */
  private fillSpots: Array<{ x: number; y: number }> = [];

  start(): void {
    const { scene } = this;
    const f = this.recipe.frost;
    this.color = f.colors[0];
    this.fillSpots = new CoverageGrid(this.recipe.pan.innerRadius, 18).uncovered();
    const at = f.bagsAt;
    const cols = at.columns.length;
    const rows = Math.ceil(f.colors.length / cols);
    f.colors.forEach((color, i) => {
      const row = Math.floor(i / cols);
      const home = { x: at.columns[i % cols], y: at.top + (row * (at.bottom - at.top)) / Math.max(1, rows - 1) };
      const parts = this.makeBag(color, home.x, home.y, 0.68).setDepth(300);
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
      this.frostUnder(pt, false);
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      if (this.holding) this.frostUnder(this.stagePoint(p), true);
      this.release();
    });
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
      this.button?.destroy();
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
    const bag = this.bags.find((b) => Phaser.Math.Distance.Between(pt.x, pt.y, b.home.x, b.home.y) < 110);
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
    this.placeTool(pt);
    this.ctx.hand.hide();
    this.frostUnder(pt, true);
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

  /**
   * The bag's tip is over a cupcake: the whole top fills with this color at once.
   * Passing over only fills plain cupcakes; letting go (or pressing) on a frosted one
   * swaps its color (colors never mix), so a drag across the pan doesn't repaint them all.
   */
  private frostUnder(pt: { x: number; y: number }, recolor: boolean): void {
    const c = this.pan.cupcakeAt(pt.x, pt.y, 1.2);
    if (!c || (c.frosted && (!recolor || c.frostColor === this.color.color))) return;
    app.audio.playSfx('splat', { pitch: 0.9 + Math.random() * 0.3, volume: 0.6 });
    this.cupcakeDone(c, this.color.color);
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

  /** Fill a cupcake's whole top with one frosting color. */
  private cupcakeDone(c: Cupcake, color: number): void {
    const again = c.frosted;
    c.frosted = true;
    c.frostColor = color;
    c.clearLayer('frost');
    for (const g of this.fillSpots) this.blob(c, g.x, g.y, color);
    c.commit('frost');
    const w = this.pan.worldOf(c);
    squash(this.scene, c.container, 0.15);
    sparkleBurst(this.scene, w.x, w.y, 14);
    app.audio.playSfx('sparkle');
    app.haptics.play('medium');
    if (again) return; // just a new color on a cupcake that was already frosted
    const frosted = this.pan.cupcakes.filter((x) => x.frosted).length;
    if (frosted >= this.pan.cupcakes.length) this.done();
    else if (frosted === 2 && !this.button) this.button = doneButton(this.scene, () => this.frostTheRest());
  }

  /** The check was tapped: the unfrosted cupcakes get frosted too, one by one. */
  private frostTheRest(): void {
    if (this.isEnding) return;
    this.release();
    const left = this.pan.cupcakes.filter((c) => !c.frosted);
    const colors = this.recipe.frost.colors;
    left.forEach((c, i) =>
      this.scene.time.delayedCall(i * 300, () => {
        if (c.frosted) return;
        this.cupcakeDone(c, colors[(c.index + i + 1) % colors.length].color);
      }),
    );
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.release();
    this.ctx.hand.hide();
    app.haptics.play('success');
    if (this.recipe.frost.voice.done) app.voice.say(this.recipe.frost.voice.done);
    if (this.button) this.scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.bags.forEach((b, i) => this.scene.tweens.add({ targets: b.parts, x: '+=260', alpha: 0, duration: 350, delay: 300 + i * 50 }));
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}

/**
 * SPRINKLES: shake the sprinkle jar over the cupcakes; sprinkles land on
 * whichever cupcake is underneath. A check button appears after a little
 * shaking; the child keeps sprinkling until they tap it.
 */
export class SprinkleStep extends BakeryStep {
  private jar!: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private lastDrop = 0;
  private lastSound = 0;
  private dropped = 0;
  private button?: Phaser.GameObjects.Image;
  /** Cupcakes with new sprinkles waiting to be drawn. */
  private dirty = new Set<Cupcake>();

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
      this.flush();
      this.jar.destroy();
      this.button?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say(s.doneHint);
        return;
      }
      this.ctx.hand.showDrag(s.jarHome, { x: this.pan.x, y: this.pan.y - 120 });
      if (s.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(s.voice.hint);
    });
  }

  /** Draw the sprinkles that landed since last frame: one redraw per cupcake per frame. */
  private flush(): void {
    for (const c of this.dirty) c.commit('sprinkles');
    this.dirty.clear();
  }

  private update(time: number): void {
    this.flush();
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
        this.dirty.add(c); // drawn on the next frame, together with the others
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
    // The check appears after a little shaking; sprinkling goes on as long as the child
    // likes, until they tap it.
    if (this.dropped === 40) {
      this.button = doneButton(this.scene, () => this.done());
    }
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
  private bins!: Bins<PlaceItem>;
  private held?: { img: Phaser.GameObjects.Image; item: PlaceItem };
  private counts = new Map<string, number>();
  private total = 0;
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const { scene } = this;
    const t = this.recipe.treats;
    this.bins = new Bins(scene, t.items, t.bin, (fn) => this.onCleanup(fn));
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
      const item = Phaser.Utils.Array.GetRandom(t.items);
      const c = Phaser.Utils.Array.GetRandom(this.pan.cupcakes);
      this.ctx.hand.showDrag(item.bin, this.pan.worldOf(c), item.key);
      if (t.voice.hint && (count === 1 || count % 2 === 1)) app.voice.say(t.voice.hint);
    });
    this.onCleanup(() => {
      this.held?.img.destroy();
      this.button?.destroy();
    });
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding || this.held) return;
    const item = this.bins.pick(pt.x, pt.y);
    if (!item) return;
    const img = addArt(this.scene, pt.x, pt.y - 60, item.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.15, scaleY: b.y * 1.15, duration: 160, ease: 'Back.easeOut' });
    this.held = { img, item };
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
    this.bins.hide();
    this.scene.time.delayedCall(1700, () => this.finish());
  }
}

/**
 * SERVE: the bear sits at the table and every cupcake waits on the table. Give him
 * whichever one you like (drag it to his plate, or just tap it) and he eats it,
 * then claps. Keep feeding him the others if you want.
 */
export class BakeryServeStep extends BakeryStep {
  private fed = 0;

  start(): void {
    const { scene, pan } = this;
    const s = this.recipe.serve;
    const table = new BearTable(scene, { customer: s.customer, tableY: s.tableY, backdrop: s.backdrop, plate: s.plate });

    // Each cupcake becomes its own picture and hops onto the table.
    const treats: Phaser.GameObjects.Container[] = [];
    const homes = new Map<Phaser.GameObjects.Container, { x: number; y: number }>();
    pan.cupcakes.forEach((c, i) => {
      const key = `bakery.served.${i}`;
      c.flatten(key);
      const w = pan.worldOf(c);
      const t = scene.add.container(w.x, w.y, [scene.add.image(0, 0, key).setScale(1 / RENDER_SCALE)]).setDepth(110).setScale(pan.scale);
      const home = s.waitAt[i % s.waitAt.length];
      homes.set(t, home);
      treats.push(t);
      scene.tweens.add({ targets: t, ...home, scale: s.waitScale, duration: 650, delay: i * 90, ease: 'Back.easeOut', onComplete: () => setBaseScale(t, s.waitScale) });
    });
    pan.container.setVisible(false);
    if (s.voice.intro) scene.time.delayedCall(500, () => app.voice.say(s.voice.intro!, { interrupt: false }));

    const feeder = new Feeder(scene, table, treats, homes, { x: s.plate.x, y: s.plate.y - 30 }, (food) =>
      table.eat(scene, food, s.chomps, (pan.cupcakes[0].size / 2) * s.waitScale, () =>
        table.celebrate(scene, s.yumVoice, () => {
          feeder.busy = false;
          if (++this.fed === 1) this.finish();
        }),
      ),
    );
    feeder.listen((e, fn) => this.onInput(e, fn), (p) => this.stagePoint(p), () => this.ctx.hand.hide());
    this.ctx.setHint((count) => {
      const t = feeder.next;
      if (!t || feeder.busy) return;
      this.ctx.hand.showDrag({ x: t.x, y: t.y }, { x: s.plate.x, y: s.plate.y });
      if (s.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(s.voice.hint);
    });
  }
}
