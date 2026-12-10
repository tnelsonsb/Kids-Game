import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { bob, popIn } from '../../fx/juice';
import { confettiBurst, sparkleBurst, trailSparkle } from '../../fx/particles';
import type { StarStepConfig } from '../types';
import { addGlow } from '../Lights';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** Let go this close to the top of the tree and the star snaps on (stage px). */
const MAGNET = 260;

/**
 * THE STAR ON TOP: the star bobs beside the tree. Drag it up to the top (or just tap it: it
 * flies there by itself). Then the lights go down in the room, every light on the tree
 * glows, the star shines, and presents pop up under the tree.
 */
export class StarStep extends WinterStep<StarStepConfig> {
  private star!: Phaser.GameObjects.Image;
  private held = false;
  private moved = 0;
  private lastTrail = 0;
  private bobber?: Phaser.Tweens.Tween;

  start(): void {
    const { scene, cfg } = this;
    this.star = addArt(scene, cfg.from.x, cfg.from.y, cfg.star).setDepth(DEPTH.bear + 20);
    setBaseScale(this.star, this.star.scaleX);
    popIn(scene, this.star, 200);
    scene.time.delayedCall(700, () => this.star.active && !this.held && (this.bobber = bob(scene, this.star, 14, 1200)));
    this.onCleanup(() => this.star.active && this.star.destroy());
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.star.x, this.star.y) > 150) return;
      this.held = true;
      this.moved = 0;
      this.bobber?.stop();
      this.ctx.hand.hide();
      app.audio.playSfx('pickup');
      const b = baseScale(this.star);
      scene.tweens.add({ targets: this.star, scale: b.x * 1.2, duration: 150 });
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.moved += Phaser.Math.Distance.Between(pt.x, pt.y, this.star.x, this.star.y);
      this.star.setPosition(pt.x, pt.y - 40);
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, pt.x, pt.y - 40);
      }
    });
    this.onInput('pointerup', () => {
      if (!this.held) return;
      this.held = false;
      const top = this.winter.tree.top;
      const near = Phaser.Math.Distance.Between(this.star.x, this.star.y, top.x, top.y) < MAGNET;
      // A tap (it hardly moved) or a drop near the top: it goes on. Otherwise back it floats.
      if (near || this.moved < 30) return this.placeStar();
      app.audio.playSfx('dropBack');
      scene.tweens.add({ targets: this.star, x: cfg.from.x, y: cfg.from.y, scale: baseScale(this.star).x, duration: 400, ease: 'Sine.easeOut' });
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showDrag({ x: this.star.x, y: this.star.y }, this.winter.tree.top, cfg.star);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private placeStar(): void {
    if (!this.beginEnding()) return;
    const { scene } = this;
    const tree = this.winter.tree;
    const top = tree.top;
    this.ctx.hand.hide();
    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: this.star,
      x: top.x,
      y: top.y - 10,
      scale: baseScale(this.star).x,
      angle: 360,
      duration: 600,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.star.destroy();
        // On the tree for good (it moves with it).
        const s = tree.stick(this.cfg.star, 0, tree.topY - 6, 1 / Math.abs(tree.container.scaleX));
        const glow = addGlow(scene, 0, tree.topY, 380 / Math.abs(tree.container.scaleX), 0xffe066).setAlpha(0);
        tree.container.addAt(glow, tree.container.getIndex(s));
        this.lightsUp(glow);
      },
    });
  }

  /** The big moment: the room goes dark and the tree shines. */
  private lightsUp(glow: Phaser.GameObjects.Image): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    app.audio.playSfx('sparkle');
    app.audio.playSfx('jingle');
    app.haptics.play('success');
    scene.time.delayedCall(300, () => {
      this.winter.setDark(true);
      scene.tweens.add({ targets: glow, alpha: 0.8, duration: 900 });
      scene.tweens.add({ targets: glow, scale: glow.scaleX * 1.25, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      sparkleBurst(scene, tree.top.x, tree.top.y, 26, [0xffffff, 0xffe066, 0xfff3b0]);
    });
    // Presents pop up under the tree, one by one.
    cfg.presents.forEach((p, i) =>
      scene.time.delayedCall(1300 + i * 350, () => {
        const img = addArt(scene, p.at.x, p.at.y, p.key).setOrigin(0.5, 1).setDepth(DEPTH.thing + 2);
        setBaseScale(img, img.scaleX);
        popIn(scene, img, 0, 500);
        app.audio.playSfx('pop', { pitch: 1 + i * 0.12 });
        sparkleBurst(scene, p.at.x, p.at.y - 60, 8);
      }),
    );
    scene.time.delayedCall(1300 + cfg.presents.length * 350 + 200, () => {
      confettiBurst(scene, tree.middle.x, tree.middle.y - 100, 60);
      app.audio.playSfx('cheer');
      app.voice.say(cfg.voice.done);
      this.winter.cheerBear();
      this.winter.bear.wave(1600);
    });
    scene.time.delayedCall(1300 + cfg.presents.length * 350 + 2600, () => this.finish());
  }
}
