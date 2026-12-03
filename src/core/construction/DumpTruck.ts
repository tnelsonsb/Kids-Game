import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { DUMP_TRUCK as RIG } from './rigs';

const K = 'construction.';
type P = { x: number; y: number };

/**
 * THE DUMP TRUCK (facing right): body, two wheels that turn when it moves, and the
 * bed, which tips up around its hinge at the back. Dirt shows in the bed in stages.
 */
export class DumpTruck {
  readonly container: Phaser.GameObjects.Container;
  private wheels: Phaser.GameObjects.Image[] = [];
  private bed: Phaser.GameObjects.Container;
  private dirt: Phaser.GameObjects.Image;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
  ) {
    this.container = scene.add.container(x, y).setDepth(90);
    setBaseScale(this.container, 1);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    // The dirt sits behind the bed's side wall, so only the heap on top shows.
    this.dirt = at(RIG.dirtAt, 'bed-dirt-1').setVisible(false);
    const bedImg = addArt(scene, 0, 0, K + 'truck-bed').setOrigin(RIG.bedOrigin.x, RIG.bedOrigin.y);
    this.bed = scene.add.container(RIG.hinge.x, RIG.hinge.y, [this.dirt, bedImg]);
    const interior = at(RIG.interior, 'truck-interior');
    const body = at(RIG.body, 'truck-body');
    const glass = at(RIG.glass, 'truck-glass');
    for (const w of RIG.wheels) this.wheels.push(at(w, 'wheel'));
    this.container.add([interior, this.bed, body, glass, ...this.wheels]);
  }

  get x(): number {
    return this.container.x;
  }

  /** The middle of the bed's opening on the stage (where scoops go). */
  get bedTop(): P {
    return { x: this.container.x + RIG.hinge.x + RIG.bedTop.x, y: this.container.y + RIG.hinge.y + RIG.bedTop.y };
  }

  /** Show the dirt in the bed (a picture key), or none. */
  setDirt(key?: string): void {
    if (!key) {
      this.dirt.setVisible(false);
      return;
    }
    this.dirt.setTexture(key).setVisible(true);
  }

  /** Drive to x in `ms` (wheels turning), then call `done`. */
  driveTo(x: number, ms: number, done?: () => void): void {
    let last = this.container.x;
    this.scene.tweens.add({
      targets: this.container,
      x,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const moved = this.container.x - last;
        last = this.container.x;
        for (const w of this.wheels) w.angle += (moved / RIG.wheelRadius) * (180 / Math.PI);
        // A little bounce on the bumpy ground.
        this.container.y += Math.sin(this.container.x / 22) * 0.6;
      },
      onComplete: () => done?.(),
    });
  }

  /** Tip the bed up to `degrees` (0 = down) in `ms`. */
  tilt(degrees: number, ms: number): void {
    this.scene.tweens.add({ targets: this.bed, angle: -degrees, duration: ms, ease: 'Sine.easeInOut' });
  }

  /** The bed bounces a little when something lands in it. */
  bump(): void {
    this.scene.tweens.add({ targets: this.container, y: this.container.y + 8, duration: 90, yoyo: true, ease: 'Sine.easeOut' });
  }
}
