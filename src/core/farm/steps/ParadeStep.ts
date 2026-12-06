import Phaser from 'phaser';
import { app } from '../../../app/context';
import { setBaseScale } from '../../art';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { doneButton } from '../../ui/DoneButton';
import type { Animal } from '../Animal';
import type { ParadeStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/**
 * EVERYONE SAYS HELLO: the baskets tidy away and the animals come out of the barn one
 * by one and line up. Tapping one makes it hop and say its sound ("Moo!"). After a few
 * taps the green check appears; tapping it ends with a cheer and the sticker.
 */
export class ParadeStep extends FarmStep<ParadeStepConfig> {
  private animals: Animal[] = [];
  private busy = true;
  private taps = 0;
  private button?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const f = this.farm.recipe.farm;
    if (this.farm.hasPantry) this.farm.pantry.hide();
    app.voice.say(cfg.voice.intro, { interrupt: false });

    cfg.animals.forEach((spec, i) => {
      scene.time.delayedCall(400 + i * 900, () => {
        const a = this.farm.animal(spec.kind);
        this.animals.push(a);
        // (Its normal size here is the parade size.)
        setBaseScale(a.container, spec.scale);
        a.comeOut(f.barnDoor, spec.x, f.stand.y, 1100, () => {
          a.speak();
          a.hop(30);
          if (i === cfg.animals.length - 1) this.busy = false;
        });
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      // The nearest animal to the touch (anywhere near one counts).
      let best: Animal | undefined;
      let bestD = 260;
      for (const a of this.animals) {
        const fp = a.facePoint();
        const d = Math.min(Phaser.Math.Distance.Between(pt.x, pt.y, fp.x, fp.y), a.hits(pt.x, pt.y, 30) ? 0 : 9999);
        if (d < bestD) {
          best = a;
          bestD = d;
        }
      }
      if (!best) return;
      this.ctx.hand.hide();
      best.speak();
      best.hop(40);
      best.hearts(2);
      app.haptics.play('light');
      this.taps++;
      if (this.taps >= cfg.minTaps && !this.button) this.button = doneButton(scene, () => this.end());
    });

    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say('common.doneHint');
        return;
      }
      const a = Phaser.Utils.Array.GetRandom(this.animals);
      const fp = a.facePoint();
      this.ctx.hand.showTap(fp.x, fp.y);
      app.voice.say(cfg.voice.hint);
    });
  }

  private end(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    if (this.button) scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.animals.forEach((a, i) =>
      scene.time.delayedCall(i * 200, () => {
        a.hop(50);
        a.hearts(2);
      }),
    );
    this.farm.cheerBear();
    sparkleBurst(scene, DESIGN.cx, 600, 30);
    confettiBurst(scene, DESIGN.cx, 400);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(3000, () => this.finish());
  }
}
