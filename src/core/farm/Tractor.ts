import type Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { RoadVehicle } from '../construction/RoadVehicle';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { AS_3D } from '../three/Model3D';
import type { Bear } from '../ui/Bear';
import type { Hitched, TractorSpec } from './types';

/** Waiting past the left edge of the widest screen (with whatever it pulls). */
export const TRACTOR_OFF_LEFT = VIEW_EDGE.left - 700;
export const TRACTOR_OFF_RIGHT = VIEW_EDGE.right + 300;

/**
 * BEAR'S TRACTOR: a road vehicle (the same kind as the steamroller: body, seat, wheels
 * that turn) with Bear in the seat, plus whatever it pulls today, hooked on behind (the
 * plow, the seeder, the baler, the hay trailer). Bales loaded on the trailer ride along
 * inside the tractor's container, so they move with it.
 */
export class Tractor {
  readonly vehicle: RoadVehicle;
  private hitched?: Phaser.GameObjects.Image;
  private cargo: Phaser.GameObjects.Image[] = [];

  constructor(
    private scene: Phaser.Scene,
    spec: TractorSpec,
    bear: Bear,
  ) {
    this.vehicle = new RoadVehicle(scene, spec.vehicle, TRACTOR_OFF_LEFT, spec.fieldY, 70);
    this.vehicle.seat(bear);
    this.vehicle.container.setVisible(false);
    // (3D: whatever it pulls has a shadow of its own. null = nothing hitched, no shadow.)
    groundShadow(scene, this.container, { width: 330, height: 80, feet: 0, dx: -400 }, () => (this.hitched ? undefined : null));
  }

  get container(): Phaser.GameObjects.Container {
    return this.vehicle.container;
  }

  get x(): number {
    return this.vehicle.x;
  }

  /** Hook something on behind (or nothing). What was there before (and its cargo) goes. */
  hitch(what?: Hitched): void {
    this.hitched?.destroy();
    this.cargo.forEach((c) => c.destroy());
    this.cargo = [];
    this.hitched = undefined;
    if (!what) return;
    this.hitched = addArt(this.scene, what.at.x, what.at.y, what.key);
    // (Behind everything else of the tractor.)
    this.container.addAt(this.hitched, 0);
  }

  /** Put the tractor (and Bear) somewhere without driving: off screen, between steps. */
  park(x: number, groundY: number): void {
    this.container.setPosition(x, groundY);
  }

  /** A picture rides on the trailer at `at` (tractor units), keeping its size on screen. */
  load(img: Phaser.GameObjects.Image, at: { x: number; y: number }): void {
    this.container.add(img);
    img.setPosition(at.x, at.y).setAngle(0).setData(AS_3D, `${img.texture.key}-riding`);
    setBaseScale(img, img.scaleX, img.scaleY);
    this.cargo.push(img);
  }

  /** Take the top picture off the trailer (it's put back on the stage where it was). */
  unload(): Phaser.GameObjects.Image | undefined {
    const img = this.cargo.pop();
    if (!img) return undefined;
    const m = img.getWorldTransformMatrix();
    this.container.remove(img);
    img.setPosition(m.tx, m.ty).setDepth(75);
    return img;
  }

  get cargoCount(): number {
    return this.cargo.length;
  }
}
