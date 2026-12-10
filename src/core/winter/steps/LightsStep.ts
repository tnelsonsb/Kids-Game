import Phaser from 'phaser';
import { app } from '../../../app/context';
import { stretch } from '../../fx/juice';
import { sparkleBurst, trailSparkle } from '../../fx/particles';
import { doneButton } from '../../ui/DoneButton';
import type { LightsStepConfig, Point } from '../types';
import { WinterStep } from './WinterStep';

/** A new light every this far along the finger (stage px). */
const GAP = 52;

/**
 * STRING THE LIGHTS: draw across the tree and a string of lights follows the finger (only
 * where the branches are: off the tree, the string waits). Each light pops on with a note.
 * The green check shows after `enough`; at `most` it's done by itself.
 */
export class LightsStep extends WinterStep<LightsStepConfig> {
  private last?: Point;
  private run = 0;
  /** The last light of this stroke (the wire joins the next one to it), in tree units. */
  private prev?: Point;
  private count = 0;
  private button?: Phaser.GameObjects.Image;
  private lastTrail = 0;

  start(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      this.ctx.hand.hide();
      const pt = this.stagePoint(p);
      this.last = pt;
      this.run = GAP; // (a light right where the finger lands)
      this.prev = undefined;
      this.along(pt);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || !p.isDown || !this.last) return;
      const pt = this.stagePoint(p);
      const d = Phaser.Math.Distance.BetweenPoints(this.last, pt);
      if (d < 4) return;
      // Walk along the finger's path, a light every GAP.
      const steps = Math.ceil(d / 8);
      for (let i = 1; i <= steps; i++) {
        const q = { x: this.last.x + ((pt.x - this.last.x) * i) / steps, y: this.last.y + ((pt.y - this.last.y) * i) / steps };
        this.run += d / steps;
        this.along(q);
      }
      this.last = pt;
      if (scene.time.now - this.lastTrail > 80) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, pt.x, pt.y);
      }
    });
    this.onInput('pointerup', () => {
      this.last = undefined;
      this.prev = undefined;
    });
    this.ctx.setHint((count) => {
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say('common.doneHint');
        return;
      }
      const y = Phaser.Math.Linear(tree.topY, tree.bottomY, 0.3 + Math.random() * 0.5);
      const w = tree.halfWidthAt(y) * 0.85;
      this.ctx.hand.showDrag(tree.toWorld(-w, y - 20), tree.toWorld(w, y + 30));
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  /** At a point on the finger's path: maybe a light (if far enough, and on the tree). */
  private along(pt: Point): void {
    const tree = this.winter.tree;
    if (this.run < GAP || this.count >= this.cfg.most) return;
    if (!tree.hits(pt.x, pt.y)) {
      this.prev = undefined; // (off the tree the string breaks)
      return;
    }
    this.run = 0;
    const l = tree.toLocal(pt.x, pt.y);
    if (this.prev) {
      const w = tree.wire;
      const k = 1 / Math.abs(tree.container.scaleX);
      w.lineStyle(5 * k, 0x2b4a2b, 1);
      // (A little droop between the two lights.)
      const mx = (this.prev.x + l.x) / 2;
      const my = (this.prev.y + l.y) / 2 + 14 * k;
      w.beginPath();
      w.moveTo(this.prev.x, this.prev.y);
      for (let t = 0.25; t <= 1.001; t += 0.25) {
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        const c = t * t;
        w.lineTo(a * this.prev.x + b * mx + c * l.x, a * this.prev.y + b * my + c * l.y);
      }
      w.strokePath();
    }
    this.prev = l;
    tree.lights.add(l.x, l.y, Phaser.Math.Between(-12, 12));
    this.count++;
    app.audio.playSfx('note', { pitch: Math.pow(2, ((this.count - 1) % 13) / 12), volume: 0.6 });
    app.haptics.play('light');
    if (this.count === this.cfg.enough) this.button = doneButton(this.scene, () => this.done());
    if (this.count >= this.cfg.most) this.scene.time.delayedCall(600, () => this.done());
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    this.ctx.hand.hide();
    if (this.button) {
      this.button.disableInteractive();
      scene.tweens.killTweensOf(this.button);
      scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn', onComplete: () => this.button?.destroy() });
    }
    tree.lights.setBright(2, 400);
    scene.time.delayedCall(900, () => tree.lights.setBright(1, 600));
    app.audio.playSfx('sparkle');
    app.audio.playSfx('jingle');
    app.haptics.play('success');
    stretch(scene, tree.container, 0.05);
    sparkleBurst(scene, tree.middle.x, tree.middle.y, 22);
    app.voice.say(cfg.voice.done);
    this.winter.cheerBear();
    scene.time.delayedCall(1800, () => this.finish());
  }
}
