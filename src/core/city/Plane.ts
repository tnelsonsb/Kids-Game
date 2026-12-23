import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { puff } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { layerFor } from '../three/mode';
import { BACK_3D, setToy, YAW_3D } from '../three/Model3D';
import type { Bear } from '../ui/Bear';
import type { Passenger } from './Passenger';

const A = 'airport.';
type P = { x: number; y: number };

/** The three cabin windows (their middles), filled from the front to the back. */
const WINDOWS: P[] = [{ x: 0, y: -217 }, { x: -95, y: -217 }, { x: -190, y: -217 }];
/** How big a face at a window is, and how far behind the wall it is (3D, 100 px = 1). */
const FACE = 0.4;
const ROOM = 54;
/** Bear's seat at the front. */
const COCKPIT: P = { x: 215, y: -205 };
/** The door: its left edge (it swings around that) and its middle's height. */
const DOOR: P = { x: 63, y: -186 };
/** In 3D the door's hinge is this far in front of the plane's middle (see scripts/models/airport.ts). */
const DOOR_OUT = 1.04;
const DOOR_OPEN = -1.9;
/** The wheels: the front one and the back ones. */
const WHEELS = [250, -40];
/** The middle of its body above the ground. */
const MIDDLE = 195;

/**
 * BEAR'S PLANE (facing right). (0, 0) is the ground under its middle. Bear sits at the front, three
 * friends look out of the windows, the door opens and shuts, and the wheels fold away in the air.
 */
export class Plane {
  readonly container: Phaser.GameObjects.Container;
  readonly riders: Passenger[] = [];
  /** The ground its shadow lies on (undefined = up in the sky: no shadow). */
  ground?: number;
  private door: Phaser.GameObjects.Container;
  private doorAt = { v: 0 };
  private wheels: Phaser.GameObjects.Image[];
  private wheelSize: number;
  private hull: Phaser.GameObjects.Image;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    groundY: number,
    depth: number,
  ) {
    this.ground = groundY;
    this.wheels = WHEELS.map((wx) => addArt(scene, wx, -50, A + 'gear'));
    this.wheelSize = this.wheels[0].scaleY;
    this.hull = addArt(scene, 0, -215, A + 'plane');
    this.door = scene.add.container(DOOR.x, DOOR.y, [addArt(scene, 0, 0, A + 'door').setOrigin(0, 0.5)]);
    this.door.setData(BACK_3D, -DOOR_OUT);
    this.container = scene.add.container(x, groundY, [addArt(scene, 0, -215, A + 'plane-back'), ...this.wheels, this.hull, this.door]).setDepth(depth);
    setBaseScale(this.container, 1);
    setToy(this.container, { yaw: -0.2, pitch: 0.1, side: 1.1, seat: 0.25, front: 3, whole: true });
    groundShadow(scene, this.container, { width: 720, height: 90, feet: 0 }, () => this.ground ?? null);
  }

  get x(): number {
    return this.container.x;
  }

  get size(): number {
    return this.container.scaleY;
  }

  /** The middle of its body, on the stage. */
  get middle(): P {
    return this.spot({ x: 0, y: -MIDDLE });
  }

  /** Stand (or fly) here: `y` = the ground under its wheels. */
  place(x: number, y: number, size = this.size, angle = 0): void {
    this.container.setPosition(x, y).setScale(size).setAngle(angle);
    setBaseScale(this.container, size);
    this.container.setVisible(x > VIEW_EDGE.left - 480 * size && x < VIEW_EDGE.right + 480 * size);
  }

  /** A spot on it, on the stage. */
  spot(p: P): P {
    const m = this.container.getWorldTransformMatrix();
    const q = m.transformPoint(p.x, p.y);
    return { x: q.x, y: q.y };
  }

  /** The bottom of the doorway, on the stage. */
  get doorway(): P {
    return this.spot({ x: DOOR.x + 35, y: DOOR.y + 70 });
  }

  /** Is this stage point on the plane? */
  hits(pt: P): boolean {
    const m = this.middle;
    return Math.abs(pt.x - m.x) < 460 * this.size && Math.abs(pt.y - m.y) < 230 * this.size;
  }

  seat(bear: Bear): void {
    this.container.addAt(bear.container, 1);
    bear.pose('drive');
    const [s, dy] = layerFor(this.scene) ? [0.23, 30] : [0.24, 26];
    bear.container.setPosition(COCKPIT.x, COCKPIT.y + dy).setScale(s);
    setBaseScale(bear.container, s);
  }

  /** The next free window is theirs. */
  board(p: Passenger): void {
    const w = WINDOWS[this.riders.length];
    if (!w) return;
    this.riders.push(p);
    this.container.addAt(p.container, 1);
    p.container.setAlpha(1).setVisible(true);
    p.container.setData(BACK_3D, -0.35);
    p.lookOut(w.x - 9, w.y, FACE, ROOM);
  }

  openDoor(open: boolean, ms = 420): void {
    const { scene, door, doorAt } = this;
    const show = () => {
      if (!door.active) return;
      door.setData(YAW_3D, DOOR_OPEN * doorAt.v);
      if (!layerFor(scene)) door.setScale(1 - doorAt.v * 0.82, 1);
    };
    scene.tweens.killTweensOf(doorAt);
    if (!ms) {
      doorAt.v = open ? 1 : 0;
      show();
      return;
    }
    scene.tweens.add({ targets: doorAt, v: open ? 1 : 0, duration: ms, ease: 'Sine.easeInOut', onUpdate: show, onComplete: show });
  }

  /** Wheels away (or out again). */
  foldWheels(away: boolean, ms = 700): void {
    for (const w of this.wheels) {
      this.scene.tweens.killTweensOf(w);
      if (!away) w.setVisible(true);
      this.scene.tweens.add({ targets: w, scaleY: away ? 0.05 : this.wheelSize, y: away ? -96 : -50, duration: Math.max(1, ms), onComplete: () => w.setVisible(!away) });
    }
  }

  /** A little white puff behind the engine. */
  puff(count = 3): void {
    const p = this.spot({ x: -140, y: -98 });
    puff(this.scene, p.x, p.y, 0xffffff, count);
  }

  /** Everyone at the windows bounces. */
  cheer(): void {
    this.riders.forEach((p, i) => this.scene.time.delayedCall(i * 130, () => p.container.active && p.hop(9)));
  }

  /** Somebody touched it: a friend says something. */
  poke(): void {
    app.audio.playSfx('belt', { volume: 0.6 });
    if (this.riders.length) Phaser.Utils.Array.GetRandom(this.riders).hop(9);
  }

  /** It rolls over the ground this far: a tiny shake. */
  rumble(along: number, groundY: number, much = 1): void {
    this.container.y = groundY + Math.sin(along / 26) * 1.6 * much;
  }

  /** Drives there over the ground. */
  driveTo(x: number, ms: number, done?: () => void, ease = 'Sine.easeInOut'): void {
    const { scene, container } = this;
    const y = container.y;
    const at = { x: container.x };
    scene.tweens.add({
      targets: at,
      x,
      duration: ms,
      ease,
      onUpdate: () => {
        this.place(at.x, y);
        this.rumble(at.x, y);
      },
      onComplete: () => {
        container.y = y;
        done?.();
      },
    });
  }
}
