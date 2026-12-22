import type Phaser from 'phaser';
import { addArt, baseScale } from '../art';
import { layerFor } from '../three/mode';
import { DUMP_TRUCK as RIG } from './rigs';
import { Truck } from './Truck';

const K = 'construction.';
type P = { x: number; y: number };

/**
 * THE DUMP TRUCK (facing right): body, two wheels that turn when it moves, and the
 * bed, which tips up around its hinge at the back. Dirt shows in the bed in stages,
 * and slides out of the back when the bed is tipped.
 */
export class DumpTruck extends Truck {
  private bed: Phaser.GameObjects.Container;
  private dirt: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 90, RIG.wheelRadius, RIG.driver);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    // The dirt sits behind the bed's side wall, so only the heap on top shows.
    this.dirt = at(RIG.dirtAt, 'bed-dirt-1').setVisible(false);
    const bedImg = addArt(scene, 0, 0, K + 'truck-bed').setOrigin(RIG.bedOrigin.x, RIG.bedOrigin.y);
    this.bed = scene.add.container(RIG.hinge.x, RIG.hinge.y, [this.dirt, bedImg]);
    const interior = at(RIG.interior, 'truck-interior');
    const body = at(RIG.body, 'truck-body');
    const glass = at(RIG.glass, 'truck-glass');
    this.container.add([interior, this.bed, body, glass, ...this.addWheels(RIG.wheels)]);
  }

  /** The middle of the bed's opening on the stage (where scoops go). */
  get bedTop(): P {
    return { x: this.container.x + RIG.hinge.x + RIG.bedTop.x, y: this.container.y + RIG.hinge.y + RIG.bedTop.y };
  }

  /** The bed's hinge at the back on the stage (where dirt pours out when it tips). */
  get hinge(): P {
    return { x: this.container.x + RIG.hinge.x, y: this.container.y + RIG.hinge.y };
  }

  get hasDirt(): boolean {
    return this.dirt.visible;
  }

  /** Show the dirt in the bed (a picture key), or none. */
  setDirt(key?: string): void {
    if (!key) {
      this.dirt.setVisible(false);
      return;
    }
    this.dirt.setTexture(key).setVisible(true).setPosition(RIG.dirtAt.x, RIG.dirtAt.y).setAlpha(1).setScale(baseScale(this.dirt).x);
  }

  /** Tip the bed up to `degrees` (0 = down) in `ms`. */
  tilt(degrees: number, ms: number): void {
    this.scene.tweens.add({ targets: this.bed, angle: -degrees, duration: ms, ease: 'Sine.easeInOut' });
  }

  /**
   * Tip the bed to `degrees` right now, with `out` (0..1) of the dirt slid out of the
   * back: it slides towards the hinge and gets smaller.
   */
  setTilt(degrees: number, out: number): void {
    this.bed.setAngle(-degrees);
    if (!this.dirt.visible) return;
    this.dirt.setPosition(RIG.dirtAt.x - out * 230, RIG.dirtAt.y + out * 60);
    // (A solid heap can't fade away: in 3D it gets smaller until it's gone.)
    if (layerFor(this.scene)) this.dirt.setPosition(RIG.dirtAt.x - out * 170, RIG.dirtAt.y + out * 175).setScale(baseScale(this.dirt).x * (1 - out * 0.98));
    else this.dirt.setAlpha(1 - out * out);
  }
}
