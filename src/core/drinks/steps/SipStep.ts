import { app } from '../../../app/context';
import { setBaseScale } from '../../art';
import { puff } from '../../fx/particles';
import { BearTable, Feeder } from '../../ui/ServeTable';
import { DrinkStep } from './DrinkStep';

/**
 * SERVE: give Bear the drink (drag it in front of him, or just tap it) and he sips
 * it through the straw: slurp, slurp... then cheers.
 */
export class SipStep extends DrinkStep {
  start(): void {
    const { scene } = this;
    const s = this.recipe.serve;
    const { glass } = this.ctx;
    const table = new BearTable(scene, { customer: s.customer, tableY: s.tableY, backdrop: s.backdrop, plate: { key: s.coaster, x: s.sipAt.x, y: s.sipAt.y + 130 * s.scale } });
    glass.container.setDepth(110);
    scene.tweens.add({ targets: glass.container, x: s.waitAt.x, y: s.waitAt.y, scale: s.scale, duration: 600, ease: 'Back.easeOut', onComplete: () => setBaseScale(glass.container, s.scale) });
    if (s.voice.intro) scene.time.delayedCall(500, () => app.voice.say(s.voice.intro!, { interrupt: false }));

    const feeder = new Feeder(scene, table, [glass.container], new Map([[glass.container, s.waitAt]]), s.sipAt, () => this.sip(table));
    feeder.listen((e, fn) => this.onInput(e, fn), (p) => this.stagePoint(p), () => this.ctx.hand.hide());
    this.ctx.setHint((count) => {
      if (feeder.busy) return;
      this.ctx.hand.showDrag({ x: glass.x, y: glass.y }, s.sipAt);
      if (s.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(s.voice.hint);
    });
  }

  /** Slurp, slurp: the drink goes down a bit with each sip. */
  private sip(table: BearTable): void {
    const { scene } = this;
    const s = this.recipe.serve;
    const { glass } = this.ctx;
    const bear = table.bear;
    glass.container.setDepth(110);
    const start = glass.level;
    for (let i = 0; i < s.sips; i++) {
      scene.time.delayedCall(400 + i * 650, () => {
        bear.mouthOpen();
        bear.nod();
        app.audio.playSfx('squish', { pitch: 0.55 + Math.random() * 0.15, volume: 0.8 });
        scene.tweens.add({ targets: glass, level: start * (1 - (i + 1) / s.sips), duration: 450 });
        puff(scene, glass.x, glass.y - 120, glass.color, 3);
        scene.time.delayedCall(300, () => bear.mouthClosed());
      });
    }
    scene.time.delayedCall(400 + s.sips * 650 + 200, () => table.celebrate(scene, s.yumVoice, () => this.finish()));
  }
}
