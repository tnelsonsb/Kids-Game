import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import type { Animal } from '../Animal';
import type { HatchStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** Depths: nest back, eggs and chicks, the hen sitting, nest front. */
const D = { back: 55, egg: 56, hen: 57, front: 58 };
/** Chicks are a bit bigger than their picture (easier to see, easier to tap). */
const CHICK_SIZE = 1.3;

interface NestEgg {
  egg: Phaser.GameObjects.Image;
  crack?: Phaser.GameObjects.Image;
  taps: number;
  hatched: boolean;
  chick?: Phaser.GameObjects.Image;
}

/**
 * HATCH: the hen walks out of the barn and sits on her nest. She hops off: eggs! Each tap
 * on an egg makes it wobble and crack a bit more; on the last tap the top of the shell
 * pops off and a chick comes out (peep!), then hops over to its mommy. Tapping a chick
 * makes it peep again. Every chick out = done.
 */
export class HatchStep extends FarmStep<HatchStepConfig> {
  private hen!: Animal;
  private eggs: NestEgg[] = [];
  private chicks: Phaser.GameObjects.Image[] = [];
  private busy = true;
  private back!: Phaser.GameObjects.Image;
  private front!: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const f = this.farm.recipe.farm;
    const at = cfg.nest.at;
    this.back = addArt(scene, at.x, at.y - 20, cfg.nest.back).setDepth(D.back);
    this.front = addArt(scene, at.x, at.y + 10, cfg.nest.front).setDepth(D.front);
    popIn(scene, this.back);
    popIn(scene, this.front);
    // The eggs are in the nest (hidden under the hen at first).
    cfg.eggs.forEach((color, i) => {
      const x = at.x + (i - (cfg.eggs.length - 1) / 2) * 76;
      const egg = addArt(scene, x, at.y - 34, cfg.art.egg).setTint(color).setDepth(D.egg).setVisible(false);
      this.eggs.push({ egg, taps: 0, hatched: false });
    });
    this.onCleanup(() => {
      this.back.destroy();
      this.front.destroy();
    });
    app.voice.say(cfg.voice.intro);

    // The hen comes out and sits on the nest, then hops off to show her eggs.
    this.hen = this.farm.animal('chicken');
    setBaseScale(this.hen.container, 1);
    this.hen.comeOut(f.barnDoor, at.x, at.y + 20, 1500, () => {
      this.hen.container.setDepth(D.hen);
      this.hen.speak();
      scene.time.delayedCall(1100, () => {
        this.eggs.forEach((e) => {
          e.egg.setVisible(true);
          popIn(scene, e.egg);
        });
        this.hen.container.setDepth(60);
        this.hen.hop(60);
        this.hen.walkTo(at.x + 300, at.y + 40, 700, () => {
          this.hen.speak();
          this.busy = false;
        });
        app.audio.playSfx('boing');
        sparkleBurst(scene, at.x, at.y - 40, 14);
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      // A chick: it peeps.
      const chick = this.chicks.find((c) => c.getBounds().contains(pt.x, pt.y));
      if (chick) return this.peep(chick, 30);
      // The hen: she clucks.
      if (this.hen.hits(pt.x, pt.y, 10)) {
        this.hen.speak();
        this.hen.hop(24);
        return;
      }
      // The nearest egg still to hatch (anywhere near the nest counts).
      let best: NestEgg | undefined;
      let bestD = 150;
      for (const e of this.eggs) {
        if (e.hatched) continue;
        const d = Phaser.Math.Distance.Between(pt.x, pt.y, e.egg.x, e.egg.y);
        if (d < bestD) {
          best = e;
          bestD = d;
        }
      }
      if (!best) return;
      this.ctx.hand.hide();
      this.tap(best);
    });

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const e = this.eggs.find((x) => !x.hatched);
      if (!e) return;
      this.ctx.hand.showTap(e.egg.x, e.egg.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private tap(e: NestEgg): void {
    const { scene, cfg } = this;
    e.taps++;
    wobble(scene, e.egg, 14);
    squash(scene, e.egg, 0.1);
    app.haptics.play('light');
    if (e.taps < cfg.taps) {
      // A crack (bigger each time).
      const key = cfg.art.cracks[Math.min(e.taps, cfg.art.cracks.length) - 1];
      e.crack?.destroy();
      e.crack = addArt(scene, e.egg.x, e.egg.y, key).setDepth(D.egg + 0.01);
      e.crack.setAngle(e.egg.angle);
      app.audio.playSfx('tick', { pitch: 0.9 + e.taps * 0.15 });
      if (e.taps === 1) app.voice.say(cfg.voice.crack);
      return;
    }
    this.hatch(e);
  }

  private hatch(e: NestEgg): void {
    const { scene, cfg } = this;
    e.hatched = true;
    const { x, y } = e.egg;
    const color = e.egg.tintTopLeft;
    e.crack?.destroy();
    e.egg.setVisible(false);
    // The shell's two halves: the bottom stays in the nest, the top pops off.
    const bottom = addArt(scene, x, y, cfg.art.shellBottom).setTint(color).setDepth(D.egg + 0.02);
    const top = addArt(scene, x, y, cfg.art.shellTop).setTint(color).setDepth(D.egg + 0.03);
    scene.tweens.add({ targets: top, y: y - 140, x: x + 40, angle: 160, alpha: 0, duration: 700, ease: 'Quad.easeOut', onComplete: () => top.destroy() });
    // The chick rises out of the bottom half.
    const chick = addArt(scene, x, y + 10, cfg.art.chick).setOrigin(0.5, 1).setDepth(D.egg + 0.015);
    setBaseScale(chick, chick.scaleX * CHICK_SIZE);
    const b = baseScale(chick);
    chick.setScale(b.x * 0.4);
    scene.tweens.add({ targets: chick, y: y - 6, scaleX: b.x, scaleY: b.y, duration: 450, ease: 'Back.easeOut' });
    sparkleBurst(scene, x, y - 30, 16, [0xffffff, 0xffe066, 0xfff3b0]);
    app.audio.playSfx('pop');
    app.audio.playSfx('sparkle', { volume: 0.6 });
    app.haptics.play('medium');
    e.chick = chick;
    this.chicks.push(chick);
    scene.time.delayedCall(450, () => this.peep(chick, 0));
    // Then it hops out of its shell and lines up in front of the hen.
    const n = this.chicks.length;
    scene.time.delayedCall(1500, () => {
      scene.tweens.add({ targets: bottom, alpha: 0, duration: 400, onComplete: () => bottom.destroy() });
      const hx = this.hen.container.x - 170 + n * 95;
      const hy = this.hen.container.y + 95;
      chick.setDepth(61 + n * 0.1);
      scene.tweens.add({ targets: chick, x: hx, duration: 700, ease: 'Sine.easeInOut' });
      scene.tweens.add({ targets: chick, y: { from: chick.y, to: Math.min(chick.y, hy) - 80 }, duration: 350, yoyo: true, ease: 'Sine.easeOut', onComplete: () => chick.setY(hy) });
      this.hen.speak();
      if (this.eggs.every((x) => x.hatched)) scene.time.delayedCall(900, () => this.done());
    });
  }

  /** A chick says peep (beak open for a moment) with a little hop. */
  private peep(chick: Phaser.GameObjects.Image, hop: number): void {
    const { scene, cfg } = this;
    chick.setTexture(cfg.art.peep);
    app.voice.say(cfg.voice.peep);
    app.haptics.play('light');
    if (hop) scene.tweens.add({ targets: chick, y: chick.y - hop, duration: 140, yoyo: true, ease: 'Sine.easeOut' });
    scene.time.delayedCall(500, () => chick.active && chick.setTexture(cfg.art.chick));
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    this.hen.hop(50);
    this.hen.hearts(5);
    this.chicks.forEach((c, i) => scene.time.delayedCall(i * 150, () => scene.tweens.add({ targets: c, y: c.y - 40, duration: 160, yoyo: true, repeat: 1 })));
    sparkleBurst(scene, this.hen.facePoint().x, this.hen.facePoint().y, 20);
    confettiBurst(scene, this.cfg.nest.at.x, 400);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(3200, () => this.finish());
  }
}
