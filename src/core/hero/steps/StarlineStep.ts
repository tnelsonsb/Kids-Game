import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, wobble } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { PuzzleLevels } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { glowAt } from '../glowAt';
import { sized } from '../sized';
import SHAPES from '../starShapes.json';
import type { Point, StarlineStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** How big the stars with the dots are, waiting and done. */
const STAR = 0.8;
const DONE = 0.42;
/** A tap this near a star counts (the nearest one wins). */
const REACH = 125;
/** Kite flies outside the picture, so far from each star: then she covers none (stage px). */
const BESIDE = 165;

interface Star extends Point {
  img: Phaser.GameObjects.Image;
  done: boolean;
}

/**
 * STARRY NIGHT, one round: every star shows dots to count. Tap them in counting order, and Kite flies a glowing line
 * from one to the next, until the picture comes alive. Easy = 3 stars, medium = 5, tricky = 8 and a guess before
 * the end. A wrong star only wiggles.
 */
export class StarlineStep extends SkyStep<StarlineStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private name = '';
  private stars: Star[] = [];
  private lines: Phaser.GameObjects.Image[] = [];
  private cards: Array<Point & { name: string; all: Phaser.GameObjects.Image[] }> = [];
  private pic?: Phaser.GameObjects.Image;
  private n = 0;
  private state: 'rest' | 'tap' | 'guess' = 'rest';
  private dark?: () => void;

  start(): void {
    const { scene, cfg, sky } = this;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    const names = cfg.shapes[this.levels.level];
    const fresh = names.filter((s) => !sky.found.includes(s));
    this.name = Phaser.Utils.Array.GetRandom(fresh.length ? fresh : names);
    this.stars = this.shape(this.name).stars.map(([x, y], i) => {
      const at = { x: cfg.at.x + x, y: cfg.at.y + y };
      const img = sized(addArt(scene, at.x, at.y, `${cfg.star}${i + 1}`).setDepth(60 + i), STAR);
      popIn(scene, img, 300 + i * 110);
      scene.time.delayedCall(300 + i * 110, () => app.audio.playSfx('note', { pitch: 2 ** (i / 12), volume: 0.4 }));
      return { ...at, img, done: false };
    });
    Object.assign(sky.room, { left: 200, right: 1230, top: 330, bottom: 1080 });
    sky.target = 30;
    sky.steer({ x: 260, y: 760 });
    app.voice.say(cfg.voice.intro, { interrupt: false });
    app.voice.say(`${cfg.voice.find}.1`, { interrupt: false });
    scene.time.delayedCall(900, () => (this.state = 'tap'));

    this.newHelp();
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    // (Sliding from star to star works too.)
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      const next = this.stars[this.n];
      if (p.isDown && this.state === 'tap' && next && Phaser.Math.Distance.BetweenPoints(this.stagePoint(p), next) < 75) this.connect();
    });
    this.ctx.setHint((count) => {
      if (this.state === 'guess') {
        app.voice.say(cfg.voice.guessHint);
        if (count > 1) this.help.show();
      } else if (this.state !== 'tap') return;
      else if (count === 1) {
        app.voice.say(`${cfg.voice.find}.${this.n + 1}`);
        wobble(scene, this.stars[this.n].img, 7);
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
    this.onCleanup(() => {
      this.dark?.();
      const all = [...this.stars.map((s) => s.img), ...this.lines, ...this.cards.flatMap((c) => c.all), this.pic];
      for (const o of all) if (o) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private shape(name: string): { stars: number[][]; w: number; h: number; sfx: string; bye: number[] } {
    return SHAPES[name as keyof typeof SHAPES];
  }
  private newHelp(): void {
    const { cfg } = this;
    this.help = new PuzzleHelp({
      again: () => app.voice.say(this.state === 'guess' ? cfg.voice.guessOther : `${cfg.voice.find}.${this.n + 1}`),
      glow: (quiet) => {
        const at = this.wanted;
        this.dark?.();
        this.dark = glowAt(this.scene, at.x, at.y, 420, 45);
        app.audio.playSfx('sparkle');
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        this.ctx.hand.showTap(this.wanted.x, this.wanted.y);
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        app.voice.say(cfg.voice.auto);
        if (this.state === 'guess') this.guessed();
        else this.connect(true);
      },
    });
  }
  /** What is to be tapped now: the next star, or the right picture. */
  private get wanted(): Point {
    return this.state === 'guess' ? this.cards.find((c) => c.name === this.name)! : this.stars[this.n];
  }

  private press(p: Point): void {
    const { scene, sky } = this;
    this.ctx.hand.hide();
    if (this.isEnding || this.state === 'rest') return;
    const list: Point[] = this.state === 'guess' ? this.cards : this.stars;
    const near = [...list].sort((a, b) => Phaser.Math.Distance.BetweenPoints(a, p) - Phaser.Math.Distance.BetweenPoints(b, p))[0];
    if (Phaser.Math.Distance.BetweenPoints(near, p) > REACH + (this.state === 'guess' ? 20 : 0)) {
      if (sky.hits(p)) return this.poke();
      app.audio.playSfx('flap', { volume: 0.45 });
      return sky.steer(p);
    }
    if (near === this.wanted) return this.state === 'guess' ? this.guessed() : this.connect();
    app.audio.playSfx('boing', { pitch: 1.2, volume: 0.6 });
    if (this.state === 'guess') this.cards.find((c) => c === near)!.all.forEach((o) => wobble(scene, o, 8));
    else {
      const s = near as Star;
      wobble(scene, s.img, 10);
      if (s.done) return;
    }
    this.help.wrongTry();
  }

  /** The next star: Kite is on her way, and the line grows. */
  private connect(helped = false): void {
    const { scene, cfg, sky } = this;
    const i = this.n++;
    const s = this.stars[i];
    s.done = true;
    this.dark?.();
    this.dark = undefined;
    this.ctx.hand.hide();
    const out = Math.atan2(s.y - cfg.at.y, s.x - cfg.at.x);
    sky.steer({ x: s.x + BESIDE * Math.cos(out), y: s.y + 60 + BESIDE * 0.7 * Math.sin(out) });
    app.audio.playSfx('note', { pitch: 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i] / 12) });
    app.haptics.play('success');
    sparkleBurst(scene, s.x, s.y, 14);
    const b = baseScale(s.img);
    scene.tweens.killTweensOf(s.img);
    s.img.setAngle(0);
    scene.tweens.add({ targets: s.img, scaleX: (b.x * DONE) / STAR, scaleY: (b.y * DONE) / STAR, duration: 380, ease: 'Back.easeInOut' });
    if (!helped) app.voice.say(i < 5 ? `hero.count.${i + 1}` : `${cfg.voice.count}.${i + 1}`);
    if (i) this.draw(this.stars[i - 1], s);
    if (this.n === this.stars.length) return this.complete();
    if (this.levels.level === 3 && this.n === cfg.guess.after) {
      this.state = 'rest';
      scene.time.delayedCall(900, () => this.ask());
    } else if (this.n < 3) app.voice.say(`${cfg.voice.find}.${this.n + 1}`, { interrupt: false });
  }
  private draw(a: Point, b: Point): void {
    const { scene, cfg } = this;
    const img = addArt(scene, a.x, a.y, cfg.line).setOrigin(0, 0.5).setDepth(50).setRotation(Math.atan2(b.y - a.y, b.x - a.x));
    const full = (img.scaleX * Phaser.Math.Distance.BetweenPoints(a, b)) / img.displayWidth;
    img.setScale(0.001, img.scaleY);
    this.lines.push(img);
    scene.tweens.add({ targets: img, scaleX: full, duration: 420, ease: 'Sine.easeOut' });
    app.audio.playSfx('whoosh', { pitch: 1.4, volume: 0.5 });
  }

  // --- what will it be? ------------------------------------------------------------------------------------------------------

  private ask(): void {
    const { scene, cfg } = this;
    const others = Phaser.Utils.Array.Shuffle(cfg.shapes[3].filter((s) => s !== this.name)).slice(0, cfg.guess.spots.length - 1);
    this.cards = Phaser.Utils.Array.Shuffle([this.name, ...others]).map((name, i) => {
      const at = cfg.guess.spots[i];
      const card = addArt(scene, at.x, at.y, cfg.guess.card).setDepth(150);
      const pic = sized(addArt(scene, at.x, at.y, cfg.pic + name).setDepth(151), 0.24);
      popIn(scene, card, i * 160);
      popIn(scene, pic, i * 160 + 80);
      return { ...at, name, all: [card, pic] };
    });
    app.voice.say(cfg.voice.guess);
    this.state = 'guess';
  }
  private guessed(): void {
    const { scene, cfg } = this;
    this.state = 'rest';
    this.dark?.();
    this.dark = undefined;
    const c = this.cards.find((o) => o.name === this.name)!;
    app.audio.playSfx('ding');
    app.haptics.play('success');
    sparkleBurst(scene, c.x, c.y, 24);
    app.voice.say(cfg.voice.guessYes);
    for (const o of this.cards) for (const img of o.all) scene.tweens.add({ targets: img, scaleX: 0, scaleY: 0, duration: 300, delay: o === c ? 900 : 0, ease: 'Back.easeIn' });
    scene.time.delayedCall(1200, () => {
      this.state = 'tap';
      app.voice.say(`${cfg.voice.find}.${this.n + 1}`, { interrupt: false });
    });
  }

  // --- the picture ------------------------------------------------------------------------------------------------------------

  private complete(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    const { hero } = sky;
    const look = this.shape(this.name);
    this.state = 'rest';
    this.levels.finished(this.help.result);
    sky.found.push(this.name);
    scene.time.delayedCall(500, () => this.draw(this.stars[this.stars.length - 1], this.stars[0]));
    scene.time.delayedCall(1150, () => {
      sky.steer({ x: 230, y: 900 });
      this.pic = addArt(scene, cfg.at.x, cfg.at.y, cfg.pic + this.name).setDepth(55);
      popIn(scene, this.pic, 0, 600);
      for (const o of [...this.lines, ...this.stars.map((s) => s.img)]) scene.tweens.add({ targets: o, alpha: 0, duration: 700, delay: 500 });
      app.audio.playSfx('cheer', { volume: 0.7 });
      app.audio.playSfx(look.sfx);
      app.voice.say(`${cfg.voice.pic}.${this.name}`);
      hero.happy(true);
      hero.loop();
      confettiBurst(scene, cfg.at.x, cfg.at.y - 60, 45);
      app.voice.say(cfg.voice.done, { interrupt: false });
    });
    scene.time.delayedCall(2000, () => scene.tweens.add({ targets: this.pic, angle: { from: -6, to: 6 }, y: cfg.at.y - 26, duration: 420, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' }));
    scene.time.delayedCall(5500, () => {
      const [dx, dy] = look.bye;
      app.audio.playSfx(look.sfx, { volume: 0.7 });
      app.audio.playSfx('whoosh');
      scene.tweens.killTweensOf(this.pic!);
      scene.tweens.add({ targets: this.pic, x: cfg.at.x + dx, y: cfg.at.y + dy, angle: 0, duration: 1100, ease: 'Back.easeIn', onComplete: () => {
        hero.happy(false);
        this.finish();
      } });
    });
  }
}
