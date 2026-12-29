import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, popIn, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { PuzzleLevels, type RoundResult } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { Arch } from '../Arch';
import { glowAt } from '../glowAt';
import { sized } from '../sized';
import type { ArcsStepConfig, Point } from '../types';
import { SkyStep } from './SkyStep';

/** Painting one stripe takes this long while the finger is down (seconds); a tap is this much of it. */
const PAINT = 2.1;
const TAP = 0.13;
/** Nobody touches: after so long she paints by herself (ms). */
const ALONE = 4500;
const PLAIN = 0xffffff;

interface Cloud extends Point {
  img: Phaser.GameObjects.Image;
  color: string;
}

/**
 * RAINBOW PAINTER, one round: the next stripe shows its color on the card. Kite flies through a cloud, and her ribbon
 * takes its color; then she paints the stripe. Easy = find the same color. Medium = there are only red, yellow and blue
 * clouds, and the card shows which two to mix. Tricky = the card shows only the color. A wrong color makes a funny cloud.
 */
export class ArcsStep extends SkyStep<ArcsStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private worst: RoundResult = 'alone';
  private level = 1;
  private arch!: Arch;
  private left: string[] = [];
  private clouds: Cloud[] = [];
  private card!: Phaser.GameObjects.Image;
  private blobs: Phaser.GameObjects.Image[] = [];
  private mix: string[] = [];
  private to?: Cloud;
  private since = 0;
  private last?: Cloud;
  private state: 'rest' | 'pick' | 'paint' = 'rest';
  private t = 0;
  private dripAt = 0;
  private funny?: Phaser.GameObjects.Image;
  private dark: Array<() => void> = [];
  /** She fetches the color herself (a lot of help). */
  private self = false;

  start(): void {
    const { scene, cfg, sky } = this;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    this.level = this.levels.level;
    this.arch = sky.arch ??= new Arch(scene, cfg.arch, Object.values(cfg.paints));
    this.left = [...cfg.arcs];
    Object.assign(sky.room, { left: 130, right: 1420, top: 300, bottom: 1080 });
    sky.target = 25;
    sky.hero.ribbon(PLAIN);
    this.card = addArt(scene, cfg.card.x, cfg.card.y, cfg.card.key).setDepth(20);
    popIn(scene, this.card, 300);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    scene.time.delayedCall(700, () => this.ask());

    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => this.press(this.stagePoint(e)));
    this.onInput('pointermove', (e: Phaser.Input.Pointer) => {
      if (!e.isDown || !this.held) return;
      const p = this.stagePoint(e);
      this.touched = scene.time.now;
      if (this.state !== 'pick' || this.to) return;
      const c = this.cloudAt(p, 95);
      if (c && c !== this.last) this.visit(c);
      else if (!c) sky.steer(p);
    });
    this.onInput('pointerup', () => (this.held = false));
    this.everyFrame((dt) => this.tick(dt));
    this.ctx.setHint((count) => {
      if (this.state === 'paint') {
        app.voice.say(cfg.voice.paint);
        return;
      }
      if (this.state !== 'pick' || this.to) return;
      if (count === 1) {
        app.voice.say(cfg.voice.hint);
        this.blobs.forEach((b) => wobble(scene, b, 6));
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
    this.onCleanup(() => {
      this.lightsOut();
      this.arch.next();
      sky.hero.ribbon(PLAIN);
      for (const o of [this.card, this.funny, ...this.blobs, ...this.clouds.map((c) => c.img)]) if (o) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private get want(): string {
    return this.left[0];
  }
  private get stripe(): number {
    return Object.keys(this.cfg.paints).indexOf(this.want);
  }
  /** What goes into the color wanted (easy: just the cloud of that color). */
  private get parts(): string[] {
    return (this.level > 1 && this.cfg.mixes[this.want]) || [this.want];
  }

  // --- which color? ----------------------------------------------------------------------------------------------------------

  private ask(): void {
    const { cfg, scene } = this;
    this.help = new PuzzleHelp({
      again: () => {},
      glow: (quiet) => {
        this.shine();
        if (!quiet) app.voice.say(cfg.voice.glow, { interrupt: false });
      },
      show: () => {
        const c = this.needed;
        if (c) this.ctx.hand.showTap(c.x, c.y);
        app.voice.say(cfg.voice.show, { interrupt: false });
      },
      doIt: () => {
        app.voice.say(cfg.voice.auto, { interrupt: false });
        this.self = true;
        if (this.needed) this.visit(this.needed);
      },
    });
    this.deal();
    this.drawCard();
    this.arch.next(this.stripe);
    this.mix = [];
    this.last = undefined;
    this.self = false;
    this.state = 'pick';
    app.voice.say(`${cfg.voice.want}.${this.want}`, { interrupt: false });
    if (this.level === 2 && this.parts.length > 1) app.voice.say(`${cfg.voice.need}.${this.want}`, { interrupt: false });
    sparkleBurst(scene, cfg.card.x, cfg.card.y, 10);
  }
  /** Easy: the right color and two others. Then always red, yellow and blue. */
  private deal(): void {
    const { scene, cfg } = this;
    const all = Object.keys(cfg.paints);
    const S = Phaser.Utils.Array.Shuffle;
    const pure = all.filter((c) => !cfg.mixes[c]);
    if (this.level > 1 && this.clouds.length) return;
    const colors = this.level > 1 ? pure : S([this.want, ...S(all.filter((c) => c !== this.want)).slice(0, 2)]);
    for (const c of this.clouds.splice(0)) {
      scene.tweens.killTweensOf(c.img);
      c.img.destroy();
    }
    this.clouds = colors.map((color, i) => {
      const at = cfg.clouds[i];
      const img = addArt(scene, at.x, at.y, cfg.cloud).setDepth(30 + i).setTint(cfg.paints[color]);
      popIn(scene, img, i * 150);
      scene.time.delayedCall(700 + i * 150, () => img.active && bob(scene, img, 9, 1200 + i * 130));
      return { ...at, img, color };
    });
  }
  private drawCard(): void {
    const { scene, cfg } = this;
    for (const b of this.blobs.splice(0)) b.destroy();
    const { x, y } = cfg.card;
    const add = (dx: number, dy: number, k: number, color: string) => {
      const b = sized(addArt(scene, x + dx, y + dy, cfg.blob).setDepth(21 + this.blobs.length).setTint(cfg.paints[color]), k);
      popIn(scene, b, 150 + this.blobs.length * 200);
      this.blobs.push(b);
    };
    // (Two small ones run together into the big one.)
    const two = this.level === 2 && this.parts.length > 1;
    if (two) this.parts.forEach((c, i) => add(i ? 86 : -86, -74, 0.62, c));
    add(0, two ? 48 : 0, two ? 0.82 : 1.1, this.want);
  }
  private get needed(): Cloud | undefined {
    const missing = this.parts.find((c) => !this.mix.includes(c)) ?? this.parts[0];
    return this.clouds.find((c) => c.color === missing);
  }
  private shine(): void {
    this.lightsOut();
    const c = this.needed;
    if (c) this.dark.push(glowAt(this.scene, c.x, c.y, 520, 25));
    app.audio.playSfx('sparkle');
  }
  private lightsOut(): void {
    for (const f of this.dark.splice(0)) f();
  }
  private cloudAt(p: Point, near: number): Cloud | undefined {
    return this.clouds.find((c) => Phaser.Math.Distance.BetweenPoints(c, p) < near);
  }

  private press(p: Point): void {
    const { sky, scene } = this;
    this.ctx.hand.hide();
    if (this.isEnding) return;
    this.held = true;
    this.touched = scene.time.now;
    if (this.state === 'paint') {
      this.t = Math.min(1, this.t + TAP);
      app.audio.playSfx('brush', { pitch: 0.9 + this.t * 0.4 });
      return;
    }
    if (this.state !== 'pick' || this.to) return void app.audio.playSfx('pop', { volume: 0.4 });
    const c = this.cloudAt(p, 165);
    if (c) return this.visit(c);
    if (sky.hits(p)) return this.poke();
    if (this.arch.hits(p) || Phaser.Math.Distance.BetweenPoints(p, this.card) < 170) {
      app.voice.say(`${this.cfg.voice.want}.${this.want}`);
      this.blobs.forEach((b) => wobble(scene, b, 6));
    }
    app.audio.playSfx('flap', { volume: 0.45 });
    sky.steer(p);
  }
  private visit(c: Cloud): void {
    this.to = c;
    this.since = this.scene.time.now;
    this.ctx.hand.hide();
    this.sky.steer({ x: c.x, y: c.y + 30 });
    app.audio.playSfx('whoosh', { volume: 0.6 });
  }

  /** Splash, right through: the ribbon takes the color. */
  private dip(c: Cloud): void {
    const { scene, cfg } = this;
    this.to = undefined;
    this.last = c;
    this.lightsOut();
    app.audio.playSfx('splash', { pitch: 1.2 });
    app.haptics.play('light');
    for (const dx of [-80, 0, 80]) puff(scene, c.img.x + dx, c.img.y, cfg.paints[c.color], 9);
    const s = baseScale(c.img);
    scene.tweens.add({ targets: c.img, scaleX: s.x * 1.2, scaleY: s.y * 0.76, duration: 130, yoyo: true, repeat: 1, ease: 'Sine.easeInOut', onComplete: () => c.img.setScale(s.x, s.y) });
    if (this.mix.includes(c.color)) {
      app.voice.say(cfg.voice.same);
      this.last = undefined;
      return;
    }
    this.mix.push(c.color);
    const simple = this.level === 1 || this.mix.length === 1;
    const made = simple ? c.color : Object.keys(cfg.mixes).find((m) => cfg.mixes[m].every((p) => this.mix.includes(p)))!;
    this.sky.hero.ribbon(cfg.paints[made]);
    app.voice.say(simple ? `${cfg.voice.dip}.${made}` : `${cfg.voice.mix}.${made}`);
    if (made === this.want) return this.ready();
    // (Half of a mix: one more. Even with a wrong start: let them see what it makes.)
    if (this.parts.length > 1 && this.mix.length === 1) {
      app.voice.say(cfg.voice.more, { interrupt: false });
      if (this.self) scene.time.delayedCall(900, () => this.state === 'pick' && !this.to && this.needed && this.visit(this.needed));
      return;
    }
    this.oops(made);
  }

  /** Another color than wanted: a little cloud comes by and is painted with it. Hee hee! */
  private oops(color: string): void {
    const { scene, cfg, sky } = this;
    this.state = 'rest';
    const { x, y } = { x: cfg.card.x, y: 330 };
    const f = (this.funny = sized(addArt(scene, -300, y, cfg.cloud).setDepth(90), 0.75));
    scene.tweens.add({ targets: f, x, duration: 900, ease: 'Sine.easeOut' });
    sky.steer({ x: x - 270, y: y + 40 });
    scene.time.delayedCall(1050, () => {
      f.setTint(cfg.paints[color]);
      sky.hero.ribbon(PLAIN);
      app.audio.playSfx('splat');
      app.audio.playSfx('giggle', { pitch: 0.9 });
      for (const dx of [-60, 0, 60]) puff(scene, f.x + dx, f.y, cfg.paints[color], 7);
      wobble(scene, f, 14);
      app.voice.say(cfg.voice.other, { interrupt: false });
    });
    scene.time.delayedCall(2100, () => {
      scene.tweens.add({ targets: f, x: 2000, y: y - 60, duration: 1500, ease: 'Sine.easeIn', onComplete: () => f.destroy() });
      this.mix = [];
      this.last = undefined;
      this.state = 'pick';
      this.help.wrongTry();
    });
  }

  // --- painting --------------------------------------------------------------------------------------------------------------

  private ready(): void {
    const { cfg, sky, scene } = this;
    this.state = 'paint';
    this.t = 0;
    this.touched = scene.time.now;
    // (A finger still on the cloud doesn't paint yet.)
    this.held = false;
    app.audio.playSfx('ding');
    app.voice.say(cfg.voice.ready, { interrupt: false });
    sky.hero.happy(true);
    this.steerAlong();
  }
  private steerAlong(): void {
    const p = this.arch.point(this.stripe, this.t);
    this.sky.steer({ x: p.x, y: p.y + 20 });
  }
  private tick(dt: number): void {
    const { sky, scene, cfg } = this;
    const now = scene.time.now;
    if (this.to) {
      if (Phaser.Math.Distance.Between(sky.at.x, sky.at.y, this.to.x, this.to.y) < 110 || now - this.since > 1500) this.dip(this.to);
      return;
    }
    if (this.state !== 'paint') return;
    const start = this.arch.point(this.stripe, 0);
    if (!this.t && Phaser.Math.Distance.Between(sky.at.x, sky.at.y, start.x, start.y) > 130) return;
    if (this.held || now - this.touched > ALONE) this.t = Math.min(1, this.t + dt / PAINT);
    this.steerAlong();
    if (!this.t) return;
    this.arch.paint(this.stripe, sky.at.x);
    if (now > this.dripAt) {
      this.dripAt = now + 130;
      puff(scene, sky.at.x, sky.at.y, cfg.paints[this.want], 3);
      if (this.held) app.audio.playSfx('brush', { pitch: 0.9 + this.t * 0.4, volume: 0.5 });
    }
    const end = this.arch.point(this.stripe, 1);
    if (this.t >= 1 && Phaser.Math.Distance.Between(sky.at.x, sky.at.y, end.x, end.y) < 70) this.painted();
  }
  private painted(): void {
    const { cfg, scene, sky } = this;
    this.state = 'rest';
    this.held = false;
    this.arch.fill(this.stripe);
    this.arch.next();
    const r = this.help.result;
    if (r === 'lots' || (r === 'some' && this.worst === 'alone')) this.worst = r;
    for (const t of [0.2, 0.5, 0.8]) { const p = this.arch.point(this.stripe, t); sparkleBurst(scene, p.x, p.y, 12); }
    app.audio.playSfx('sparkle');
    app.audio.playSfx('cheer', { volume: 0.5 });
    app.haptics.play('success');
    sky.hero.loop();
    this.left.shift();
    if (this.left.length) {
      app.voice.say(cfg.voice.stripe);
      scene.time.delayedCall(1200, () => {
        sky.hero.happy(false);
        sky.hero.ribbon(PLAIN);
        this.ask();
      });
      return;
    }
    if (!this.beginEnding()) return;
    this.levels.finished(this.worst);
    app.voice.say(cfg.voice.done);
    confettiBurst(scene, cfg.arch.x, cfg.arch.y - 330, 45);
    scene.time.delayedCall(2500, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
