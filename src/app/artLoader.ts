import type Phaser from 'phaser';
import { RENDER_SCALE } from '../core/layout';
import { release3D } from '../core/three/mode';
import { imageGroup, isBackground, isMenuTile, isSharedImage, resolveImages, type ResolvedImage } from '../manifests/images';

/**
 * Loading and releasing pictures. Only what's needed is kept in memory: the shared
 * pictures always, plus one world's and one game's pictures while they're in use. (Older iPads can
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

/** For the ?debug box: how many pictures are loaded, and the memory they take (4 bytes per dot). */
export function pictureMemory(textures: Phaser.Textures.TextureManager): { count: number; bytes: number } {
  let count = 0;
  let bytes = 0;
  for (const key of textures.getTextureKeys()) {
    count++;
    for (const s of textures.get(key).source) bytes += s.width * s.height * 4;
  }
  return { count, bytes };
}

/** The pictures loaded at startup: the shared ones (or everything, for the art gallery). */
export function startupImages(everything: boolean): ResolvedImage[] {
  return resolveImages().filter((i) => everything || isSharedImage(i.key));
}

/** Release these pictures, if they're loaded. (Nothing on screen may still show them.) */
export function releaseImages(scene: Phaser.Scene, keys: string[]): void {
  for (const key of keys) if (scene.textures.exists(key)) scene.textures.remove(key);
}

/** A menu was left: release its tiles, except the ones the next screen shows too. */
export function releaseMenuTiles(scene: Phaser.Scene, keep: string[]): void {
  releaseImages(scene, scene.textures.getTextureKeys().filter((key) => isMenuTile(key) && !keep.includes(key)));
}

/**
 * Pictures the food engines paint at play time (sauce and cheese layers, frosting,
 * the finished dish for serving). Made fresh each game, so they can always go.
 */
const PAINTED = /^(cooking\.final|bakery\.|[\w-]+\.layer\.)/;

/**
 * Release every game picture (back at a hub or the home screen) to free their memory,
 * except the groups listed in `keep` (the open world's own pictures) and the single pictures
 * in `keepKeys` (the open menu's tiles).
 */
export function releaseGameImages(scene: Phaser.Scene, keep: string[] = [], keepKeys: string[] = []): number {
  release3D();
  let n = 0;
  const kept = new Set(keep);
  for (const img of resolveImages()) {
    if (isSharedImage(img.key) || kept.has(imageGroup(img.key)) || keepKeys.includes(img.key) || !scene.textures.exists(img.key)) continue;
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
