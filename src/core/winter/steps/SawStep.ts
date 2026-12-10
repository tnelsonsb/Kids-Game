import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import type { SawStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** How far either side of the trunk the saw can go (stage px); a tap counts as this much rubbing. */
const REACH = 170;
const TAP = 140;
/** Where the saw's middle sits, right of the trunk (stage px). */
const SAW_X = 150;

/**
 * SAW THE TREE: the saw waits by the trunk. Rub back and forth (anywhere): the saw follows
 * the finger left and right, sawdust flies and the tree shivers. After enough sawing it
 * tips over, gently, into the soft snow (a big puff). Taps saw too.
 */
export class SawStep extends WinterStep<SawStepConfig> {
  private saw!: Phaser.GameObjects.Image;
  private sawn = 0;
  private lastX?: number;
  private lastSound = 0;
  private lastDust = 0;

  start(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const base = { x: tree.container.x, y: tree.container.y };
    // (Blade to the left, handle to the right: the blade reaches the trunk from the side.)
    this.saw = addArt(scene, base.x + SAW_X, base.y - 34, cfg.saw).setFlipX(true).setDepth(DEPTH.thing + 5);
    setBaseScale(this.saw, this.saw.scaleX);
    popIn(scene, this.saw, 200);
    this.onCleanup(() => this.saw.destroy());
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      this.ctx.hand.hide();
      this.lastX = this.stagePoint(p).x;
      this.rub(TAP * 0.3);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || !p.isDown || this.lastX === undefined) return;
      const x = this.stagePoint(p).x;
      const dx = x - this.lastX;
      this.lastX = x;
      this.saw.x = Phaser.Math.Clamp(this.saw.x + dx, base.x + SAW_X - REACH / 2, base.x + SAW_X + REACH / 2);
      this.rub(Math.abs(dx));
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      // A quick tap (no rubbing) still saws a bit: the saw zips across by itself.
      if (!this.isEnding && p.getDistance() < 20) {
        this.rub(TAP);
        scene.tweens.add({ targets: this.saw, x: this.saw.x > base.x + SAW_X ? base.x + SAW_X - 70 : base.x + SAW_X + 70, duration: 180, ease: 'Sine.easeInOut' });
      }
      this.lastX = undefined;
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showDrag({ x: base.x - 60, y: base.y - 30 }, { x: base.x + 220, y: base.y - 30 });
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private rub(d: number): void {
    const { scene } = this;
    const tree = this.winter.tree;
    this.sawn += d;
    const now = scene.time.now;
    if (now - this.lastSound > 150) {
      this.lastSound = now;
      app.audio.playSfx('saw', { pitch: 0.9 + Math.random() * 0.25 });
      app.haptics.play('light');
      // The tree shivers a little.
      scene.tweens.add({ targets: tree.container, angle: { from: -1.5, to: 1.5 }, duration: 70, yoyo: true, onComplete: () => tree.container.setAngle(0) });
    }
    if (now - this.lastDust > 120) {
      this.lastDust = now;
      puff(scene, tree.container.x, tree.container.y - 40, 0xe0b07a, 5);
    }
    if (this.sawn >= this.cfg.rubDistance) this.fall();
  }

  /** Timber! (Gently.) The tree tips over into the snow and a stump is left. */
  private fall(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const base = { x: tree.container.x, y: tree.container.y };
    this.ctx.hand.hide();
    scene.tweens.add({ targets: this.saw, x: base.x + 500, y: base.y - 300, angle: 40, alpha: 0, duration: 500, ease: 'Quad.easeIn' });
    const stump = addArt(scene, base.x, base.y + 6, cfg.stump).setOrigin(0.5, 1).setDepth(DEPTH.thing - 1);
    this.onCleanup(() => stump.destroy());
    app.audio.playSfx('whoosh');
    // It leans, then falls over to the right, bouncing softly in the snow.
    scene.tweens.add({
      targets: tree.container,
      angle: 82,
      // (Lying on its side, the branches rest on the snow: up a bit, and off the stump.)
      x: base.x + 90,
      y: base.y - 150,
      duration: 1300,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        const tip = tree.toWorld(0, tree.topY * 0.6);
        puff(scene, tip.x, tip.y + 20, 0xffffff, 24);
        sparkleBurst(scene, tip.x, tip.y, 12);
        app.audio.playSfx('thud');
        app.audio.playSfx('crunch', { pitch: 0.8 });
        app.haptics.play('success');
        app.voice.say(cfg.voice.done);
        this.winter.cheerBear();
        scene.time.delayedCall(1800, () => this.finish());
      },
    });
  }
}
