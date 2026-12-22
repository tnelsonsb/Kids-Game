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

/** Data on a picture in a toy: the name of the 3D model to use instead of its own key's. */
export const AS_3D = 'as3d';
/** Data on a container in a toy: how far it is turned to the side (radians), like a head looking around. */
export const YAW_3D = 'yaw3d';
const MODEL = 'model3d';
const TOY = 'toy3d';

/** In 3D, everything in this container is one toy (no effect in 2D). */
export function setToy(container: Phaser.GameObjects.Container, toy: Toy): void {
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
