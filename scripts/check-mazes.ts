/**
 * TRIES EVERY MAZE of the Zip Line game: is there a way through with room for a small finger, is the straight line
 * blocked, is a dead end really a dead end? Also checks that the levels move the right way.
 *   npm run check-mazes
 */
import { BOARD, MAZES, SHAPES } from '../src/activities/zip-line/mazes.ts';
import { mazeBlocks } from '../src/core/hero/mazes.ts';
import { type Block, lengthOf, type Spot, walk, wayThrough } from '../src/core/puzzle/maze.ts';
import { PuzzleLevels } from '../src/core/puzzle/levels.ts';

/** A finger needs this much room beside the line (stage px). */
const ROOM = 44;
const y = BOARD.roofY + 14 - BOARD.ring;
const [start, goal]: Spot[] = [{ x: BOARD.start, y }, { x: BOARD.goal, y }];
let bad = 0;
const check = (ok: boolean, what: string) => {
  if (!ok) bad++;
  return ok ? '' : `  <-- ${what}`;
};
/** The way over (or under) everything in the middle: only that half of the board. */
const half = (blocks: Block[], up: boolean, room: number) => {
  const mid = blocks.filter((b) => b.kind === 'oval').sort((a, b) => Math.abs(a.x - 700) - Math.abs(b.x - 700))[0];
  const wall: Block = { kind: 'box', x: mid.x, y: up ? mid.y + 700 : mid.y - 700, w: 14, h: 700 };
  return wayThrough([...blocks, wall], BOARD.area, start, goal, [room]);
};
for (const level of [1, 2, 3] as const) MAZES[level].forEach((m, i) => {
  const blocks = mazeBlocks(m, SHAPES);
  const way = wayThrough(blocks, BOARD.area, start, goal, [ROOM]);
  let note = check(!!way, 'no way through with enough room') + check(!!walk(blocks, start, goal).hit, 'the straight line is free');
  // Nothing may only just reach the top of the board: open, or closed.
  for (const b of blocks) note += check(b.y - b.h <= BOARD.area.top - 4 || b.y - b.h >= BOARD.area.top + 2 * ROOM - 40, 'a thin gap at the top');
  if (level === 2) {
    note += check(m.things.length === 3, 'not three things');
    // Each of them matters: without it, the way would be another one.
    blocks.forEach((_, n) => {
      const without = wayThrough(blocks.filter((_, k) => k !== n), BOARD.area, start, goal, [ROOM]);
      note += check(!way || Math.abs(lengthOf(without!) - lengthOf(way)) > 4, `thing ${n + 1} isn't in anybody's way`);
    });
  }
  if (m.deadEnd) {
    const [up, down] = [half(blocks, true, ROOM), half(blocks, false, ROOM)];
    // (The closed one is closed for good: not even a gap a finger could squeeze through.)
    note += check(!!half(blocks, true, 1) !== !!half(blocks, false, 1), 'the dead end has a gap');
    note += check(!!up !== !!down, `not exactly one open way (over: ${!!up}, under: ${!!down})`);
    for (const t of m.teddies!) {
      const beside = Math.min(...[start, ...way!].flatMap((p, k, all) => (k ? Array.from({ length: 21 }, (_, n) => Math.hypot(all[k - 1].x + ((p.x - all[k - 1].x) * n) / 20 - t.x, all[k - 1].y + ((p.y - all[k - 1].y) * n) / 20 + 60 - t.y)) : [])));
      note += check(beside < 260, `a teddy is ${Math.round(beside)} px from the way`);
    }
  }
  console.log(`level ${level}, maze ${i + 1}: ${way ? `${way.length - 2} corners, ${Math.round(lengthOf(way))} px` : 'closed'}${note}`);
});

// The levels: a pretend child.
const saved: Record<string, number> = {};
const store = { count: (k: string) => saved[k] ?? 0, setCount: async (k: string, v: number) => void (saved[k] = v) };
let setting: 'easy' | 'auto' | 'tricky' = 'auto';
const levels = new PuzzleLevels('test', store, () => setting);
const seen: number[] = [levels.level];
for (const r of ['alone', 'alone', 'some', 'alone', 'alone', 'alone', 'alone', 'lots', 'alone', 'lots', 'lots'] as const) { levels.finished(r); seen.push(levels.level); }
console.log(`levels: ${seen.join(' ')}${check(seen.join('') === [1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 1, 1].join(''), 'they moved the wrong way')}`);
setting = 'tricky';
levels.finished('lots');
console.log(`parents chose tricky: ${levels.level}${check(levels.level === 3 && saved['puzzle.test.level'] === 1, 'the setting is not kept apart')}`);
console.log(bad ? `\n${bad} things to look at` : '\nall mazes and levels are fine');
process.exit(bad ? 1 : 0);
