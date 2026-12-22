import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { Canvas } from '../../studio/Canvas';
import { layerFor, type Trail } from '../../three/mode';
import type { Point, SledStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** A line shorter than this is a tap (stage px). */
const TAP = 110;
/** The snowy hill: its width (radius), edge and snow colors; sledding speed (stage px per ms). */
const HILL = { r: 34, edge: 0xa9c8e8, snow: 0xffffff, speed: 0.75 };

/**
 * SLEDDING: draw a hill (any line: up, down, loops...) and Bear sleds along it, faster and
 * faster. With `jump`, at the end of the hill he flies off into a big soft snow pile. Then
 * the sled zips back for another go. A tap makes Bear bounce in his sled.
 */
export class SledStep extends WinterStep<SledStepConfig> {
  /** The hill: painted, or in 3D a real roll of snow. */
  private canvas?: Canvas;
  private snow?: Trail;
  private points: Point[] = [];
  private tail: Point[] = [];
  private drawing = false;
  private busy = false;
  private rides = 0;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    this.snow = layerFor(scene)?.makeTrail(scene, 'snow');
    if (this.snow) this.snow.container.setDepth(DEPTH.thing);
    else this.canvas = new Canvas(scene, DESIGN.cx, DESIGN.cy, DESIGN.width, DESIGN.height, 1).setDepth(DEPTH.thing);
    this.onCleanup(() => (this.snow ?? this.canvas)?.destroy());
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      this.ctx.hand.hide();
      this.drawing = true;
      this.points = [pt];
      this.tail = [];
      this.ink(pt, pt);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.drawing || !p.isDown) return;
      const at = this.stagePoint(p);
      const pt = { x: Phaser.Math.Clamp(at.x, 0, DESIGN.width), y: Phaser.Math.Clamp(at.y, 0, DESIGN.height) };
      const last = this.points[this.points.length - 1];
      if (Phaser.Math.Distance.BetweenPoints(pt, last) < 6) return;
      this.ink(last, pt);
      this.points.push(pt);
    });
    this.onInput('pointerup', () => {
      if (!this.drawing) return;
      this.drawing = false;
      if (this.length < TAP) {
        this.wipe();
        this.winter.bear.hop(30);
        app.audio.playSfx('boing', { pitch: 1.2 });
        app.audio.playSfx('jingle', { volume: 0.5 });
      } else this.ride();
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.drawing) return;
      const s = this.winter.sled.container;
      this.ctx.hand.showDrag({ x: s.x + 80, y: s.y - 160 }, { x: s.x + 760, y: s.y + 120 });
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  /** The hill as it's drawn: a band of white snow with a pale blue edge. */
  private ink(a: Point, b: Point): void {
    const c = this.canvas;
    this.snow?.draw(b.x, b.y, HILL.r);
    if (c) {
      const fresh: Point[] = a === b ? [a] : [];
      Canvas.along(a, b, 8, (x, y) => fresh.push({ x, y }));
      fresh.forEach((q) => c.dot(q.x, q.y + 6, HILL.r + 6, HILL.edge, 1, 'round'));
      this.tail.push(...fresh);
      this.tail.forEach((q) => c.dot(q.x, q.y, HILL.r, HILL.snow, 1, 'round'));
      this.tail.splice(0, Math.max(0, this.tail.length - 8));
    }
    const now = this.scene.time.now;
    if (now - this.lastSound > 130 && a !== b) {
      this.lastSound = now;
      app.audio.playSfx('crunch', { volume: 0.5, pitch: 1.2 });
    }
  }

  private get length(): number {
    let L = 0;
    for (let i = 1; i < this.points.length; i++) L += Phaser.Math.Distance.BetweenPoints(this.points[i - 1], this.points[i]);
    return L;
  }

  private wipe(delay = 0): void {
    const img = this.snow?.container ?? this.canvas!.image;
    this.scene.tweens.add({
      targets: img,
      alpha: 0,
      delay,
      duration: 450,
      onComplete: () => {
        (this.snow ?? this.canvas)?.clear();
        img.setAlpha(1);
      },
    });
  }

  /** Bear's sled hops onto the start of the hill and slides all the way along it. */
  private ride(): void {
    const { scene } = this;
    this.busy = true;
    const sled = this.winter.sled.container;
    const pts = this.points;
    const at: number[] = [0];
    for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Phaser.Math.Distance.BetweenPoints(pts[i - 1], pts[i]));
    const L = at[at.length - 1];
    const lift = HILL.r * 0.5;
    sparkleBurst(scene, pts[0].x, pts[0].y, 8);
    app.audio.playSfx('boing', { volume: 0.5 });
    scene.tweens.add({
      targets: sled,
      x: pts[0].x,
      y: pts[0].y - lift,
      duration: 450,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        app.audio.playSfx('whoosh');
        app.audio.playSfx('jingle');
        app.haptics.play('medium');
        let k = 1;
        scene.tweens.addCounter({
          from: 0,
          to: L,
          duration: Math.max(1000, L / HILL.speed),
          ease: 'Sine.easeIn',
          onUpdate: (tw) => {
            const d = tw.getValue() ?? 0;
            while (k < at.length - 1 && at[k] < d) k++;
            const a = pts[k - 1];
            const b = pts[k];
            const t = at[k] > at[k - 1] ? (d - at[k - 1]) / (at[k] - at[k - 1]) : 1;
            const ang = Phaser.Math.Angle.Between(a.x, a.y, b.x, b.y);
            const left = Math.cos(ang) < 0;
            const turn = Phaser.Math.RadToDeg(left ? ang - Math.PI : ang);
            sled.setScale(left ? -1 : 1, 1);
            sled.setAngle(sled.angle + Phaser.Math.Angle.ShortestBetween(sled.angle, turn) * 0.25);
            const up = Phaser.Math.DegToRad(sled.angle) - Math.PI / 2;
            sled.setPosition(a.x + (b.x - a.x) * t + Math.cos(up) * lift, a.y + (b.y - a.y) * t + Math.sin(up) * lift);
            if (Math.random() < 0.25) puff(scene, sled.x, sled.y, 0xffffff, 1);
          },
          onComplete: () => (this.cfg.jump ? this.jump(pts) : this.stop()),
        });
      },
    });
  }

  /** The end of an ordinary ride: a little slide, a puff of snow, a cheer. */
  private stop(): void {
    const { scene } = this;
    const sled = this.winter.sled.container;
    const dir = sled.scaleX < 0 ? -1 : 1;
    scene.tweens.add({ targets: sled, x: sled.x + dir * 70, angle: 0, duration: 400, ease: 'Quad.easeOut' });
    puff(scene, sled.x + dir * 80, sled.y, 0xffffff, 14);
    app.audio.playSfx('crunch');
    this.landed(500);
  }

  /** Off the end of the hill... into a big soft snow pile! */
  private jump(pts: Point[]): void {
    const { scene, cfg } = this;
    const sled = this.winter.sled.container;
    const dir = sled.scaleX < 0 ? -1 : 1;
    const end = pts[pts.length - 1];
    const land = { x: Phaser.Math.Clamp(end.x + dir * 300, 220, 1380), y: Phaser.Math.Clamp(end.y + 120, 760, 1100) };
    const pile = addArt(scene, land.x, land.y + 50, cfg.jump!.pile).setOrigin(0.5, 1).setDepth(DEPTH.sled + 5);
    setBaseScale(pile, pile.scaleX);
    popIn(scene, pile, 0, 300);
    app.audio.playSfx('whoosh', { pitch: 1.2 });
    scene.tweens.add({ targets: sled, x: land.x, duration: 700, ease: 'Linear' });
    scene.tweens.add({ targets: sled, angle: dir * -10, duration: 350, yoyo: true });
    scene.tweens.add({
      targets: sled,
      y: { from: sled.y, to: Math.min(sled.y, land.y) - 180 },
      duration: 330,
      ease: 'Quad.easeOut',
      onComplete: () =>
        scene.tweens.add({
          targets: sled,
          y: land.y + 20,
          duration: 370,
          ease: 'Quad.easeIn',
          onComplete: () => {
            puff(scene, land.x, land.y - 30, 0xffffff, 30);
            sparkleBurst(scene, land.x, land.y - 80, 14);
            app.audio.playSfx('thud');
            app.audio.playSfx('crunch', { pitch: 0.7 });
            app.haptics.play('success');
            scene.tweens.add({ targets: pile, alpha: 0, delay: 1100, duration: 400, onComplete: () => pile.destroy() });
            this.landed(900);
          },
        }),
    });
  }

  /** Bear giggles, then the sled zips back to the start for another go (or the step ends). */
  private landed(wait: number): void {
    const { scene, cfg } = this;
    this.rides++;
    this.winter.cheerBear();
    this.wipe(300);
    const done = this.rides >= cfg.rides;
    if (done) {
      app.voice.say(cfg.voice.done);
      if (this.beginEnding()) scene.time.delayedCall(wait + 1800, () => this.finish());
    } else app.voice.say(cfg.voice.again);
    const home = this.ctx.recipe.sled!.at;
    const sled = this.winter.sled.container;
    scene.time.delayedCall(wait, () =>
      scene.tweens.add({
        targets: sled,
        x: home.x,
        y: home.y,
        angle: 0,
        duration: 700,
        ease: 'Sine.easeInOut',
        onStart: () => sled.setScale(home.x < sled.x ? -1 : 1, 1),
        onComplete: () => {
          sled.setScale(1, 1);
          if (!done) this.busy = false;
        },
      }),
    );
  }
}
