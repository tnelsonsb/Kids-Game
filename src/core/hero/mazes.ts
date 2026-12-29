import type { Block } from '../puzzle/maze';
import type { MazeShape, MazeSpec } from './types';

/** The things in a maze as shapes a line can bump into. (No game code here: scripts/check-mazes.ts uses it too.) */
export function mazeBlocks(maze: MazeSpec, shapes: Record<string, MazeShape>): Block[] {
  return maze.things.map((t) => {
    const s = shapes[t.key];
    // (A building stands at its roof's y and goes down out of sight.)
    return s.kind === 'box' ? { kind: 'box', x: t.x, y: t.y + 900, w: s.w * t.scale, h: 900 - s.h * t.scale } : { kind: 'oval', x: t.x, y: t.y, w: s.w * t.scale, h: s.h * t.scale };
  });
}
