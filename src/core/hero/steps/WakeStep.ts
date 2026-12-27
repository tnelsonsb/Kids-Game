import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { Mole } from '../Mole';
import { sized } from '../sized';
import { Tumble } from '../Tumble';
import type { WakeStepConfig } from '../types';
import { StrongStep } from './StrongStep';

/** THE SNORING BOX: poke the last tower, and its big box stays where it is. Knock, knock... a mole was asleep in it! */
export class WakeStep extends StrongStep<WakeStepConfig> {
  private box!: Phaser.GameObjects.Image;
  private lid!: Phaser.GameObjects.Image;
  private tops: Phaser.GameObjects.Image[] = [];
  private mole?: Mole;
  private tumble!: Tumble;
  private n = 0;
  private busy = true;

  start(): void {
    const { scene, cfg, ground } = this;
    const { x, y } = cfg.tower;
    this.tumble = new Tumble(scene);
    ground.walk(cfg.heroX, 600);
    this.box = addArt(scene, x, y - 125, cfg.box).setDepth(60);
    this.lid = addArt(scene, x, y - 278, cfg.lid).setDepth(61);
    let top = y - 316;
    this.tops = cfg.top.map((p, i) => {
      const high = p.height * p.scale;
      const img = sized(addArt(scene, x, top - high / 2, p.key).setDepth(62 + i), p.scale);
      if (p.tint !== undefined) img.setTint(p.tint);
      top -= high;
      return img;
    });
    [this.box, this.lid, ...this.tops].forEach((o, i) => popIn(scene, o, i * 160));
    app.voice.say(cfg.voice.intro, { interrupt: false });
    scene.time.delayedCall(1000, () => (this.busy = false));
    // It breathes and snores.
    const snore = scene.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (this.isEnding || this.busy) return;
      app.audio.playSfx('whistle', { pitch: 0.6, volume: 0.3 });
      wobble(scene, this.lid, 2);
      for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 160, () => puff(scene, x + 200 + i * 26, y - 230 - i * 50, 0xdfe6ff, 2));
    } });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      const at = this.stagePoint(p);
      if (Math.abs(at.x - x) < 330) return this.poke();
      ground.hero.jump();
      app.audio.playSfx('tick');
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      app.voice.say(this.n < 2 ? cfg.voice.hint : cfg.voice.knock);
      if (count > 3) this.poke();
      else this.ctx.hand.showTap(x, y - 130);
    });
    this.everyFrame((dt) => this.tumble.tick(dt));
    this.onCleanup(() => {
      snore.remove();
      for (const o of [this.box, this.lid, ...this.tops]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
      this.mole?.container.destroy();
    });
  }

  private poke(): void {
    if (this.busy || this.isEnding) return;
    const { scene, cfg, ground } = this;
    const { x, y } = cfg.tower;
    this.busy = true;
    this.n++;
    ground.hero.pose('shove');
    ground.walk(x - 290, 250);
    app.haptics.play('light');
    app.audio.playSfx('pop', { pitch: 1.4 });
    [this.box, this.lid, ...this.tops].forEach((o, i) => wobble(scene, o, 3 + i * 2));
    if (this.n === 2) scene.time.delayedCall(420, () => {
      this.tops.forEach((o, i) => this.tumble.add(o, 230 + i * 150, -380 - i * 120, y + 10 - o.displayHeight / 2 + i * 26));
      app.audio.playSfx('rumble', { volume: 0.7 });
    });
    if (this.n === 4) return void scene.time.delayedCall(400, () => this.open());
    app.audio.playSfx('whistle', { pitch: 0.6, volume: 0.5 });
    scene.time.delayedCall(this.n === 2 ? 900 : 200, () => app.voice.say(this.n === 2 ? cfg.voice.knock : cfg.voice.snore));
    scene.time.delayedCall(this.n === 2 ? 1300 : 800, () => {
      this.busy = false;
      ground.hero.pose('stand');
    });
  }

  private open(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground } = this;
    const { x, y } = cfg.tower;
    this.tumble.add(this.lid, 330, -900, y - 10);
    app.audio.playSfx('pop', { pitch: 0.6 });
    app.audio.playSfx('whoosh');
    sparkleBurst(scene, x, y - 280, 20);
    const mole = (this.mole = new Mole(scene, x, y + 40, cfg.mole.color, cfg.mole.scale));
    mole.container.setDepth(59);
    mole.wear(cfg.mole.cap, 1.15, 0);
    scene.tweens.add({ targets: mole.container, y: y - 125, duration: 700, ease: 'Back.easeOut' });
    ground.hero.pose('stand');
    app.voice.say(cfg.voice.awake);
    scene.time.delayedCall(1700, () => {
      mole.waving = true;
      mole.laugh(3500);
      app.audio.playSfx('giggle');
      ground.hero.pose('cheer');
      ground.hero.happy(true);
      app.voice.say(cfg.voice.done, { interrupt: false });
      confettiBurst(scene, 800, 480, 50);
    });
    scene.time.delayedCall(5200, () => {
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
