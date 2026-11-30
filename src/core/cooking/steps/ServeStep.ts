import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { RENDER_SCALE } from '../../layout';
import { popIn, stretch } from '../../fx/juice';
import { confettiBurst, crumbs, sparkleBurst, trailSparkle } from '../../fx/particles';
import type { ServeStepConfig } from '../types';
import { PuppetBear } from '../../ui/PuppetBear';
import { addTableFront } from '../../ui/Backdrop';
import { Step } from './Step';

/**
 * SERVE: drag a slice to the hungry animal's plate. It chomps it up
 * (chomp, chomp, chomp!), smiles and cheers. The child can keep feeding the
 * other slices even after the reward appears.
 */
export class ServeStep extends Step<ServeStepConfig> {
  private customer!: Phaser.GameObjects.Container;
  private bear!: PuppetBear;
  private plate!: Phaser.GameObjects.Image;
  private slices: Phaser.GameObjects.Container[] = [];
  private homes = new Map<Phaser.GameObjects.Container, { x: number; y: number }>();
  private held?: Phaser.GameObjects.Container;
  private grabOffset = { x: 0, y: 0 };
  private eating = false;
  private fed = 0;
  private lastTrail = 0;

  start(): void {
    const { scene, cfg } = this;
    this.ctx.setBoardVisible(false);
    this.buildCustomer();
    this.plate = addArt(scene, cfg.plate.x, cfg.plate.y, cfg.plate.key).setDepth(120);
    popIn(scene, this.plate, 250);

    // The cut food moves over to wait.
    const d = this.dish;
    this.slices = this.ctx.shared.slices ?? [];
    // Nothing was cut (e.g. a cupcake): serve the whole thing as one piece.
    if (!this.slices.length) {
      const key = 'cooking.final';
      d.flatten(key);
      const whole = scene.add.container(d.x, d.y, [scene.add.image(0, 0, key).setScale(1 / RENDER_SCALE)]).setDepth(110);
      setBaseScale(whole, 1);
      d.setVisible(false);
      this.slices = [whole];
    }
    for (const s of this.slices) {
      const tx = cfg.foodAt.x + (s.x - d.x) * cfg.foodScale;
      const ty = cfg.foodAt.y + (s.y - d.y) * cfg.foodScale;
      this.homes.set(s, { x: tx, y: ty });
      scene.tweens.add({
        targets: s,
        x: tx,
        y: ty,
        scale: cfg.foodScale,
        duration: 700,
        ease: 'Back.easeInOut',
        onComplete: () => setBaseScale(s, cfg.foodScale),
      });
    }
    if (cfg.voice.intro) scene.time.delayedCall(500, () => app.voice.say(cfg.voice.intro!, { interrupt: false }));

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.press(pointer));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.held || !pointer.isDown) return;
      const p = this.stagePoint(pointer);
      this.held.setPosition(p.x + this.grabOffset.x, p.y + this.grabOffset.y);
      this.bear.watch(this.held.x, this.held.y);
      if (this.scene.time.now - this.lastTrail > 70) {
        this.lastTrail = this.scene.time.now;
        trailSparkle(this.scene, this.held.x, this.held.y);
      }
    });
    this.onInput('pointerup', () => this.release());

    this.ctx.setHint((count) => {
      const s = this.slices[0];
      if (!s || this.eating) return;
      this.ctx.hand.showDrag({ x: s.x, y: s.y }, { x: cfg.plate.x, y: cfg.plate.y });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  /** The hungry bear (a puppet: he watches the food, reaches for it, chomps, claps). */
  private buildCustomer(): void {
    const { scene, cfg } = this;
    this.bear = new PuppetBear(scene, cfg.customer.x, cfg.customer.y);
    this.customer = this.bear.container;
    this.customer.setDepth(90);
    popIn(scene, this.customer, 0, 600);
    // The table: the part of the backdrop below the table edge, drawn again in front of him.
    if (cfg.backdrop) addTableFront(scene, cfg.backdrop, cfg.tableY, 95);
    app.audio.playSfx('boing');
  }

  private press(pointer: Phaser.Input.Pointer): void {
    if (this.eating || this.held) return;
    const p = this.stagePoint(pointer);
    let best: Phaser.GameObjects.Container | undefined;
    let bestD = 170;
    for (const s of this.slices) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y);
      if (d < bestD) {
        best = s;
        bestD = d;
      }
    }
    if (!best) {
      // Tapping the customer: a giggle-wobble.
      if (Phaser.Math.Distance.Between(p.x, p.y, this.customer.x, this.customer.y) < 220) {
        stretch(this.scene, this.customer, 0.1);
        app.audio.playSfx('boing', { pitch: 1.3, volume: 0.6 });
      }
      return;
    }
    this.held = best;
    this.grabOffset = { x: best.x - p.x, y: best.y - p.y - 30 };
    this.scene.tweens.killTweensOf(best);
    const b = baseScale(best);
    best.setDepth(500);
    this.scene.tweens.add({ targets: best, scale: b.x * 1.15, duration: 140, ease: 'Back.easeOut' });
    this.bear.mouthOpen(); // "ooh, for me?"
    this.bear.reach(true);
    this.bear.watch(best.x, best.y);
    app.audio.playSfx('pickup');
    this.ctx.hand.hide();
  }

  private release(): void {
    const s = this.held;
    if (!s) return;
    this.held = undefined;
    this.bear.reach(false);
    this.bear.stopWatching();
    const { cfg } = this;
    const b = baseScale(s);
    if (Phaser.Math.Distance.Between(s.x, s.y, cfg.plate.x, cfg.plate.y) < 320) {
      this.slices = this.slices.filter((x) => x !== s);
      this.scene.tweens.add({
        targets: s,
        x: cfg.plate.x,
        y: cfg.plate.y - 20,
        scale: b.x,
        duration: 260,
        ease: 'Back.easeOut',
        onComplete: () => this.eat(s),
      });
      s.setDepth(130);
      app.audio.playSfx('pop');
    } else {
      this.bear.mouthClosed();
      const home = this.homes.get(s)!;
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({
        targets: s,
        x: home.x,
        y: home.y,
        scale: b.x,
        duration: 450,
        ease: 'Sine.easeInOut',
        onComplete: () => s.setDepth(110),
      });
    }
  }

  private eat(slice: Phaser.GameObjects.Container): void {
    const { scene, cfg } = this;
    this.eating = true;
    const chompGap = 520;
    for (let i = 0; i < cfg.chomps; i++) {
      scene.time.delayedCall(250 + i * chompGap, () => {
        this.bear.mouthOpen();
        this.bear.nod();
        scene.time.delayedCall(180, () => {
          this.bear.mouthClosed();
          app.audio.playSfx('chomp', { pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
          const left = 1 - (i + 1) / cfg.chomps;
          const b = baseScale(slice);
          scene.tweens.add({ targets: slice, scale: b.x * Math.max(0.05, left), duration: 120 });
          crumbs(scene, slice.x, slice.y - 10, 'chars.crumb', 5);
        });
      });
    }
    scene.time.delayedCall(250 + cfg.chomps * chompGap + 150, () => {
      slice.destroy();
      this.yum();
    });
  }

  private yum(): void {
    const { scene, cfg } = this;
    this.bear.happy();
    stretch(scene, this.customer, 0.15, 600);
    app.audio.playSfx('yum');
    scene.time.delayedCall(500, () => app.audio.playSfx('cheer'));
    app.haptics.play('success');
    confettiBurst(scene, this.customer.x, this.customer.y - 120, 60);
    sparkleBurst(scene, this.customer.x, this.customer.y - 160, 20);
    app.voice.say(cfg.yumVoice);
    this.fed++;
    scene.time.delayedCall(1800, () => {
      this.bear.normal();
      this.eating = false;
      if (this.fed === 1) this.finish();
    });
  }
}
