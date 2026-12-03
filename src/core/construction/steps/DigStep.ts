import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import type { DigStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/** Every this much scraping, a bucketful of dirt flies onto the pile. */
const CLOD_EVERY = 140;
/** A plain tap on the mound still digs a little. */
const TAP_DIG = 70;

/**
 * DIG: the excavator's bucket follows the finger. Scraping it over the mound digs
 * the dirt away (the mound gets smaller in a few pictures, ending as a neat pit),
 * and clumps of dirt fly onto the pile beside it, which grows. The finger can be
 * anywhere: the bucket simply reaches as far as it can. Even tapping the mound digs.
 */
export class DigStep extends ConstructionStep<DigStepConfig> {
  private digging = false;
  private travelled = 0;
  private sinceClod = 0;
  private stage = 0;
  private last?: { x: number; y: number };
  private lastSound = 0;

  start(): void {
    const { cfg } = this;
    const ex = this.site.getExcavator();
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    this.site.plot.setTexture(cfg.stages[0]);

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      this.digging = true;
      this.last = pt;
      this.ctx.hand.hide();
      ex.reachTo(pt);
      app.audio.playSfx('rumble', { volume: 0.5 });
      if (this.onMound(pt)) this.dig(TAP_DIG, pt);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.digging || !p.isDown || this.isEnding) return;
      const pt = this.stagePoint(p);
      ex.reachTo(pt);
      const d = this.last ? Phaser.Math.Distance.Between(pt.x, pt.y, this.last.x, this.last.y) : 0;
      this.last = pt;
      // What counts is where the BUCKET is (it may not reach all the way to the finger).
      if (this.onMound(ex.scoop)) this.dig(Math.min(d, 80), ex.scoop);
    });
    this.onInput('pointerup', () => {
      this.digging = false;
      this.last = undefined;
    });

    this.ctx.setHint((count) => {
      const m = this.moundMiddle;
      this.ctx.hand.showDrag({ x: m.x - 180, y: m.y }, { x: m.x + 160, y: m.y + 20 });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
    this.onCleanup(() => ex.goRest());
  }

  /** The middle of the mound (where to dig). */
  private get moundMiddle(): { x: number; y: number } {
    const p = this.ctx.recipe.site.plot;
    return { x: p.x, y: p.y + this.cfg.area.dy };
  }

  /** Generous: anywhere over the mound (or just above it) counts. */
  private onMound(pt: { x: number; y: number }): boolean {
    const m = this.moundMiddle;
    const dx = (pt.x - m.x) / this.cfg.area.rx;
    const dy = (pt.y - m.y) / this.cfg.area.ry;
    return dx * dx + dy * dy <= 1;
  }

  private dig(d: number, at: { x: number; y: number }): void {
    const { scene, cfg } = this;
    const ex = this.site.getExcavator();
    this.travelled += d;
    this.sinceClod += d;
    const now = scene.time.now;
    if (now - this.lastSound > 230 && d > 2) {
      this.lastSound = now;
      app.audio.playSfx('scrape', { pitch: 0.85 + Math.random() * 0.3, volume: 0.6 });
      puff(scene, at.x, at.y + 30, 0xc9935a, 3);
      ex.wiggle();
      app.haptics.play('light');
    }
    if (this.sinceClod >= CLOD_EVERY) {
      this.sinceClod = 0;
      this.flingClod(at);
    }
    const progress = Math.min(1, this.travelled / cfg.rubDistance);
    // The mound pictures, then the pit at the very end.
    const stage = Math.min(cfg.stages.length - 2, Math.floor(progress * (cfg.stages.length - 1)));
    if (stage !== this.stage) {
      this.stage = stage;
      this.site.plot.setTexture(cfg.stages[stage]);
      squash(scene, this.site.plot, 0.1);
      puff(scene, this.moundMiddle.x, this.moundMiddle.y, 0xc9935a, 10);
      app.audio.playSfx('thud');
    }
    if (progress >= 1) this.done();
  }

  /** A clump of dirt arcs from the bucket onto the pile, which grows a little. */
  private flingClod(from: { x: number; y: number }): void {
    const { scene, cfg } = this;
    const to = this.ctx.recipe.site.pile;
    const clod = addArt(scene, from.x, from.y, 'construction.clod').setDepth(120);
    const t = { v: 0 };
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: 520,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        clod.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * 160);
        clod.angle += 9;
      },
      onComplete: () => {
        clod.destroy();
        const progress = Math.min(1, this.travelled / cfg.rubDistance);
        const i = Math.min(cfg.pileStages.length - 1, Math.floor(progress * cfg.pileStages.length));
        const pile = this.site.setPile(cfg.pileStages[i]);
        squash(scene, pile, 0.12);
        puff(scene, to.x, to.y + 30, 0xc9935a, 4);
        app.audio.playSfx('thud', { pitch: 1.2, volume: 0.6 });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.digging = false;
    this.ctx.hand.hide();
    this.site.plot.setTexture(cfg.stages[cfg.stages.length - 1]);
    this.site.setPile(cfg.pileStages[cfg.pileStages.length - 1]);
    stretch(scene, this.site.plot, 0.12);
    sparkleBurst(scene, this.moundMiddle.x, this.moundMiddle.y, 24);
    puff(scene, this.moundMiddle.x, this.moundMiddle.y, 0xc9935a, 14);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.site.bear.happy();
    this.site.getExcavator().goRest();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    scene.time.delayedCall(1800, () => this.finish());
  }
}
