import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { bob, popIn, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { PuzzleLevels } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { along, besideEdge, type Block, blockAt, lengthOf, walk, wayThrough } from '../../puzzle/maze';
import { layerFor, type Trail } from '../../three/mode';
import { addGlow } from '../../winter/Lights';
import { mazeBlocks } from '../mazes';
import { sized } from '../sized';
import type { MazeSpec, Point, ZipLineStepConfig } from '../types';
import { HeroStep } from './HeroStep';
import { type Ride, rideAlong } from './zipRide';

/** The rope is half as thick as this (stage px). */
const ROPE = { r: 11, color: 0xff8a4c };
/** The finger may be this far from the end of the line to carry on drawing. */
const REACH = 230;
/** This close to the goal and the line snaps onto it. */
const SNAP = 135;
/** So deep (stage px) a shaky finger may poke into a cloud: the line just goes along its edge. */
const SOFT = 24;
/** Bumps right after each other are one wrong try (ms). */
const ONE_BUMP = 1500;
/** So much drawn without getting there (also when most of it was taken back again): Zip finishes it himself. */
const TANGLE = 14000;
/** How far below the rope his hips hang, and how far apart the teddies ride behind him. */
const HANG = { zip: 285, teddy: 88, gap: 120 };

interface Rider {
  img: Phaser.GameObjects.Image;
  wheel: Phaser.GameObjects.Image;
  /** Where on the line (stage px from its start). */
  s: number;
}
interface Waiting {
  img: Phaser.GameObjects.Image;
  bob: Phaser.Tweens.Tween;
}

/**
 * ZIP LINE, one round: teddies are stuck on the roof far away, and there are things in between. Draw a line around
 * them (it stops with a boing at whatever it bumps into, and goes on from there), and Zip rides exactly that line,
 * picks the teddies up and brings them home. How hard the maze is comes from PuzzleLevels.
 *   Going back: touch the line further back, and it goes on from there (out of a dead end).
 *   `silly` = the last ride: nothing in the way, all the teddies come along, and the line can be as loopy as you like.
 */
export class ZipLineStep extends HeroStep<ZipLineStepConfig> {
  private state: 'draw' | 'auto' | 'ride' | 'rest' = 'rest';
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private maze?: MazeSpec;
  private blocks: Block[] = [];
  private things: Phaser.GameObjects.Image[] = [];
  private line: Point[] = [];
  private rope?: Trail;
  private flatRope?: Phaser.GameObjects.Graphics;
  private tip!: Phaser.GameObjects.Image;
  private dots: Phaser.GameObjects.Image[] = [];
  /** The finger is on the line's end right now. */
  private holds = false;
  private bumpedAt = -9999;
  private boingAt = 0;
  /** Touches in a row that did nothing. */
  private lost = 0;
  /** How much was drawn in this round, taken back or not (stage px). */
  private drawn = 0;
  private tickAt = 0;
  private waiting: Waiting[] = [];
  private goalTeddy?: Waiting;
  private riders: Rider[] = [];

  start(): void {
    const { scene, cfg, gap } = this;
    const id = this.ctx.recipe.id;
    this.levels = new PuzzleLevels(id, app.save, () => app.settings.get().puzzles);
    this.help = new PuzzleHelp({
      again: () => app.voice.say(this.maze?.deadEnd ? cfg.voice.back : cfg.voice.bump),
      glow: (quiet) => {
        this.glowWay();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        this.showWay();
        app.voice.say(cfg.voice.show);
      },
      doIt: () => this.pullOn(),
    });

    this.rope = layerFor(scene)?.makeTrail(scene, 'rope');
    if (this.rope) this.rope.container.setDepth(90);
    else this.flatRope = scene.add.graphics().setDepth(90);
    this.tip = addGlow(scene, 0, 0, 230, 0xffe066).setDepth(89);
    const pulse = scene.tweens.add({ targets: this.tip, alpha: 0.35, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.onCleanup(() => {
      pulse.stop();
      for (const o of [this.tip, ...this.dots, ...this.things, ...this.waiting.map((w) => w.img), ...this.riders.flatMap((r) => [r.img, r.wheel])]) o.destroy();
      this.goalTeddy?.img.destroy();
      this.rope?.destroy();
      this.flatRope?.destroy();
    });

    this.setUp();
    this.line = [gap.start];
    this.redraw();
    app.voice.say(cfg.silly ? cfg.voice.intro : this.maze!.deadEnd ? cfg.voice.tricky : cfg.voice.intro, { interrupt: false });
    this.state = 'draw';

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this.state === 'draw' && this.follow(this.stagePoint(p)));
    const up = () => (this.holds = false);
    this.onInput('pointerup', up);
    this.onInput('pointerupoutside', up);
    const tick = (_t: number, delta: number) => this.tick(Math.min(delta, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));

    // Time to think: the first hint only shows how it's done, not the way.
    this.ctx.setHint((count) => {
      if (this.state !== 'draw') return;
      if (count === 1 || cfg.silly) {
        app.voice.say(cfg.voice.hint);
        this.showStart();
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
  }

  private get end(): Point {
    return this.line[this.line.length - 1];
  }

  /** What is in the way, and who waits. */
  private setUp(): void {
    const { scene, cfg, gap } = this;
    const g = this.ctx.recipe.gap!;
    if (!cfg.silly) {
      const list = g.mazes[this.levels.level];
      // (Never the same maze twice in a row, not even in the next game.)
      const key = `puzzle.${this.ctx.recipe.id}.last`;
      const last = app.save.count(key) - 1;
      const i = Phaser.Utils.Array.GetRandom(list.map((_, n) => n).filter((n) => n !== last));
      void app.save.setCount(key, i + 1);
      this.maze = list[i];
      this.blocks = mazeBlocks(this.maze, g.shapes);
      this.maze.things.forEach((t, n) => {
        const shape = g.shapes[t.key];
        const img = sized(addArt(scene, t.x, t.y, t.key).setOrigin(0.5, shape.kind === 'box' ? 0 : 0.5).setDepth(shape.kind === 'box' ? 30 : 40), t.scale);
        popIn(scene, img, n * 130, 500);
        this.things.push(img);
        if (shape.kind === 'oval') scene.time.delayedCall(700 + n * 130, () => img.active && bob(scene, img, 7, 1500 + n * 170));
      });
      this.waiting = (this.maze.teddies ?? []).map((p) => this.wait(p.x, p.y, 0.8));
    }
    // Somebody waves from the other roof (on the silly ride everybody comes along already).
    if (!cfg.silly) this.goalTeddy = this.wait(g.houses.right + 20, g.roofY - 66, 0.95);
    else this.tip.setTint(0xff9fe0);
    gap.hero.pose('show');
  }
  private wait(x: number, y: number, size: number): Waiting {
    const img = this.gap.addTeddy(x, y, size);
    popIn(this.scene, img, 500, 450);
    return { img, bob: this.scene.tweens.add({ targets: img, y: y - 16, angle: { from: -8, to: 8 }, duration: 520, yoyo: true, repeat: -1, delay: 1000, ease: 'Sine.easeInOut' }) };
  }

  // --- drawing ------------------------------------------------------------------------------------------------------

  private press(p: Point): void {
    const { scene, gap } = this;
    this.ctx.hand.hide();
    if (this.state === 'ride') {
      const c = gap.hero.container;
      sparkleBurst(scene, c.x, c.y - 60, 8);
      app.audio.playSfx('giggle', { pitch: 1.1, volume: 0.6 });
      return;
    }
    if (this.state !== 'draw') return;
    // A touch on something in the way tickles it.
    const hit = blockAt(this.blocks, p, -SOFT);
    if (hit) {
      this.tickle(this.blocks.indexOf(hit));
      return this.lostTouch();
    }
    // A touch further back on the line: on from there.
    let near = -1;
    let best = 62;
    this.line.forEach((q, i) => {
      const d = Phaser.Math.Distance.BetweenPoints(p, q);
      if (d < best) [near, best] = [i, d];
    });
    if (near >= 0 && lengthOf(this.line.slice(near)) > 130) {
      this.line.length = near + 1;
      this.redraw();
      this.clearDots();
      app.audio.playSfx('rope', { pitch: 1.3 });
    }
    const c = gap.hero.container;
    if (Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y - 60) < 110) gap.hero.jump();
    // (Right at the end of the line it is in hand at once: pushing into the same cloud again is a new try.)
    if (Phaser.Math.Distance.BetweenPoints(this.end, p) < 130) this.holds = true;
    this.follow(p);
    if (!this.holds && this.state === 'draw') this.lostTouch();
  }
  /** Touching here and there without finding the line: show where it goes on (waiting for the idle hint would take forever). */
  private lostTouch(): void {
    this.lost++;
    if (this.lost % 3) return;
    if (this.lost > 5 && !this.cfg.silly) return this.help.show();
    app.voice.say(this.cfg.voice.hint, { interrupt: false });
    this.showStart();
  }
  /** The hand takes the line's end and pulls it a little way. */
  private showStart(): void {
    const way = this.way();
    if (way) this.ctx.hand.showDrag(this.end, this.partOf(way, 240));
  }

  /** The line's end goes to the finger, if the finger is close and nothing is in between. */
  private follow(raw: Point): void {
    const area = this.ctx.recipe.gap!.area;
    const p = besideEdge(this.blocks, { x: Phaser.Math.Clamp(raw.x, area.left, area.right), y: Phaser.Math.Clamp(raw.y, area.top, area.bottom) }, SOFT);
    const from = this.end;
    const far = Phaser.Math.Distance.BetweenPoints(from, p);
    if (far < 7) return;
    if (!this.holds) {
      if (far > REACH || walk(this.blocks, from, p).hit) return;
      this.holds = true;
    }
    const { at, hit } = walk(this.blocks, from, p);
    if (at !== from) this.add(at);
    if (hit) this.bump(hit);
    else this.tryGoal();
  }

  private add(p: Point): void {
    this.lost = 0;
    this.drawn += Phaser.Math.Distance.BetweenPoints(this.end, p);
    // (A quick finger skips a lot: the bits in between are filled in, so going back works anywhere.)
    for (const q of along([this.end, p], 24).slice(1)) this.line.push(q);
    this.line.push(p);
    this.rope?.draw(p.x, p.y, ROPE.r);
    if (this.flatRope) this.redraw();
    this.tip.setPosition(p.x, p.y);
    const now = this.scene.time.now;
    if (now - this.tickAt > 90) {
      this.tickAt = now;
      app.audio.playSfx('tick', { pitch: 0.8 + (p.x / 1600) * 0.8 });
    }
    // The stars go out where the line has been.
    for (const d of this.dots.filter((q) => Phaser.Math.Distance.BetweenPoints(q, p) < 55)) {
      this.dots.splice(this.dots.indexOf(d), 1);
      d.destroy();
    }
  }
  private redraw(): void {
    if (this.rope) {
      this.rope.clear();
      for (const p of this.line) this.rope.draw(p.x, p.y, ROPE.r);
    }
    const g = this.flatRope?.clear();
    if (this.line.length > 1) g?.lineStyle(ROPE.r * 2, ROPE.color).strokePoints(this.line as Phaser.Math.Vector2[]);
    this.tip.setPosition(this.end.x, this.end.y);
  }

  private tryGoal(): void {
    const { goal } = this.gap;
    if (Phaser.Math.Distance.BetweenPoints(this.end, goal) > SNAP || walk(this.blocks, this.end, goal).hit) {
      if (this.drawn > TANGLE) this.cfg.silly ? this.pullOn() : this.help.doIt();
      return;
    }
    this.add(goal);
    this.connected();
  }

  /** Boing! It stops right there. Nothing is lost: the line goes on from this spot. */
  private bump(b: Block): void {
    this.holds = false;
    const now = this.scene.time.now;
    if (now - this.boingAt > 350) {
      this.boingAt = now;
      this.tickle(this.blocks.indexOf(b));
      puff(this.scene, this.end.x, this.end.y, 0xffffff, 6);
      app.haptics.play('medium');
    }
    if (now - this.bumpedAt < ONE_BUMP) return;
    this.bumpedAt = now;
    this.help.wrongTry();
  }
  private tickle(i: number): void {
    const img = this.things[i];
    if (img) wobble(this.scene, img, 6);
    app.audio.playSfx('boing', { pitch: 0.9 + 0.15 * i });
  }

  // --- help -----------------------------------------------------------------------------------------------------------

  /** The way from the line's end to the goal, in corners. */
  private way(): Point[] | undefined {
    return wayThrough(this.blocks, this.ctx.recipe.gap!.area, this.end, this.gap.goal);
  }
  /** Straight on along the way, at most this far (a drag the hand can show). */
  private partOf(way: Point[], most: number): Point {
    const [a, b] = way;
    const d = Phaser.Math.Distance.BetweenPoints(a, b);
    // (A very short first bit: the hand goes on to the next corner.)
    if (d < 70 && way.length > 2) return this.partOf([a, way[2]], most);
    const k = Math.min(1, most / Math.max(1, d));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
  private clearDots(): void {
    for (const d of this.dots.splice(0)) d.destroy();
  }
  private glowWay(): void {
    this.clearDots();
    const way = this.way();
    if (!way) return;
    along(way, 72).slice(1).forEach((p, i) => {
      const d = sized(addArt(this.scene, p.x, p.y, this.ctx.recipe.gap!.star).setDepth(88), 0.42);
      popIn(this.scene, d, i * 45, 300);
      this.dots.push(d);
    });
    app.audio.playSfx('sparkle');
  }
  private showWay(): void {
    const way = this.way();
    if (way) this.ctx.hand.showDrag(this.end, this.partOf(way, 420), undefined, 0);
  }
  /** Still stuck (or one big tangle): Zip throws the next bit of rope himself. */
  private pullOn(): void {
    const way = this.way();
    if (!way || this.state !== 'draw') return;
    this.holds = false;
    this.state = 'auto';
    app.voice.say(this.cfg.voice.auto);
    this.glowWay();
    const all = along(way, 16).slice(1);
    const bit = this.drawn > TANGLE ? all : all.slice(0, 34);
    this.gap.hero.jump();
    app.audio.playSfx('rope');
    bit.forEach((p, i) =>
      this.scene.time.delayedCall(i * 24, () => {
        if (this.state === 'auto') this.add(p);
      }),
    );
    this.scene.time.delayedCall(bit.length * 24 + 60, () => {
      if (this.state !== 'auto') return;
      this.state = 'draw';
      if (bit.length === all.length) {
        this.add(this.gap.goal);
        this.connected();
      } else this.tryGoal();
    });
  }

  // --- the ride ------------------------------------------------------------------------------------------------------

  private ride?: Ride;
  private s = 0;
  private way1: 1 | -1 = 1;
  private pace = 0;
  private upside = false;
  private wheel?: Phaser.GameObjects.Image;

  private connected(): void {
    const { scene, cfg, gap } = this;
    this.state = 'rest';
    this.holds = false;
    this.rope?.lift();
    this.clearDots();
    this.ctx.hand.hide();
    this.tip.setVisible(false);
    if (!cfg.silly) this.levels.finished(this.help.result);
    sparkleBurst(scene, gap.goal.x, gap.goal.y, 20);
    app.audio.playSfx('ding');
    app.audio.playSfx('clunk', { volume: 0.6 });
    app.haptics.play('success');
    app.voice.say(cfg.voice.ride);
    this.ride = rideAlong(this.line);
    // Zip hops onto the rope.
    this.wheel = this.addWheel(gap.start, 1);
    gap.standing(false);
    gap.hero.jump();
    gap.hero.happy(true);
    gap.hero.pose('hang');
    gap.hero.grab(gap.start.x, gap.start.y);
    const to = this.hang(0, HANG.zip);
    scene.tweens.add({ targets: gap.hero.container, x: to.x, y: to.y, duration: 420, ease: 'Sine.easeInOut', onComplete: () => this.go() });
    if (cfg.silly) for (const img of gap.home.splice(0)) this.climbOn(img, 0);
  }
  private addWheel(p: Point, size: number): Phaser.GameObjects.Image {
    return sized(addArt(this.scene, p.x, p.y, this.ctx.recipe.gap!.pulley).setDepth(101), size);
  }
  /** Where somebody hangs who is at `s` on the line. */
  private hang(s: number, drop: number): Point & { turn: number } {
    const { x, y, turn } = this.ride!.at(s);
    return { x: x - Math.sin(turn) * drop, y: y + Math.cos(turn) * drop, turn };
  }
  private climbOn(img: Phaser.GameObjects.Image, s: number): void {
    this.scene.tweens.killTweensOf(img);
    sized(img, 1);
    this.riders.push({ img: img.setDepth(99), wheel: this.addWheel(this.ride!.at(s), 0.72), s });
  }
  private go(): void {
    this.s = 0;
    this.way1 = 1;
    this.pace = 0;
    this.upside = false;
    this.state = 'ride';
    app.audio.playSfx('whoosh');
    app.audio.playSfx('rise');
  }

  private tick(delta: number): void {
    const { ride } = this;
    if (!ride || (this.state !== 'ride' && !this.riders.length)) return;
    const moving = this.state === 'ride';
    const { hero } = this.gap;
    const fast = ride.speed * (this.way1 > 0 ? 1 : 1.25);
    if (moving) {
      this.pace = Math.min(1, this.pace + delta / 500);
      // Down is quicker than up, like on a real one.
      const down = Math.sin(ride.at(this.s).angle) * this.way1;
      this.s = Phaser.Math.Clamp(this.s + this.way1 * delta * fast * this.pace * (1 + 0.4 * down), 0, ride.length);
      const h = this.hang(this.s, HANG.zip);
      const on = ride.at(this.s);
      hero.container.setPosition(h.x, h.y);
      hero.grab(on.x, on.y);
      hero.lean(-h.turn);
      this.wheel!.setPosition(on.x, on.y).setAngle(this.wheel!.angle + this.way1 * delta * fast * 1.4);
      const over = Math.cos(h.turn) < -0.3;
      if (over && !this.upside) {
        app.audio.playSfx('giggle', { pitch: 1.25 });
        app.voice.say(this.cfg.voice.loop, { interrupt: false });
      }
      this.upside = over;
      const now = this.scene.time.now;
      if (now - this.tickAt > 170) {
        this.tickAt = now;
        app.audio.playSfx('skate', { pitch: 1.2 + 0.3 * down, volume: 0.5 });
      }
      if (this.way1 > 0) this.meet(on);
    }
    // The others follow behind him.
    this.riders.forEach((r, i) => {
      // (Once Zip is home, the first one comes all the way to the post, then the next.)
      const place = !moving && this.way1 < 0 ? i : i + 1;
      const to = Phaser.Math.Clamp(this.s - this.way1 * HANG.gap * place, 0, ride.length);
      // (A teddy who just climbed on waits until Zip is far enough ahead.)
      const want = this.way1 > 0 ? Math.max(r.s, to) : to;
      const most = delta * fast * 1.9;
      r.s += Phaser.Math.Clamp(want - r.s, -most, most);
      const h = this.hang(r.s, HANG.teddy);
      const on = ride.at(r.s);
      const k = Math.min(1, delta / 60);
      r.img.setPosition(r.img.x + (h.x - r.img.x) * k, r.img.y + (h.y - r.img.y) * k).setRotation(h.turn + 0.12 * Math.sin(this.scene.time.now / 130 + i));
      r.wheel.setPosition(on.x, on.y).setAngle(this.wheel?.angle ?? 0);
    });
    if (moving && this.s === (this.way1 > 0 ? ride.length : 0)) this.way1 > 0 ? this.arrived() : this.back();
    else if (!moving && this.way1 < 0) this.hopOff();
  }

  /** A teddy waiting along the way climbs on when Zip comes by. */
  private meet(on: Point): void {
    for (const w of [...this.waiting]) {
      if (Phaser.Math.Distance.Between(w.img.x, w.img.y, on.x, on.y + 60) > 190) continue;
      this.waiting.splice(this.waiting.indexOf(w), 1);
      this.pickUp(w, this.s);
      app.voice.say(this.cfg.voice.teddy, { interrupt: false });
    }
  }
  private pickUp(w: Waiting, s: number): void {
    w.bob.stop();
    this.climbOn(w.img, s);
    sparkleBurst(this.scene, w.img.x, w.img.y, 14);
    app.audio.playSfx('pop');
    app.audio.playSfx('squish', { volume: 0.6 });
    app.haptics.play('light');
  }

  /** On the other roof. */
  private arrived(): void {
    const { scene, cfg, gap } = this;
    this.state = 'rest';
    app.audio.playSfx('ding', { pitch: 1.2 });
    if (cfg.silly) return void scene.time.delayedCall(900, () => this.sillyEnd());
    if (this.goalTeddy) this.pickUp(this.goalTeddy, this.ride!.length);
    this.goalTeddy = undefined;
    // (Whoever the line went past from afar comes along too: nobody is left behind.)
    for (const w of this.waiting.splice(0)) this.pickUp(w, this.ride!.length);
    app.voice.say(cfg.voice.teddy, { interrupt: false });
    gap.hero.jump();
    scene.time.delayedCall(850, () => {
      this.way1 = -1;
      this.pace = 0;
      this.state = 'ride';
      app.audio.playSfx('whoosh', { pitch: 0.9 });
    });
  }

  /** Back home: Zip lands, and one teddy after the other hops off (see hopOff). */
  private back(): void {
    this.state = 'rest';
    this.land(this.gap.homeSpot);
  }
  private land(at: Point): void {
    const { scene, gap } = this;
    const { hero } = gap;
    hero.letGo();
    hero.lean(0);
    this.wheel?.destroy();
    this.wheel = undefined;
    hero.pose('fly');
    scene.tweens.add({
      targets: hero.container,
      ...at,
      duration: 320,
      ease: 'Quad.easeIn',
      onComplete: () => {
        gap.standing(true);
        hero.land();
        hero.pose('cheer');
        puff(scene, at.x, at.y + 110);
        app.audio.playSfx('thud', { volume: 0.7 });
        app.haptics.play('medium');
      },
    });
  }
  private hopOff(): void {
    const first = this.riders[0];
    if (first && first.s < 6) {
      this.riders.shift();
      first.wheel.destroy();
      this.gap.welcome(first.img);
      app.audio.playSfx('boing', { pitch: 1.3, volume: 0.6 });
    }
    if (!this.riders.length) this.roundDone();
  }
  private roundDone(): void {
    const { scene, cfg, gap } = this;
    if (!this.beginEnding()) return;
    this.ride = undefined;
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(350, () => {
      const c = gap.hero.container;
      confettiBurst(scene, c.x, c.y - 160, 40);
      app.audio.playSfx('cheer', { volume: 0.7 });
    });
    scene.time.delayedCall(1500, () => {
      scene.tweens.add({ targets: this.rope?.container ?? this.flatRope!, alpha: 0, duration: 400 });
      this.things.forEach((t) => scene.tweens.killTweensOf(t));
      scene.tweens.add({ targets: this.things, scale: 0, duration: 380, ease: 'Back.easeIn' });
    });
    scene.time.delayedCall(2000, () => {
      gap.hero.happy(false);
      gap.hero.pose('stand');
      this.finish();
    });
  }

  /** After the silly ride everybody tumbles onto the roof, dizzy. */
  private sillyEnd(): void {
    const { scene, cfg, gap } = this;
    if (!this.beginEnding()) return;
    const g = this.ctx.recipe.gap!;
    this.land(gap.stand(g.houses.right + 20));
    this.ride = undefined;
    this.riders.splice(0).forEach((r, i) => {
      r.wheel.destroy();
      const to = { x: g.houses.right - 60 + ((i * 67) % 220), y: g.roofY - 40 + (i % 2) * 22 };
      this.things.push(r.img);
      scene.tweens.add({ targets: r.img, x: to.x, angle: 360 * (i % 2 ? 1 : -1), duration: 620, delay: i * 90 });
      scene.tweens.add({ targets: r.img, y: to.y, duration: 620, delay: i * 90, ease: 'Bounce.easeOut', onComplete: () => r.img.active && scene.tweens.add({ targets: r.img, angle: { from: -10, to: 10 }, duration: 420, yoyo: true, repeat: -1 }) });
      scene.time.delayedCall(i * 90 + 260, () => app.audio.playSfx('boing', { pitch: 0.9 + i * 0.1, volume: 0.6 }));
    });
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(700, () => {
      confettiBurst(scene, g.houses.right - 100, g.roofY - 300);
      app.audio.playSfx('cheer');
    });
    scene.time.delayedCall(2600, () => this.finish());
  }
}
