import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { bob, popIn } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { DESIGN, RENDER_SCALE } from '../../layout';
import { Canvas } from '../Canvas';
import type { AliveStepConfig, Point } from '../types';
import { StudioStep } from './StudioStep';

/** Depths: the drawing, the things it makes, the car on top. */
const DEPTH = { draw: 110, flower: 120, cloud: 130, car: 140 };
/** A stroke shorter than this is a tap (stage px). */
const TAP = 110;
/** Road: how wide (radius) and its color; the car's speed (stage px per ms). */
const ROAD = { r: 44, color: 0x6e7380, edge: 0x4a4f5c, dash: 0xffe066, speed: 0.6 };
/** Rain cloud scribble: brush size, color. */
const CLOUD = { r: 30, color: 0xeaf2ff, min: 280, max: 620 };
/** Fireworks: brush size, how far apart the bursts are, the most bursts in one line. */
const FIRE = { r: 15, gap: 150, most: 8 };

interface Flower {
  img: Phaser.GameObjects.Image;
  at: Point;
  bloomed: boolean;
}

/**
 * MAGIC DRAWINGS: the child draws anywhere on the screen, and the drawing comes alive.
 * - road: the line turns into a road and Bear's car drives along it (any shape: loops,
 *   zigzags, uphill...). A tap honks the horn.
 * - rain: a scribble puffs into a cloud; it floats over a flower bud and rains, and the
 *   flower blooms. Every flower blooming = done.
 * - fireworks: on the night sky, the line bursts into fireworks all along it.
 * Nothing can go wrong: every line does something.
 */
export class AliveStep extends StudioStep<AliveStepConfig> {
  private canvas!: Canvas;
  private points: Point[] = [];
  /** Road: the last few dots of road, painted again after each new bit of edge. */
  private tail: Point[] = [];
  private drawing = false;
  private busy = false;
  private rounds = 0;
  private hue = Math.random();
  private lastSound = 0;
  private car?: Phaser.GameObjects.Image;
  private flowers: Flower[] = [];
  private things: Phaser.GameObjects.GameObject[] = [];

  start(): void {
    const { scene, cfg } = this;
    this.studio.hidePalette();
    // The whole screen is the paper. (Soft lines, so it doesn't need full sharpness.)
    this.canvas = new Canvas(scene, DESIGN.cx, DESIGN.cy, DESIGN.width, DESIGN.height, Math.min(1.2, RENDER_SCALE)).setDepth(DEPTH.draw);
    this.onCleanup(() => {
      this.canvas.destroy();
      this.car?.destroy();
      this.flowers.forEach((f) => f.img.destroy());
      this.things.forEach((t) => t.destroy());
    });
    if (cfg.kind === 'road' && cfg.car) {
      const c = cfg.car;
      this.car = addArt(scene, c.at.x, c.at.y, c.key).setDepth(DEPTH.car);
      setBaseScale(this.car, this.car.scaleX * c.scale);
      popIn(scene, this.car, 300);
    }
    if (cfg.kind === 'rain' && cfg.flowers) {
      const f = cfg.flowers;
      f.spots.forEach((at, i) => {
        const img = addArt(scene, at.x, at.y, f.bud).setOrigin(0.5, 1).setDepth(DEPTH.flower);
        setBaseScale(img, img.scaleX * f.scale);
        popIn(scene, img, 200 + i * 100);
        this.flowers.push({ img, at, bloomed: false });
      });
    }
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (!this.canvas.contains(pt.x, pt.y)) return;
      this.ctx.hand.hide();
      this.drawing = true;
      this.points = [pt];
      this.tail = [];
      this.ink(pt, pt);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.drawing || !p.isDown) return;
      const pt = this.canvas.clamp(this.stagePoint(p));
      const last = this.points[this.points.length - 1];
      if (Phaser.Math.Distance.BetweenPoints(pt, last) < 6) return;
      this.ink(last, pt);
      this.points.push(pt);
    });
    this.onInput('pointerup', () => {
      if (!this.drawing) return;
      this.drawing = false;
      this.letGo();
    });

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy || this.drawing) return;
      if (cfg.kind === 'road' && this.car) this.ctx.hand.showDrag({ x: this.car.x + 60, y: this.car.y }, { x: Math.min(1400, this.car.x + 700), y: this.car.y - 260 });
      else if (cfg.kind === 'rain') {
        const f = this.flowers.find((x) => !x.bloomed);
        if (f) this.ctx.hand.showDrag({ x: f.at.x - 160, y: 330 }, { x: f.at.x + 160, y: 380 });
      } else this.ctx.hand.showDrag({ x: 400, y: 500 }, { x: 1200, y: 350 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** The line as it's drawn (looks different for each kind). */
  private ink(a: Point, b: Point): void {
    const c = this.canvas;
    const { scene } = this;
    switch (this.cfg.kind) {
      case 'road': {
        // The dark edge first, then the grey road on top, so the edge shows only along the
        // sides. The last bit of road is painted again too: the new edge dots overlap it.
        const fresh: Point[] = a === b ? [a] : [];
        Canvas.along(a, b, 8, (x, y) => fresh.push({ x, y }));
        fresh.forEach((q) => c.dot(q.x, q.y, ROAD.r + 6, ROAD.edge, 1, 'round'));
        this.tail.push(...fresh);
        this.tail.forEach((q) => c.dot(q.x, q.y, ROAD.r, ROAD.color, 1, 'round'));
        this.tail.splice(0, Math.max(0, this.tail.length - 8));
        break;
      }
      case 'rain':
        Canvas.along(a, b, 7, (x, y) => c.dot(x, y, CLOUD.r, CLOUD.color, 0.9, 'soft'));
        c.dot(a.x, a.y, CLOUD.r, CLOUD.color, 0.9, 'soft');
        break;
      case 'fireworks':
        Canvas.along(a, b, 5, (x, y) => {
          this.hue = (this.hue + 0.006) % 1;
          c.dot(x, y, FIRE.r, Phaser.Display.Color.HSVToRGB(this.hue, 0.7, 1).color, 0.9, 'soft');
          c.dot(x, y, FIRE.r * 0.4, 0xffffff, 0.9, 'soft');
        });
        break;
    }
    const d = Phaser.Math.Distance.BetweenPoints(a, b);
    if (d > 2 && scene.time.now - this.lastSound > 120) {
      this.lastSound = scene.time.now;
      app.audio.playSfx('brush', { volume: 0.45, pitch: 0.85 + Math.min(0.4, d / 80) });
    }
  }

  /** How long the line is. */
  private get length(): number {
    let L = 0;
    for (let i = 1; i < this.points.length; i++) L += Phaser.Math.Distance.BetweenPoints(this.points[i - 1], this.points[i]);
    return L;
  }

  /** The finger lifted: now the drawing does its thing. */
  private letGo(): void {
    const tap = this.length < TAP;
    switch (this.cfg.kind) {
      case 'road':
        return tap ? this.honk() : this.drive();
      case 'rain':
        return this.rain();
      case 'fireworks':
        return this.fireworks();
    }
  }

  /** Fades the drawing away and clears it. */
  private wipe(delay = 0): void {
    const img = this.canvas.image;
    this.scene.tweens.add({
      targets: img,
      alpha: 0,
      delay,
      duration: 450,
      onComplete: () => {
        this.canvas.clear();
        img.setAlpha(1);
      },
    });
  }

  // ---- road ---------------------------------------------------------------------------

  private honk(): void {
    this.wipe();
    if (!this.car) return;
    app.audio.playSfx('honk');
    app.haptics.play('light');
    this.scene.tweens.add({ targets: this.car, y: this.car.y - 30, duration: 140, yoyo: true, ease: 'Sine.easeOut' });
  }

  /** The line becomes a road (yellow dashes down the middle) and the car drives it. */
  private drive(): void {
    const { scene, cfg } = this;
    const car = this.car;
    if (!car) return;
    this.busy = true;
    const pts = this.points;
    // The dashes.
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      Canvas.along(pts[i - 1], pts[i], 4, (x, y) => {
        run += 4;
        if (run % 60 < 26) this.canvas.dot(x, y, 6, ROAD.dash, 1, 'round');
      });
    }
    sparkleBurst(scene, pts[0].x, pts[0].y, 8);
    // Lengths along the road, to drive at a steady speed.
    const at: number[] = [0];
    for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Phaser.Math.Distance.BetweenPoints(pts[i - 1], pts[i]));
    const L = at[at.length - 1];
    const lift = car.displayHeight * 0.32; // (the car's wheels sit on the road's middle)
    // Hop to the start of the road, then off it goes.
    app.audio.playSfx('boing', { volume: 0.5 });
    scene.tweens.add({
      targets: car,
      x: pts[0].x,
      y: pts[0].y - lift,
      duration: 450,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        app.audio.playSfx('vroom');
        app.haptics.play('medium');
        let k = 1;
        scene.tweens.addCounter({
          from: 0,
          to: L,
          duration: Math.max(900, L / ROAD.speed),
          ease: 'Sine.easeInOut',
          onUpdate: (tw) => {
            const d = tw.getValue() ?? 0;
            while (k < at.length - 1 && at[k] < d) k++;
            const a = pts[k - 1];
            const b = pts[k];
            const t = at[k] > at[k - 1] ? (d - at[k - 1]) / (at[k] - at[k - 1]) : 1;
            const ang = Phaser.Math.Angle.Between(a.x, a.y, b.x, b.y);
            const left = Math.cos(ang) < 0;
            const turn = Phaser.Math.RadToDeg(left ? ang - Math.PI : ang);
            car.setFlipX(left);
            car.setAngle(car.angle + Phaser.Math.Angle.ShortestBetween(car.angle, turn) * 0.25);
            // (Up off the road along its normal, so the wheels sit on it whatever the angle.)
            const up = Phaser.Math.DegToRad(car.angle) - Math.PI / 2;
            car.setPosition(a.x + (b.x - a.x) * t + Math.cos(up) * lift, a.y + (b.y - a.y) * t + Math.sin(up) * lift);
          },
          onComplete: () => {
            scene.tweens.add({ targets: car, angle: 0, duration: 300 });
            app.audio.playSfx('honk');
            sparkleBurst(scene, car.x, car.y - 40, 12);
            this.studio.cheerBear();
            this.rounds++;
            this.wipe(300);
            if (this.rounds >= cfg.rounds) return this.complete();
            if (cfg.voice.again) app.voice.say(cfg.voice.again);
            scene.time.delayedCall(700, () => (this.busy = false));
          },
        });
      },
    });
  }

  // ---- rain ---------------------------------------------------------------------------

  /** The scribble puffs into a cloud, floats over a bud and rains on it. */
  private rain(): void {
    const { scene, cfg } = this;
    if (!cfg.cloud) return;
    this.busy = true;
    const xs = this.points.map((p) => p.x);
    const ys = this.points.map((p) => p.y);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const cx = (x0 + x1) / 2;
    const cy = Math.min(560, (Math.min(...ys) + Math.max(...ys)) / 2);
    const w = Phaser.Math.Clamp(x1 - x0 + 80, CLOUD.min, CLOUD.max);
    this.wipe();
    const cloud = addArt(scene, cx, cy, cfg.cloud).setDepth(DEPTH.cloud);
    const k = w / cloud.width;
    cloud.setScale(k * 0.4);
    setBaseScale(cloud, k);
    this.things.push(cloud);
    scene.tweens.add({ targets: cloud, scale: k, duration: 400, ease: 'Back.easeOut' });
    app.audio.playSfx('whoosh');
    // Float over the nearest bud still waiting for rain (if it isn't over one already).
    const waiting = this.flowers.filter((f) => !f.bloomed);
    const under = (x: number) => waiting.filter((f) => Math.abs(f.at.x - x) < w / 2);
    let tx = cx;
    if (!under(cx).length && waiting.length) {
      const near = waiting.reduce((a, b) => (Math.abs(a.at.x - cx) < Math.abs(b.at.x - cx) ? a : b));
      tx = near.at.x;
    }
    scene.tweens.add({
      targets: cloud,
      x: tx,
      delay: 350,
      duration: Math.min(1200, 200 + Math.abs(tx - cx) * 1.2),
      ease: 'Sine.easeInOut',
      onComplete: () => {
        // Rain!
        const drops = scene.add.particles(0, 0, 'fx.dot', {
          x: { min: tx - w * 0.38, max: tx + w * 0.38 },
          y: cloud.y + cloud.displayHeight * 0.3,
          speedY: { min: 700, max: 900 },
          lifespan: 700,
          scaleX: 0.12 / RENDER_SCALE,
          scaleY: 0.32 / RENDER_SCALE,
          tint: [0x6cc4ff, 0x9fdcff, 0x3f9ad6],
          alpha: { start: 0.9, end: 0.5 },
          frequency: 18,
          quantity: 2,
        });
        drops.setDepth(DEPTH.flower + 1);
        this.things.push(drops);
        app.audio.playSfx('rain');
        app.haptics.play('light');
        const wet = under(tx);
        scene.time.delayedCall(1100, () => wet.forEach((f, i) => scene.time.delayedCall(i * 200, () => this.bloom(f))));
        scene.time.delayedCall(2000, () => {
          drops.stop();
          scene.tweens.add({ targets: cloud, y: cloud.y - 140, alpha: 0, duration: 900, delay: 300, onComplete: () => cloud.setVisible(false) });
          scene.time.delayedCall(700, () => {
            if (this.flowers.every((f) => f.bloomed)) return this.complete();
            if (cfg.voice.again) app.voice.say(cfg.voice.again);
            this.busy = false;
          });
        });
      },
    });
  }

  private bloom(f: Flower): void {
    const { scene, cfg } = this;
    if (f.bloomed || !cfg.flowers) return;
    f.bloomed = true;
    const keys = cfg.flowers.bloom;
    const key = keys[this.flowers.indexOf(f) % keys.length];
    // It grows up tall, then pops open.
    const b = baseScale(f.img);
    scene.tweens.add({
      targets: f.img,
      scaleY: b.y * 1.4,
      duration: 260,
      ease: 'Sine.easeIn',
      onComplete: () => {
        f.img.setTexture(key);
        setBaseScale(f.img, b.x);
        popIn(scene, f.img, 0, 500);
        bob(scene, f.img, 4, 1500);
        sparkleBurst(scene, f.at.x, f.at.y - f.img.displayHeight * 0.8, 12, [0xffffff, 0xffe066, 0xff8fb3]);
        app.audio.playSfx('pop', { pitch: 1 + Math.random() * 0.3 });
        app.audio.playSfx('sparkle', { volume: 0.5 });
      },
    });
  }

  // ---- fireworks ---------------------------------------------------------------------

  private fireworks(): void {
    const { scene, cfg } = this;
    this.busy = true;
    // Points along the line, evenly spaced.
    const spots: Point[] = [this.points[0]];
    let run = 0;
    for (let i = 1; i < this.points.length && spots.length < FIRE.most; i++) {
      run += Phaser.Math.Distance.BetweenPoints(this.points[i - 1], this.points[i]);
      if (run >= FIRE.gap) {
        spots.push(this.points[i]);
        run = 0;
      }
    }
    spots.forEach((p, i) => scene.time.delayedCall(i * 170, () => this.burst(p.x, p.y)));
    this.wipe(spots.length * 170);
    scene.time.delayedCall(spots.length * 170 + 900, () => {
      this.rounds++;
      if (this.rounds >= cfg.rounds) return this.complete();
      if (cfg.voice.again && this.rounds % 2 === 0) app.voice.say(cfg.voice.again);
      this.busy = false;
    });
  }

  /** One firework: a ring of colored sparks that droop and fade, and a twinkle. */
  private burst(x: number, y: number): void {
    const { scene } = this;
    const color = Phaser.Display.Color.HSVToRGB(Math.random(), 0.65, 1).color;
    const e = scene.add.particles(x, y, 'fx.dot', {
      speed: { min: 180, max: 460 },
      gravityY: 260,
      lifespan: { min: 800, max: 1300 },
      scale: { start: 0.32 / RENDER_SCALE, end: 0 },
      alpha: { start: 1, end: 0.2 },
      tint: [color, 0xffffff, color],
      emitting: false,
    });
    e.setDepth(DEPTH.cloud);
    e.explode(40);
    scene.time.delayedCall(1500, () => e.destroy());
    sparkleBurst(scene, x, y, 8, [0xffffff, color]);
    app.audio.playSfx('firework', { pitch: 0.85 + Math.random() * 0.3 });
    app.haptics.play('light');
  }

  private complete(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    confettiBurst(scene, DESIGN.cx, 400);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.studio.cheerBear();
    this.studio.bear.hop(40);
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(2800, () => this.finish());
  }
}
