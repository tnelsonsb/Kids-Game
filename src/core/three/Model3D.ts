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

const MODEL = 'model3d';

/** Makes `handle` move this model. */
export function setModel(handle: Phaser.GameObjects.Container, model: Model3D): void {
  handle.setData(MODEL, model);
}

export function modelOf(handle: Phaser.GameObjects.GameObject): Model3D | undefined {
  return handle.data ? (handle.getData(MODEL) as Model3D | undefined) : undefined;
}
