import type Phaser from 'phaser';
import { layerFor } from '../three/mode';
import { PuppetBear } from './PuppetBear';

/** How Bear holds himself. The flat Bear has only one pose, so he ignores this. */
export type BearPose = 'sit' | 'stand' | 'drive';

/** What Bear can do (games only use these, so the flat and the 3D Bear can be swapped). */
export interface Bear {
  /** Move, scale, fade and layer him with this, like any picture. */
  readonly container: Phaser.GameObjects.Container;
  /** Eyes (and a little head turn) follow a stage point. */
  watch(x: number, y: number): void;
  stopWatching(): void;
  /** "Gimme!": paws up and grabbing. */
  reach(on: boolean): void;
  mouthOpen(): void;
  mouthClosed(): void;
  /** A chewing nod. */
  nod(): void;
  /** Takes something in both paws; they stay on its sides wherever it is moved. `half` = half its width
   *  (stage px, at the size it has now). Only the 3D Bear can: the flat one leaves it on the plate. */
  hold?(food: Phaser.GameObjects.Container, half: number): void;
  letGo?(): void;
  /** Happy eyes, clapping, then a lick of the lips. */
  happy(): void;
  wave(ms?: number): void;
  normal(): void;
  /** Puts something on his head. Position and rotate what it returns. */
  wear(key: string): Phaser.GameObjects.Image;
  /** Where his nose is on the stage. */
  nose(): { x: number; y: number };
  /** In the water: only his top half shows. */
  swim(on: boolean): void;
  /** Where the water line is when he swims (his own units). */
  readonly waistY: number;
  hop(height?: number): void;
  blinkNow(): void;
  pose(pose: BearPose): void;
  destroy(): void;
}

export interface BearOptions {
  /** The simpler, lighter 3D Bear, for when he is little on screen (in a vehicle's cab). */
  small?: boolean;
  pose?: BearPose;
}

/** Makes Bear: the 3D one when this game is being played in 3D, otherwise the flat puppet. */
export function createBear(scene: Phaser.Scene, x: number, y: number, options: BearOptions = {}): Bear {
  return layerFor(scene)?.makeBear(scene, x, y, options) ?? new PuppetBear(scene, x, y);
}
