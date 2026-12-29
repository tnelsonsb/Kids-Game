import type Phaser from 'phaser';
import type { Hero, HeroOptions, PlayableHero } from '../hero/Hero';
import type { Bear, BearOptions } from '../ui/Bear';

/**
 * THE 2D / 3D SWITCH. Each game says in its registerActivity(...) whether it may be
 * played in 3D (`view3d`):
 *   left out   always flat (2D), exactly as before
 *   'test'     flat, unless the address has ?3d (for trying it out)
 *   'on'       always 3D
 * This file is tiny on purpose: the 3D code itself (Three.js, Bear's model) is only
 * downloaded and started when a 3D game is really opened. If anything goes wrong
 * there, the game quietly plays in 2D.
 */
export type View3D = 'test' | 'on';

/** The same for everything around the games: home, menus, sticker book, break screen, stickers and buttons. */
export const MENUS: View3D = 'on';

const query = new URLSearchParams(location.search);
/** Adding ?3d to the address (or opening the 3D Bear test screen, ?bear3d) asks for 3D. */
const ASKED = query.has('3d') || query.has('bear3d');

export function plays3D(view: View3D | undefined): boolean {
  return view === 'on' || (view === 'test' && ASKED);
}

/** What to draw during one round of the speed test (test screen only). */
export interface SpeedParts {
  /** The 3D canvas at all? */
  canvas3d: boolean;
  /** 3D models (Bear)? */
  models: boolean;
  shadows: boolean;
  /** The game's own canvas in front? */
  front: boolean;
  sharpness: number;
}

/** snow = the sledding hill, wire = what Christmas lights hang on, track = a groove pressed into the snow,
 *  rope = Zip's zip line, pour = milk or batter pouring down (takes a color). */
export type TrailLook = 'snow' | 'wire' | 'track' | 'rope' | 'pour';
/** A line that grows while the child draws, as something solid (see Trail3D.ts). */
export interface Trail {
  /** Fade or layer it with this (it starts at the stage's (0, 0), so points are stage px). */
  readonly container: Phaser.GameObjects.Container;
  /** The line goes on to here (the first point after lift() begins a new one). `radius` = half as wide as. */
  draw(x: number, y: number, radius: number): void;
  lift(): void;
  clear(): void;
  destroy(): void;
}

/** Food being painted on (sauce, butter, cheese shreds, sprinkles), see Paint3D.ts. */
export interface FoodPaint {
  /** The picture that shows it. */
  readonly image: Phaser.GameObjects.Image;
  /** Dab this brush picture here (stage px from the middle). Shows after commit(). */
  stamp(brush: string, x: number, y: number, o?: { angle?: number; scale?: number; tint?: number; alpha?: number }): void;
  commit(): void;
}
export type DrawTip = 'crayon' | 'soft' | 'round';
/** What the child draws in the art studio, see Draw3D.ts. Stage px from its top left corner; shows after commit(). */
export interface Drawing {
  readonly image: Phaser.GameObjects.Image;
  dot(x: number, y: number, radius: number, color: number, alpha: number, tip: DrawTip): void;
  stamp(key: string, x: number, y: number, size: number, angle: number, tint: number): void;
  erase(x: number, y: number, radius: number): void;
  fill(color: number, alpha: number): void;
  clear(): void;
  commit(): void;
}
/** A drink in a see-through jar or glass, see Liquid3D.ts. */
export interface Liquid {
  readonly container: Phaser.GameObjects.Container;
  /** `top` = where its surface is (stage px, down), `half` = half as wide as there. */
  set(top: number, half: number, color: number, wave: number, time: number): void;
}

/** What the rest of the game may ask of the 3D layer (see Layer3D.ts). */
export interface ThreeLayer {
  /** This scene's pictures are drawn by the 3D layer from now until it shuts down. */
  attach(scene: Phaser.Scene): void;
  has(scene: Phaser.Scene): boolean;
  /** Hand pictures to the graphics chip ahead of time, so they don't cause a hiccup later. */
  prewarm(scene: Phaser.Scene, keys: string[]): void;
  /** Load the 3D models of these picture groups, and take the pictures of the ones that never turn. */
  prepareGame(groups: string[]): Promise<void>;
  /** Load one of the Whoosh Squad (their games ask for it: `hero` in the registry). */
  prepareHero(name: PlayableHero): Promise<void>;
  /** Free the game's models again. */
  releaseGame(): void;
  makeBear(scene: Phaser.Scene, x: number, y: number, options: BearOptions): Bear;
  /** undefined = their model isn't there. */
  makeHero(scene: Phaser.Scene, x: number, y: number, name: PlayableHero, options: HeroOptions): Hero | undefined;
  makeTrail(scene: Phaser.Scene, look: TrailLook, color?: number): Trail;
  /** A square of food to paint on, `size` stage px wide. */
  makePaint(scene: Phaser.Scene, size: number): FoodPaint;
  /** A surface to draw on, with its middle at (x, y); `res` = dots per stage px. */
  makeDrawing(scene: Phaser.Scene, x: number, y: number, width: number, height: number, res: number): Drawing;
  makeLiquid(scene: Phaser.Scene, bottom: number, bottomHalf: number): Liquid;
  /** One picture of everything in a container (the finished pizza): pictures with this texture key show it from now on. */
  snapshot(key: string, of: Phaser.GameObjects.Container, size: number): void;
  /** For the speed test: leave parts out to see what they cost. undefined = back to normal. */
  tryOut(parts?: SpeedParts): void;
  /** (`bytes` = the memory of its own pictures: copies of the flat ones that show now, and the photos of models) */
  stats(): { triangles: number; sharpness: number; textures: number; bytes: number };
}

let layer: ThreeLayer | undefined;
let loading: Promise<ThreeLayer | undefined> | undefined;

/** Gets the 3D layer ready (the first time, this loads it). undefined = play in 2D. */
export function prepare3D(game: Phaser.Game): Promise<ThreeLayer | undefined> {
  loading ??= import('./Layer3D')
    .then(async (m) => (layer = await m.Layer3D.create(game)))
    .catch((err) => {
      console.warn('[3d] not available, playing in 2D', err);
      loading = undefined; // try again next time
      return undefined;
    });
  return loading;
}

/** Back at a hub: free the last game's 3D models. */
export function release3D(): void {
  layer?.releaseGame();
}

/** Turn 3D on for a scene, if the layer is ready. Call before making any pictures. */
export function attach3D(scene: Phaser.Scene): void {
  layer?.attach(scene);
}

/** For the ?debug box: the memory the 3D layer's own pictures take. */
export function pictureBytes3D(): number {
  return layer?.stats().bytes ?? 0;
}

/** The 3D layer, if this scene is being played in 3D. */
export function layerFor(scene: Phaser.Scene): ThreeLayer | undefined {
  return layer?.has(scene) ? layer : undefined;
}
