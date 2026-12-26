import { app } from '../../../app/context';
import type { SwingStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/**
 * SWING: tap anywhere, and the rope carries him over to the next roof. Holding makes him fly higher (a plain
 * tap is always enough). `along` = stars to fly through, or teddies on balloons to bring down.
 */
export class SwingStep extends HeroStep<SwingStepConfig> {
  start(): void {
    const { roofs, cfg } = this;
    const v = cfg.voice;
    const last = roofs.at + cfg.swings;
    // (Not too much talking at once: these wait until the last words are over.)
    const say = (id?: string) => id && app.voice.say(id, { interrupt: false });
    app.voice.say(v.intro, { interrupt: false });
    roofs.hang(cfg.along, cfg.swings);
    roofs.ready = true;
    let bounced = false;
    roofs.on = {
      fly: (n) => {
        bounced = false;
        if (n % 2 === 0) say(v.wheee);
        if (n + 1 >= last) roofs.ready = false; // (the last one: no more taps count)
      },
      boing: () => {
        bounced = true;
        say(v.boing);
      },
      high: () => say(v.high),
      teddy: () => v.got && app.voice.say(v.got),
      land: (n) => {
        this.ctx.hand.hide();
        if (n >= last) this.done();
        else if (!bounced && n % 2 === 0) say(v.land);
      },
    };
    this.onInput('pointerdown', () => {
      this.ctx.hand.hide();
      roofs.press();
    });
    this.onInput('pointerup', () => roofs.release());
    this.onInput('pointerupoutside', () => roofs.release());
    this.onCleanup(() => {
      roofs.release();
      roofs.ready = false;
      roofs.on = {};
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !roofs.waiting) return;
      const h = roofs.nextHook;
      this.ctx.hand.showTap(h.x, h.y + 40);
      if (count === 1 || count % 2 === 0) app.voice.say(v.hint);
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.roofs.party();
    app.voice.say(this.cfg.voice.done);
    this.scene.time.delayedCall(1900, () => this.finish());
  }
}
