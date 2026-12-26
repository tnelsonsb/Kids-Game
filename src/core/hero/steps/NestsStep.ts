import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { glowAt } from '../glowAt';
import { type Nest, NestTree } from '../NestTree';
import type { NestsStepConfig, Point } from '../types';
import { SkyStep } from './SkyStep';

/** She stays left of the tree; this near the height of a nest is near enough (stage px). */
const RIGHT = 720;
const LEVEL = 90;

/** FLY THEM HOME: each bird lives high, low or in the middle (its nest has a bow in its color). Fly there, and it hops in. */
export class NestsStep extends SkyStep<NestsStepConfig> {
  private tree!: NestTree;
  private n = 0;
  private busy = true;
  private dark?: () => void;
  private toldAt = 0;

  start(): void {
    const { scene, cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.slideIn(cfg.ground, 1500);
    this.tree = sky.tree = new NestTree(scene, cfg.tree, 1300, 1500);
    Object.assign(sky.room, { left: 260, right: RIGHT, top: 370, bottom: 1010 });
    sky.target = 0;
    sky.steer({ x: 480, y: 690 });
    scene.time.delayedCall(1700, () => this.ask());
    this.steering((p) => this.onNest(p));
    this.everyFrame(() => this.tick());
    this.onCleanup(() => this.dark?.());
    this.ctx.setHint((count) => {
      if (this.busy || this.held || this.isEnding) return;
      app.voice.say(count % 2 ? cfg.voice.hint : this.nest.voice);
      if (count > 3) sky.steer({ x: RIGHT, y: this.nest.y });
      else {
        this.light();
        this.ctx.hand.showTap(this.nest.x, this.nest.y);
      }
    });
  }
  private get nest(): Nest {
    return this.tree.nests[this.n];
  }
  private ask(): void {
    app.voice.say(this.nest.voice, { interrupt: false });
    const img = this.sky.passengers[this.n].img;
    squash(this.scene, img, 0.18);
    sparkleBurst(this.scene, img.x, img.y, 10);
    app.audio.playSfx('whistle', { pitch: 1.6, volume: 0.5 });
    this.busy = false;
  }
  private light(): void {
    this.dark?.();
    this.dark = glowAt(this.scene, this.nest.x, this.nest.y - 30, 480, 32);
  }
  /** A tap on a nest: hers, or somebody else's? */
  private onNest(p: Point): boolean {
    if (this.busy) return true;
    const n = this.tree.nests.find((o) => Phaser.Math.Distance.Between(p.x, p.y, o.x, o.y - 30) < 170);
    if (!n) return false;
    this.tree.bump(n);
    app.audio.playSfx('pop');
    if (n !== this.nest) {
      if (n.bird) wobble(this.scene, n.bird.img, 10);
      if (this.scene.time.now - this.toldAt > 2200) {
        this.toldAt = this.scene.time.now;
        app.voice.say(this.cfg.voice.other);
        this.light();
      }
      return true;
    }
    this.sky.steer({ x: RIGHT, y: n.y });
    return true;
  }
  private tick(): void {
    if (this.busy || this.isEnding) return;
    const { at } = this.sky;
    if (at.x > RIGHT - 130 && Math.abs(at.y - Phaser.Math.Clamp(this.nest.y, this.sky.room.top, this.sky.room.bottom)) < LEVEL) this.hop();
  }

  private hop(): void {
    const { scene, cfg, sky, nest, tree } = this;
    this.busy = true;
    this.held = false;
    this.dark?.();
    this.dark = undefined;
    this.ctx.hand.hide();
    const bird = sky.passengers[this.n];
    sky.riders.splice(sky.riders.findIndex((r) => r.img === bird.img), 1);
    const from = { x: bird.img.x, y: bird.img.y };
    const to = tree.seat(nest, bird.scale);
    app.audio.playSfx('boing', { pitch: 1.3 });
    scene.tweens.addCounter({ from: 0, to: 1, duration: 700, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      bird.img.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - 170 * Math.sin(Math.PI * k)).setAngle(360 * k);
    }, onComplete: () => {
      bird.img.setAngle(0).setDepth(33);
      nest.bird = bird;
      tree.bump(nest);
      puff(scene, nest.x, nest.y, 0xe8c79a, 9);
      sparkleBurst(scene, nest.x, nest.y - 60, 16);
      app.audio.playSfx('thud', { volume: 0.4, pitch: 1.4 });
      app.audio.playSfx('whistle', { pitch: 1.8, volume: 0.5 });
      app.haptics.play('success');
      app.voice.say(cfg.voice.home);
      sky.hero.happy(true);
      this.n++;
      scene.time.delayedCall(1300, () => {
        sky.hero.happy(false);
        if (this.n < tree.nests.length) return this.ask();
        if (!this.beginEnding()) return;
        app.audio.playSfx('cheer', { volume: 0.7 });
        app.voice.say(cfg.voice.done, { interrupt: false });
        sky.hero.loop();
        confettiBurst(scene, 900, 520, 40);
        scene.time.delayedCall(2300, () => this.finish());
      });
    } });
  }
}
