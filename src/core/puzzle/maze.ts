/**
 * A MAZE TO DRAW THROUGH: what is in the way, whether a line bumps into it, and the way out. Only sums, no
 * pictures (and no imports), so scripts/check-mazes.ts can try every maze without opening the game.
 */
export interface Spot {
  x: number;
  y: number;
}
/** Something in the way: a cloud (an oval) or a building (a box). Middle and half sizes, in stage px. */
export interface Block extends Spot {
  kind: 'oval' | 'box';
  w: number;
  h: number;
}
/** Where the line may go. */
export interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

/** Is this spot in a block (or closer to it than `near`)? */
export function inBlock(b: Block, p: Spot, near = 0): boolean {
  const [dx, dy, w, h] = [Math.abs(p.x - b.x), Math.abs(p.y - b.y), b.w + near, b.h + near];
  if (w <= 0 || h <= 0) return false;
  return b.kind === 'box' ? dx < w && dy < h : (dx / w) ** 2 + (dy / h) ** 2 < 1;
}
export const blockAt = (blocks: Block[], p: Spot, near = 0): Block | undefined => blocks.find((b) => inBlock(b, p, near));

/** The straight way from a to b: how far it goes, and what stops it. */
export function walk(blocks: Block[], a: Spot, b: Spot, near = 0): { at: Spot; hit?: Block } {
  const n = Math.max(1, Math.ceil(far(a, b) / 6));
  let at = a;
  for (let i = 1; i <= n; i++) {
    const p = { x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n };
    const hit = blockAt(blocks, p, near);
    if (hit) return { at, hit };
    at = p;
  }
  return { at: b };
}

/** A shaky finger only just over the edge isn't a bump: this is the spot right beside it. */
export function besideEdge(blocks: Block[], p: Spot, deep: number): Spot {
  const b = blockAt(blocks, p);
  if (!b || inBlock(b, p, -deep)) return p;
  if (b.kind === 'oval') {
    const k = 1.01 / Math.hypot((p.x - b.x) / b.w, (p.y - b.y) / b.h);
    return { x: b.x + (p.x - b.x) * k, y: b.y + (p.y - b.y) * k };
  }
  const [dx, dy] = [p.x - b.x, p.y - b.y];
  return b.w - Math.abs(dx) < b.h - Math.abs(dy) ? { x: b.x + Math.sign(dx) * (b.w + 1), y: p.y } : { x: p.x, y: b.y + Math.sign(dy) * (b.h + 1) };
}

const CELL = 20;

/**
 * The shortest way from one spot to another with some room on both sides, as a few corner points (the first one
 * is `from`). Tries with less room if it is tight. undefined = there is no way.
 */
export function wayThrough(blocks: Block[], area: Area, from: Spot, to: Spot, rooms = [60, 40, 20, 4]): Spot[] | undefined {
  for (const room of rooms) {
    const way = search(blocks, area, from, to, room);
    if (way) return way;
  }
  return undefined;
}

function search(blocks: Block[], area: Area, from: Spot, to: Spot, room: number): Spot[] | undefined {
  const cols = Math.floor((area.right - area.left) / CELL) + 1;
  const rows = Math.floor((area.bottom - area.top) / CELL) + 1;
  const spot = (i: number): Spot => ({ x: area.left + (i % cols) * CELL, y: area.top + Math.floor(i / cols) * CELL });
  // (Right beside the two ends it may be tighter: the line can stop close to a cloud.)
  const open = (p: Spot) => !blockAt(blocks, p, far(p, from) < room * 2 || far(p, to) < room * 2 ? 2 : room);
  const nearest = (p: Spot): number => {
    let best = -1;
    let d = Infinity;
    for (let i = 0; i < cols * rows; i++) {
      const s = spot(i);
      const q = far(s, p);
      if (q < d && q < CELL * 4 && open(s) && !walk(blocks, p, s).hit) [best, d] = [i, q];
    }
    return best;
  };
  const [a, b] = [nearest(from), nearest(to)];
  if (a < 0 || b < 0) return undefined;
  const cost = new Float32Array(cols * rows).fill(Infinity);
  const back = new Int32Array(cols * rows).fill(-1);
  cost[a] = 0;
  // (A small board: a plain queue that looks again at cells it finds a shorter way to is quick enough.)
  const queue = [a];
  for (let n = 0; n < queue.length; n++) {
    const i = queue[n];
    const [cx, cy] = [i % cols, Math.floor(i / cols)];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const [x, y] = [cx + dx, cy + dy];
      if ((!dx && !dy) || x < 0 || y < 0 || x >= cols || y >= rows) continue;
      const j = y * cols + x;
      const c = cost[i] + (dx && dy ? 1.414 : 1);
      if (c + 0.01 >= cost[j] || !open(spot(j))) continue;
      cost[j] = c;
      back[j] = i;
      queue.push(j);
    }
  }
  if (cost[b] === Infinity) return undefined;
  const cells: Spot[] = [to];
  for (let i = b; i >= 0; i = back[i]) cells.push(spot(i));
  cells.push(from);
  cells.reverse();
  // Only the corners: from each one straight on to the furthest one that can be seen.
  const way = [from];
  for (let i = 0; i < cells.length - 1; ) {
    let j = cells.length - 1;
    while (j > i + 1 && walk(blocks, cells[i], cells[j], i === 0 || j === cells.length - 1 ? Math.min(room, 14) : room - 6).hit) j--;
    way.push(cells[(i = j)]);
  }
  return way;
}

/** Spots every `step` px along a line of corners. */
export function along(line: Spot[], step: number): Spot[] {
  const out: Spot[] = [];
  let left = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const long = far(a, b);
    for (let d = left; d < long; d += step) out.push({ x: a.x + ((b.x - a.x) * d) / long, y: a.y + ((b.y - a.y) * d) / long });
    left = (((left - long) % step) + step) % step;
  }
  return out;
}
export const lengthOf = (line: Spot[]): number => line.reduce((n, p, i) => (i ? n + far(line[i - 1], p) : 0), 0);
