import type Phaser from 'phaser';
import type { Object3D } from 'three';

/**
 * A 3D MODEL that follows a HANDLE (an invisible Phaser container the game moves as
 * always). 1 unit = 100 stage px around the handle's middle, y up.
 */
export interface Model3D {
  readonly root: Object3D;
  /** How far it sticks out in front of / behind its middle (its own units). */
  readonly front: number;
  readonly back: number;
  /** Casts live shadows on itself (only for a big model). */
  readonly shadows: boolean;
  /** Always squarely facing us, like a picture (a line being drawn), so it stays exactly under the finger. */
  readonly facing?: boolean;
  /** Called every frame after it is placed: `alpha` = the handle's see-through-ness, `order` = its turn, back to front. */
  placed?(alpha: number, order: number): void;
  dispose(): void;
}

/**
 * A TOY put together from several pictures (a vehicle: body, wheels, ladder, Bear in the
 * cab). In 3D those stand together as one solid thing, turned a little toward the viewer.
 */
export interface Toy {
  /** How it is turned (radians): toward us, and seen from above. */
  yaw: number;
  pitch: number;
  /** How far in front of its middle its near side is (units). That side stays exactly where the flat picture was. */
  side: number;
  /** How far in front of the middle a passenger sits. */
  seat: number;
  /** How far it sticks out toward us (units), for a machine with a long arm. */
  front?: number;
  /** For a loose part: where its middle belongs on the whole toy (stage px), so it lands exactly right. */
  anchor?: { x: number; y: number };
  /** Drawn as a pale see-through outline ("this goes here"). */
  ghost?: boolean;
  /** Finished enough to have its hidden parts too (the wheels on the far side). */
  whole?: boolean;
}

/** Data on a picture: the name of the 3D model (or photo) to use instead of its own key's. */
export const AS_3D = 'as3d';
/** Data on a container in a toy: how far it is turned to the side (radians), like a head looking around. */
export const YAW_3D = 'yaw3d';
/** In 3D: a container inside a toy sits this much farther back (100 stage px = 1): `container.setData(BACK_3D, 0.4)`. */
export const BACK_3D = 'back3d';
/** Data on a picture that rolls: how it has turned so far (see rollBy). */
export const ROLL_3D = 'roll3d';
/** Data on a container somebody holds (Bear and his food): whose hands, and how far in front of their middle (units). */
export const HELD_3D = 'held3d';
export interface Held {
  by: Model3D;
  z: number;
}
const MODEL = 'model3d';
const TOY = 'toy3d';

/**
 * A ball rolls this far over the ground (stage px; down = toward us). It really turns that
 * way, on top of how it has turned before (so its lumps move and the light stays put).
 */
export function rollBy(img: Phaser.GameObjects.Image, dx: number, dy: number, radius: number): void {
  const far = Math.hypot(dx, dy);
  if (far < 0.01) return;
  const [w0, x0, y0, z0] = (img.getData(ROLL_3D) as number[] | undefined) ?? [1, 0, 0, 0];
  const half = far / radius / 2;
  const s = Math.sin(half) / far;
  const [w, x, z] = [Math.cos(half), dy * s, -dx * s];
  img.setData(ROLL_3D, [w * w0 - x * x0 - z * z0, w * x0 + x * w0 - z * y0, w * y0 - x * z0 + z * x0, w * z0 + x * y0 + z * w0]);
}

/** In 3D, everything in this container is one toy (no effect in 2D). A single picture can be one too. */
export function setToy(container: Phaser.GameObjects.Container | Phaser.GameObjects.Image, toy: Toy): void {
  container.setData(TOY, toy);
}

export function toyOf(container: Phaser.GameObjects.GameObject): Toy | undefined {
  return container.data ? (container.getData(TOY) as Toy | undefined) : undefined;
}


/** Makes `handle` move this model. */
export function setModel(handle: Phaser.GameObjects.Container, model: Model3D): void {
  handle.setData(MODEL, model);
}

export function modelOf(handle: Phaser.GameObjects.GameObject): Model3D | undefined {
  return handle.data ? (handle.getData(MODEL) as Model3D | undefined) : undefined;
}
