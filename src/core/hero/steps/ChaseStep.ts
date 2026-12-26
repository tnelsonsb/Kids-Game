import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { ChaseStepConfig } from '../types';
import { HeroStep } from './HeroStep';

const HOP = { ms: 760, high: 250 };
/** Closer than this to her middle, she is on it (stage px). */
const NEAR = 85;

/**
 * THE CHASE: she skates by herself, the moles stay just ahead and laugh. Tap = hop over the puddles and cones. A
 * hop that starts a bit early is simply longer, so it still gets there; and rolling through is fun as well.
 */
export class ChaseStep extends HeroStep<ChaseStepConfig> {
  private things: Array<{ o: Phaser.GameObjects.Image; soft: boolean; past: boolean }> = [];
  private lead = 0;

  start(): void {
    const { scene, cfg, lane } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    lane.hero.pose('skate');
    lane.target = cfg.speed;
    const { mole } = this.ctx.recipe.lane!;
    const ground = lane.at.roofY;
    lane.moles.forEach((m, i) => {
      m.container.setVisible(true).setPosition(VIEW_EDGE.right + 200 + i * 190, ground - 26 + i * 26).setDepth(90 + i).setScale(mole.scale);
      m.running = true;
    });
    cfg.things.forEach((t, i) => {
      const o = addArt(scene, 1900 + (i + 0.6) * cfg.gap, ground + 14, t.key).setOrigin(0.5, t.soft ? 0.5 : 0.95).setDepth(t.soft ? 58 : 95);
      this.things.push({ o, soft: t.soft, past: false });
      lane.onRoad.push(o);
    });

    let moleTalk = 0;
    const tick = (_t: number, delta: number) => {
      // The moles stay ahead: they come in from the right and keep just out of reach.
      this.lead = Math.min(1, this.lead + delta / 2200);
      const now = scene.time.now;
      const k = Phaser.Math.Easing.Sine.InOut(this.lead);
      lane.moles.forEach((m, i) => {
        if (this.isEnding) return;
        const spot = 1010 + i * 205 + 46 * Math.sin(now / 900 + i * 2);
        m.container.x = Phaser.Math.Linear(VIEW_EDGE.right + 200 + i * 190, spot, k);
      });
      if (now > moleTalk && this.lead >= 1) {
        moleTalk = now + 3200 + Math.random() * 2200;
        const m = Phaser.Utils.Array.GetRandom(lane.moles);
        m.laugh(1500);
        app.audio.playSfx('giggle', { pitch: 1.05 + Math.random() * 0.3, volume: 0.6 });
      }
      for (const t of this.things) {
        if (!t.past && t.o.x < lane.at.x + 30) {
          t.past = true;
          this.pass(t);
        }
      }
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onInput('pointerdown', () => this.tap());
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      lane.onRoad.length = 0;
      this.things.forEach((t) => t.o.destroy());
    });
    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      this.ctx.hand.showTap(lane.at.x + 60, lane.hero.container.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint, { interrupt: false });
    });
  }

  private tap(): void {
    if (this.isEnding) return;
    const { lane } = this;
    this.ctx.hand.hide();
    // Long enough to get over whatever is coming.
    const next = this.things.find((t) => !t.past);
    const far = next ? next.o.x - lane.at.x : 9999;
    const need = far > -NEAR && far < 640 ? ((far + 130) / Math.max(200, lane.speed)) * 1000 : 0;
    if (!lane.hop(Math.max(HOP.ms, need), HOP.high)) return;
    app.audio.playSfx('boing', { pitch: 1.2 });
    app.haptics.play('light');
  }

  /** She is over it, or in it. */
  private pass(t: { o: Phaser.GameObjects.Image; soft: boolean }): void {
    const { scene, cfg, lane } = this;
    const done = this.things.filter((q) => q.past).length;
    if (lane.up > 40) {
      sparkleBurst(scene, lane.at.x, lane.hero.container.y, 14);
      app.audio.playSfx('sparkle', { pitch: 1 + done * 0.05 });
      if (done % 2) app.voice.say(cfg.voice.hop, { interrupt: false });
    } else {
      lane.hero.land();
      app.haptics.play('medium');
      if (t.soft) {
        app.audio.playSfx('splash');
        for (const dx of [-60, 0, 60]) puff(scene, t.o.x + dx, t.o.y - 20, 0x9fe0ff, 8);
        scene.tweens.add({ targets: t.o, scaleX: t.o.scaleX * 1.2, scaleY: t.o.scaleY * 0.7, duration: 130, yoyo: true });
      } else {
        // The cone does a somersault and lands on its foot again.
        app.audio.playSfx('boing');
        const { y } = t.o;
        scene.tweens.add({ targets: t.o, y: y - 330, duration: 380, yoyo: true, ease: 'Quad.easeOut' });
        scene.tweens.add({ targets: t.o, angle: 360, duration: 760 });
      }
      app.voice.say(cfg.voice.splash, { interrupt: false });
    }
    if (done === 3) scene.time.delayedCall(900, () => !this.isEnding && app.voice.say(cfg.voice.moles, { interrupt: false }));
    if (done === this.things.length) scene.time.delayedCall(900, () => this.done());
  }

  /** The moles are gone, and she can't stop: way too far... and back again. */
  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, lane, cfg } = this;
    this.ctx.hand.hide();
    lane.moles.forEach((m, i) => {
      m.laugh(3000);
      scene.tweens.add({ targets: m.container, x: VIEW_EDGE.right + 300, duration: 1100, delay: i * 90, ease: 'Sine.easeIn', onComplete: () => m.container.setVisible(false) });
    });
    app.audio.playSfx('giggle', { pitch: 1.25 });
    const home = { ...lane.at };
    scene.time.delayedCall(900, () => {
      lane.target = 0;
      lane.hero.happy(true);
      app.audio.playSfx('whoosh', { pitch: 0.8 });
      lane.look({ ...home, x: 1180 }, 1100);
    });
    scene.time.delayedCall(2050, () => {
      lane.hero.pose('stand');
      lane.hero.land();
      app.audio.playSfx('boing', { pitch: 0.8 });
      app.voice.say(cfg.voice.done);
    });
    scene.time.delayedCall(3300, () => lane.look(home, 1100));
    scene.time.delayedCall(4500, () => {
      lane.hero.happy(false);
      this.finish();
    });
  }
}
