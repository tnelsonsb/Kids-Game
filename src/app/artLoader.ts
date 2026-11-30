import type Phaser from 'phaser';
import { RENDER_SCALE } from '../core/layout';
import { isBackground, isSharedImage, resolveImages, type ResolvedImage } from '../manifests/images';

/**
 * Loading and releasing pictures. Only what's needed is kept in memory: the shared
 * pictures always, and one food's pictures while it's being played. (Older iPads can
 * reload the page if too many big pictures are in memory at once.)
 */

/** Queue pictures on a scene's loader (skips ones already loaded). Call from preload(). */
export function queueImages(scene: Phaser.Scene, images: ResolvedImage[]): void {
  for (const img of images) {
    if (scene.textures.exists(img.key)) continue;
    if (img.isSvg) {
      // Vector art is drawn at the screen's real resolution for crisp edges; backgrounds
      // at normal size (they're soft and huge, so this saves a lot of memory).
      const r = isBackground(img.key) ? 1 : RENDER_SCALE;
      scene.load.svg(img.key, img.url, { width: Math.round(img.width * r), height: Math.round(img.height * r) });
    } else {
      scene.load.image(img.key, img.url);
    }
  }
}

/** The pictures loaded at startup: the shared ones (or everything, for the art gallery). */
export function startupImages(everything: boolean): ResolvedImage[] {
  return resolveImages().filter((i) => everything || isSharedImage(i.key));
}

/**
 * Pictures the food engines paint at play time (sauce and cheese layers, frosting,
 * the finished dish for serving). Made fresh each game, so they can always go.
 */
const PAINTED = /^(cooking\.final|bakery\.|[\w-]+\.layer\.)/;

/** Release every food picture (back at the hub): frees their memory. */
export function releaseFoodImages(scene: Phaser.Scene): number {
  let n = 0;
  for (const img of resolveImages()) {
    if (isSharedImage(img.key) || !scene.textures.exists(img.key)) continue;
    scene.textures.remove(img.key);
    n++;
  }
  for (const key of scene.textures.getTextureKeys()) {
    if (!PAINTED.test(key)) continue;
    scene.textures.remove(key);
    n++;
  }
  return n;
}
