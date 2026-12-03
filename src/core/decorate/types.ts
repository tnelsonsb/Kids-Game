import type Phaser from 'phaser';
import type { Point, StepVoice } from '../cooking/types';

/**
 * SHARED DECORATING STEPS (paint it, stick things on it), used by any engine that
 * builds something: the garage's vehicles and the construction site's house. They work
 * on a BUILDABLE: anything that can be touched, painted all at once, and have things
 * stuck onto it.
 */
export interface Buildable {
  readonly container: Phaser.GameObjects.Container;
  /** A good spot to point at / sparkle on (the middle of the thing, on the stage). */
  readonly middle: Point;
  color: number;
  painted: boolean;
  /** Is this stage point on it? `pad` makes it more generous. */
  hits(x: number, y: number, pad?: number): boolean;
  /** The whole thing becomes this color at once. */
  paint(color: number): void;
  /** Stick a picture on at a spot in its own coordinates. */
  stick(key: string, x: number, y: number, scale: number, angle?: number): Phaser.GameObjects.Image;
  toLocal(x: number, y: number): Point;
  toWorld(x: number, y: number): Point;
}

export interface PaintColor {
  id: string;
  color: number;
  /** Said when picked ("Red!"). */
  voice: string;
}

/** Something to stick on (a star, a flag, a door, a flower...). */
export interface Accessory {
  id: string;
  key: string;
  voice?: string;
  /** Where its bin is. */
  bin: Point;
}

/** PAINT: drag a can onto it; the whole thing changes color. */
export interface PaintSpec {
  canBody: string;
  canPaint: string;
  colors: PaintColor[];
  /** Where the cans stand: columns (stage x) and the top/bottom rows (stage y). */
  cansAt: { columns: number[]; top: number; bottom: number };
  doneHint: string;
  voice: StepVoice;
}

/** STICK THINGS ON: bins on the sides; whatever is dropped on it sticks there. */
export interface AccessorySpec {
  bin: { back: string; front: string };
  items: Accessory[];
  /** Things stick within this box (in its own coordinates). */
  area: { x: number; y: number; w: number; h: number };
  pieceScale: number;
  minPieces: number;
  maxPieces: number;
  doneHint: string;
  voice: StepVoice;
}
