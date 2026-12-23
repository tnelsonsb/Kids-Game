import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { puff } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { layerFor } from '../three/mode';
import { setToy, type Toy } from '../three/Model3D';
import type { Bear } from '../ui/Bear';
import type { Passenger } from './Passenger';

const T = 'train.';
type P = { x: number; y: number };

/** In 3D: every wagon is turned a little toward us (only a little, or its wheels would leave the rails). */
const WAGON_3D: Toy = { yaw: -0.13, pitch: 0.14, side: 0.68, seat: -0.12, front: 2.4, whole: true };

/** From the engine's middle to the first car's middle, and from one car to the next. */
const FIRST = 392;
const NEXT = 334;
/** The two places to sit in a car, and how high its floor is. */
const SEATS = [66, -66];
const FLOOR = -76;
/** Bear's place at the lever, and the engine's roof and funnel. */
const CAB: P = { x: -124, y: -158 };
const ROOF: P = { x: -128, y: -280 };
const FUNNEL: P = { x: 123, y: -292 };
/** The engine puffs once every so many stage px. */
const PUFF_EVERY = 150;

/**
 * Anything on rails: its container's (0, 0) is the top of the near rail under its middle.
 * Pieces inside it turn into one solid thing in 3D; riders sit between them.
 */
abstract class Wagon {
  readonly container: Phaser.GameObjects.Container;
  private wheels: Array<{ img: Phaser.GameObjects.Image; r: number }> = [];

  constructor(
    protected scene: Phaser.Scene,
    x: number,
    y: number,
    depth: number,
    shadow: number,
  ) {
    this.container = scene.add.container(x, y).setDepth(depth);
    setBaseScale(this.container, 1);
    setToy(this.container, WAGON_3D);
    groundShadow(scene, this.container, { width: shadow, height: 60, feet: 4 });
  }

  /** Wheels standing on the rail: [x, size] (1 = 100 px high). */
  protected addWheels(list: Array<[number, number]>): Phaser.GameObjects.Image[] {
    const imgs = list.map(([x, size]) => {
      const img = addArt(this.scene, x, -50 * size, T + 'wheel');
      img.setScale(img.scaleX * size);
      this.wheels.push({ img, r: 50 * size });
      return img;
    });
    return imgs;
  }

  /** Its wheels turn as if it rolled this far. */
  roll(dx: number): void {
    for (const w of this.wheels) w.img.angle += (dx / w.r / this.container.scaleY) * (180 / Math.PI);
  }

  /** A spot on it, on the stage. */
  spot(p: P): P {
    const c = this.container;
    return { x: c.x + p.x * c.scaleX, y: c.y + p.y * c.scaleY };
  }

  /** A little bounce (something landed on it, or it's happy). */
  bump(high = 10): void {
    const { scene, container } = this;
    const at = { v: 0 };
    const y = this.railY;
    scene.tweens.add({ targets: at, v: 1, duration: 260, onUpdate: () => (container.y = y - Math.sin(at.v * Math.PI) * high), onComplete: () => (container.y = y) });
  }

  /** Where the rail is (it stands on it, except in the middle of a bounce). */
  railY = 0;
}

/** One of the colored cars, open on top: two can ride in it. */
export class TrainCar extends Wagon {
  readonly riders: Array<Passenger | undefined> = [undefined, undefined];

  constructor(scene: Phaser.Scene, readonly color: number, readonly voice: string, x: number, y: number, depth: number) {
    super(scene, x, y, depth, 380);
    this.railY = y;
    this.container.add([
      addArt(scene, 0, -90, T + 'car-back'),
      addArt(scene, 0, -90, T + 'car').setTint(color),
      ...this.addWheels([[-88, 0.66], [88, 0.66]]),
    ]);
  }

  /** The free seat nearest to this stage x (-1 = full). */
  freeSeat(x = this.container.x): number {
    const free = [0, 1].filter((i) => !this.riders[i]);
    if (!free.length) return -1;
    return free.sort((a, b) => Math.abs(this.seatAt(a).x - x) - Math.abs(this.seatAt(b).x - x))[0];
  }

  seatAt(i: number): P {
    return this.spot({ x: SEATS[i], y: FLOOR });
  }

  /** A rider sits down (behind the near side). */
  board(p: Passenger, i: number): void {
    this.riders[i] = p;
    this.container.addAt(p.container, 1);
    p.sit(SEATS[i], FLOOR);
  }

  /** Whoever gets off next. */
  leave(p: Passenger): void {
    const i = this.riders.indexOf(p);
    if (i >= 0) this.riders[i] = undefined;
  }

  get list(): Passenger[] {
    return this.riders.filter((r): r is Passenger => !!r);
  }
}

/** The steam engine, with Bear at the lever. */
class Engine extends Wagon {
  constructor(scene: Phaser.Scene, x: number, y: number, depth: number) {
    super(scene, x, y, depth, 560);
    this.railY = y;
    this.container.add([
      addArt(scene, 0, -155, T + 'engine-back'),
      addArt(scene, 0, -155, T + 'engine'),
      ...this.addWheels([[-134, 0.94], [-24, 0.94], [84, 0.64], [156, 0.64]]),
    ]);
  }

  seat(bear: Bear): void {
    this.container.addAt(bear.container, 1);
    bear.pose('drive');
    const [s, x, y] = layerFor(this.scene) ? [0.25, CAB.x, CAB.y + 18] : [0.28, CAB.x, CAB.y - 14];
    bear.container.setPosition(x, y).setScale(s);
    setBaseScale(bear.container, s);
  }
}

/**
 * THE TRAIN: the engine in front (facing right) and the cars hooked on behind it, in the order
 * the child chose. It moves as one: `x` is the engine's middle. The hen may ride on the roof.
 */
export class Train {
  readonly engine: Engine;
  readonly cars: TrainCar[] = [];
  /** Who rides on the engine's roof. */
  onRoof?: Passenger;
  /** Behind a tunnel's wall: its smoke isn't seen. */
  hidden = false;
  private size = 1;
  private sincePuff = 0;
  private tween?: Phaser.Tweens.Tween;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    readonly railY: number,
    readonly depth: number,
  ) {
    this.engine = new Engine(scene, x, railY, depth);
  }

  get x(): number {
    return this.engine.container.x;
  }

  /** Behind the engine: where car number `i` stands. */
  slotX(i: number): number {
    return this.x - (FIRST + i * NEXT) * this.size;
  }

  /** From the engine's nose to the end of the last car. */
  get length(): number {
    return (230 + FIRST + Math.max(0, this.cars.length - 1) * NEXT + 160) * this.size;
  }

  hook(car: TrainCar): void {
    this.cars.push(car);
    car.container.setDepth(this.depth - this.cars.length);
    this.moveTo(this.x);
  }

  setSize(size: number): void {
    this.size = size;
    for (const w of this.all) {
      w.container.setScale(size);
      setBaseScale(w.container, size);
    }
    this.moveTo(this.x);
  }

  /** The whole train stands here (nothing rolls). */
  moveTo(x: number): void {
    this.engine.container.x = x;
    this.cars.forEach((c, i) => (c.container.x = this.slotX(i)));
    for (const w of this.all) w.container.setVisible(w.container.x > VIEW_EDGE.left - 260 && w.container.x < VIEW_EDGE.right + 260);
  }

  private get all(): Wagon[] {
    return [this.engine, ...this.cars];
  }

  /** It rolled this far: wheels turn, the engine puffs and chugs, the cars rock a little. */
  roll(dx: number, along = this.x): void {
    this.all.forEach((w, i) => {
      w.roll(dx);
      w.container.y = this.railY + Math.sin((along + i * 90) / 34) * 1.6;
    });
    this.sincePuff += Math.abs(dx);
    if (this.sincePuff < PUFF_EVERY) return;
    this.sincePuff = 0;
    this.puff();
    app.audio.playSfx('chug', { volume: 0.7, pitch: 0.95 + Math.random() * 0.1 });
  }

  stop(): void {
    for (const w of this.all) w.container.y = this.railY;
  }

  /** Drive there in `ms` (slowly at first), then `done`. */
  driveTo(x: number, ms: number, done?: () => void, ease = 'Sine.easeInOut'): void {
    this.tween?.remove();
    const at = { x: this.x };
    let last = at.x;
    this.tween = this.scene.tweens.add({
      targets: at,
      x,
      duration: ms,
      ease,
      onUpdate: () => {
        this.moveTo(at.x);
        this.roll(at.x - last);
        last = at.x;
      },
      onComplete: () => {
        this.stop();
        done?.();
      },
    });
  }

  /** A white cloud out of the funnel. */
  puff(count = 3): void {
    const p = this.engine.spot(FUNNEL);
    if (this.engine.container.visible && !this.hidden) puff(this.scene, p.x, p.y, 0xffffff, count);
  }

  /** Choo, choo! */
  whistle(volume = 0.8): void {
    app.audio.playSfx('whistle', { volume });
    app.haptics.play('medium');
    this.puff(8);
  }

  bump(): void {
    this.all.forEach((w, i) => this.scene.time.delayedCall(i * 70, () => w.bump(7)));
  }

  /** Where the smoke comes out, on the stage. */
  get funnel(): P {
    return this.engine.spot(FUNNEL);
  }

  /** The roof of the engine's cab, on the stage. */
  get roof(): P {
    return this.engine.spot(ROOF);
  }

  /** Up on the roof! (It happens in the dark of the tunnel.) */
  toRoof(p: Passenger): void {
    this.carOf(p)?.leave(p);
    this.onRoof = p;
    this.engine.container.add(p.container);
    p.sit(ROOF.x, ROOF.y);
  }

  carOf(p: Passenger): TrainCar | undefined {
    return this.cars.find((c) => c.riders.includes(p));
  }

  /** Everyone on board. */
  get riders(): Passenger[] {
    return [...this.cars.flatMap((c) => c.list), ...(this.onRoof ? [this.onRoof] : [])];
  }

  /** They get off: their place is free, and they stand on the stage again, right where they sat. */
  unload(p: Passenger): void {
    this.carOf(p)?.leave(p);
    if (this.onRoof === p) this.onRoof = undefined;
    p.standUp();
  }

  /** Is this stage point on the engine? On which car? */
  onEngine(pt: P): boolean {
    return Math.abs(pt.x - this.x) < 230 * this.size && pt.y < this.railY + 60 && pt.y > this.railY - 420;
  }

  carAt(pt: P): TrainCar | undefined {
    if (pt.y > this.railY + 60 || pt.y < this.railY - 420) return undefined;
    return this.cars.find((c) => Math.abs(pt.x - c.container.x) < (NEXT / 2) * this.size);
  }
}
