import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { popIn, squash, stretch, wobble } from '../fx/juice';
import { puff, sparkleBurst } from '../fx/particles';
import { RENDER_SCALE } from '../layout';
import { BakeryStep } from './BakeryStep';
import type { Cupcake } from './Pan';

const BOWL = { x: 800, y: 640 };

/**
 * MIX: a big bowl of lumpy batter (seen from above) with a wooden spoon. The
 * spoon's round end follows the finger; stirring round and round makes the
 * batter swirl and get smoother (3 pictures), with flour puffs at first.
 */
export class MixStep extends BakeryStep {
  private bowl!: Phaser.GameObjects.Image;
  private batter!: Phaser.GameObjects.Image;
  private spoon!: Phaser.GameObjects.Image;
  private stirring = false;
  private travelled = 0;
  private stage = 0;
  private last?: { x: number; y: number };
  private lastSound = 0;

  start(): void {
    const { scene } = this;
    const m = this.recipe.mix;
    this.pan.container.setVisible(false);
    this.bowl = addArt(scene, BOWL.x, BOWL.y, m.bowl).setDepth(90);
    this.batter = addArt(scene, BOWL.x, BOWL.y, m.stages[0]).setDepth(91);
    this.spoon = addArt(scene, BOWL.x + 150, BOWL.y + 40, m.spoon).setOrigin(m.spoonTip.x, m.spoonTip.y).setDepth(95).setAngle(25);
    [this.bowl, this.batter, this.spoon].forEach((o, i) => popIn(scene, o, i * 120, 500));
    if (m.voice.intro) app.voice.say(m.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      if (this.isEnding || Phaser.Math.Distance.Between(pt.x, pt.y, BOWL.x, BOWL.y) > 340) return;
      this.stirring = true;
      this.last = this.clamp(pt);
      this.ctx.hand.hide();
      this.scene.tweens.killTweensOf(this.spoon);
      this.moveSpoon(this.last);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.stirring || !p.isDown || this.isEnding) return;
      const pt = this.clamp(this.stagePoint(p));
      const d = this.last ? Phaser.Math.Distance.Between(pt.x, pt.y, this.last.x, this.last.y) : 0;
      this.moveSpoon(pt);
      this.last = pt;
      this.stir(d);
    });
    this.onInput('pointerup', () => {
      this.stirring = false;
      this.last = undefined;
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showDrag({ x: BOWL.x - 150, y: BOWL.y }, { x: BOWL.x + 150, y: BOWL.y });
      if (m.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(m.voice.hint);
    });
    this.onCleanup(() => [this.bowl, this.batter, this.spoon].forEach((o) => o.destroy()));
  }

  /** Keep the spoon inside the bowl. */
  private clamp(p: { x: number; y: number }): { x: number; y: number } {
    const dx = p.x - BOWL.x;
    const dy = p.y - BOWL.y;
    const d = Math.hypot(dx, dy);
    const max = 220;
    return d > max ? { x: BOWL.x + (dx * max) / d, y: BOWL.y + (dy * max) / d } : p;
  }

  private moveSpoon(p: { x: number; y: number }): void {
    this.spoon.setPosition(p.x, p.y);
    // The handle leans the way it's moving, like a real spoon being pushed round.
    const lean = Phaser.Math.Clamp((p.x - BOWL.x) * 0.08, -18, 18);
    this.spoon.angle = Phaser.Math.Linear(this.spoon.angle, 20 + lean, 0.25);
  }

  private stir(d: number): void {
    const m = this.recipe.mix;
    this.travelled += d;
    // The batter turns with the spoon.
    this.batter.angle += d * 0.08;
    const now = this.scene.time.now;
    if (now - this.lastSound > 240 && d > 2) {
      this.lastSound = now;
      app.audio.playSfx('squish', { pitch: 0.8 + Math.random() * 0.4, volume: 0.5 });
      if (this.stage === 0 && m.puff) puff(this.scene, this.spoon.x, this.spoon.y, 0xffffff, 4);
    }
    const p = this.travelled / m.rubDistance;
    const stage = Math.min(m.stages.length - 1, Math.floor(p * m.stages.length));
    if (stage !== this.stage) {
      this.stage = stage;
      this.batter.setTexture(m.stages[stage]);
      squash(this.scene, this.batter, 0.12);
      sparkleBurst(this.scene, BOWL.x, BOWL.y, 10);
      app.audio.playSfx('pop');
    }
    if (p >= 1) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.stirring = false;
    this.ctx.hand.hide();
    stretch(this.scene, this.batter, 0.15);
    sparkleBurst(this.scene, BOWL.x, BOWL.y, 26);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    if (this.recipe.mix.voice.done) app.voice.say(this.recipe.mix.voice.done);
    this.scene.tweens.add({ targets: this.spoon, x: BOWL.x + 330, y: BOWL.y - 160, angle: 40, duration: 500, ease: 'Back.easeIn' });
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}

/**
 * POUR: the bowl (now seen from the side) and the cupcake pan. Drag the bowl over
 * a cup and it tips and pours until that cup is full. Tapping a cup also works:
 * the bowl flies over and pours. Counts each full cup out loud.
 */
export class PourStep extends BakeryStep {
  private bowl!: Phaser.GameObjects.Image;
  private home = { x: 1330, y: 520 };
  private holding = false;
  private grab = { x: 0, y: 0 };
  private pouring = false;
  private filled = 0;

  start(): void {
    const { scene, pan } = this;
    const v = this.recipe.pour.voice;
    pan.container.setVisible(true).setPosition(640, 690);
    popIn(scene, pan.container, 0, 600);
    this.bowl = addArt(scene, this.home.x, this.home.y, this.recipe.pour.bowl).setDepth(300);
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
    this.scene.tweens.add({ targets: this.bowl, x: this.home.x, y: this.home.y, angle: 0, duration: 450, ease: 'Sine.easeInOut' });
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
 * the pan comes back out.
 */
export class BakeStep extends BakeryStep {
  private body!: Phaser.GameObjects.Image;
  private door!: Phaser.GameObjects.Image;
  private timer!: Phaser.GameObjects.Image;
  private hand!: Phaser.GameObjects.Image;
  private glow?: Phaser.GameObjects.Image;
  private holding = false;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private inOven = false;

  start(): void {
    const { scene, pan } = this;
    const b = this.recipe.bake;
    this.body = addArt(scene, b.x, b.y, b.oven.body).setDepth(200);
    this.door = addArt(scene, b.x + b.doorAt.x, b.y + b.doorAt.y, b.oven.door).setOrigin(0.5, 1).setDepth(230);
    this.timer = addArt(scene, b.x + b.timerAt.x, b.y + b.timerAt.y, b.oven.timer).setDepth(240);
    this.hand = addArt(scene, this.timer.x, this.timer.y, b.oven.timerHand).setOrigin(0.5, 0.9).setDepth(241);
    const db = baseScale(this.door);
    this.door.setScale(db.x, db.y * 0.12);
    [this.body, this.timer, this.hand].forEach((o, i) => popIn(scene, o, i * 80));
    this.onCleanup(() => [this.body, this.door, this.timer, this.hand, this.glow].forEach((o) => o?.destroy()));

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
        if (Phaser.Math.Distance.Between(pt.x, pt.y, this.body.x, this.body.y) < 420) {
          wobble(this.scene, this.body, 3);
          app.audio.playSfx('boing', { volume: 0.5 });
        }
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
      const slot = this.slot();
      const tap = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 20;
      if (tap || Phaser.Math.Distance.Between(pan.x, pan.y, slot.x, slot.y) < 360) this.putIn();
      else {
        app.audio.playSfx('dropBack');
        this.scene.tweens.add({ targets: pan.container, x: b.waitAt.x, y: b.waitAt.y, duration: 450, ease: 'Sine.easeInOut', onComplete: () => pan.container.setDepth(100) });
      }
    });
    this.ctx.setHint((count) => {
      if (this.inOven) return;
      this.ctx.hand.showDrag({ x: b.waitAt.x, y: b.waitAt.y }, this.slot());
      if (b.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(b.voice.hint);
    });
  }

  private slot(): { x: number; y: number } {
    const b = this.recipe.bake;
    return { x: b.x + b.slot.x, y: b.y + b.slot.y };
  }

  private putIn(): void {
    if (!this.beginEnding()) return;
    this.inOven = true;
    const { scene, pan } = this;
    const b = this.recipe.bake;
    const slot = this.slot();
    pan.container.setDepth(210);
    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: pan.container,
      x: slot.x,
      y: slot.y,
      scale: b.slotScale,
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => this.bake(),
    });
  }

  private bake(): void {
    const { scene, pan } = this;
    const b = this.recipe.bake;
    const db = baseScale(this.door);
    scene.tweens.add({ targets: this.door, scaleY: db.y, duration: 380, ease: 'Back.easeOut' });
    app.audio.playSfx('clunk');
    squash(scene, this.body, 0.05);
    if (b.bakingVoice) scene.time.delayedCall(500, () => app.voice.say(b.bakingVoice!));
    const slot = this.slot();
    this.glow = scene.add
      .image(slot.x, slot.y, 'fx.dot')
      .setTint(b.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(7 / RENDER_SCALE, 4.2 / RENDER_SCALE)
      .setAlpha(0)
      .setDepth(220);
    scene.tweens.add({ targets: this.glow, alpha: { from: 0.2, to: 0.55 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this.hand, angle: 360, duration: b.durationMs, ease: 'Linear' });
    // The cupcakes rise and turn golden, one after another.
    pan.cupcakes.forEach((c, i) =>
      scene.tweens.add({ targets: c.bakedImage, alpha: 1, duration: b.durationMs * 0.5, delay: b.durationMs * (0.15 + i * 0.08) }),
    );
    const steam = scene.time.addEvent({
      delay: 380,
      loop: true,
      callback: () => {
        const top = { x: this.body.x, y: this.body.y - this.body.displayHeight / 2 };
        puff(scene, top.x + Phaser.Math.Between(-160, 160), top.y + 20, 0xffffff, 3);
      },
    });
    const tick = scene.time.addEvent({ delay: 500, loop: true, callback: () => app.audio.playSfx('tick') });
    scene.time.delayedCall(b.durationMs, () => {
      steam.remove();
      tick.remove();
      this.glow?.destroy();
      this.glow = undefined;
      app.audio.playSfx('ding');
      app.haptics.play('success');
      scene.tweens.add({ targets: this.door, scaleY: db.y * 0.12, duration: 350, ease: 'Back.easeIn' });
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
          scene.tweens.add({ targets: [this.body, this.door, this.timer, this.hand], alpha: 0, duration: 400 });
          scene.time.delayedCall(700, () => this.finish());
        },
      });
    });
  }
}
