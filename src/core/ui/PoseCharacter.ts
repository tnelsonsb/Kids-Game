import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';

/**
 * A character drawn as whole-body POSES (painted PNGs, e.g. from an image tool):
 * idle, blink, talk, wave, cheer, sleep... all the same canvas size.
 *
 * The character "acts" by swapping poses with a little squash, plus gentle
 * whole-body bobbing. This suits AI/painted art far better than cutting a
 * picture into arms and heads.
 */
export interface PoseSet {
  /** Required: the normal standing pose. */
  idle: string;
  /** Optional poses (texture keys). Missing ones fall back to idle. */
  [pose: string]: string;
}

export class PoseCharacter {
  readonly container: Phaser.GameObjects.Container;
  readonly image: Phaser.GameObjects.Image;
  private current = 'idle';

  /**
   * @param footY where the bottom of the picture sits, relative to (x, y), before scaling.
   */
  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    scale: number,
    private poses: PoseSet,
    footY: number,
  ) {
    this.image = addArt(scene, 0, footY, poses.idle).setOrigin(0.5, 1);
    this.container = scene.add.container(x, y, [this.image]).setScale(scale);
    setBaseScale(this.container, scale);
  }

  /** Is there a picture for this pose? */
  has(pose: string): boolean {
    const key = this.poses[pose];
    return !!key && this.scene.textures.exists(key);
  }

  get pose(): string {
    return this.current;
  }

  /**
   * Show a pose. `bounce` adds a small squash (for big pose changes);
   * leave it off for blinks and talking so they look instant.
   */
  show(pose: string, bounce = false): void {
    // A timer may fire after the character left the screen: ignore it.
    if (!this.image.active || !this.image.scene) return;
    const name = this.has(pose) ? pose : 'idle';
    if (name === this.current && !bounce) return;
    this.current = name;
    this.image.setTexture(this.poses[name]);
    if (bounce) {
      const b = baseScale(this.image);
      this.scene.tweens.add({
        targets: this.image,
        scaleX: { from: b.x * 1.06, to: b.x },
        scaleY: { from: b.y * 0.94, to: b.y },
        duration: 260,
        ease: 'Back.easeOut',
      });
    }
  }
}
