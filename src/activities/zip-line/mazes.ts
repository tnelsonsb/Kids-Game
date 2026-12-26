import type { MazeShape, MazeSpec } from '../../core/hero/types';

const C1 = 'sky.cloud-1';
const C2 = 'sky.cloud-2';
const RAIN = 'sky.cloud-rain';
const TOWER = 'swing.tower';
const BALLOON = 'zipline.balloon';
const LIGHT = 'zipline.lighthouse';

/** What a line bumps into: a little smaller than the picture, to be kind to small fingers. */
export const SHAPES: Record<string, MazeShape> = {
  [C1]: { kind: 'oval', w: 200, h: 112 },
  [C2]: { kind: 'oval', w: 152, h: 86 },
  [RAIN]: { kind: 'oval', w: 258, h: 148 },
  [TOWER]: { kind: 'box', w: 222, h: 14 },
  [BALLOON]: { kind: 'oval', w: 116, h: 188 },
  [LIGHT]: { kind: 'box', w: 88, h: 26 },
};

/** The board: where the line may go, and its two ends. */
export const BOARD = { area: { left: 60, right: 1540, top: 185, bottom: 940 }, start: 264, goal: 1336, roofY: 820, ring: 440 };

/**
 * THE MAZES (stage px; a tower's y is its roof). After changing one, run `npm run check-mazes`: it finds the way
 * through each of them, and checks that the straight line is blocked and that a dead end is really closed.
 */
export const MAZES: Record<1 | 2 | 3, MazeSpec[]> = {
  // One big thing: over it or under it, both are fine.
  1: [
    { things: [{ key: RAIN, x: 800, y: 455, scale: 1.2 }] },
    { things: [{ key: C1, x: 790, y: 365, scale: 1.7 }] },
    { things: [{ key: TOWER, x: 800, y: 325, scale: 0.86 }] },
    { things: [{ key: C2, x: 810, y: 460, scale: 2.1 }] },
  ],
  // Three things, one after the other: a real zigzag, over the lighthouses and under the balloons.
  2: [
    { things: [{ key: BALLOON, x: 450, y: 365, scale: 1 }, { key: LIGHT, x: 800, y: 340, scale: 1 }, { key: BALLOON, x: 1150, y: 365, scale: 1 }] },
    { things: [{ key: LIGHT, x: 460, y: 320, scale: 1 }, { key: BALLOON, x: 800, y: 380, scale: 1.1 }, { key: LIGHT, x: 1140, y: 320, scale: 1 }] },
    { things: [{ key: C1, x: 500, y: 420, scale: 0.95 }, { key: LIGHT, x: 820, y: 330, scale: 1 }, { key: BALLOON, x: 1140, y: 365, scale: 1.02 }] },
    { things: [{ key: BALLOON, x: 460, y: 370, scale: 1.05 }, { key: C1, x: 800, y: 575, scale: 0.75 }, { key: LIGHT, x: 1120, y: 315, scale: 1 }] },
  ],
  // First over (or under) one thing, and then two ways along the clouds: the one straight ahead is closed at its far
  // end, the other one gets there. Teddies wait on the open one.
  3: [
    {
      deadEnd: true,
      things: [{ key: C1, x: 800, y: 500, scale: 0.9 }, { key: C1, x: 1040, y: 500, scale: 0.8 }, { key: LIGHT, x: 420, y: 320, scale: 1 }, { key: BALLOON, x: 1080, y: 335, scale: 0.9 }],
      teddies: [{ x: 690, y: 740 }, { x: 1040, y: 730 }],
    },
    {
      deadEnd: true,
      things: [{ key: C1, x: 850, y: 580, scale: 0.85 }, { key: C1, x: 1050, y: 580, scale: 0.8 }, { key: BALLOON, x: 430, y: 365, scale: 1 }, { key: LIGHT, x: 1090, y: 560, scale: 1 }],
      teddies: [{ x: 770, y: 380 }, { x: 1080, y: 390 }],
    },
    {
      deadEnd: true,
      things: [{ key: RAIN, x: 860, y: 480, scale: 0.92 }, { key: LIGHT, x: 420, y: 320, scale: 1 }, { key: BALLOON, x: 1060, y: 330, scale: 0.9 }, { key: LIGHT, x: 900, y: 830, scale: 1 }],
      teddies: [{ x: 660, y: 760 }, { x: 1120, y: 740 }],
    },
    {
      deadEnd: true,
      things: [{ key: RAIN, x: 890, y: 600, scale: 0.9 }, { key: BALLOON, x: 430, y: 365, scale: 1 }, { key: LIGHT, x: 1060, y: 610, scale: 1 }, { key: C2, x: 880, y: 250, scale: 0.9 }],
      teddies: [{ x: 720, y: 430 }, { x: 1090, y: 430 }],
    },
  ],
};
