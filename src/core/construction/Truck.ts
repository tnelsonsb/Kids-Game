import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { layerFor } from '../three/mode';
import { setToy, type Toy } from '../three/Model3D';
import type { Bear } from '../ui/Bear';
import { DUMP_TRUCK } from './rigs';

type P = { x: number; y: number };

/** Is a vehicle standing at this x anywhere on screen (the widest one, plus its own length)? */
export function onStage(x: number): boolean {
  return x > VIEW_EDGE.left - 500 && x < VIEW_EDGE.right + 500;
}

/** In 3D: how the site's machines are turned (like the garage's vehicles). */
export const MACHINE_3D: Toy = { yaw: -0.28, pitch: 0.14, side: 1.05, seat: -0.2, whole: true };

/** Bear's size in a truck's cab. */
const BEAR_SCALE = 0.3;

/**
 * What every truck on the building lot shares (dump truck, cement mixer...): one
 * container of pieces, wheels that turn when it drives (forwards or backing up), a
 * little bump, and a seat for Bear behind the cab window.
 */
export abstract class Truck {
  readonly container: Phaser.GameObjects.Container;
  protected wheels: Phaser.GameObjects.Image[] = [];

  constructor(
    protected scene: Phaser.Scene,
    x: number,
    y: number,
    depth: number,
    private wheelRadius: number,
    private driver: P,
    /** How far below its middle the ground is. */
    feet: number = DUMP_TRUCK.groundOffset,
  ) {
    this.container = scene.add.container(x, y).setDepth(depth);
    setBaseScale(this.container, 1);
    setToy(this.container, MACHINE_3D);
    groundShadow(scene, this.container, { width: 720, height: 100, feet });
  }

  get x(): number {
    return this.container.x;
  }

  protected addWheels(spots: readonly P[], key = 'construction.wheel'): Phaser.GameObjects.Image[] {
    this.wheels = spots.map((w) => addArt(this.scene, w.x, w.y, key));
    return this.wheels;
  }

  /** Bear climbs in: he sits behind the cab, just in front of its inside (index 1). */
  seat(bear: Bear): void {
    this.container.addAt(bear.container, 1);
    bear.pose('drive');
    // (In 3D the cab has a real roof: he sits a bit smaller, so his hat fits under it.)
    const [scale, y] = layerFor(this.scene) ? [0.26, this.driver.y + 8] : [BEAR_SCALE, this.driver.y];
    bear.container.setPosition(this.driver.x, y).setScale(scale);
    setBaseScale(bear.container, scale);
  }

  /**
   * Drive (or back up) to x in `ms`, wheels turning, then call `done`. A truck that ends
   * up off the stage is hidden (nothing to draw), and shown again when it drives back.
   */
  driveTo(x: number, ms: number, done?: () => void): void {
    this.container.setVisible(true);
    let last = this.container.x;
    const y = this.container.y;
    this.scene.tweens.add({
      targets: this.container,
      x,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const moved = this.container.x - last;
        last = this.container.x;
        this.roll(moved);
        // A little bounce on the bumpy ground.
        this.container.y = y + Math.sin(this.container.x / 22) * 2;
      },
      onComplete: () => {
        this.container.y = y;
        this.container.setVisible(onStage(this.container.x));
        done?.();
      },
    });
  }

  /** Turn the wheels as if it drove this far. */
  roll(dx: number): void {
    for (const w of this.wheels) w.angle += (dx / this.wheelRadius) * (180 / Math.PI);
  }

  /** A little bounce (something landed on it, or it's happy). */
  bump(): void {
    const y = this.container.y;
    this.scene.tweens.add({ targets: this.container, y: y + 8, duration: 90, yoyo: true, ease: 'Sine.easeOut', onComplete: () => this.container.setY(y) });
  }
}
