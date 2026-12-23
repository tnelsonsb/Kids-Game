import type Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { squash } from '../fx/juice';
import { groundShadow } from '../three/groundShadow';
import { setToy } from '../three/Model3D';
import { GARBAGE_TRUCK as RIG } from './rigs';

/** A bin waiting on the sidewalk (the same one the truck's arm lifts). */
export class StreetBin {
  readonly container: Phaser.GameObjects.Container;
  private lid: Phaser.GameObjects.Image;

  constructor(
    private scene: Phaser.Scene,
    readonly color: number,
    x: number,
    groundY: number,
  ) {
    this.lid = addArt(scene, RIG.lidAt.x, RIG.lidAt.y, 'garbage.bin-lid').setOrigin(RIG.lidOrigin.x, RIG.lidOrigin.y).setTint(color);
    this.container = scene.add.container(x, groundY - RIG.binHalf, [addArt(scene, 0, 0, 'garbage.bin').setTint(color), this.lid]).setDepth(90);
    setBaseScale(this.container, 1);
    // (Turned like the truck, so nothing jumps when the arm takes it.)
    setToy(this.container, { yaw: -0.28, pitch: 0.14, side: 0.5, seat: 0 });
    groundShadow(scene, this.container, { width: 190, height: 54, feet: RIG.binHalf });
  }

  /** The middle of a bin standing on this ground. */
  static middle(groundY: number): number {
    return groundY - RIG.binHalf;
  }

  /** Hop to a spot (the ground under it). */
  hopTo(x: number, groundY: number, ms: number, done?: () => void): void {
    const c = this.container;
    const from = { x: c.x, y: c.y };
    const to = { x, y: groundY - RIG.binHalf };
    const t = { v: 0 };
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => c.setPosition(from.x + (to.x - from.x) * t.v, from.y + (to.y - from.y) * t.v - Math.sin(t.v * Math.PI) * 70),
      onComplete: () => {
        squash(this.scene, c, 0.15);
        done?.();
      },
    });
  }

  /** Clap the lid: "hello!" (or "thank you!"). */
  clap(times = 2): void {
    this.scene.tweens.killTweensOf(this.lid);
    this.lid.setAngle(0);
    this.scene.tweens.add({ targets: this.lid, angle: 42, duration: 130, yoyo: true, repeat: times - 1, ease: 'Sine.easeOut' });
  }
}
