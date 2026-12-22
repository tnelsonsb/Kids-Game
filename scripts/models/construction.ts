/**
 * THE BUILDING SITE (picture group "construction"): the lot, the dirt and the hole, the
 * tower crane, the house in blocks, and what goes on it. The machines are in machines.ts.
 * Everything here is photographed while the game loads (see photos.ts).
 */
import * as T from 'three';
import { lumps, mound, scatter } from './dirt.ts';
import { CHROME, DARK, RED, STEEL, WHITE } from './look.ts';
import { bar, bedLoad, DIRT, machines, ORANGE, q, slab, YELLOW } from './machines.ts';
import { bins, cans, patch, photosOf, place, star } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('construction');
export const DIRT_DARK = mat('#8a5429', { rough: 0.95 });
const DIRT_LIGHT = mat('#cf9459', { rough: 0.95 });
export const CEMENT = mat('#bcc3cc', { rough: 0.6, coat: 0.2 });
/** Buildings are drawn slanted: the front stays exactly the old picture, so all blocks fit together. */
export const SLANT = { slant: [0.26, 0.2] as [number, number], distance: 120, margin: 50 };
/** A building block's picture: `x`, `y` = where (0, 0) of its own px is, from the picture's top left. */
export const slanted = (w: number, h: number, x: number, y: number) => ({ ...SLANT, at: [(x - w / 2) / 100, (h / 2 - y) / 100] as [number, number] });

// --- dirt and the hole ------------------------------------------------------------------------------

const GROUND = 0.3;
/** Something lying on the ground: `y` = its middle, in a picture `h` high. */
export const lying = (h: number, y: number, margin = 40) => ({ yaw: 0, pitch: GROUND, distance: 60, margin, at: [0, (h / 2 - y) / 100] as [number, number] });

/** A hole in the ground (its rim 272 x 58 px), filled with `inside`. */
export function hole(m: Model, rim: T.Material, wall: T.Material, inside: (m: Model) => void, soft = true): Model {
  const [rx, rz] = [2.72, 0.58 / Math.sin(GROUND)];
  // The ground round it can't be seen, but hides the outside of the hole.
  const ground = new T.RingGeometry(0.985, 1.9, 64);
  ground.deleteAttribute('uv');
  m.add(ground, mat('#000000', { flat: true, name: 'no-shadow-hole' }), [0, 0, 0], [-Math.PI / 2, 0, 0], [rx, rz, 1]);
  const edge: P2[] = soft ? [[0.83, -0.12], [0.845, 0.04], [0.88, 0.16], [0.93, 0.17], [0.97, 0.08], [1.0, -0.02]] : [[0.86, -0.12], [0.862, 0.08], [0.87, 0.12], [0.97, 0.12], [0.985, 0.09], [0.99, -0.02]];
  const g = soft ? mound(edge, 3, 0.012) : turned([...edge].reverse(), 64);
  m.add(g, rim, [0, 0, 0], [0, 0, 0], [rx, 1, rz]);
  m.add(turned([[0.86, -0.02], [0.79, -0.9], [0.72, -1], [0, -1]], 64), wall, [0, 0, 0], [0, 0, 0], [rx, 1, rz]);
  inside(m);
  return m;
}
const HOLE: N3 = [2.72, 1, 0.58 / Math.sin(GROUND)];

function ground(): T.Group[] {
  const out: T.Group[] = [];
  // The mound, smaller and smaller, then the pit.
  const heap = (name: string, w: number, h: number, shape: P2[], stones: number, seed: number) => {
    const m = photo(name, lying(340, 252));
    patch(m, w * 1.08, 1.9);
    m.add(mound(shape, seed), DIRT, [0, 0, 0], [0, 0, 0], [w, h, 1.75]);
    const at = (r: number) => { const i = shape.findIndex((p) => p[0] >= r); const [a, b] = [shape[Math.max(0, i - 1)], shape[Math.max(0, i)]]; const k = b[0] === a[0] ? 0 : (r - a[0]) / (b[0] - a[0]); return h * (a[1] + (b[1] - a[1]) * k); };
    scatter(m, [DIRT_DARK, DIRT_LIGHT, DIRT], stones, w, at, 1.75, 0.09, -0.01);
    out.push(m.done());
  };
  heap('mound-1', 2.72, 2.2, [[0, 1], [0.3, 0.94], [0.6, 0.66], [0.84, 0.28], [1, 0]], 44, 1);
  heap('mound-2', 2.55, 1.15, [[0, 1], [0.4, 0.95], [0.72, 0.62], [0.9, 0.24], [1, 0]], 40, 2);
  heap('mound-3', 2.45, 0.46, [[0, 0.7], [0.4, 0.8], [0.68, 1], [0.88, 0.5], [1, 0]], 34, 4);
  const stakes = (m: Model) => {
    for (const s of [-1, 1]) {
      m.add(box(0.15, 0.85, 0.15, 0.03, 1), mat('#e4b77c', { rough: 0.7 }), [s * 2.68, 0.36, 0]);
      m.add(box(0.2, 0.2, 0.2, 0.05), ORANGE, [s * 2.68, 0.72, 0]);
    }
  };
  const pit = (name: string, inside: (m: Model) => void) => {
    const m = photo(name, lying(340, 290));
    patch(m, 2.86, 2.1);
    hole(m, DIRT, DIRT_DARK, inside);
    scatter(m, [DIRT_DARK, DIRT_LIGHT, DIRT], 0, 1, () => 0, 1);
    for (let i = 0; i < 26; i++) { const a = i * 2.4; const r = 0.9 + ((i * 5) % 7) * 0.012; m.add(ball(0.05 + (i % 4) * 0.02, 9), [DIRT_DARK, DIRT_LIGHT][i % 2], [Math.cos(a) * r * HOLE[0], 0.15, Math.sin(a) * r * HOLE[2]], [i, i, 0], [1.2, 0.8, 1]); }
    stakes(m);
    out.push(m.done());
  };
  pit('pit', (m) => scatter(m, [DIRT, DIRT_LIGHT], 14, 2, () => -0.98, 1.3, 0.12));
  /** Cement in the hole, up to `y`. */
  const full = (m: Model, y: number, r: number, ripples: number) => {
    m.add(turned([[r, -0.03], [r - 0.012, 0.02], [r - 0.05, 0.03], [0, 0.03]], 56), CEMENT, [0, y, 0], [0, 0, 0], HOLE);
    for (let i = 0; i < ripples; i++) m.add(ring(1, 0.035, 36, 6), CEMENT, [(i - 1) * 0.95, y + 0.03, 0.25 - (i % 2) * 0.5], [Math.PI / 2, 0, 0], [0.55, 0.36, 1]);
  };
  pit('pour-1', (m) => { full(m, -0.75, 0.66, 0); lumps(m, CEMENT, [[-60, 72, 0.2, 0.42], [30, 74, -0.2, 0.5], [95, 72, 0.25, 0.36]], 20); });
  pit('pour-2', (m) => full(m, -0.36, 0.82, 3));
  pit('foundation', (m) => full(m, 0.02, 0.86, 0));

  out.push(...piles('construction.pile', DIRT, [DIRT_DARK, DIRT_LIGHT, DIRT]), clod('construction.clod', DIRT, DIRT_DARK));
  const blob = photo('cement-blob', { ...lying(60, 34, 10), pitch: 0.45 });
  lumps(blob, CEMENT, [[-22, -4, 0, 0.22], [8, -4, 0.02, 0.27], [32, -4, 0, 0.18]], 20);
  out.push(blob.done());
  return out;
}

/** A pile beside the hole: small, bigger, big. */
export function piles(key: string, look: T.Material, stones: T.Material[]): T.Group[] {
  const [group, name] = key.split('.');
  return [[0.85, 0.62], [1.12, 1.02], [1.36, 1.48]].map(([w, h], i) => {
    const m = photosOf(group)(`${name}-${i + 1}`, lying(200, 160));
    patch(m, w * 1.08, 0.86);
    m.add(mound([[0, 1], [0.28, 0.9], [0.6, 0.5], [0.86, 0.14], [1, 0]], i + 1, 0.07), look, [0, 0, 0], [0, 0, 0], [w, h, 0.82]);
    scatter(m, stones, 34 + i * 12, w, (r) => h * (r < 0.28 ? 1 - r * 0.36 : r < 0.6 ? 0.9 - (r - 0.28) * 1.25 : 0.5 - (r - 0.6) * 1.35), 0.82, 0.075);
    return m.done();
  });
}
export function clod(key: string, look: T.Material, dark: T.Material): T.Group {
  const [group, name] = key.split('.');
  const m = photosOf(group)(name, { margin: 10 });
  lumps(m, look, [[-8, 2, 0, 0.22], [10, -4, 0.02, 0.21], [4, 8, 0.08, 0.17]], 18);
  lumps(m, dark, [[-14, -8, 0.16, 0.05], [14, 4, 0.2, 0.05]], 8);
  return m.done();
}

// --- the crane -------------------------------------------------------------------------------------

function crane(): T.Group[] {
  // In px from the foot of the tower, like the drawing.
  const from = (cx: number, cy: number, margin = 40) => ({ slant: [0.24, 0.16] as [number, number], distance: 160, margin, at: [-cx / 100, cy / 100] as [number, number] });
  const amber = mat('#eda21f', { rough: 0.45 });
  const tower = photo('crane-tower', from(0, -325));
  for (const x of [-30, 30]) for (const z of [-0.6, 0]) slab(tower, YELLOW, x - 7, -655, x + 7, -40, z - 0.07, z + 0.07, 0.03);
  for (let i = 0; i < 12; i++) {
    const [y0, y1] = [-650 + i * 51, -650 + (i + 1) * 51];
    const [a, b] = i % 2 ? [-30, 30] : [30, -30];
    bar(tower, amber, [a, y0, 0], [b, y1, 0], 0.035, 8);
    bar(tower, amber, [30, y0, i % 2 ? 0 : -0.6], [30, y1, i % 2 ? -0.6 : 0], 0.035, 8);
    slab(tower, YELLOW, -30, y0 - 4, 30, y0 + 4, -0.04, 0.04, 0.015);
  }
  slab(tower, CHROME, -82, -44, 82, 4, -0.95, 0.25, 0.07);
  for (const x of [-62, 62]) tower.add(ball(0.07, 12), STEEL, [x / 100, 0.44, 0.1]);

  const jib = photo('crane-jib', from(540, -690, 20));
  const [Y, H] = [-690, 40];
  for (const z of [-0.5, 0]) slab(jib, YELLOW, -280, Y + H - 7, 1360, Y + H + 7, z - 0.06, z + 0.06, 0.03);
  slab(jib, YELLOW, -280, Y - 7, 1360, Y + 7, -0.31, -0.19, 0.03);
  for (let i = 0; i < 34; i++) {
    const x0 = -280 + (i * 1640) / 34;
    const x1 = x0 + 1640 / 34;
    for (const z of [0, -0.5]) bar(jib, amber, [x0, i % 2 ? Y : Y + H, i % 2 ? -0.25 : z], [x1, i % 2 ? Y + H : Y, i % 2 ? z : -0.25], 0.03, 7);
  }
  for (const x of [-22, 22]) for (const z of [-0.45, -0.05]) bar(jib, YELLOW, [x, Y, z], [x * 0.3, -792, -0.25], 0.06, 10);
  for (const y of [-725, -758]) slab(jib, amber, -16, y - 4, 16, y + 4, -0.42, -0.08, 0.02);
  jib.add(ball(0.1, 16), RED, [0, 7.96, -0.25]);
  bar(jib, STEEL, [0, -790, -0.25], [-250, Y, -0.25], 0.03, 8);
  bar(jib, STEEL, [0, -790, -0.25], [1300, Y, -0.25], 0.03, 8);
  slab(jib, CHROME, -276, Y + 26, -166, Y + 104, -0.6, 0.12, 0.06);
  for (const x of [-240, -202]) slab(jib, STEEL, x - 3, Y + 32, x + 3, Y + 98, 0.1, 0.14, 0.01);

  const inside = photo('crane-interior', { ...from(110, -600, 10) });
  slab(inside, mat('#5f7f9f', { rough: 0.8 }), 62, -636, 158, -564, -0.1, 0, 0.02);
  const cab = photo('crane-cab', from(100, -591));
  const side = outline(q([[34, -540], [34, -648], [168, -648], [168, -540]]), 0.12);
  side.holes.push(outline(q([[68, -572], [68, -630], [152, -630], [152, -572]]), 0.08));
  cab.add(cut(side, -0.16, 0, 0.05), YELLOW);
  slab(cab, YELLOW, 152, -646, 168, -542, -0.9, -0.1, 0.04);
  slab(cab, YELLOW, 34, -648, 168, -636, -0.9, -0.1, 0.03);
  slab(cab, DARK, 82, -562, 138, -552, 0, 0.05, 0.03);
  cab.add(ball(0.08, 14), mat('#ff5a4d', { glow: 0.4, rough: 0.2 }), [1.0, 6.54, -0.4]);
  const glass = photo('crane-glass', { ...from(110, -600, 0) });
  glass.add(cut(outline(q([[86, -582], [96, -582], [108, -620], [98, -620]]), 0.02), 0, 0.01, 0), mat('#ffffff', { alpha: 0.5, flat: true }));

  const trolley = photo('trolley', { yaw: 0, pitch: 0.12, margin: 10 });
  trolley.add(box(0.86, 0.3, 0.5, 0.08), STEEL, [0, 0.05, 0]);
  for (const x of [-0.24, 0.24]) trolley.add(rod(0.11, 0.6, 'z', 20), CHROME, [x, -0.12, 0]);
  const hook = photo('hook', { yaw: 0, pitch: 0.1, margin: 10 });
  hook.add(box(0.54, 0.42, 0.34, 0.11, 4), YELLOW, [0, 0.24, 0]);
  hook.add(box(0.56, 0.08, 0.36, 0.03), DARK, [0, 0.24, 0]);
  hook.add(pipe([[0, 0.05, 0], [0, -0.14, 0], [0.02, -0.3, 0], [0.13, -0.38, 0], [0.24, -0.32, 0], [0.26, -0.2, 0]], 0.065, 30), CHROME);
  hook.add(ball(0.065, 12), CHROME, [0.26, -0.2, 0]);
  return [tower, jib, inside, cab, glass, trolley, hook].map((m) => m.done());
}

// --- the house -------------------------------------------------------------------------------------

/** Bricks filling a wall (px, from its top left), leaving the window open. */
function bricks(m: Model, look: T.Material, w: number, h: number, win: [number, number, number, number]): void {
  const [bw, bh] = [w / 2.75, h / 8];
  const put = (x0: number, y0: number, x1: number, y1: number) => { if (x1 - x0 > 7 && y1 - y0 > 7) slab(m, look, x0 + 1.5, y0 + 1.5, x1 - 1.5, y1 - 1.5, -0.12, 0, 0.035); };
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) {
    const x0 = Math.max(4, c * bw + (r % 2) * bw * 0.5);
    const x1 = Math.min(w - 4, (c + 1) * bw + (r % 2) * bw * 0.5);
    const [y0, y1] = [r * bh, (r + 1) * bh];
    if (x1 <= x0) continue;
    if (y1 <= win[1] || y0 >= win[3] || x1 <= win[0] || x0 >= win[2]) put(x0, y0, x1, y1);
    else {
      put(x0, y0, Math.min(x1, win[0]), y1);
      put(Math.max(x0, win[2]), y0, x1, y1);
      put(Math.max(x0, win[0]), y0, Math.min(x1, win[2]), win[1]);
      put(Math.max(x0, win[0]), win[3], Math.min(x1, win[2]), y1);
    }
  }
}

function house(): T.Group[] {
  const white = mat('#ffffff', { rough: 0.55, glow: 0.14, glowColor: '#9cc8ff' });
  const mortar = mat('#d5dae2', { rough: 0.8 });
  const wall = photo('wall', slanted(220, 320, 0, 0));
  const back = outline(q([[2, 319], [2, 1], [218, 1], [218, 319]]), 0.02);
  back.holes.push(outline(q([[58, 142], [58, 38], [162, 38], [162, 142]]), 0.02));
  wall.add(cut(back, -0.22, -0.04, 0), mortar);
  bricks(wall, white, 220, 320, [58, 38, 162, 142]);
  // The wall going back, on the right.
  slab(wall, mortar, 206, 2, 217, 319, -1.6, -0.2, 0.01);
  for (let r = 0; r < 8; r++) for (let i = 0; i < 2; i++) slab(wall, white, 208, r * 40 + 1.5, 220, r * 40 + 38.5, -1.6 + i * 0.75 + (r % 2) * 0.05, -0.88 + i * 0.75 + (r % 2) * 0.05, 0.03);

  const win = photo('window', { ...slanted(130, 140, 0, 0), margin: 20 });
  const blue = mat('#5fb8f7', { rough: 0.35, coat: 0.6 });
  for (const [x0, y0, x1, y1] of [[8, 6, 122, 22], [8, 108, 122, 122], [8, 6, 23, 122], [107, 6, 122, 122]]) slab(win, blue, x0, y0, x1, y1, -0.12, 0.09, 0.05);
  slab(win, YELLOW, 0, 118, 130, 134, -0.1, 0.24, 0.06);

  const roof = photo('roof', { ...slanted(540, 230, 270, 218), margin: 70 });
  const tiles = mat('#ff6a58', { rough: 0.45, coat: 0.4 });
  const [rise, half] = [2.0, 2.52];
  roof.add(cut(outline([[-2.24, 0], [0, rise * 0.93], [2.24, 0]], 0.04), -1.55, -0.02, 0.03), mat('#fff3dc', { rough: 0.7 }));
  const slope = Math.atan2(rise, half);
  const long = Math.hypot(rise, half) + 0.12;
  for (const s of [-1, 1]) {
    const row = 7;
    for (let i = 0; i < row; i++) {
      const k = (i + 0.5) / row;
      roof.add(box(long / row + 0.1, 0.13, 1.95, 0.05), tiles, [s * half * k, rise * (1 - k) + 0.12, -0.78], [0, 0, -s * (slope + 0.07)]);
    }
  }
  roof.add(rod(0.11, 1.98, 'z', 18), RED, [0, rise + 0.2, -0.78]);
  roof.add(rod(0.3, 0.12, 'z', 30), WHITE, [0, 0.82, 0]);
  roof.add(rod(0.21, 0.15, 'z', 30), mat('#a8e0ff', { rough: 0.1, coat: 1 }), [0, 0.82, 0.01]);
  roof.add(box(0.42, 0.05, 0.05, 0.01), WHITE, [0, 0.82, 0.1]);
  roof.add(box(0.05, 0.42, 0.05, 0.01), WHITE, [0, 0.82, 0.1]);

  const inside = photo('house-inside', { ...slanted(440, 320, 0, 0), margin: 0 });
  slab(inside, mat('#a86f45', { rough: 0.9 }), 0, 0, 440, 320, -0.1, -0.05, 0.01);
  for (let x = 0; x < 440; x += 44) slab(inside, mat('#c98f60', { rough: 0.85 }), x + 1, 0, x + 43, 320, -0.05, 0, 0.02);
  slab(inside, mat('#8d5a36', { rough: 0.9 }), 0, 0, 440, 34, -0.05, 0.06, 0.02);

  const pallet = photo('pallet', { yaw: 0, pitch: 0.22, margin: 40, at: [0, -0.2] });
  const wood = mat('#dba768', { rough: 0.75 });
  patch(pallet, 1.7, 0.75);
  for (let i = 0; i < 4; i++) pallet.add(box(2.9, 0.12, 0.26, 0.03), wood, [0, 0.4, -0.45 + i * 0.3]);
  for (const x of [-1.25, 0, 1.25]) pallet.add(box(0.3, 0.34, 1.15, 0.03), mat('#b9773f', { rough: 0.8 }), [x, 0.17, 0]);
  return [wall, win, roof, inside, pallet].map((m) => m.done());
}

// --- things to stick on --------------------------------------------------------------------------------

/** How decorations are photographed: `h` = the picture's height; they stand on its bottom edge. */
export const standing = (h: number, yaw = -0.3) => ({ yaw, pitch: 0.16, margin: 24, at: [0, -h / 200 + 0.06] as [number, number] });
export const soft = (color: string) => mat(color, { rough: 0.32, coat: 0.7 });

function decorations(): T.Group[] {
  const out: T.Group[] = [];
  const make = (id: string, how: Parameters<typeof photo>[1], fill: (m: Model) => void) => { const m = photo(`deco-${id}`, how); fill(m); out.push(m.done()); };
  const stem = mat('#4fae4c', { rough: 0.6 });
  const leaf = (m: Model, x: number, y: number, s: number, long = 0.32) => m.add(ball(1, 18), mat('#62cf5c', { rough: 0.5 }), [x + s * long * 0.7, y + long * 0.35, 0.03], [0, 0, s * 0.6], [long, 0.09, 0.14]);

  make('door', { ...standing(160, 0), margin: 14 }, (m) => {
    const arch = (x: number, top: number, bottom: number) => { const s = new T.Shape(); s.moveTo(-x, bottom); s.lineTo(-x, top - x); s.absarc(0, top - x, x, Math.PI, 0, true); s.lineTo(x, bottom); s.closePath(); return s; };
    m.add(cut(arch(0.42, 1.5, 0), -0.1, 0.02, 0.03, 16), WHITE);
    m.add(cut(arch(0.34, 1.41, 0.02), -0.04, 0.09, 0.04, 16), soft('#ff6353'));
    m.add(cut(arch(0.2, 1.28, 0.86), 0.06, 0.12, 0.02, 16), mat('#a8e0ff', { rough: 0.1, coat: 1 }));
    for (const x of [-0.15, 0.15]) m.add(box(0.22, 0.42, 0.05, 0.03), soft('#ff7f70'), [x, 0.42, 0.09]);
    m.add(ball(0.055, 16), YELLOW, [0.25, 0.68, 0.14]);
    m.add(box(0.94, 0.08, 0.3, 0.03), CHROME, [0, 0.02, 0.06]);
  });
  make('chimney', standing(150, -0.35), (m) => {
    const brick = [mat('#d0634a', { rough: 0.7 }), mat('#c05740', { rough: 0.7 })];
    m.add(box(0.52, 0.86, 0.46, 0.02), mat('#e3b9a4', { rough: 0.9 }), [0, 0.43, 0]);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) { m.add(box(0.28, 0.145, 0.54, 0.025), brick[(r + c) % 2], [(c - 0.5) * (r % 2 ? 0.3 : 0.3), 0.09 + r * 0.17, 0]); }
    m.add(box(0.72, 0.17, 0.66, 0.05), brick[0], [0, 0.95, 0]);
    const smoke = mat('#ffffff', { rough: 0.95, glow: 0.3, glowColor: '#bfe0ff', name: 'no-shadow-smoke' });
    for (const [x, y, r] of [[0.02, 1.12, 0.12], [-0.12, 1.24, 0.14], [0.06, 1.34, 0.16]]) m.add(ball(r, 20), smoke, [x, y, 0]);
  });
  make('tulip', standing(140), (m) => {
    m.add(pipe([[0, 0, 0], [0.02, 0.4, 0], [0, 0.8, 0]], 0.045, 16), stem);
    leaf(m, 0, 0.12, -1, 0.34); leaf(m, 0, 0.12, 1, 0.3);
    const pink = soft('#ff5c93');
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; m.add(ball(1, 20), pink, [Math.cos(a) * 0.12, 0.98, Math.sin(a) * 0.12], [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16], [0.17, 0.3, 0.17]); }
  });
  make('sunflower', standing(150, -0.2), (m) => {
    m.add(pipe([[0, 0, -0.05], [0.02, 0.4, -0.06], [0, 0.9, -0.05]], 0.05, 16), stem);
    leaf(m, 0, 0.15, -1, 0.34); leaf(m, 0, 0.25, 1, 0.32);
    for (const [n, r, z, c] of [[11, 0.36, 0, '#ffc62e'], [11, 0.31, 0.04, '#ffd84d']] as const) for (let i = 0; i < n; i++) { const a = ((i + (z ? 0.5 : 0)) / n) * Math.PI * 2; m.add(ball(1, 14), soft(c), [Math.cos(a) * r, 0.96 + Math.sin(a) * r, z], [0, 0, a], [0.2, 0.09, 0.05]); }
    m.add(ball(0.23, 24), mat('#8a5a3c', { rough: 0.9 }), [0, 0.96, 0.06], [0, 0, 0], [1, 1, 0.5]);
    for (let i = 0; i < 16; i++) { const r = Math.sqrt(i / 16) * 0.17; m.add(ball(0.02, 8), mat('#b98254', { rough: 0.9 }), [Math.cos(i * 2.4) * r, 0.96 + Math.sin(i * 2.4) * r, 0.17 - r * 0.25]); }
  });
  make('bush', standing(110), (m) => {
    const g = [mat('#57b957', { rough: 0.8 }), mat('#6ccb63', { rough: 0.8 })];
    [[0, 0.5, 0, 0.42], [-0.42, 0.36, 0.05, 0.34], [0.42, 0.36, 0.05, 0.35], [-0.2, 0.36, 0.25, 0.32], [0.2, 0.62, 0.05, 0.32], [0.2, 0.32, 0.25, 0.32]].forEach(([x, y, z, r], i) => m.add(ball(r, 26), g[i % 2], [x, y, z]));
    for (const [x, y, z] of [[-0.3, 0.52, 0.38], [0.12, 0.62, 0.42], [0.42, 0.42, 0.4], [-0.05, 0.3, 0.55], [-0.55, 0.3, 0.32]]) m.add(ball(0.075, 16), RED, [x, y, z]);
  });
  make('heart', { yaw: -0.22, pitch: 0.16, margin: 10 }, (m) => {
    const s = new T.Shape();
    const p = (x: number, y: number): P2 => [(x - 60) / 100, (60 - y) / 100];
    s.moveTo(...p(60, 108)); s.bezierCurveTo(...p(30, 84), ...p(10, 66), ...p(10, 42)); s.bezierCurveTo(...p(10, 10), ...p(48, 6), ...p(60, 32)); s.bezierCurveTo(...p(72, 6), ...p(110, 10), ...p(110, 42)); s.bezierCurveTo(...p(110, 66), ...p(90, 84), ...p(60, 108));
    m.add(cut(s, -0.13, 0.13, 0.11, 10, 5), soft('#ff5fa2'));
  });
  make('star', { yaw: -0.22, pitch: 0.16, margin: 10 }, (m) => m.add(cut(outline(star(0.56, 0.29), 0.12), -0.13, 0.13, 0.11, 10, 5), soft('#ffcf30')));
  make('mailbox', standing(150, -0.45), (m) => {
    m.add(box(0.13, 0.7, 0.13, 0.03), mat('#a06a3c', { rough: 0.8 }), [0, 0.35, 0]);
    const s = new T.Shape(); s.moveTo(-0.3, 0); s.lineTo(-0.3, 0.32); s.absarc(0, 0.32, 0.3, Math.PI, 0, true); s.lineTo(0.3, 0); s.closePath();
    m.add(cut(s, -0.42, 0.42, 0.05, 14), soft('#5cb8ff'), [0, 0.68, 0]);
    m.add(cut(s, 0.4, 0.45, 0.02, 14), soft('#8ad0ff'), [0, 0.7, 0], [0, 0, 0], [0.86, 0.9, 1]);
    m.add(box(0.12, 0.05, 0.06, 0.02), YELLOW, [0, 1.12, 0.46]);
    m.add(box(0.05, 0.36, 0.06, 0.02), RED, [0.34, 1.12, 0.05]);
    m.add(box(0.05, 0.14, 0.24, 0.02), RED, [0.34, 1.25, -0.02]);
  });

  // The big green button that lifts the dump truck's bed.
  const button = photo('lift-button', { yaw: 0, pitch: 0.32, margin: 40, at: [0, -0.35] });
  button.add(box(1.9, 0.7, 1.4, 0.16, 4), mat('#6c7a8c', { rough: 0.45, metal: 0.15 }), [0, -0.1, 0]);
  button.add(box(1.72, 0.3, 0.06, 0.02), DARK, [0, -0.12, 0.69]);
  for (let x = -0.7; x <= 0.72; x += 0.34) button.add(cut(outline([[x - 0.12, 0.13], [x + 0.03, 0.13], [x + 0.12, -0.13], [x - 0.03, -0.13]], 0.01), 0, 0.03, 0.005), YELLOW, [0, -0.12, 0.71]);
  button.add(rod(0.76, 0.14, 'y', 44), CHROME, [0, 0.28, 0]);
  button.add(turned([[0.64, 0], [0.66, 0.2], [0.58, 0.48], [0.36, 0.66], [0, 0.72]], 44), mat('#4fd84f', { rough: 0.2, coat: 1, glow: 0.18 }), [0, 0.32, 0]);
  out.push(button.done());
  return out;
}

// --- the lot, before and after ---------------------------------------------------------------------------

const cloudLook = mat('#ffffff', { rough: 0.95, glow: 0.4, glowColor: '#bfe0ff', name: 'no-shadow-cloud' });
/** Sky, sun, clouds and hills behind a lot. */
export function outdoors(m: Model): void {
  m.add(fading(60, 16, '#4fb4f2', '#dff5ff'), mat('#ffffff', { flat: true, fade: true }), [0, 5, -14]);
  // (The pale sky goes on lower down, so no gap shows between the hills.)
  m.add(sheet(60, 14), mat('#dff5ff', { flat: true, name: 'no-shadow-low-sky' }), [0, -9.9, -14.02]);
  m.add(ball(1.05, 40), mat('#ffdf5a', { flat: true, name: 'no-shadow-sun' }), [4.5, 2.1, -10], [0, 0, 0], [1, 1, 0.3]);
  for (const [x, y, s] of [[-6.3, 3.6, 1], [1.7, 4.3, 0.8], [-2.6, 2.1, 0.6]]) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45], [0, -0.1, 0.6]]) m.add(ball(r * s, 20), cloudLook, [x + dx * s, y + dy * s, -6], [0, 0, 0], [1, 0.85, 0.7]);
  const far = mat('#6fb75c', { rough: 0.95, name: 'no-shadow-far' });
  const near = mat('#82c464', { rough: 0.95, name: 'no-shadow-near' });
  for (const [x, top, wide] of [[4, 0.5, 8], [-11, 0.4, 7]]) m.add(ball(1, 60), far, [x, -2, -7], [0, 0, 0], [wide, 2 + top, 2.5]);
  for (const [x, top, wide] of [[-5, 0.55, 8], [10, 0.7, 7], [2.5, 0.15, 7]]) m.add(ball(1, 60), near, [x, -2, -4.2], [0, 0, 0], [wide, 2 + top, 2.5]);
}

function lots(): T.Group[] {
  const site = place('construction.bg-site', 790);
  outdoors(site.m);
  const wood = [mat('#e0ab6e', { rough: 0.8 }), mat('#d29a5c', { rough: 0.8 })];
  for (let i = 0; i < 40; i++) site.m.add(box(0.66, 1.16, 0.12, 0.05), wood[i % 2], [-14 + i * 0.72, 0.54 + (i % 3) * 0.015, 0]);
  for (const y of [0.28, 0.84]) site.m.add(box(30, 0.12, 0.1, 0.03), mat('#c48a4e', { rough: 0.8 }), [0, y, 0.09]);
  const sand = mat('#e0b577', { rough: 0.95 });
  site.m.add(sheet(60, 30), sand, [0, 0, 14.9], [-Math.PI / 2, 0, 0]);
  site.m.add(rod(0.16, 40, 'x', 12), mat('#d8ab6c', { rough: 0.95 }), [0, -0.02, 0.2]);
  // Tire tracks, a few stones, two cones.
  const track = mat('#c79a5e', { rough: 0.95, name: 'no-shadow-track' });
  for (const [x0, y0, x1, y1] of [[430, 1400, 760, 950], [1290, 1400, 1620, 950]]) for (let i = 0; i < 17; i++) for (const side of [-28, 28]) {
    const k = i / 16;
    const p = site.floor(x0 + (x1 - x0) * (k * k * 0.4 + k * 0.6) + side * (1 - k * 0.45), y0 + (y1 - y0) * k);
    site.m.add(box(0.34 - k * 0.06, 0.02, 0.22, 0.01, 1), track, [p[0], 0.005, p[2]], [0, -0.4, 0]);
  }
  for (let i = 0; i < 26; i++) { const p = site.floor(((i * 397) % 1900) + 50, 860 + ((i * 211) % 500)); site.m.add(ball(0.07 + (i % 3) * 0.03, 10), i % 2 ? mat('#c99b61', { rough: 0.95 }) : mat('#b98b56', { rough: 0.95 }), [p[0], 0.02, p[2]], [0, i, 0], [1.3, 0.6, 1]); }
  for (const x of [150, 1860]) {
    const p = site.floor(x, 885);
    site.m.add(cone, ORANGE, p);
    site.m.add(turned([[0.235, 0.36], [0.245, 0.36], [0.19, 0.58], [0.18, 0.58]], 28), WHITE, p, [0, 0, 0], [1.08, 1, 1.08]);
    site.m.add(box(0.86, 0.1, 0.86, 0.04), ORANGE, [p[0], 0.05, p[2]]);
  }

  // Afterwards: a garden.
  const done = place('construction.bg-site-done', 806);
  outdoors(done.m);
  const paint = mat('#ffffff', { rough: 0.6, glow: 0.1, glowColor: '#9cc8ff' });
  const picket = cut(outline([[-0.17, 0], [-0.17, 0.92], [0, 1.12], [0.17, 0.92], [0.17, 0]], 0.03), -0.05, 0.05, 0.02, 2, 1);
  for (let i = 0; i < 52; i++) done.m.add(picket, paint, [-14 + i * 0.55, 0, 0]);
  for (const y of [0.3, 0.72]) done.m.add(box(30, 0.13, 0.08, 0.03), paint, [0, y, -0.08]);
  done.m.add(sheet(60, 30), mat('#74b957', { rough: 0.95 }), [0, 0, 14.9], [-Math.PI / 2, 0, 0]);
  // Mown stripes.
  for (let i = -5; i < 6; i++) done.m.add(sheet(1.5, 14), mat('#80c661', { rough: 0.95, name: 'no-shadow-stripe' }), [i * 3, 0.004, 7.2], [-Math.PI / 2, 0, 0]);
  const green = mat('#4f9a3c', { rough: 0.8 });
  const flower = (x: number, y: number, c: string) => {
    const p = done.floor(x, y + 46);
    done.m.add(rod(0.035, 0.42, 'y', 8), green, [p[0], 0.2, p[2]]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; done.m.add(ball(0.12, 10), soft(c), [p[0] + Math.cos(a) * 0.15, 0.48 + Math.sin(a) * 0.15, p[2]], [0, 0, 0], [1, 1, 0.55]); }
    done.m.add(ball(0.1, 14), soft('#ffd23f'), [p[0], 0.48, p[2] + 0.06]);
  };
  for (const [x, y, c] of [[90, 840, '#ff7aa8'], [170, 860, '#ffffff'], [250, 835, '#b48cff'], [1750, 840, '#ff7aa8'], [1840, 862, '#ffb43d'], [1925, 836, '#ffffff'], [140, 1250, '#ff8f6b'], [1860, 1230, '#b48cff'], [340, 1330, '#ffd23f'], [1640, 1330, '#ff7aa8']] as const) flower(x, y, c);
  for (const [x, y] of [[300, 1200], [520, 1050], [980, 1290], [1500, 1120], [1750, 1260], [700, 1330], [1320, 1010], [420, 920], [1580, 930], [1120, 1150], [860, 1060]]) {
    const p = done.floor(x, y);
    for (let i = -2; i <= 2; i++) done.m.add(rod(0.035, 0.26 - Math.abs(i) * 0.04, 'y', 6, 0.008), green, [p[0] + i * 0.07, 0.1, p[2]], [0, 0, -i * 0.22]);
  }
  for (const x of [-10.6, 10.6]) for (const [dx, y, z, r] of [[0, 0.6, 0.3, 0.8], [-0.7, 0.45, 0.4, 0.6], [0.7, 0.45, 0.4, 0.6]]) done.m.add(ball(r, 26), mat('#5fb84e', { rough: 0.85 }), [x + dx, y, z]);
  return [site.m.done(), done.m.done()];
}
/** A traffic cone (without its foot and stripe). */
export const cone = turned([[0.34, 0.06], [0.31, 0.1], [0.12, 0.8], [0.09, 0.84], [0, 0.85]], 28);

export function construction(): T.Group[] {
  const loads = [40, 78, 130].map((h, i) => bedLoad(`construction.bed-dirt-${i + 1}`, DIRT, h, [DIRT, DIRT_DARK]));
  const crates = bins('construction', { box: '#ef9a4a', inside: '#b9682a', front: '#ffb25e', panel: '#ffc582' });
  crates[0].userData.key = 'construction.crate-back';
  crates[1].userData.key = 'construction.crate-front';
  return [...machines(), ...loads, ...ground(), ...crane(), ...house(), ...decorations(), ...cans('construction'), ...crates, ...lots()];
}
