import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { groundShadow } from '../../three/groundShadow';
import { layerFor, type Trail } from '../../three/mode';
import { rollBy, setToy } from '../../three/Model3D';
import { Canvas } from '../../studio/Canvas';
import { SNOW_3D } from '../Snowman';
import type { Point, RollStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** A new snowball starts this big (stage px across). */
const START = 80;
/** Where a snowball can roll (stage): the snowy ground. */
const AREA = { left: 160, right: 1440, top: 640, bottom: 1110 };
/** A tap rolls the ball toward the finger and counts as this much rolling. */
const TAP_ROLL = 240;

/**
 * ROLL THE SNOWBALLS: a little snowball sits in the snow. Push it around with a finger
 * (it rolls along under the finger, or toward a tap) and it grows bigger and bigger,
 * leaving tracks. Big enough, it rolls over to the snowman's spot and lands on the stack.
 * Three snowballs, biggest first: a snowman!
 */
export class RollStep extends WinterStep<RollStepConfig> {
  /** The tracks in the snow: painted, or in 3D a real groove. */
  private tracks?: Canvas;
  private groove?: Trail;
  private ball?: Phaser.GameObjects.Image;
  private index = 0;
  private rolled = 0;
  private held = false;
  private busy = true;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    this.groove = layerFor(scene)?.makeTrail(scene, 'track');
    if (this.groove) this.groove.container.setDepth(DEPTH.thing - 5);
    else this.tracks = new Canvas(scene, DESIGN.cx, DESIGN.cy, DESIGN.width, DESIGN.height, 1).setDepth(DEPTH.thing - 5);
    this.onCleanup(() => (this.groove ?? this.tracks)?.destroy());
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.newBall();

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || !this.ball || this.isEnding) return;
      this.ctx.hand.hide();
      const pt = this.stagePoint(p);
      const r = this.ball.displayWidth / 2;
      if (Phaser.Math.Distance.Between(pt.x, pt.y, this.ball.x, this.ball.y) < r + 110) this.held = true;
      else this.nudge(pt);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !this.ball || !p.isDown || this.busy) return;
      const pt = this.stagePoint(p);
      this.rollTo(pt);
    });
    this.onInput('pointerup', () => (this.held = false));
    this.ctx.setHint((count) => {
      if (!this.ball || this.busy) return;
      const b = this.ball;
      const to = { x: b.x < DESIGN.cx ? b.x + 420 : b.x - 420, y: Phaser.Math.Clamp(b.y + 60, AREA.top, AREA.bottom) };
      this.ctx.hand.showDrag({ x: b.x, y: b.y }, to);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  /** The next little snowball pops up in the snow. */
  private newBall(): void {
    const { scene, cfg } = this;
    const at = cfg.starts[this.index % cfg.starts.length];
    const ball = addArt(scene, at.x, at.y, cfg.ball).setDepth(DEPTH.thing + 10);
    this.ball = ball;
    this.setSize(START);
    setToy(ball, SNOW_3D);
    this.groove?.lift();
    groundShadow(scene, ball, { width: ball.width * 1.05, height: ball.width * 0.3, feet: ball.width * 0.46 }, () => (this.ball === ball && !this.busy ? undefined : null));
    popIn(scene, ball, 100);
    puff(scene, at.x, at.y + 30, 0xffffff, 10);
    app.audio.playSfx('pop');
    this.rolled = 0;
    this.onCleanup(() => {
      if (ball.active && ball.parentContainer === null) ball.destroy();
    });
    scene.time.delayedCall(400, () => (this.busy = false));
  }

  /** The ball's size on the stage (px across). */
  private setSize(size: number): void {
    const b = this.ball!;
    const k = (b.scaleX / b.displayWidth) * size;
    b.setScale(k);
    setBaseScale(b, k);
  }

  private get target(): number {
    return this.cfg.sizes[this.index];
  }

  /** A tap: the ball rolls a little way toward the finger by itself. */
  private nudge(pt: Point): void {
    const b = this.ball!;
    const ang = Phaser.Math.Angle.Between(b.x, b.y, pt.x, pt.y);
    const d = Math.min(TAP_ROLL, Phaser.Math.Distance.Between(b.x, b.y, pt.x, pt.y));
    const from = { x: b.x, y: b.y };
    this.scene.tweens.addCounter({
      from: 0,
      to: d,
      duration: 450,
      ease: 'Sine.easeOut',
      onUpdate: (tw) => {
        const v = tw.getValue() ?? 0;
        if (!this.busy) this.rollTo({ x: from.x + Math.cos(ang) * v, y: from.y + Math.sin(ang) * v });
      },
    });
  }

  /** The ball rolls to a spot: it turns, grows, leaves a track. */
  private rollTo(pt: Point): void {
    const b = this.ball!;
    const r = b.displayWidth / 2;
    const x = Phaser.Math.Clamp(pt.x, AREA.left + r * 0.5, AREA.right - r * 0.5);
    const y = Phaser.Math.Clamp(pt.y, AREA.top, AREA.bottom - r * 0.4);
    const d = Phaser.Math.Distance.Between(b.x, b.y, x, y);
    if (d < 1) return;
    // A track of packed snow under it.
    const ground = { x: b.x, y: b.y + r * 0.7 };
    if (this.groove) {
      this.groove.draw(x, y + r * 0.7, r * 0.55);
      rollBy(b, x - b.x, y - b.y, r);
    } else {
      Canvas.along(ground, { x, y: y + r * 0.7 }, 10, (tx, ty) => this.tracks?.dot(tx, ty, r * 0.55, this.cfg.track, 0.35, 'soft'));
      b.angle += ((x - b.x) / r) * (180 / Math.PI);
    }
    b.setPosition(x, y);
    this.rolled += d;
    const grown = Math.min(1, this.rolled / this.cfg.rollDistance);
    this.setSize(START + (this.target - START) * grown);
    const now = this.scene.time.now;
    if (now - this.lastSound > 140) {
      this.lastSound = now;
      app.audio.playSfx('crunch', { pitch: 1.2 - grown * 0.5 });
      app.haptics.play('light');
    }
    if (grown >= 1) this.stack();
  }

  /** Big enough! It rolls over to the snowman and lands on top. */
  private stack(): void {
    const { scene, cfg } = this;
    const b = this.ball!;
    this.busy = true;
    this.held = false;
    this.ctx.hand.hide();
    const snowman = this.winter.snowman(cfg.base);
    const spot = snowman.nextSpot(this.target);
    sparkleBurst(scene, b.x, b.y, 12);
    app.audio.playSfx('sparkle');
    const size = this.target;
    // (Up and over, onto the stack.)
    let was = b.x;
    const rolling = () => {
      if (this.groove) rollBy(b, b.x - was, 0, size / 2);
      was = b.x;
    };
    scene.tweens.add({ targets: b, x: spot.x, duration: 700, ease: 'Sine.easeInOut', onUpdate: rolling });
    scene.tweens.add({
      targets: b,
      y: { from: b.y, to: spot.y },
      angle: this.groove ? 0 : b.angle + (spot.x > b.x ? 200 : -200),
      duration: 700,
      ease: this.index === 0 ? 'Sine.easeInOut' : 'Back.easeOut',
      onComplete: () => {
        b.setAngle(0);
        snowman.addBall(b, size);
        squash(scene, snowman.container, 0.12);
        puff(scene, spot.x, spot.y + size / 2, 0xffffff, 14);
        app.audio.playSfx('thud');
        app.haptics.play('medium');
        this.index++;
        this.ball = undefined;
        if (this.index >= cfg.sizes.length) return this.done();
        app.voice.say(cfg.voice.hint);
        scene.time.delayedCall(500, () => this.newBall());
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const s = this.winter.snowman();
    sparkleBurst(scene, s.middle.x, s.middle.y, 22);
    app.audio.playSfx('jingle');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    this.winter.cheerBear();
    scene.time.delayedCall(1800, () => this.finish());
  }
}
