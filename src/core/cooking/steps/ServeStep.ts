import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { setBaseScale } from '../../art';
import { RENDER_SCALE } from '../../layout';
import { BearTable, Feeder } from '../../ui/ServeTable';
import type { ServeStepConfig } from '../types';
import { Step } from './Step';

/**
 * SERVE: the slices wait on the table; give Bear one (drag it to his plate, or
 * just tap it) and he chomps it up and cheers. The child can keep feeding him the
 * other slices even after the sticker appears.
 */
export class ServeStep extends Step<ServeStepConfig> {
  private fed = 0;

  start(): void {
    const { scene, cfg } = this;
    this.ctx.setBoardVisible(false);
    const table = new BearTable(scene, { customer: cfg.customer, tableY: cfg.tableY, backdrop: cfg.backdrop, plate: cfg.plate });
    table.plate.setDepth(120);

    // The cut food moves over to wait. (Nothing cut? The whole dish is served as one piece.)
    const d = this.dish;
    let slices = this.ctx.shared.slices ?? [];
    if (!slices.length) {
      d.flatten('cooking.final');
      const whole = scene.add.container(d.x, d.y, [scene.add.image(0, 0, 'cooking.final').setScale(1 / RENDER_SCALE)]).setDepth(110);
      setBaseScale(whole, 1);
      d.setVisible(false);
      slices = [whole];
    }
    const half = d.radius * cfg.foodScale * (this.ctx.shared.slices?.length ? 0.5 : 1);
    const homes = new Map<Phaser.GameObjects.Container, { x: number; y: number }>();
    for (const s of slices) {
      const home = { x: cfg.foodAt.x + (s.x - d.x) * cfg.foodScale, y: cfg.foodAt.y + (s.y - d.y) * cfg.foodScale };
      homes.set(s, home);
      scene.tweens.add({ targets: s, ...home, scale: cfg.foodScale, duration: 700, ease: 'Back.easeInOut', onComplete: () => setBaseScale(s, cfg.foodScale) });
    }
    if (cfg.voice.intro) scene.time.delayedCall(500, () => app.voice.say(cfg.voice.intro!, { interrupt: false }));

    const feeder = new Feeder(scene, table, [...slices], homes, { x: cfg.plate.x, y: cfg.plate.y - 20 }, (food) =>
      table.eat(scene, food, cfg.chomps, half, () =>
        table.celebrate(scene, cfg.yumVoice, () => {
          feeder.busy = false;
          if (++this.fed === 1) this.finish();
        }),
      ),
    );
    feeder.listen((e, fn) => this.onInput(e, fn), (p) => this.stagePoint(p), () => this.ctx.hand.hide());

    this.ctx.setHint((count) => {
      const s = feeder.next;
      if (!s || feeder.busy) return;
      this.ctx.hand.showDrag({ x: s.x, y: s.y }, { x: cfg.plate.x, y: cfg.plate.y });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }
}
