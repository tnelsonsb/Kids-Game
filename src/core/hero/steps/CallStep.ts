import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, wobble } from '../../fx/juice';
import { confettiBurst, puff } from '../../fx/particles';
import { sized } from '../sized';
import type { CallStepConfig } from '../types';
import { StrongStep } from './StrongStep';

/** CALL THE FRIENDS: the other three heroes stand there and wave. Tap one, and he comes and holds on. One! Two! Three! */
export class CallStep extends StrongStep<CallStepConfig> {
  private waiting: Array<{ img: Phaser.GameObjects.Image; voice: string; y: number; t: number }> = [];
  private busy = true;
  private t = 0;

  start(): void {
    const { scene, cfg } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.waiting = cfg.friends.map((f, i) => {
      const img = sized(addArt(scene, f.x, f.y, f.key).setOrigin(0.5, 1).setDepth(24), f.scale);
      popIn(scene, img, 200 + i * 200);
      return { img, voice: f.voice, y: f.y, t: i * 1.3 };
    });
    scene.time.delayedCall(1000, () => (this.busy = false));
    this.everyFrame((dt) => {
      this.t += dt;
      // (Me, me, me!)
      for (const w of this.waiting) w.img.setY(w.y - 26 * Math.abs(Math.sin(this.t * 3 + w.t))).setAngle(5 * Math.sin(this.t * 5 + w.t));
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      const at = this.stagePoint(p);
      const far = (w: (typeof this.waiting)[number]) => Phaser.Math.Distance.Between(at.x, at.y, w.img.x, w.img.y - 130);
      const near = [...this.waiting].sort((a, b) => far(a) - far(b))[0];
      if (near && far(near) < 210) return this.come(near);
      app.audio.playSfx('tick');
      if (near) wobble(scene, near.img, 6);
    });
    this.ctx.setHint((count) => {
      const w = this.waiting[0];
      if (!w || this.busy) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) this.come(w);
      else this.ctx.hand.showTap(w.img.x, w.y - 130);
    });
    this.onCleanup(() => this.waiting.forEach((w) => w.img.destroy()));
  }

  private come(w: (typeof this.waiting)[number]): void {
    if (this.busy || this.isEnding) return;
    const { scene, cfg, ground } = this;
    const rope = ground.rope!;
    this.busy = true;
    this.waiting.splice(this.waiting.indexOf(w), 1);
    const { img } = w;
    const n = rope.friends.length;
    const from = { x: img.x, y: img.y };
    const to = rope.place(n);
    img.setDepth(98 - n);
    app.audio.playSfx('whoosh');
    app.audio.playSfx('boing', { pitch: 1.1 });
    app.haptics.play('success');
    app.voice.say(w.voice);
    scene.tweens.addCounter({ from: 0, to: 1, duration: 750, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (img.active) img.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - 260 * Math.sin(Math.PI * k)).setAngle(-360 * k);
    }, onComplete: () => {
      rope.friends.push(img);
      rope.strain = 0.8;
      rope.to = -12 * (n + 1);
      ground.hero.jump();
      app.audio.playSfx('thud', { volume: 0.5 });
      app.voice.say(`${cfg.count}.${n + 1}`, { interrupt: false });
      puff(scene, to.x, to.y, 0xe8dcc0, 9);
      this.busy = false;
      if (this.waiting.length || !this.beginEnding()) return;
      scene.time.delayedCall(900, () => {
        app.voice.say(cfg.voice.done, { interrupt: false });
        app.audio.playSfx('cheer', { volume: 0.6 });
        ground.hero.happy(true);
        confettiBurst(scene, 420, 560, 35);
      });
      scene.time.delayedCall(3200, () => {
        ground.hero.happy(false);
        this.finish();
      });
    } });
  }
}
