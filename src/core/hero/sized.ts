import type Phaser from 'phaser';
import { setBaseScale } from '../art';

/** A picture that stands on the stage at another size than its own, and rests there. */
export function sized(img: Phaser.GameObjects.Image, k: number): Phaser.GameObjects.Image {
  img.setScale(img.scaleX * k, img.scaleY * k);
  setBaseScale(img, img.scaleX, img.scaleY);
  return img;
}
