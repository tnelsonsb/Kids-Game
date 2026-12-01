import type { ActivityBasics } from '../scenes/ActivityScene';
import type { Point, StepVoice } from '../cooking/types';

/** One picture that is part of a vehicle, placed relative to the vehicle's middle (stage px). */
export interface VehiclePiece {
  key: string;
  at: Point;
  /** Takes the paint color (drawn white, tinted in the game). */
  paint?: boolean;
  /** A wheel: spins while driving. */
  wheel?: boolean;
  /** Flashes these colors when the child taps while driving (a siren or light bar). */
  flash?: number[];
  /** The driver sits just in front of this piece (the dark inside of the cab). */
  seat?: boolean;
}

/** One thing the child puts on during assembly (it may be several pictures, e.g. body + window). */
export interface AssemblyPart {
  id: string;
  pieces: VehiclePiece[];
  /** The point that's carried and aimed (default: the first piece's spot). */
  anchor?: Point;
  /** Said when it snaps on ("The ladder!"). */
  voice?: string;
}

export interface PaintColor {
  id: string;
  color: number;
  /** Said when picked ("Red!"). */
  voice: string;
}

/** Something to stick on the vehicle (a star, a flag...). */
export interface Accessory {
  id: string;
  key: string;
  voice?: string;
  /** Where its bin is. */
  bin: Point;
}

/**
 * A VEHICLE RECIPE: a car or truck built in the garage. The steps always run:
 *   assemble (parts snap onto the frame on a lift) → paint (drag a can onto it: the
 *   whole body changes color) → accessories (stick on as many as you like) → drive
 *   (Bear drives it down the road; its special moment, then the sticker).
 * Everything here is data; the GarageScene plays it.
 */
export interface VehicleRecipe extends ActivityBasics {
  icons: { assemble: string; paint: string; accessories: string; drive: string };

  /**
   * Where the vehicle is built (its middle), the lift under it, and the box (relative to
   * the vehicle's middle) where touching counts as touching the vehicle.
   */
  build: { at: Point; lift: string; liftAt: Point; hitBox: { x: number; y: number; w: number; h: number } };
  /** On the lift from the start (the frame). */
  frame: VehiclePiece[];
  /** Put on in this order. */
  parts: AssemblyPart[];
  /** Where the next part waits to be picked up, and how small it is there. */
  partTray: { at: Point; scale: number };
  /** Bear in the driver's seat: where (relative to the vehicle) and how big. */
  driver: { at: Point; scale: number };
  /** The body color before painting. */
  primer: number;
  assembleVoice: StepVoice & { snap?: string };

  paint: {
    canBody: string;
    canPaint: string;
    colors: PaintColor[];
    /** Where the cans stand: columns (stage x) and the top/bottom rows (stage y). */
    cansAt: { columns: number[]; top: number; bottom: number };
    doneHint: string;
    voice: StepVoice;
  };

  accessories: {
    bin: { back: string; front: string };
    items: Accessory[];
    /** Accessories stick within this box (relative to the vehicle's middle). */
    area: { x: number; y: number; w: number; h: number };
    pieceScale: number;
    minPieces: number;
    maxPieces: number;
    doneHint: string;
    voice: StepVoice;
  };

  drive: {
    backdrop: string;
    music: string;
    /** Scenery that rolls past (picture keys), and the road's middle (stage y). */
    scenery: string[];
    roadY: number;
    /** Tap while driving: this sound (honk / siren). */
    tapSound: string;
    /** The vehicle's special moment on the road. */
    special: { kind: 'fire'; logs: string; flame: string; /** Where the water comes out (relative to the vehicle). */ waterFrom: Point };
    voice: StepVoice & { special?: string; cheer?: string };
  };
}
