import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import type { Bear } from '../ui/Bear';
import { groundShadow } from '../three/groundShadow';
import { setToy } from '../three/Model3D';
import { MACHINE_3D, onStage } from './Truck';
import type { RoadVehicleSpec } from './types';

/**
 * A ROAD VEHICLE (the steamroller, the line painter, a little car): one container of
 * pieces described by a RoadVehicleSpec, (0, 0) = the ground under its middle. Its
 * wheels turn as it moves (whether the finger pulls it or it drives by itself), and
 * Bear can sit in it, between its seat and its body.
 */
export class RoadVehicle {
  readonly container: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Image;
  private wheels: Array<{ img: Phaser.GameObjects.Image; radius: number }> = [];
  private seatIndex = 0;

  constructor(
    private scene: Phaser.Scene,
    private spec: RoadVehicleSpec,
    x: number,
    y: number,
    depth: number,
  ) {
    this.container = scene.add.container(x, y).setDepth(depth);
    setBaseScale(this.container, 1);
    // (In 3D it is as wide as its biggest wheel makes it.)
    const side = Math.max(...spec.wheels.map((w) => 1.05 * (w.scale ?? 0.85)));
    setToy(this.container, { ...MACHINE_3D, side, seat: 0 });
    groundShadow(scene, this.container, { width: 420, height: 40 + 50 * side, feet: 0 });
    if (spec.back) this.container.add(addArt(scene, spec.back.at.x, spec.back.at.y, spec.back.key));
    this.seatIndex = this.container.length;
    this.body = addArt(scene, spec.body.at.x, spec.body.at.y, spec.body.key);
    this.container.add(this.body);
    for (const w of spec.wheels) {
      const img = addArt(scene, w.at.x, w.at.y, w.key);
      if (w.scale) {
        img.setScale(img.scaleX * w.scale);
        setBaseScale(img, img.scaleX);
      }
      this.container.add(img);
      this.wheels.push({ img, radius: w.radius });
    }
  }

  get x(): number {
    return this.container.x;
  }

  /** Bear climbs in: behind the body, in front of the seat. */
  seat(bear: Bear): void {
    this.container.addAt(bear.container, this.seatIndex);
    bear.pose('drive');
    bear.container.setPosition(this.spec.driver.x, this.spec.driver.y).setScale(this.spec.driverScale).setAngle(0);
    setBaseScale(bear.container, this.spec.driverScale);
  }

  /** Paint the body (the little cars). */
  tint(color: number): this {
    this.body.setTint(color);
    return this;
  }

  /** Face left (it drives the other way). */
  faceLeft(): this {
    this.container.setScale(-1, 1);
    return this;
  }

  /** Move straight to x (the finger pulls it), turning the wheels to match. */
  moveTo(x: number): void {
    const dx = x - this.container.x;
    this.container.x = x;
    this.turnWheels(dx);
  }

  /** Drive to x in `ms`, wheels turning, a little bump on the way; hidden when it ends off the stage. */
  driveTo(x: number, ms: number, done?: () => void): Phaser.Tweens.Tween {
    this.container.setVisible(true);
    let last = this.container.x;
    const y = this.container.y;
    return this.scene.tweens.add({
      targets: this.container,
      x,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        this.turnWheels(this.container.x - last);
        last = this.container.x;
        this.container.y = y + Math.sin(this.container.x / 26) * 1.5;
      },
      onComplete: () => {
        this.container.y = y;
        this.container.setVisible(onStage(this.container.x));
        done?.();
      },
    });
  }

  /** A happy little hop (tapped, or honking). */
  hop(height = 22): void {
    const y = this.container.y;
    this.scene.tweens.add({ targets: this.container, y: y - height, duration: 140, yoyo: true, ease: 'Sine.easeOut', onComplete: () => this.container.setY(y) });
  }

  private turnWheels(dx: number): void {
    // (Facing left the container is mirrored, so the same turn looks right.)
    const dir = this.container.scaleX < 0 ? -1 : 1;
    for (const w of this.wheels) w.img.angle += ((dx * dir) / w.radius) * (180 / Math.PI);
  }

  destroy(): void {
    this.container.destroy();
  }
}
