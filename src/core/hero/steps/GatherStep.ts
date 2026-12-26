import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { BabyBird } from '../NestTree';
import type { GatherStepConfig } from '../types';
import { SkyStep } from './SkyStep';

const NEAR = 190;
/** Where they sit on Kite: both wings, and her head. */
const SEATS = [0, 1, 2];

/** PICK THEM UP: three baby birds sit on little clouds. Fly close (or tap one), and it hops on. */
export class GatherStep extends SkyStep<GatherStepConfig> {
  private waiting: Array<{ bird: BabyBird; cloud: Phaser.GameObjects.Image; x: number; y: number }> = [];
  private n = 0;
  private t = 0;
  private busy = false;

  start(): void {
    const { scene, cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.target = 40;
    this.waiting = cfg.birds.map((b, i) => {
      const cloud = addArt(scene, b.x, b.y + 70, cfg.cloud).setDepth(28);
      const bird = new BabyBird(scene, b.x, b.y, b.key, b.scale);
      bird.img.setDepth(30);
      popIn(scene, cloud, 300 + i * 200);
      popIn(scene, bird.img, 420 + i * 200);
      return { bird, cloud, x: b.x, y: b.y };
    });
    this.steering();
    this.everyFrame((dt) => this.tick(dt));
    this.ctx.setHint((count) => {
      const w = this.waiting[0];
      if (!w || this.isEnding || this.held) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) sky.steer(w);
      else this.ctx.hand.showTap(w.x, w.y);
    });
  }

  private tick(dt: number): void {
    const { sky } = this;
    this.t += dt;
    for (const w of this.waiting) {
      const up = 8 * Math.sin(this.t * 1.8 + w.x);
      w.cloud.y = w.y + 70 + up;
      // (Little hops: me, me, me!)
      w.bird.img.y = w.y + up - 16 * Math.abs(Math.sin(this.t * 3.4 + w.y));
    }
    if (this.busy || this.t < 1.2) return;
    const near = this.waiting.find((w) => Phaser.Math.Distance.Between(sky.at.x, sky.at.y - 60, w.x, w.y) < NEAR);
    if (near) this.hopOn(near);
  }

  private hopOn(w: (typeof this.waiting)[number]): void {
    const { scene, cfg, sky } = this;
    this.busy = true;
    this.waiting.splice(this.waiting.indexOf(w), 1);
    const seat = SEATS[this.n++];
    const { img } = w.bird;
    img.setDepth(130);
    this.ctx.hand.hide();
    app.audio.playSfx('boing', { pitch: 1.4 });
    app.audio.playSfx('whistle', { pitch: 1.7, volume: 0.5 });
    app.haptics.play('success');
    app.voice.say(cfg.voice.got);
    sky.hero.happy(true);
    const from = { x: img.x, y: img.y };
    scene.tweens.addCounter({ from: 0, to: 1, duration: 520, ease: 'Sine.easeInOut', onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      const s = sky.hero.seat(seat);
      img.setPosition(Phaser.Math.Linear(from.x, s.x, k), Phaser.Math.Linear(from.y, s.y - img.displayHeight * 0.34, k) - 110 * Math.sin(k * Math.PI));
    }, onComplete: () => {
      sky.riders.push({ img, seat });
      sky.passengers.push(w.bird);
      sky.jiggle();
      sparkleBurst(scene, img.x, img.y, 14);
      this.busy = false;
      if (!this.waiting.length) this.done();
    } });
    puff(scene, w.x, w.y + 70, 0xffffff, 10);
    scene.tweens.add({ targets: w.cloud, alpha: 0, scale: 0, duration: 500, onComplete: () => w.cloud.destroy() });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    app.audio.playSfx('cheer', { volume: 0.7 });
    app.voice.say(cfg.voice.done, { interrupt: false });
    confettiBurst(scene, sky.at.x, sky.at.y - 60);
    scene.time.delayedCall(2300, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
