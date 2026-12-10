import Phaser from 'phaser';
import { app } from '../../../app/context';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import type { BigTreeStepConfig } from '../types';
import { addGlow } from '../Lights';
import { WinterStep } from './WinterStep';

/** Lights in a row: about this far apart (in the tree's own units, before its size). */
const GAP = 70;

/**
 * THE BIG TREE in the middle of the street: tap it, and a row of lights wraps around it
 * (from the bottom up), with a run of notes. Every row on: the star pops on top and
 * shines.
 */
export class BigTreeStep extends WinterStep<BigTreeStepConfig> {
  private rows = 0;
  private busy = false;

  start(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    popIn(scene, tree.container, 200);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || this.busy) return;
      const pt = this.stagePoint(p);
      if (tree.hits(pt.x, pt.y, 90)) this.addRow();
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showTap(tree.middle.x, tree.middle.y);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private addRow(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    this.ctx.hand.hide();
    this.busy = true;
    this.rows++;
    squash(scene, tree.container, 0.05);
    app.haptics.play('light');
    // Rows from the bottom up; each a gentle swag across the tree.
    const t = 1 - (this.rows - 0.5) / cfg.rows;
    const y = Phaser.Math.Linear(tree.topY, tree.bottomY, 0.12 + t * 0.86);
    const half = tree.halfWidthAt(y) * 0.9;
    const n = Math.max(2, Math.round((half * 2) / GAP));
    const color = tree.lights.nextColor;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = -half + u * half * 2;
      const sag = Math.sin(u * Math.PI) * 26;
      scene.time.delayedCall(i * 55, () => {
        tree.lights.add(x, y + sag, Phaser.Math.Between(-10, 10), i % 2 ? tree.lights.nextColor : color);
        app.audio.playSfx('note', { pitch: Math.pow(2, ((i + this.rows * 2) % 13) / 12), volume: 0.5 });
      });
    }
    scene.time.delayedCall(n * 55 + 200, () => {
      this.busy = false;
      if (this.rows >= cfg.rows) this.star();
    });
  }

  /** The star on top: it pops on and shines. */
  private star(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const s = tree.stick(cfg.star, 0, tree.topY - 6, 1 / Math.abs(tree.container.scaleX));
    popIn(scene, s, 0, 500);
    const glow = addGlow(scene, 0, tree.topY, 360 / Math.abs(tree.container.scaleX), 0xffe066).setAlpha(0);
    tree.container.addAt(glow, tree.container.getIndex(s));
    scene.tweens.add({ targets: glow, alpha: 0.75, duration: 700 });
    scene.tweens.add({ targets: glow, scale: glow.scaleX * 1.25, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    sparkleBurst(scene, tree.top.x, tree.top.y, 22);
    confettiBurst(scene, tree.top.x, tree.top.y, 40);
    app.audio.playSfx('sparkle');
    app.audio.playSfx('jingle');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    this.winter.cheerBear();
    scene.time.delayedCall(2600, () => this.finish());
  }
}
