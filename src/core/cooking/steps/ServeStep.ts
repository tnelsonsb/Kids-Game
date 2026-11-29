import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { bob, popIn, stretch } from '../../fx/juice';
import { confettiBurst, crumbs, sparkleBurst, trailSparkle } from '../../fx/particles';
import type { ServeStepConfig } from '../types';
import { Step } from './Step';

/**
 * SERVE: drag a slice to the hungry animal's plate. It chomps it up
 * (chomp, chomp, chomp!), smiles and cheers. The child can keep feeding the
 * other slices even after the reward appears.
 */
export class ServeStep extends Step<ServeStepConfig> {
  private customer!: Phaser.GameObjects.Container;
  private head!: Phaser.GameObjects.Container;
  private eyes!: Phaser.GameObjects.Image;
  private mouth!: Phaser.GameObjects.Image;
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

    // Blink every few seconds, forever.
    const blink = scene.time.addEvent({
      delay: 3200,
      loop: true,
      callback: () => {
        if (this.eating) return;
        this.eyes.setTexture(cfg.customer.eyesClosed);
        scene.time.delayedCall(140, () => this.eyes.setTexture(cfg.customer.eyesOpen));
      },
    });
    this.onCleanup(() => blink.remove());
  }

  private buildCustomer(): void {
    const { scene, cfg } = this;
    const c = cfg.customer;
    const body = addArt(scene, 0, 0, c.body);
    const head = addArt(scene, 0, 0, c.head);
    this.eyes = addArt(scene, c.eyesAt.x, c.eyesAt.y, c.eyesOpen);
    this.mouth = addArt(scene, c.mouthAt.x, c.mouthAt.y, c.mouthClosed);
    this.head = scene.add.container(c.headAt.x, c.headAt.y, [head, this.eyes, this.mouth]);
    setBaseScale(this.head, 1);
    this.customer = scene.add.container(c.x, c.y, [body, this.head]).setDepth(90);
    setBaseScale(this.customer, 1);
    popIn(scene, this.customer, 0, 600);
    scene.time.delayedCall(700, () => bob(scene, this.head, 6, 1100));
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
    this.mouth.setTexture(this.cfg.customer.mouthOpen); // "ooh, for me?"
    app.audio.playSfx('pickup');
    this.ctx.hand.hide();
  }

  private release(): void {
    const s = this.held;
    if (!s) return;
    this.held = undefined;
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
      this.mouth.setTexture(cfg.customer.mouthClosed);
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
    const c = cfg.customer;
    const chompGap = 520;
    for (let i = 0; i < cfg.chomps; i++) {
      scene.time.delayedCall(250 + i * chompGap, () => {
        this.mouth.setTexture(c.mouthOpen);
        scene.tweens.add({ targets: this.head, angle: 8, duration: 120, yoyo: true });
        scene.time.delayedCall(180, () => {
          this.mouth.setTexture(c.mouthClosed);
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
    const c = cfg.customer;
    this.eyes.setTexture(c.eyesClosed);
    this.mouth.setTexture(c.mouthHappy);
    stretch(scene, this.customer, 0.15, 600);
    app.audio.playSfx('yum');
    scene.time.delayedCall(500, () => app.audio.playSfx('cheer'));
    app.haptics.play('success');
    confettiBurst(scene, this.customer.x, this.customer.y - 120, 60);
    sparkleBurst(scene, this.customer.x, this.customer.y - 160, 20);
    app.voice.say(cfg.yumVoice);
    this.fed++;
    scene.time.delayedCall(1800, () => {
      this.eyes.setTexture(c.eyesOpen);
      this.mouth.setTexture(c.mouthClosed);
      this.eating = false;
      if (this.fed === 1) this.finish();
    });
  }
}
