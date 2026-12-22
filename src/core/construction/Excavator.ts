import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { groundShadow } from '../three/groundShadow';
import { layerFor } from '../three/mode';
import { setToy } from '../three/Model3D';
import type { Bear } from '../ui/Bear';
import { EXCAVATOR as RIG } from './rigs';
import { MACHINE_3D, onStage } from './Truck';

const K = 'construction.';
/** Bear's size in the cab. */
const BEAR_SCALE = 0.34;
/** Where Bear sits among the excavator's pieces: just in front of the cab's inside. */
const SEAT_INDEX = 1;
/** How quickly the bucket catches up with where it should be (per frame, 0..1). */
const FOLLOW = 0.35;

type P = { x: number; y: number };

/**
 * THE EXCAVATOR (facing right), with Bear in a hard hat in the cab. Its arm is three
 * pieces (boom, stick, bucket) that bend like a real one: you say where the BUCKET
 * should be and the arm works out the angles (two-joint "reach", like an elbow).
 * The bucket can't go behind the cab or below the ground; it just reaches as far as
 * it can, so it can never look broken.
 */
export class Excavator {
  readonly container: Phaser.GameObjects.Container;
  private boom: Phaser.GameObjects.Image;
  private stick: Phaser.GameObjects.Image;
  private bucket: Phaser.GameObjects.Container;
  private bucketDirt: Phaser.GameObjects.Image;
  /** Where the bucket's pin is heading, and where it is now (excavator coordinates). */
  private goal: P;
  private pin: P;
  private time = 0;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
  ) {
    this.container = scene.add.container(x, y).setDepth(100);
    setBaseScale(this.container, 1);
    setToy(this.container, { ...MACHINE_3D, side: 0.5, seat: -0.1, front: 3 });
    groundShadow(scene, this.container, { width: 520, height: 100, feet: 0 });
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    const interior = at(RIG.interior, 'exc-interior');
    const body = at(RIG.body, 'exc-body');
    const glass = at(RIG.glass, 'exc-glass');
    this.boom = addArt(scene, RIG.pivot.x, RIG.pivot.y, K + 'exc-boom').setOrigin(RIG.boomOrigin.x, RIG.boomOrigin.y);
    this.stick = addArt(scene, 0, 0, K + 'exc-stick').setOrigin(RIG.stickOrigin.x, RIG.stickOrigin.y);
    const b = addArt(scene, 0, 0, K + 'exc-bucket').setOrigin(RIG.bucketOrigin.x, RIG.bucketOrigin.y);
    this.bucketDirt = addArt(scene, 0, 0, K + 'exc-bucket-dirt').setOrigin(RIG.bucketOrigin.x, RIG.bucketOrigin.y).setVisible(false);
    // Dirt sits inside the scoop, so it goes in front of the bucket's back.
    this.bucket = scene.add.container(0, 0, [b, this.bucketDirt]);
    this.container.add([interior, body, glass, this.boom, this.stick, this.bucket]);

    this.goal = this.rest;
    this.pin = { ...this.goal };
    this.solve();
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  /** Bear climbs into the cab. */
  seat(bear: Bear): void {
    this.container.addAt(bear.container, SEAT_INDEX);
    bear.pose('drive');
    const scale = layerFor(this.scene) ? 0.24 : BEAR_SCALE; // (in 3D his hat has to fit under a real roof)
    bear.container.setPosition(RIG.driver.x, RIG.driver.y).setScale(scale);
    setBaseScale(bear.container, scale);
  }

  /** Trundle away (or back) to x in `ms`, rocking a little on its tracks. */
  driveTo(x: number, ms: number, done?: () => void): void {
    this.container.setVisible(true);
    const y = this.container.y;
    this.scene.tweens.add({
      targets: this.container,
      x,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => (this.container.y = y + Math.sin(this.container.x / 18) * 2),
      onComplete: () => {
        this.container.y = y;
        // Gone off the stage: hide it (and its arm stops working out its angles).
        this.container.setVisible(onStage(this.container.x));
        done?.();
      },
    });
  }

  /** Where the bucket waits when nobody is using it (out in front, a bit up). */
  get rest(): P {
    return { x: RIG.pivot.x + 400, y: RIG.pivot.y - 20 };
  }

  /** Send the bucket's SCOOP (the middle of the bucket, where the dirt is) towards a stage point. */
  reachTo(stage: P): void {
    this.goal = this.clamp(this.toLocal({ x: stage.x - RIG.scoop.x, y: stage.y - RIG.scoop.y }));
  }

  /** Send the bucket back to its resting spot. */
  goRest(): void {
    this.goal = this.rest;
  }

  /** Move the bucket's scoop smoothly to a stage point in `ms`, then call `done`. */
  swingTo(stage: P, ms: number, done?: () => void): void {
    const from = { ...this.goal };
    const to = this.clamp(this.toLocal({ x: stage.x - RIG.scoop.x, y: stage.y - RIG.scoop.y }));
    const t = { v: 0 };
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        // A little arc upward on the way, like a real swing.
        const lift = Math.sin(t.v * Math.PI) * 90;
        this.goal = { x: Phaser.Math.Linear(from.x, to.x, t.v), y: Phaser.Math.Linear(from.y, to.y, t.v) - lift };
      },
      onComplete: () => done?.(),
    });
  }

  /** Where the scoop is on the stage right now. */
  get scoop(): P {
    return this.toStage({ x: this.pin.x + RIG.scoop.x, y: this.pin.y + RIG.scoop.y });
  }

  /** Show (or empty) the dirt in the bucket. */
  setFull(full: boolean): void {
    this.bucketDirt.setVisible(full);
  }

  get full(): boolean {
    return this.bucketDirt.visible;
  }

  /** Tip the bucket over (dirt falls out), then back. */
  tipOut(onTipped?: () => void): void {
    this.scene.tweens.killTweensOf(this.bucket);
    this.scene.tweens.add({
      targets: this.bucket,
      angle: -95,
      duration: 260,
      ease: 'Sine.easeOut',
      onComplete: () => {
        onTipped?.();
        this.scene.tweens.add({ targets: this.bucket, angle: 0, delay: 260, duration: 260, ease: 'Sine.easeInOut' });
      },
    });
  }

  /** A quick scrape wiggle of the bucket. */
  wiggle(): void {
    if (this.scene.tweens.isTweening(this.bucket)) return;
    this.scene.tweens.add({ targets: this.bucket, angle: { from: -14, to: 0 }, duration: 180, ease: 'Sine.easeOut' });
  }

  private toLocal(p: P): P {
    return { x: p.x - this.container.x, y: p.y - this.container.y };
  }

  private toStage(p: P): P {
    return { x: p.x + this.container.x, y: p.y + this.container.y };
  }

  /** Keep the bucket in front of the cab, above the ground, and within the arm's reach. */
  private clamp(p: P): P {
    const minX = RIG.pivot.x + 110;
    const maxY = -150; // the bucket hangs about this far below its pin
    const q = { x: Math.max(minX, p.x), y: Math.min(maxY, p.y) };
    const dx = q.x - RIG.pivot.x;
    const dy = q.y - RIG.pivot.y;
    const d = Math.hypot(dx, dy);
    const max = RIG.boom + RIG.stick - 4;
    return d > max ? { x: RIG.pivot.x + (dx * max) / d, y: RIG.pivot.y + (dy * max) / d } : q;
  }

  private update(_t: number, delta: number): void {
    if (!this.container.visible) return;
    this.time += delta;
    // The arm never stands perfectly still: a slow breathing sway.
    const sway = Math.sin(this.time / 600) * 4;
    this.pin.x += (this.goal.x - this.pin.x) * FOLLOW;
    this.pin.y += (this.goal.y + sway - this.pin.y) * FOLLOW;
    this.solve();
  }

  /** The "elbow" maths: given the bucket pin, find the boom and stick angles. */
  private solve(): void {
    const L1 = RIG.boom;
    const L2 = RIG.stick;
    const P = RIG.pivot;
    const dx = this.pin.x - P.x;
    const dy = this.pin.y - P.y;
    const d = Phaser.Math.Clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 1);
    const a = Math.atan2(dy, dx);
    const bend = Math.acos(Phaser.Math.Clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const boomAngle = a - bend; // elbow up
    const elbow = { x: P.x + Math.cos(boomAngle) * L1, y: P.y + Math.sin(boomAngle) * L1 };
    const tip = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d };
    this.boom.setRotation(boomAngle);
    this.stick.setPosition(elbow.x, elbow.y).setRotation(Math.atan2(tip.y - elbow.y, tip.x - elbow.x));
    this.bucket.setPosition(tip.x, tip.y);
  }
}
