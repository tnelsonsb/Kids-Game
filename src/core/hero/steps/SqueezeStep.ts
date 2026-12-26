import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash } from '../../fx/juice';
import { confettiBurst, puff } from '../../fx/particles';
import { BabyBird } from '../NestTree';
import type { SqueezeStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** So far above the nest he starts, and so deep he ends up (stage px). */
const ABOVE = 190;
const IN = 20;

/** THE BIGGEST BIRD, THE LITTLEST NEST: tap, tap, tap, squeeze him in. The little one ends up on his head. */
export class SqueezeStep extends SkyStep<SqueezeStepConfig> {
  private big!: BabyBird;
  private n = 0;
  private busy = true;

  start(): void {
    const { scene, cfg, sky } = this;
    const nest = sky.tree!.nests[cfg.nest];
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.room.right = 700;
    sky.steer({ x: 480, y: 760 });
    this.big = sky.tree!.big = new BabyBird(scene, -300, 300, cfg.bird.key, cfg.bird.scale);
    const { img } = this.big;
    img.setDepth(33.5);
    // (Too heavy for his little wings: he bobs along.)
    scene.tweens.add({ targets: img, x: nest.x, duration: 2300, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: img, y: '-=46', duration: 230, yoyo: true, repeat: 4, onYoyo: () => app.audio.playSfx('flap', { pitch: 0.8 }), onComplete: () => {
      scene.tweens.add({ targets: img, y: this.top(0), duration: 380, ease: 'Bounce.easeOut', onComplete: () => {
        sky.tree!.bump(nest);
        app.audio.playSfx('thud');
        app.voice.say(cfg.voice.want, { interrupt: false });
        this.busy = false;
      } });
    } });
    this.steering((p) => {
      if (Phaser.Math.Distance.Between(p.x, p.y, nest.x, nest.y - 110) > 270) return this.busy;
      this.push();
      return true;
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) this.push();
      else this.ctx.hand.showTap(img.x, img.y - 30);
    });
  }
  /** How high he sits after so many pushes. */
  private top(n: number): number {
    const { cfg } = this;
    const nest = this.sky.tree!.nests[cfg.nest];
    return nest.y - 48 * cfg.bird.scale - Phaser.Math.Linear(ABOVE * 0.5, IN, n / cfg.pushes);
  }

  private push(): void {
    if (this.busy) return;
    const { scene, cfg, sky, big } = this;
    const tree = sky.tree!;
    const nest = tree.nests[cfg.nest];
    this.busy = true;
    this.n++;
    this.ctx.hand.hide();
    app.audio.playSfx('squish', { pitch: 0.9 + this.n * 0.08 });
    app.audio.playSfx('boing', { pitch: 0.7 + this.n * 0.1, volume: 0.5 });
    app.haptics.play('medium');
    squash(scene, big.img, 0.25);
    tree.bump(nest);
    puff(scene, nest.x, nest.y, 0xe8c79a, 6);
    if (this.n < cfg.pushes) app.voice.say(cfg.voice.push);
    // The little bird is pushed out of the way: up on his head.
    if (this.n === 1 && nest.bird) {
      const b = nest.bird.img;
      b.setDepth(33.8);
      scene.tweens.add({ targets: b, y: this.top(1) - 62 * cfg.bird.scale - 30, angle: 360, duration: 420, ease: 'Back.easeOut', onComplete: () => b.setAngle(0) });
      app.audio.playSfx('whistle', { pitch: 1.8, volume: 0.5 });
    } else if (nest.bird) scene.tweens.add({ targets: nest.bird.img, y: this.top(this.n) - 62 * cfg.bird.scale - 30, duration: 260, ease: 'Bounce.easeOut' });
    scene.tweens.add({ targets: big.img, y: this.top(this.n), duration: 260, ease: 'Bounce.easeOut' });
    scene.time.delayedCall(460, () => {
      if (this.n < cfg.pushes) return void (this.busy = false);
      if (!this.beginEnding()) return;
      app.audio.playSfx('pop', { pitch: 0.6 });
      app.audio.playSfx('giggle');
      app.audio.playSfx('cheer', { volume: 0.6 });
      app.voice.say(cfg.voice.done);
      sky.hero.happy(true);
      sky.hero.loop();
      confettiBurst(scene, nest.x - 200, nest.y - 260, 40);
      scene.time.delayedCall(2700, () => {
        sky.hero.happy(false);
        this.finish();
      });
    });
  }
}
