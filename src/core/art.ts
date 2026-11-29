import Phaser from 'phaser';
import { imageSize } from '../manifests/images';

/**
 * Adds a picture from the image manifest at its proper on-stage size.
 * ALWAYS use this (not scene.add.image) for art, so swapped-in art is sized
 * correctly and animations know the "normal" scale to return to.
 */
export function addArt(scene: Phaser.Scene, x: number, y: number, key: string): Phaser.GameObjects.Image {
  const img = scene.add.image(x, y, key);
  const size = imageSize(key);
  img.setDisplaySize(size.width, size.height);
  setBaseScale(img, img.scaleX, img.scaleY);
  return img;
}

type Scalable = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;

/** The scale an object rests at. Juice animations squash around this and return to it. */
export function setBaseScale(obj: Scalable, sx: number, sy = sx): void {
  obj.setData('baseScaleX', sx);
  obj.setData('baseScaleY', sy);
}

export function baseScale(obj: Scalable): { x: number; y: number } {
  return {
    x: (obj.getData('baseScaleX') as number | undefined) ?? obj.scaleX,
    y: (obj.getData('baseScaleY') as number | undefined) ?? obj.scaleY,
  };
}
