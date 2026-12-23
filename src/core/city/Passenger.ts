import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { Animal } from '../farm/Animal';
import { squash } from '../fx/juice';
import { puff } from '../fx/particles';
import { groundShadow } from '../three/groundShadow';
import { setToy } from '../three/Model3D';
import type { PassengerSpec } from './types';

type P = { x: number; y: number };
/** How far a riding animal turns toward us (radians): its body goes behind its head, so two fit in a car. */
const RIDING_YAW = 1.0;

/**
 * SOMEBODY WHO TAKES THE TRAIN (or the plane): one of the farm's animals, or a box of apples. (0, 0) is the
 * ground under them. They wait on the platform, hop into a car, ride along, and hop off again.
 */
export class Passenger {
  readonly container: Phaser.GameObjects.Container;
  private animal?: Animal;
  /** Where the ground is while they're in the air (their shadow stays there). */
  private ground?: number;
  /** In the air right now. */
  flying = false;

  constructor(
    private scene: Phaser.Scene,
    readonly spec: PassengerSpec,
    x: number,
    y: number,
    depth: number,
  ) {
    if (spec.kind === 'apples') {
      this.container = scene.add.container(x, y, [addArt(scene, 0, -78, spec.key!)]).setDepth(depth).setScale(spec.scale);
      setBaseScale(this.container, spec.scale);
      setToy(this.container, { yaw: -0.25, pitch: 0.16, side: 0.48, seat: 0, whole: true });
      groundShadow(scene, this.container, { width: 210, height: 60, feet: 0 }, () => this.ground);
    } else {
      this.animal = new Animal(scene, spec.kind, x, y, depth, spec.scale);
      this.container = this.animal.container;
    }
  }

  get isHen(): boolean {
    return this.spec.kind === 'chicken';
  }

  /** The middle of them, on the stage. */
  get middle(): P {
    const m = this.container.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty - this.high * 0.5 };
  }

  /** How high they are (stage px). */
  get high(): number {
    return (this.animal?.rig.height ?? 156) * this.spec.scale;
  }

  /** Its own sound ("Moo!"); the apples rattle. */
  speak(): void {
    if (this.animal) this.animal.speak();
    else app.audio.playSfx('thud', { volume: 0.5, pitch: 1.4 });
  }

  /** Mouth going, without a voice (somebody else is talking). */
  chatter(ms = 700): void {
    this.animal?.talk(ms);
  }

  /** Through the air in an arc to a stage spot (growing or shrinking to `scale`). */
  jump(to: P, ms: number, high: number, done: () => void, scale = this.spec.scale): void {
    const c = this.container;
    const from = { x: c.x, y: c.y, s: c.scaleX };
    const t = { v: 0 };
    this.flying = true;
    this.scene.tweens.killTweensOf(c);
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        if (!c.active) return;
        c.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * high);
        c.setScale(Phaser.Math.Linear(from.s, scale, t.v));
      },
      onComplete: () => {
        this.flying = false;
        setBaseScale(c, scale);
        if (c.active) done();
      },
    });
  }

  /** Landed on the platform. */
  land(): void {
    squash(this.scene, this.container, 0.12);
    puff(this.scene, this.container.x, this.container.y, 0xe8ddc8, 5);
    app.audio.playSfx('thud', { volume: 0.5 });
  }

  /** In a train car (or on the roof): this spot inside it. Faces us. */
  sit(x: number, y: number): void {
    this.animal?.ride(RIDING_YAW, this.spec.back);
    this.container.setPosition(x, y);
    // (On a train that is drawn smaller, they are too.)
    this.container.setScale(this.spec.scale).setAngle(0);
    setBaseScale(this.container, this.spec.scale);
  }

  /** At a window of the plane: its face is at this spot, `scale` big; the rest of it isn't seen (long ears make it smaller: they stay `room` px under the roof). */
  lookOut(x: number, y: number, scale: number, room: number): void {
    const { animal, container: c } = this;
    if (animal) {
      const face = animal.rig.neck.y - 50;
      scale = Math.min(scale, room / (animal.rig.height + face));
      animal.headOnly(true);
      x -= animal.rig.neck.x * scale;
      y -= face * scale;
    }
    c.setPosition(x, y).setScale(scale).setAngle(0);
    setBaseScale(c, scale);
  }

  /** Out of the train: on the stage again, right where they sat. */
  standUp(): void {
    const c = this.container;
    const m = c.getWorldTransformMatrix();
    const s = Math.hypot(m.a, m.b);
    const at = { x: m.tx, y: m.ty };
    c.parentContainer?.remove(c);
    this.scene.add.existing(c);
    c.setPosition(at.x, at.y).setScale(s);
    this.animal?.ride();
  }

  /** A happy little hop, in the car or on the ground. */
  hop(high = 26): void {
    if (this.flying) return;
    const c = this.container;
    if (c.getData('hopping')) return;
    c.setData('hopping', true);
    const y = c.y;
    const t = { v: 0 };
    if (!c.parentContainer) this.ground = y;
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: 320,
      onUpdate: () => c.active && !this.flying && (c.y = y - Math.sin(t.v * Math.PI) * high),
      onComplete: () => {
        if (!c.active) return;
        c.setData('hopping', false);
        this.ground = undefined;
        if (!this.flying) c.y = y;
      },
    });
  }

  destroy(): void {
    if (this.animal) this.animal.destroy();
    else this.container.destroy();
  }
}
