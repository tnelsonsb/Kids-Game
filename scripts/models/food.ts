/** FOOD that several games use: fruit, toppings, cream. Each lies on z = 0 facing us, about as big as its old picture. */
import * as T from 'three';
import { dent, dome, food, FLESH_GREEN, heart, type Fill, INK, round, scatter, swirl, WHITE } from './kitchen.ts';
import { star } from './photos.ts';
import { ball, box, cut, mat, type Model, type N3, outline, pipe, rod, turned } from './tools.ts';

export const LEAF = mat('#58b447', { rough: 0.5, coat: 0.25, both: true });
/** Seeds, crumbs, holes: the same little shape at many spots. */
export const dots = (m: Model, g: T.BufferGeometry, look: T.Material, at: Array<[number, number, number?]>, size: number | N3 = 1) => m.repeat(g, look, at.map(([x, y, z], i) => [[x, y, z ?? 0], [0, 0, i * 2.1], size]));
/** A pointed leaf lying flat, `a` = which way it points. */
export function leaf(m: Model, x: number, y: number, z: number, a: number, long: number, wide: number, look = LEAF, vein?: T.Material): void {
  const g = dent(dome(1, 0.0001, 2, undefined, 36, 8), (p) => { const t = p.x; p.y *= wide * (1 - 0.35 * t) * (1 - Math.abs(t) ** 3 * 0.4); p.x = ((t + 1) / 2) * long; p.z = 0.32 * wide * (1 - t * t) - Math.abs(p.y) * 0.45; });
  m.add(g, look, [x, y, z], [0, 0, a]);
  if (vein) m.add(pipe([[long * 0.05, 0, 0.05], [long * 0.5, 0, wide * 0.34], [long * 0.92, 0, 0.05]], 0.018, 10), vein, [x, y, z], [0, 0, a]);
}

export const blueberry = (r: number): Fill => (m) => {
  const skin = food('#5a78e6', 0.25, 0.5);
  m.add(ball(r, 36), skin, [0, 0, r * 0.7], [0, 0, 0], [1, 1, 0.92]);
  const at: N3 = [r * 0.08, r * 0.2, r * 1.52];
  m.add(cut(outline(star(r * 0.46, r * 0.26), 0.02), 0, 0.05, 0.02, 4, 2), mat('#3a4fae', { rough: 0.6 }), at, [-0.2, 0, 0.3]);
  m.add(ball(r * 0.17, 14), mat('#2b3a86', { rough: 0.7 }), [at[0], at[1], at[2] + 0.03], [0, 0, 0], [1, 1, 0.4]);
};
export const cherry = (r: number, y = -0.18): Fill => (m) => {
  m.add(dent(ball(r, 36), (p) => { if (p.y > 0) p.y -= 0.35 * r * Math.max(0, 1 - Math.hypot(p.x, p.z) / (r * 0.55)); }), food('#ee2f4a', 1, 0.2), [0, y, r * 0.6]);
  m.add(pipe([[0, y + r * 0.6, r * 0.6], [0.06, y + r * 1.35, r * 0.6], [0.26, y + r * 2.05, r * 0.6]], 0.035, 16), mat('#6b9c35', { rough: 0.6 }));
};
/** A whole strawberry, its point down. */
export const strawberry = (h: number, seedColor = '#ffe07a'): Fill => (m) => {
  const k = h / 0.9;
  const pts: Array<[number, number]> = [[0, -0.46], [0.09, -0.43], [0.24, -0.24], [0.36, 0.04], [0.37, 0.2], [0.27, 0.33], [0, 0.36]];
  m.add(turned(pts, 40), food('#f7384f', 0.7, 0.3), [0, -0.02 * k, 0.3], [0, 0, 0], [k, k, k * 0.92]);
  const seed = mat(seedColor, { rough: 0.5 });
  for (const [y, r, n, o] of [[0.2, 0.37, 9, 0], [0.04, 0.362, 9, 0.35], [-0.12, 0.3, 8, 0], [-0.27, 0.21, 6, 0.4]]) for (let i = 0; i < n; i++) { const a = o + (i / n) * 6.283; if (Math.cos(a) > -0.1) m.add(ball(1, 8), seed, [Math.sin(a) * r * k, (y - 0.02) * k, 0.3 + Math.cos(a) * r * k * 0.92], [0, a, 0], [0.022 * k, 0.036 * k, 0.014]); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.4; m.add(ball(1, 14), LEAF, [Math.sin(a) * 0.17 * k, 0.35 * k, 0.3 + Math.cos(a) * 0.17 * k], [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4], [(0.07 + 0.12 * Math.abs(Math.sin(a))) * k, 0.035 * k, (0.07 + 0.12 * Math.abs(Math.cos(a))) * k]); }
  m.add(rod(0.035 * k, 0.14 * k, 'y', 10), FLESH_GREEN, [0, 0.42 * k, 0.3]);
};
/** Half a strawberry, its cut side up. */
export const strawberryHalf = (k: number, seeds = true): Fill => (m) => {
  const s = (r: number) => { const o = new T.Shape(); o.moveTo(0, -0.46 * r); o.bezierCurveTo(-0.22 * r, -0.4 * r, -0.5 * r, -0.02 * r, -0.46 * r, 0.2 * r); o.bezierCurveTo(-0.42 * r, 0.44 * r, 0.42 * r, 0.44 * r, 0.46 * r, 0.2 * r); o.bezierCurveTo(0.5 * r, -0.02 * r, 0.22 * r, -0.4 * r, 0, -0.46 * r); return o; };
  m.add(cut(s(k), -0.02, 0.2, 0.09, 20, 5), food('#f7384f', 0.6, 0.3));
  m.add(cut(s(k * 0.8), 0.15, 0.225, 0.03, 20, 3), food('#ff8d95', 0.4, 0.4));
  m.add(cut(s(k * 0.46), 0.2, 0.245, 0.02, 20, 3), food('#ffd9d9', 0.3, 0.5), [0, 0.03, 0]);
  if (seeds) for (const [x, y] of [[-0.3, 0.12], [0.3, 0.12], [-0.22, -0.08], [0.22, -0.08], [-0.1, -0.24], [0.1, -0.24]]) m.add(ball(1, 8), mat('#ffe07a', { rough: 0.5 }), [x * k, y * k, 0.225], [0, 0, x], [0.022, 0.036, 0.015]);
};
export const bananaSlice = (r: number): Fill => (m) => {
  m.add(round([[0, 0], [r, 0], [r + 0.02, 0.04], [r + 0.02, 0.17], [r - 0.04, 0.21], [0, 0.21]], 48), food('#ffe27a', 0.3));
  m.add(round([[0, 0.2], [r * 0.84, 0.2], [r * 0.8, 0.235], [0, 0.24]], 48), food('#fff6cf', 0.3));
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; m.add(ball(1, 10), mat('#a8823a', { rough: 0.6 }), [Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, 0.24], [0, 0, a], [0.05, 0.028, 0.012]); }
};
/** A chocolate drop, its point up the picture. */
export const chip = (r: number): Fill => (m) => m.add(turned([[0, -0.32 * r], [0.24 * r, -0.33 * r], [0.38 * r, -0.24 * r], [0.38 * r, -0.12 * r], [0.24 * r, 0.12 * r], [0.09 * r, 0.32 * r], [0.03 * r, 0.42 * r], [0, 0.43 * r]], 40), food('#7a4526', 0.7, 0.3), [0, 0, 0.2]);
export const cream = (r: number, h: number, y = -h / 2): Fill => (m) => m.add(swirl(r, h, 2.6, r * 0.42), WHITE, [0, y, 0.25]);
export const butterPat = (w: number, h: number): Fill => (m) => m.add(box(w, h, 0.26, 0.09, 5), food('#ffd84a', 0.6, 0.35), [0, 0, 0.13]).add(box(w * 0.86, h * 0.8, 0.06, 0.03, 3), food('#ffe88c', 0.6, 0.35), [0, 0, 0.25]);
export const heartFood = (r: number, color: string): Fill => (m) => m.add(cut(heart(r), 0, 0.3, 0.13, 20, 6), food(color, 0.9, 0.25));
export const starFood = (r: number, color: string, face = false): Fill => (m) => {
  m.add(cut(outline(star(r, r * 0.53), 0.12), 0, 0.28, 0.12, 8, 6), food(color, 0.8, 0.3));
  if (face) smile(m, 0, -0.02, 0.29, 0.13);
};
/** Two eyes and a mouth. */
export function smile(m: Model, x: number, y: number, z: number, w: number): void {
  for (const s of [-1, 1]) m.add(ball(w * 0.34, 14), INK, [x + s * w, y + w * 0.35, z], [0, 0, 0], [1, 1.15, 0.4]);
  m.add(pipe([[x - w * 0.55, y - w * 0.4, z], [x - w * 0.25, y - w * 0.72, z], [x + w * 0.25, y - w * 0.72, z], [x + w * 0.55, y - w * 0.4, z]], w * 0.12, 14), INK);
}
/** A round slice (tomato, cucumber, lemon): skin, flesh, and what is in it. */
export const slice = (r: number, thick: number, skin: string, flesh: string, inside: Fill = () => undefined): Fill => (m) => {
  m.add(round([[0, 0], [r - 0.03, 0], [r, 0.03], [r, thick - 0.03], [r - 0.03, thick], [r * 0.86, thick], [0, thick * 0.9]], 56), food(skin, 0.6, 0.3));
  m.add(round([[0, thick * 0.8], [r * 0.87, thick * 0.8], [r * 0.85, thick + 0.012], [0, thick + 0.015]], 56), food(flesh, 0.6, 0.35));
  inside(m);
};
/** Little shreds or sprinkles in a heap (for the bowls): y up, around y = 0. */
export function heap(m: Model, r: number, high: number, n: number, piece: T.BufferGeometry, looks: T.Material[]): void {
  m.add(ball(1, 32), looks[0], [0, -0.05, 0], [0, 0, 0], [r, high * 0.85, r]);
  const list: Array<Array<[N3, N3, number]>> = looks.map(() => []);
  scatter(n, 1).forEach(([x, z], i) => { const h = Math.sqrt(Math.max(0, 1 - x * x - z * z)); list[i % looks.length].push([[x * r * 0.97, -0.03 + h * high * 0.9, z * r * 0.97], [Math.sin(i * 3.1) * 0.7, i * 2.4, Math.cos(i * 1.7) * 0.7], 1]); });
  list.forEach((l, i) => m.repeat(piece, looks[i], l));
}
