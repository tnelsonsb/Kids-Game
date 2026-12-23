import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { Truck } from '../construction/Truck';
import { layerFor } from '../three/mode';
import type { Bear } from '../ui/Bear';
import { GARBAGE_TRUCK as RIG } from './rigs';

const K = 'garbage.';
type P = { x: number; y: number };

/** How far the arm swings to tip a bin into the box (degrees). */
const ARM_SWING = 128;
/** The bin's lid falls open while the arm goes from here to the top (0..1). */
const LID_FROM = 0.55;
/** How much of its length the load loses when it is squeezed all the way. */
const SQUEEZE = 0.55;

/**
 * THE GARBAGE TRUCK (facing right): the cab with Bear, an arm that lifts a bin over the
 * cab and tips it in, and a box with a big window, so the load shows. The box squeezes its
 * load and tips up around its hinge at the back, where a gate swings open.
 * Pieces and joints: rigs.ts (made by scripts/make-city-art.py).
 */
export class GarbageTruck extends Truck {
  private box: Phaser.GameObjects.Container;
  private load: Phaser.GameObjects.Image;
  private press: Phaser.GameObjects.Image;
  private gate: Phaser.GameObjects.Image;
  private arm: Phaser.GameObjects.Container;
  private holder: Phaser.GameObjects.Container;
  private lid: Phaser.GameObjects.Image;
  private bin: Phaser.GameObjects.Image;
  /** How full it is, how far squeezed, and how much has slid out (all 0..1). */
  private full = 0;
  private squeezed = 0;
  private out = 0;

  constructor(scene: Phaser.Scene, x: number, groundY: number, depth: number) {
    super(scene, x, groundY - RIG.groundOffset, depth, RIG.wheelRadius, RIG.driver);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    const jointed = (p: P, key: string, o: P) => at(p, key).setOrigin(o.x, o.y);
    this.load = jointed(RIG.loadAt, 'load', RIG.loadOrigin).setVisible(false);
    this.press = jointed(RIG.pressAt, 'press', RIG.pressOrigin);
    this.gate = jointed(RIG.gateAt, 'gate', RIG.gateOrigin);
    this.box = scene.add.container(RIG.hinge.x, RIG.hinge.y, [at(RIG.boxBack, 'box-back'), this.load, this.press, at(RIG.box, 'box'), this.gate]);
    this.bin = addArt(scene, 0, 0, K + 'bin');
    this.lid = jointed(RIG.lidAt, 'bin-lid', RIG.lidOrigin);
    this.holder = scene.add.container(RIG.binAt.x, RIG.binAt.y, [this.bin, this.lid]).setVisible(false);
    this.arm = scene.add.container(RIG.armAt.x, RIG.armAt.y, [this.holder, jointed({ x: 0, y: 0 }, 'arm', RIG.armOrigin)]);
    this.container.add([at(RIG.interior, 'truck-interior'), this.box, at(RIG.body, 'truck-body'), at(RIG.glass, 'truck-glass'), this.arm, ...this.addWheels(RIG.wheels, K + 'wheel')]);
  }

  /** (In 3D this cab's roof is low: Bear sits deeper, so his cap stays inside and his face shows.) */
  override seat(bear: Bear): void {
    super.seat(bear);
    if (!layerFor(this.scene)) return;
    bear.container.setScale(0.215).setY(RIG.driver.y + 36);
    setBaseScale(bear.container, 0.215);
  }

  /** Put its wheels on this ground, at this size. */
  standOn(groundY: number, scale: number): number {
    return groundY - RIG.groundOffset * scale;
  }

  /** A spot on the truck (its own px) on the stage. */
  private spot(x: number, y: number): P {
    const c = this.container;
    return { x: c.x + x * c.scaleX, y: c.y + y * c.scaleY };
  }

  /** Where a bin's middle is when the arm has it, down in front (stage px from the truck's middle). */
  static readonly BIN_X = RIG.armAt.x + RIG.binAt.x;

  /** The opening on top of the box. */
  get funnel(): P {
    return this.spot(RIG.hinge.x + 154, RIG.hinge.y - 200);
  }

  /** The middle of the window. */
  get window(): P {
    return this.spot(RIG.hinge.x + 174, RIG.hinge.y - 95);
  }

  /** The bottom of the back end, where everything slides out. */
  get mouth(): P {
    return this.spot(RIG.hinge.x - 10, RIG.hinge.y - 30);
  }

  /** Is this stage point on the truck? (generous) */
  hits(pt: P): boolean {
    const c = this.container;
    return Math.abs(pt.x - c.x) < 330 * c.scaleX && Math.abs(pt.y - c.y) < 230 * c.scaleY;
  }

  /** The arm takes hold of a bin of this color (or lets go of it). */
  hold(color?: number): void {
    this.holder.setVisible(color !== undefined);
    if (color === undefined) return;
    this.bin.setTint(color);
    this.lid.setTint(color);
  }

  /** The arm: 0 = down in front, 1 = up over the box with the bin upside down. */
  setArm(p: number): void {
    this.arm.setAngle(-ARM_SWING * p);
    this.lid.setAngle(120 * Phaser.Math.Clamp((p - LID_FROM) / (1 - LID_FROM), 0, 1));
  }

  /** How full the box is (0..1). */
  setFull(full: number): void {
    this.full = full;
    this.show();
  }

  get fullness(): number {
    return this.full;
  }

  /** The press: 0 = back, 1 = the load is squeezed as far as it goes. */
  setSqueeze(p: number): void {
    this.squeezed = p;
    this.movePress(p);
    this.show();
  }

  movePress(p: number): void {
    const right = RIG.loadAt.x + (RIG.pressAt.x - RIG.loadAt.x) * (1 - SQUEEZE * p);
    this.press.setX(right);
  }

  /** Tip the box up to `degrees`, the gate open, with `out` (0..1) of the load slid out. */
  setTilt(degrees: number, out: number): void {
    this.box.setAngle(-degrees);
    // (The gate hangs straight down, pushed open by what comes out.)
    this.gate.setAngle(degrees * 1.5 + Math.sin(out * Math.PI) * 14);
    this.out = out;
    this.show();
  }

  get tilt(): number {
    return -this.box.angle;
  }

  private show(): void {
    const b = baseScale(this.load);
    const left = 1 - this.out;
    this.load.setVisible(this.full > 0 && left > 0.03);
    this.load.setScale(b.x * (1 - SQUEEZE * this.squeezed) * left, b.y * (0.25 + 0.75 * this.full) * (0.35 + 0.65 * left));
  }
}
