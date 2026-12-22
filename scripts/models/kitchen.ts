/**
 * THE KITCHEN's shared shapes: rooms, plates, pots, the oven, the chef's tools. Food that
 * lies flat (a pizza, a pancake) is made facing us: x to the right, y up the table, z toward us.
 */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { soft } from './construction.ts';
import { photosOf, place } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

export type Fill = (m: Model) => void;
/** Lying on the table, seen from a little in front: its near side shows. */
export const LIE = { yaw: 0, pitch: -0.32, margin: 14, sharp: 1.7 };
/** Seen from straight above (it has to fit something else exactly). */
export const ABOVE = { yaw: 0, pitch: 0, margin: 20, distance: 60 };
export const maker = (group: string) => {
  const photo = photosOf(group);
  return (key: string, how: Parameters<typeof photo>[1], fill: Fill): T.Group => {
    const m = photo(key, how);
    fill(m);
    return m.done();
  };
};
export const WHITE = mat('#ffffff', { rough: 0.3, coat: 0.6, glow: 0.16, glowColor: '#a8ceff' });
export const CREAM = mat('#fff3df', { rough: 0.5, glow: 0.08, glowColor: '#ffffff' });
export const WOOD = mat('#d99a5c', { rough: 0.6, coat: 0.15 });
export const WOOD_DARK = mat('#b9763c', { rough: 0.65 });
export const METAL = mat('#d9e3ef', { rough: 0.25, metal: 0.3, glow: 0.08, glowColor: '#9cc8ff' });
export const INK = mat('#3a2a26', { rough: 0.35, coat: 0.6 });
export const FLESH_GREEN = mat('#5dbb4a', { rough: 0.45, coat: 0.3 });
/** Food: a soft shine. */
export const food = (color: string, coat = 0.35, rough = 0.42) => mat(color, { rough, coat });

/** Turned on a lathe, its axis toward us. Points: [from the middle, toward us]. */
export const round = (pts: P2[], seg = 64) => turned(pts, seg).rotateX(Math.PI / 2);
export const waves = (seed: number) => (a: number) => Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 5 + seed * 2.3) * 0.3 + Math.sin(a * 8 + seed * 4.1) * 0.2;

/** A soft lump lying flat: `r(a)` = its edge at angle a, `high` = how thick, `flat` = 2 round ... 8 flat on top. */
export function dome(r: number | ((a: number) => number), high: number, flat = 3, bump: (x: number, y: number, t: number) => number = () => 0, seg = 72, rings = 18): T.BufferGeometry {
  const edge = typeof r === 'number' ? () => r : r;
  const pos: number[] = [0, 0, high + bump(0, 0, 0)];
  const idx: number[] = [];
  for (let k = 1; k <= rings; k++) {
    const t = Math.sin((k / rings) * Math.PI * 0.5);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const [x, y] = [Math.cos(a) * edge(a) * t, Math.sin(a) * edge(a) * t];
      pos.push(x, y, high * (1 - t ** flat) ** (1 / Math.min(flat, 3)) + bump(x, y, t) * (1 - t ** 12));
      const [p, q] = [1 + (k - 2) * seg, 1 + (k - 1) * seg];
      const j = (i + 1) % seg;
      if (k === 1) idx.push(0, 1 + i, 1 + j);
      else idx.push(p + i, q + i, p + j, p + j, q + i, q + j);
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** Moves every point of a smooth shape a bit. */
export function dent(g: T.BufferGeometry, f: (p: T.Vector3) => void): T.BufferGeometry {
  const c = g.clone();
  c.deleteAttribute('normal');
  const o = mergeVertices(c, 1e-4);
  const p = o.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    f(v.fromBufferAttribute(p, i));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  o.computeVertexNormals();
  return o;
}
/** Evenly scattered spots in a circle: [x, y]. */
export const scatter = (n: number, r: number, seed = 0): P2[] => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed; const d = r * Math.sqrt((i + 0.6) / n); return [Math.cos(a) * d, Math.sin(a) * d]; });

/** A soft shadow on the table around something lying flat. */
export function shade(m: Model, w: number, h = w, z = 0, x = 0, y = 0): void {
  for (let i = 0; i < 5; i++) {
    const k = 0.94 + i * 0.035;
    m.add(rod(1, 0.004, 'z', 56), mat('#2a1a30', { alpha: 0.07, flat: true, name: 'no-shadow-shade' }), [x + 0.05, y - 0.08, z - 0.02 - i * 0.003], [0, 0, 0], [w * k + i * 0.012, h * k + i * 0.012, 1]);
  }
}
/** ...and under something standing (y up). */
export function stand(m: Model, w: number, d: number, y = 0, x = 0): void {
  for (let i = 0; i < 5; i++) m.add(rod(1, 0.004, 'y', 48), mat('#2a1a30', { alpha: 0.07, flat: true, name: 'no-shadow-shade' }), [x + 0.05, y + 0.012 - i * 0.002, 0.04], [0, 0, 0], [w * (0.92 + i * 0.05), 1, d * (0.92 + i * 0.05)]);
}

// --- plates, boards, pots, tools ----------------------------------------------------------------------------

/** A plate seen from an angle, for Bear's table (400 x 260), with dots round its rim. */
export const servingPlate = (group: string, dots: string) => maker(group)('serving-plate', { yaw: 0, pitch: 0.62, margin: 20, at: [0, -0.02] }, (m) => {
  stand(m, 1.62, 1.62, -0.1);
  m.add(turned([[0, -0.08], [1.0, -0.08], [1.2, -0.02], [1.86, 0.2], [1.9, 0.25], [1.84, 0.28], [1.3, 0.1], [1.2, 0.05], [0, 0.04]], 96), WHITE);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.283; m.add(ball(0.036, 10), mat(dots, { rough: 0.4 }), [Math.sin(a) * 1.62, 0.205, Math.cos(a) * 1.62], [0, 0, 0], [1, 0.5, 1]); }
});

/** A pot with something thick in it (320 x 220), and its front wall on its own (320 x 200): the ladle stands between them. */
export function pot(group: string, names: [string, string], look: { pot: string; dots: string; inside: string }): T.Group[] {
  const make = maker(group);
  const pitch = 0.27;
  const [wall, dot, goo] = [soft(look.pot), mat(look.dots, { rough: 0.4 }), mat(look.inside, { rough: 0.22, coat: 0.9 })];
  const side: P2[] = [[1.28, -1.5], [1.36, -1.42], [1.5, -0.1], [1.56, -0.06], [1.56, 0.04], [1.48, 0.06], [1.42, -0.02]];
  const back = make(names[0], { yaw: 0, pitch, margin: 34, at: [0, 0.47] }, (m) => {
    stand(m, 1.4, 1.4, -1.5);
    m.add(turned([[0, -1.5], ...side, [1.4, -0.3], [0, -0.3]], 80), wall);
    m.add(round([[1.42, 0], [1.3, 0.05], [0.8, 0.02], [0.72, 0.05], [0.3, 0.02], [0, 0.05]], 72), goo, [0, -0.24, 0], [-Math.PI / 2, 0, 0]);
  });
  const front = make(names[1], { yaw: 0, pitch, margin: 16, at: [0, 0.87] }, (m) => {
    const half = new T.LatheGeometry(side.map((p) => new T.Vector2(...p)), 60, -Math.PI / 2, Math.PI);
    half.deleteAttribute('uv');
    m.add(mergeVertices(half), mat(look.pot, { rough: 0.32, coat: 0.7, both: true }));
    for (const [a, y] of [[-0.75, -0.45], [0, -0.55], [0.75, -0.45], [-0.36, -1.0], [0.36, -1.0]]) { const r = 1.5 + (y + 0.1) * 0.106; m.add(ball(0.13, 18), dot, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [1, 1, 0.2]); }
  });
  return [back, front];
}

/** A ladle, the sauce in its cup (200 x 300, hanging down). */
export const ladle = (group: string, handle: string, sauce: string) => maker(group)('ladle', { yaw: 0, pitch: 0.3, margin: 14, at: [0, -0.02] }, (m) => {
  m.add(rod(0.12, 1.95, 'y', 20, 0.1), soft(handle), [0, 0.5, -0.34], [0.05, 0, 0]);
  m.add(turned([[0, -0.4], [0.3, -0.36], [0.52, -0.16], [0.6, 0.06], [0.57, 0.1], [0.53, 0.06], [0.46, -0.1], [0, -0.2]], 48), METAL, [0, -0.86, 0]);
  m.add(turned([[0.5, 0.02], [0.4, 0.06], [0, 0.08]], 40), mat(sauce, { rough: 0.2, coat: 1 }), [0, -0.87, 0]);
});

/** A big bowl seen from the side, full of something (300 x 220). */
export const bowl = (group: string, key: string, look: { bowl: string; rim: string }, inside: Fill) => maker(group)(key, { yaw: 0, pitch: 0.3, margin: 18, at: [0, 0.32] }, (m) => {
  m.add(turned([[0, -1.28], [0.6, -1.26], [0.64, -1.2], [1.05, -0.8], [1.3, -0.3], [1.36, 0], [1.28, 0]], 72), soft(look.bowl));
  m.add(ring(1.38, 0.09, 72, 14), soft(look.rim), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  inside(m);
});

/** THE OVEN: a round brick oven with a face, its door, and its timer. */
export function oven(group: string, c: { body: string; brick: string; base: string; inside: string; door: string; grip: string; slices: string[]; hand?: string }): T.Group[] {
  const make = maker(group);
  const pitch = 0.1;
  const arch = (w: number, h0: number, h1: number): T.Shape => {
    const s = new T.Shape();
    s.moveTo(-w, h0);
    s.lineTo(-w, h1 - w * 0.8);
    s.bezierCurveTo(-w, h1 - w * 0.2, -w * 0.6, h1, 0, h1);
    s.bezierCurveTo(w * 0.6, h1, w, h1 - w * 0.2, w, h1 - w * 0.8);
    s.lineTo(w, h0);
    s.closePath();
    return s;
  };
  // Picture px (900 x 820, y down) to units.
  const Y = (y: number) => (410 - y) / 100;
  const body = make('oven-body', { yaw: 0, pitch, margin: 24, distance: 40 }, (m) => {
    const wall = arch(3.95, Y(742), Y(82));
    const mouth = new T.Path();
    const inner = arch(2.72, Y(690), Y(342));
    mouth.setFromPoints(inner.getPoints(20));
    wall.holes.push(mouth);
    m.add(cut(wall, -0.9, 0.1, 0.22, 24, 5), mat(c.body, { rough: 0.6, coat: 0.2 }));
    m.add(cut(inner, -1.1, -0.95, 0.01, 24), mat(c.inside, { rough: 0.95 }));
    m.add(box(5.6, 0.12, 1.1, 0.03), mat(c.inside, { rough: 0.8 }), [0, Y(690) - 0.02, -0.5]);
    // Bricks around the mouth, and a few in the wall.
    const brick = mat(c.brick, { rough: 0.75 });
    const pts = inner.getSpacedPoints(60).filter((p) => p.y > Y(684));
    const n = 17;
    for (let i = 0; i < n; i++) {
      const p = pts[Math.round((i / (n - 1)) * (pts.length - 1))];
      const q = pts[Math.min(pts.length - 1, Math.round((i / (n - 1)) * (pts.length - 1)) + 1)];
      const o = pts[Math.max(0, Math.round((i / (n - 1)) * (pts.length - 1)) - 1)];
      const a = Math.atan2(q.y - o.y, q.x - o.x);
      const out = Math.atan2(p.y - Y(560), p.x);
      m.add(box(0.5, 0.34, 0.24, 0.08, 3), brick, [p.x + Math.cos(out) * 0.1, p.y + Math.sin(out) * 0.1, 0.14], [0, 0, a]);
    }
    for (const [x, y] of [[-3.1, 340], [-3.3, 500], [-3.2, 620], [3.15, 310], [3.25, 460], [3.3, 600], [-1.9, 210], [1.95, 200]]) m.add(box(0.72, 0.28, 0.1, 0.05, 2), brick, [x, Y(y), 0.1]);
    m.add(box(8.2, 0.62, 1.7, 0.16, 4), mat(c.base, { rough: 0.55, coat: 0.25 }), [0, Y(772), -0.1]);
    m.add(rod(0.62, 0.6, 'y', 36), mat(c.body, { rough: 0.6 }), [0, Y(62), -0.45]);
    m.add(rod(0.78, 0.24, 'y', 36), mat(c.base, { rough: 0.55 }), [0, Y(24), -0.45]);
    // Its face.
    for (const s of [-1, 1]) {
      m.add(ball(0.17, 20), INK, [s * 0.8, Y(250), 0.12], [0, 0, 0], [1, 1.15, 0.5]);
      m.add(ball(0.055, 12), WHITE, [s * 0.8 - 0.05, Y(243), 0.2]);
      m.add(ball(0.3, 20), mat('#ff8f86', { rough: 0.8 }), [s * 1.32, Y(288), 0.07], [0, 0, 0], [1, 0.62, 0.2]);
    }
    m.add(pipe([[-0.4, Y(283), 0.13], [-0.2, Y(302), 0.14], [0, Y(307), 0.14], [0.2, Y(302), 0.14], [0.4, Y(283), 0.13]], 0.05, 24), INK);
  });
  const door = make('oven-door', { yaw: 0, pitch, margin: 10, distance: 40 }, (m) => {
    const plate = outline([[-2.74, -1.58], [2.74, -1.58], [2.74, 1.58], [-2.74, 1.58]], 0.3);
    plate.holes.push(outline([[-1.92, -1.05], [1.92, -1.05], [1.92, 0.95], [-1.92, 0.95]], 0.3));
    m.add(cut(plate, -0.12, 0.12, 0.1, 8, 4), soft(c.door));
    m.add(sheet(3.9, 2.05), mat('#dff1ff', { alpha: 0.2, rough: 0.05, name: 'no-shadow-window' }), [0, -0.05, 0]);
    for (const x of [-1.2, -0.75]) m.add(box(0.12, 0.9, 0.01, 0.005), mat('#ffffff', { alpha: 0.4, flat: true, name: 'no-shadow-shine' }), [x, 0.35, 0.03], [0, 0, -0.9]);
    m.add(rod(0.12, 2.2, 'x', 20), soft(c.grip), [0, 1.25, 0.32]);
    for (const s of [-1, 1]) m.add(rod(0.08, 0.3, 'z', 12), METAL, [s * 0.9, 1.25, 0.18]);
  });
  const timer = make('oven-timer', { yaw: 0, pitch: 0.05, margin: 10, sharp: 1.6 }, (m) => {
    m.add(round([[0, -0.16], [0.66, -0.16], [0.72, -0.08], [0.72, 0.06], [0.66, 0.12], [0.6, 0.08], [0.58, 0.02], [0, 0.02]], 64), METAL);
    c.slices.forEach((color, i) => {
      const n = c.slices.length;
      const s = new T.Shape();
      s.moveTo(0, 0);
      s.lineTo(Math.sin((i + 1) / n * 6.2832) * 0.57, Math.cos((i + 1) / n * 6.2832) * 0.57);
      s.absarc(0, 0, 0.57, Math.PI / 2 - ((i + 1) / n) * 6.2832, Math.PI / 2 - (i / n) * 6.2832, false);
      m.add(cut(s, 0.02, 0.05, 0.004, 14), mat(color, { rough: 0.5 }));
    });
  });
  const parts = [body, door, timer];
  if (c.hand) parts.push(make('oven-timer-hand', { yaw: 0, pitch: 0, margin: 6, sharp: 2.4 }, (m) => {
    m.add(cut(outline([[-0.07, -0.26], [0.07, -0.26], [0.012, 0.33], [-0.012, 0.33]], 0.01), -0.02, 0.03, 0.01), soft(c.hand!));
    m.add(ball(0.075, 18), INK, [0, -0.27, 0.02], [0, 0, 0], [1, 1, 0.6]);
  }));
  return parts;
}

/** A pizza cutter's handle (160 x 240; its wheel goes 100 below the middle). */
export const cutterHandle = (group: string, color: string) => maker(group)('cutter-handle', { yaw: 0, pitch: 0.1, margin: 12 }, (m) => {
  m.add(rod(0.09, 1.2, 'y', 16), METAL, [0, -0.6, -0.02]);
  m.add(turned([[0, -0.62], [0.2, -0.6], [0.27, -0.48], [0.22, -0.2], [0.27, 0.1], [0.26, 0.42], [0.16, 0.58], [0, 0.6]], 36), soft(color), [0, 0.55, 0]);
  m.add(ring(0.24, 0.045, 32, 10), METAL, [0, 0.0, 0], [Math.PI / 2, 0, 0]);
});

/** One of two things in a bin: see bins() in photos.ts; the kitchen's are made of wood. */
export function crate(group: string, c: { box: string; inside: string; front: string; board: string }): T.Group[] {
  const make = maker(group);
  const side = mat(c.box, { rough: 0.6, coat: 0.2 });
  const deep = mat(c.inside, { rough: 0.8 });
  const back = make('bin-back', { yaw: 0, pitch: 0.2, margin: 16 }, (m) => {
    m.add(box(2.44, 1.5, 0.14, 0.07, 3), side, [0, 0.02, -0.5]);
    m.add(box(2.16, 1.26, 0.1, 0.05), deep, [0, 0, -0.41]);
    for (const s of [-1, 1]) m.add(box(0.14, 1.42, 1, 0.07, 3), side, [s * 1.15, -0.04, -0.05]);
    m.add(box(2.3, 0.14, 1, 0.06), deep, [0, -0.7, -0.05]);
  });
  const front = make('bin-front', { yaw: 0, pitch: 0.2, margin: 16 }, (m) => {
    const light = mat(c.front, { rough: 0.5, coat: 0.3 });
    const other = mat(c.board, { rough: 0.5, coat: 0.3 });
    for (const [y, l] of [[0.3, light], [-0.3, other]] as const) m.add(box(2.48, 0.57, 0.18, 0.08, 4), l, [0, y, 0]);
    for (const x of [-1.05, 1.05]) for (const y of [-0.3, 0.3]) m.add(ball(0.065, 14), METAL, [x, y, 0.09], [0, 0, 0], [1, 1, 0.6]);
  });
  return [back, front];
}

// --- rooms ----------------------------------------------------------------------------------------------------------

type Room = ReturnType<typeof place>;
export interface KitchenLook { wall: string; tile: string; counter: string; edge: string; cabinet: string; door: string; sun?: string; flags?: string[]; tools?: string; rainbow?: boolean }

const at = (r: Room, x: number, y: number, z = 0): N3 => r.wall(x, y, z);

/** A window: sky, sun, a cloud, green hills, a frame (curtains if there is a color). */
export function window3d(r: Room, x0: number, y0: number, x1: number, y1: number, sun: string, curtain?: string): void {
  const { m } = r;
  const [a, b] = [at(r, x0, y1), at(r, x1, y0)];
  const [w, h] = [b[0] - a[0], b[1] - a[1]];
  const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  m.add(fading(w, h, '#7fc8ff', '#d8f2ff'), mat('#ffffff', { flat: true, fade: true, name: 'no-shadow-sky' }), [x, y, 0.04]);
  m.add(ball(0.3, 24), mat(sun, { flat: true, name: 'no-shadow-sun' }), [x + w * 0.24, y + h * 0.22, 0.05], [0, 0, 0], [1, 1, 0.1]);
  for (const [dx, s] of [[-0.3, 0.26], [0, 0.36], [0.32, 0.24]]) m.add(ball(s, 18), mat('#ffffff', { flat: true, name: 'no-shadow-cloud' }), [x - w * 0.18 + dx, y + h * 0.05, 0.07], [0, 0, 0], [1, 0.8, 0.12]);
  // (Hills: cut out, so they stay inside the window.)
  for (const [hill, z, c] of [[(u: number) => 0.24 + 0.12 * Math.cos((u - 0.25) * 5), 0.06, '#8bd35e'], [(u: number) => 0.2 + 0.1 * Math.cos((u - 0.85) * 5.5), 0.09, '#77c44e']] as const) {
    const s = new T.Shape();
    s.moveTo(x - w / 2, y - h / 2);
    for (let i = 0; i <= 20; i++) s.lineTo(x - w / 2 + (i / 20) * w, y - h / 2 + hill(i / 20) * h);
    s.lineTo(x + w / 2, y - h / 2);
    m.add(cut(s, z - 0.02, z, 0.005), mat(c, { rough: 0.8 }));
  }
  const frame = WHITE;
  for (const s of [-1, 1]) {
    m.add(box(0.24, h + 0.42, 0.34, 0.09, 3), frame, [x + s * (w / 2 + 0.06), y, 0.2]);
    m.add(box(w + 0.5, 0.24, 0.34, 0.09, 3), frame, [x, y + s * (h / 2 + 0.06), 0.2]);
  }
  m.add(box(0.12, h, 0.2, 0.04), frame, [x, y, 0.18]);
  m.add(box(w, 0.12, 0.2, 0.04), frame, [x, y, 0.18]);
  m.add(box(w + 0.8, 0.16, 0.6, 0.07, 3), frame, [x, y - h / 2 - 0.2, 0.32]);
  if (!curtain) return;
  const cloth = mat(curtain, { rough: 0.8 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.add(rod(0.12, h * 1.12, 'y', 14, 0.09), cloth, [x + s * (w / 2 + 0.36 - i * 0.16), y, 0.5 + (i % 2) * 0.05], [0, 0, s * (0.02 + i * 0.03)]);
  m.add(rod(0.055, w + 1.5, 'x', 14), WOOD, [x, y + h / 2 + 0.3, 0.55]);
  for (const s of [-1, 1]) m.add(ball(0.12, 16), WOOD, [x + s * (w / 2 + 0.76), y + h / 2 + 0.3, 0.55]);
}

const RAINBOW = ['#ff7189', '#ffa552', '#ffe04f', '#7fdc93', '#5fb9ff', '#b083ff'];
function rainbow(r: Room, x: number, y: number, size: number): void {
  const c = at(r, x, y);
  RAINBOW.forEach((color, i) => {
    const R = size - i * size * 0.075;
    r.m.add(new T.TorusGeometry(R, size * 0.038, 14, 80, Math.PI).deleteAttribute('uv') as T.BufferGeometry, mat(color, { rough: 0.4, coat: 0.5 }), [c[0], c[1], 0.12]);
  });
  for (const s of [-1, 1]) for (const [dx, dy, k] of [[-0.6, 0, 0.42], [-0.1, 0.24, 0.55], [0.5, 0.02, 0.45], [0, -0.1, 0.5]]) r.m.add(ball(k, 26), WHITE, [c[0] + s * size * 0.82 + dx, c[1] + 0.34 + dy, 0.4], [0, 0, 0], [1, 0.85, 0.6]);
}

/** The kitchen: a tiled wall, the counter to work on, cupboards under it. */
export function kitchen(key: string, c: KitchenLook): T.Group {
  const line = 720;
  const r = place(key, line);
  const { m, wall, floor } = r;
  const top = wall(1000, 0)[1] + 1;
  m.add(sheet(40, top + 2), mat(c.tile, { rough: 0.9, glow: 0.35 }), [0, top / 2, -0.06]);
  // Tiles (or bricks, behind the oven).
  const tile = [c.tile, c.wall].map((color) => mat(color, { rough: 0.55, coat: 0.2, glow: 0.24, glowColor: '#dcecff' }));
  const [tw, th] = c.tools ? [1.5, 0.62] : [1.18, 1.18];
  const [one, two]: Array<Array<[N3, N3, number]>> = [[], []];
  for (let j = 0; j * th < top + 1; j++) for (let i = -10; i <= 10; i++) ((i * 7 + j * 5) % 4 === 0 ? one : two).push([[(i + (c.tools && j % 2 ? 0.5 : 0)) * tw, 0.4 + (j + 0.5) * th, 0], [0, 0, 0], 1]);
  const piece = box(tw - 0.05, th - 0.05, 0.07, 0.03, 2);
  m.repeat(piece, tile[0], one).repeat(piece, tile[1], two);
  // The counter: a thick smooth board, its front edge, a ledge against the wall.
  const front = floor(1000, 1018)[2];
  const look = mat(c.counter, { rough: 0.42, coat: 0.45 });
  m.add(box(40, 0.6, front + 1, 0.12, 4), look, [0, -0.3, front / 2 - 0.5]);
  m.add(box(40, 0.34, 0.2, 0.08, 3), look, [0, 0.17, 0.1]);
  const line2 = mat('#ffffff', { alpha: 0.14, flat: true, name: 'no-shadow-grain' });
  for (const [x, y, w] of [[330, 790, 4], [1240, 860, 4.6], [560, 950, 3.6], [1700, 780, 3]]) { const p = floor(x, y); m.add(box(w, 0.01, 0.05, 0.004), line2, [p[0], 0.012, p[2]]); }
  m.add(box(40, 0.36, 0.3, 0.1, 4), mat(c.edge, { rough: 0.45, coat: 0.3 }), [0, -0.52, front - 0.02]);
  // Cupboards with doors and knobs.
  m.add(box(40, 7, 0.4, 0.02), mat(c.cabinet, { rough: 0.6, glow: 0.16 }), [0, -4.2, front - 0.45]);
  for (let i = -5; i < 5; i++) {
    const x = (i + 0.5) * 5.18;
    m.add(box(4.5, 3.1, 0.24, 0.14, 4), mat(c.door, { rough: 0.45, coat: 0.35, glow: 0.14 }), [x, -2.75, front - 0.2]);
    m.add(box(3.7, 2.3, 0.1, 0.05, 3), mat(c.cabinet, { rough: 0.5, coat: 0.3, glow: 0.16 }), [x, -2.75, front - 0.08]);
    m.add(ball(0.17, 20), mat('#ffe9b8', { rough: 0.3, coat: 0.8 }), [x + (i % 2 ? -1 : 1) * 1.98, -1.75, front + 0.05]);
  }
  if (c.sun) window3d(r, 1535, 185, 1845, 415, c.sun, '#ff8a80');
  if (c.rainbow) rainbow(r, 560, 715, 3.6);
  if (c.flags) {
    // Little flags on a string.
    const spot = (x: number): N3 => at(r, x, 78 + Math.sin(((x - 100) / 1900) * 5.4) * 38, 0.55);
    m.add(pipe(Array.from({ length: 24 }, (_, i) => spot(-250 + i * 109)), 0.03, 140), WOOD_DARK);
    const f = outline([[-0.3, 0], [0.3, 0], [0, -0.62]], 0.04);
    for (let i = 0; i < 15; i++) { const p = spot(-90 + i * 158); m.add(cut(f, -0.03, 0.03, 0.02, 3, 2), mat(c.flags[i % c.flags.length], { rough: 0.55, coat: 0.2 }), p, [0.1, 0, Math.sin(i) * 0.12]); }
  }
  if (c.tools) {
    // Pans and spoons on a rail.
    const p = (x: number, y: number) => at(r, x, y, 0.35);
    const [a, b] = [p(135, 150), p(765, 150)];
    m.add(rod(0.06, b[0] - a[0], 'x', 16), METAL, [(a[0] + b[0]) / 2, a[1], 0.35]);
    const hang = (x: number, fill: (q: N3) => void) => { const q = p(x, 150); m.add(ring(0.12, 0.025, 20, 8), METAL, [q[0], q[1] - 0.14, 0.35]); fill([q[0], q[1] - 0.28, 0.35]); };
    hang(218, ([x, y, z]) => { m.add(rod(0.07, 0.6, 'y', 14), mat('#5b6070', { rough: 0.5 }), [x, y - 0.2, z]); m.add(round([[0, -0.08], [0.62, -0.08], [0.7, 0.05], [0.66, 0.12], [0.58, 0.02], [0, 0.0]], 40), mat('#6a7083', { rough: 0.4, metal: 0.2 }), [x, y - 1.0, z]); });
    hang(380, ([x, y, z]) => { m.add(cut(outline([[-0.2, -1.6], [0.2, -1.6], [0.32, 0], [-0.32, 0]], 0.12), -0.06, 0.06, 0.05), soft(c.tools!), [x, y, z]); });
    hang(520, ([x, y, z]) => { m.add(rod(0.075, 1.1, 'y', 14), soft(c.tools!), [x, y - 1.05, z]); m.add(ball(0.48, 28), soft('#ff9a66'), [x, y - 0.55, z], [0, 0, 0], [1, 1, 0.35]); });
    hang(660, ([x, y, z]) => { m.add(rod(0.06, 0.5, 'y', 14), WOOD, [x, y - 0.1, z]); m.add(ball(0.42, 28), soft(c.tools!), [x, y - 0.85, z], [0, 0, 0], [0.85, 1.35, 0.35]); });
  }
  return m.done();
}

/** Bear's dining room: a dotted wall, and a table with a checked cloth from `tableY` on. */
export function dining(key: string, c: { check: string; trim: string; heart: string; card: string; sun: string; rainbow?: boolean }): T.Group {
  const line = 900;
  const r = place(key, line);
  const { m, wall, floor } = r;
  const top = wall(1000, 0)[1] + 1;
  m.add(fading(40, top + 1, '#e8f6ff', '#cde9ff'), mat('#ffffff', { flat: true, fade: true, name: 'no-shadow-paper' }), [0, top / 2, -0.08]);
  const dots: Array<[N3, N3, number]> = [];
  for (let j = 0; j < 14; j++) for (let i = -18; i <= 18; i++) dots.push([[(i + (j % 2) * 0.5) * 1.05, 0.5 + j * 0.85, -0.05], [0, 0, 0], 1]);
  m.repeat(ball(0.09, 10).scale(1, 1, 0.3), mat('#ffffff', { flat: true, name: 'no-shadow-dot' }), dots);
  // The cloth: white, with colored squares; its scalloped edge hangs down in front.
  const front = floor(1000, 1290)[2];
  const cloth = mat('#ffffff', { rough: 0.8, glow: 0.12, glowColor: '#a8ceff' });
  m.add(box(44, 0.3, front + 0.3, 0.12, 3), cloth, [0, -0.15, front / 2 - 0.1]);
  const s = 0.92;
  const squares: Array<[N3, N3, number]> = [];
  const rows = Math.floor((front - 0.5) / s);
  const deep = (front - 0.45) / rows;
  for (let j = 0; j < rows; j++) for (let i = -20; i < 20; i++) if ((i + j) % 2 === 0) squares.push([[(i + 0.5) * s, 0.004, 0.35 + (j + 0.5) * deep], [0, 0, 0], 1]);
  m.repeat(box(s, 0.02, deep, 0.004), mat(c.check, { rough: 0.8 }), squares);
  const scallop: Array<[N3, N3, number]> = [];
  for (let i = -20; i < 20; i++) scallop.push([[(i + 0.5) * s, -0.34, front + 0.06], [0, 0, 0], 1]);
  m.repeat(ball(0.46, 24).scale(1.02, 1.0, 0.16), cloth, scallop);
  m.add(box(44, 5, 0.3, 0.02), mat(c.trim, { rough: 0.75 }), [0, -2.8, front - 0.2]);
  window3d(r, 1540, 155, 1860, 420, c.sun);
  // The picture with the heart.
  const [a, b] = [at(r, 265, 370), at(r, 495, 185)];
  const [w, h, x, y] = [b[0] - a[0], b[1] - a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  m.add(box(w, h, 0.2, 0.09, 4), WOOD, [x, y, 0.1]);
  m.add(box(w - 0.32, h - 0.32, 0.1, 0.04), mat(c.card, { rough: 0.7 }), [x, y, 0.18]);
  m.add(cut(heart(0.52), 0.2, 0.42, 0.1, 16, 5), soft(c.heart), [x, y, 0]);
  if (c.rainbow) rainbow(r, 1000, 895, 5.2);
  return m.done();
}
export function heart(r: number): T.Shape {
  const s = new T.Shape();
  s.moveTo(0, -r);
  s.bezierCurveTo(-r * 0.35, -r * 0.7, -r * 1.05, -r * 0.2, -r * 1.05, r * 0.32);
  s.bezierCurveTo(-r * 1.05, r * 0.98, -r * 0.25, r * 1.1, 0, r * 0.5);
  s.bezierCurveTo(r * 0.25, r * 1.1, r * 1.05, r * 0.98, r * 1.05, r * 0.32);
  s.bezierCurveTo(r * 1.05, -r * 0.2, r * 0.35, -r * 0.7, 0, -r);
  return s;
}
export const FLAGS = ['#ff6b5a', '#ffbe3d', '#55b0ff', '#7dcc4e', '#ae7be8'];

/** An outline from a drawing's path (only M, L, C, Q and Z, big letters), as units around the picture's middle. */
export function traced(d: string, w: number, h: number): T.Shape {
  const s = new T.Shape();
  const tokens = d.match(/[MLCQZ]|-?[\d.]+/g)!;
  let i = 0;
  const p = (): P2 => [(Number(tokens[i++]) - w / 2) / 100, (h / 2 - Number(tokens[i++])) / 100];
  let cmd = '';
  while (i < tokens.length) {
    if (/[A-Z]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === 'Z') break;
    if (cmd === 'M') s.moveTo(...p());
    else if (cmd === 'L') s.lineTo(...p());
    else if (cmd === 'Q') s.quadraticCurveTo(...p(), ...p());
    else s.bezierCurveTo(...p(), ...p(), ...p());
  }
  s.closePath();
  return s;
}

/** A rope along a line, as thick as `r` says (u = how far along, a = the angle around it). */
export function rope(pts: N3[], r: (u: number, a: number) => number, seg = 60, around = 18): T.BufferGeometry {
  const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  const f = curve.computeFrenetFrames(seg);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= seg; k++) {
    const u = k / seg;
    const c = curve.getPointAt(u);
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2;
      const q = c.clone().addScaledVector(f.normals[k], Math.cos(a) * r(u, a)).addScaledVector(f.binormals[k], Math.sin(a) * r(u, a));
      pos.push(q.x, q.y, q.z);
      if (k < seg) {
        const [A, B, C, D] = [k * around + j, k * around + ((j + 1) % around), (k + 1) * around + j, (k + 1) * around + ((j + 1) % around)];
        idx.push(A, B, C, B, D, C);
      }
    }
  }
  const ends = pos.length / 3;
  for (const [n, u] of [[0, 0], [seg, 1]]) { const c = curve.getPointAt(u); pos.push(c.x, c.y, c.z); for (let j = 0; j < around; j++) { const [a, b] = [n * around + j, n * around + ((j + 1) % around)]; idx.push(...(u ? [a, b, ends + 1] : [b, a, ends])); } }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** Piped cream: a ridged rope wound into a pointed swirl. y up, its foot at 0. */
export function swirl(r: number, h: number, turns: number, thick: number): T.BufferGeometry {
  const pts: N3[] = [];
  const n = Math.round(turns * 14);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2;
    const d = (r - thick) * (1 - t) ** 0.9;
    pts.push([Math.cos(a) * d, thick * 0.8 + (h - thick * 1.5) * t ** 1.05, Math.sin(a) * d]);
  }
  pts.push([0.02, h, 0]);
  const body = rope(pts, (u, a) => thick * Math.min(1, (u * 14) ** 0.5, 0.5 + (1 - u) * 1.2) * (u > 0.97 ? Math.max(0.06, (1 - u) / 0.03) : 1) * (1 + 0.13 * Math.cos(a * 6 + u * turns * 9)), Math.round(turns * 52), 36);
  return body;
}
