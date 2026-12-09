import type { Point } from '../cooking/types';
import type { ActivityBasics } from '../scenes/ActivityScene';

/**
 * THE ART STUDIO ENGINE's data. A studio GAME (free drawing, coloring pages, magic
 * drawings, scratch pictures) is a StudioRecipe: where Bear and the paper are, and a list of
 * steps picked from the studio step library (StudioScene's STEP_TYPES), like the farm and
 * construction games. A new game = a recipe + art + voice.
 */

export type { Point };

/** A paint color the child can pick: its color and its spoken name ("Red!"). */
export interface PaintColor {
  color: number;
  voice: string;
}

/** The sheet of paper on the easel (stage coordinates of its middle, and its size). */
export interface PaperSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StudioRecipe extends ActivityBasics {
  /** Bear the artist (his middle and size) and his beret. */
  bear: { x: number; y: number; scale: number };
  hat: string;
  paper: PaperSpec;
  /** The paint colors, top to bottom down the right side. */
  colors: PaintColor[];
  /** Where the color column stands (x) and its first and last color (y). */
  palette: { x: number; top: number; bottom: number };
  steps: StudioStepConfig[];
}

interface StudioStepBase {
  /** Step tracker picture. */
  icon: string;
  /** A different room / music for this step (stays for the steps after it). */
  backdrop?: string;
  music?: string;
}

export interface StepWords {
  intro: string;
  hint: string;
  done: string;
}

/** The drawing tools. Brushes leave a line; stamps plop a shape where you touch. */
export type BrushKind = 'crayon' | 'rainbow' | 'sparkle';
export type ToolSpec =
  | { kind: BrushKind; icon: string; voice: string }
  | { kind: 'stamp'; icon: string; voice: string; shape: string };

/**
 * DRAW: draw on the paper with the tools on the left and the colors on the right. The
 * green check shows once there's a bit of drawing (`ink`, how far the finger has drawn).
 */
export interface DrawStepConfig extends StudioStepBase {
  type: 'draw';
  tools: ToolSpec[];
  ink: number;
  voice: StepWords;
}

/** SHOW: a frame goes round the picture and Bear admires it. */
export interface ShowStepConfig extends StudioStepBase {
  type: 'show';
  frame: number;
  voice: { intro: string };
}

/**
 * One part of a coloring page: an outline drawn as SVG path data (absolute M, L, Q, C, Z
 * only), in page coordinates (0..paper width, 0..paper height).
 */
export interface PagePart {
  d: string;
  /** Where the part's middle is for the sparkles (worked out from the path if left out). */
  at?: Point;
}

/** A coloring page: the parts to color (back to front) and the ink lines on top. */
export interface ColoringPage {
  parts: PagePart[];
  /** Lines and dots drawn on top in ink (eyes, smiles, details). `fill` = a filled shape. */
  lines: Array<{ d: string; fill?: boolean; width?: number }>;
  /** The page's own colors the parts start with (white unless given), by index. */
  start?: Record<number, number>;
}

/** COLOR: tap (or rub) a part of the picture and it fills with the chosen color. */
export interface ColorStepConfig extends StudioStepBase {
  type: 'color';
  page: ColoringPage;
  voice: StepWords;
}

/**
 * MAGIC DRAWINGS: draw on the whole screen and the drawing does something.
 * - road: the line becomes a road and Bear's car drives along it;
 * - rain: a scribble in the sky turns into a cloud that rains on the flowers (they bloom);
 * - fireworks: on a night sky, the line bursts into fireworks.
 */
export interface AliveStepConfig extends StudioStepBase {
  type: 'alive';
  kind: 'road' | 'rain' | 'fireworks';
  /** How many times to do it (drives, fireworks shows). Rain: until every flower blooms. */
  rounds: number;
  /** road: the car (picture, where it waits). */
  car?: { key: string; at: Point; scale: number };
  /** rain: the cloud picture and the flowers (bud + flower pictures, where they grow). */
  cloud?: string;
  flowers?: { bud: string; bloom: string[]; spots: Point[]; scale: number };
  voice: StepWords & { again?: string };
}

/** A thing in a scratch picture that comes alive once the picture is uncovered. */
export interface ScratchActor {
  key: string;
  at: Point;
  scale?: number;
  move: 'fly-up' | 'swim' | 'float' | 'bob' | 'spin' | 'twinkle';
}

/** SCRATCH: rub the magic dark cover off the paper: a picture is hiding underneath! */
export interface ScratchStepConfig extends StudioStepBase {
  type: 'scratch';
  /** The picture's background (paper-sized) and the things on it, in page coordinates. */
  picture: string;
  actors: ScratchActor[];
  /** The cover's color. */
  cover: number;
  voice: StepWords;
}

export type StudioStepConfig = DrawStepConfig | ShowStepConfig | ColorStepConfig | AliveStepConfig | ScratchStepConfig;
