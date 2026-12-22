/**
 * CLAY: how Bear and the farm animals are shaped. A shape is a rule that says "how far is
 * this point from the surface"; soft shapes are melted together, then turned into a mesh
 * with its colors painted right on. (Used by make-bear-model.ts and models/animals.ts.)
 */
import * as T from 'three';

export type N3 = [number, number, number];
export type Shape = (x: number, y: number, z: number) => number;
export type Paint = (p: T.Vector3, n: T.Vector3) => T.Color;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const C = (h: string) => new T.Color(h);
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const sstep = (a: number, b: number, x: number) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
export const mix = (a: T.Color, b: T.Color, t: number) => a.clone().lerp(b, t);

// --- Clay: every shape says "how far am I from the surface"; `melt` joins two softly ---
export const ell = (x: number, y: number, z: number, c: number[], r: number[]) => {
  x -= c[0]; y -= c[1]; z -= c[2];
  const a = Math.hypot(x / r[0], y / r[1], z / r[2]);
  const b = Math.hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2);
  return b < 1e-6 ? -Math.min(...r) : (a * (a - 1)) / b;
};
export const limb = (x: number, y: number, z: number, a: number[], b: number[], ra: number, rb: number) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const p = [x - a[0], y - a[1], z - a[2]];
  const t = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1);
  return Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - (ra + (rb - ra) * t);
};
export const melt = (a: number, b: number, k: number) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b + (a - b) * h - k * h * (1 - h);
};
export const carve = (a: number, b: number, k: number) => -melt(-a, b, k);
export const grad = (f: Shape, x: number, y: number, z: number) => {
  const e = 0.004;
  return V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
};
/** Slide along a direction until we touch the surface. */
export const touch = (f: Shape, o: T.Vector3, d: T.Vector3) => {
  let t = 0;
  for (let i = 0; i < 90; i++) {
    const s = f(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t);
    t += s * 0.8;
    if (Math.abs(s) < 0.0008) break;
  }
  return o.clone().addScaledVector(d, t);
};

/** Colors as small whole numbers: half the file size. */
export const colorAttr = (rgb: number[]) => {
  const a = new Uint16Array((rgb.length / 3) * 4);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
    for (let k = 0; k < 3; k++) a[j + k] = Math.round(clamp(rgb[i + k], 0, 1) * 65535);
    a[j + 3] = 65535;
  }
  return new T.BufferAttribute(a, 4, true);
};

/** Turns a clay shape into a mesh. `h` = how fine (smaller = smoother and heavier). */
export function clay(f: Shape, lo: number[], hi: number[], h: number, pivot: number[], paint: Paint): T.BufferGeometry {
  const [a, b, c] = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1);
  const id = (i: number, j: number, k: number) => i + a * (j + b * k);
  const v = new Float32Array(a * b * c);
  for (let k = 0; k < c; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) v[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const cell = new Int32Array(a * b * c).fill(-1);
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const co = [0, 1, a, a + 1, a * b, a * b + 1, a * b + a, a * b + a + 1];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < c - 1; k++) for (let j = 0; j < b - 1; j++) for (let i = 0; i < a - 1; i++) {
    const o = id(i, j, k);
    let x = 0, y = 0, z = 0, m = 0;
    for (const [p, q] of E) {
      const s = v[o + co[p]], t = v[o + co[q]];
      if (s < 0 === t < 0) continue;
      const w = s / (s - t);
      x += (p & 1) + ((q & 1) - (p & 1)) * w;
      y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * w;
      z += (p >> 2) + ((q >> 2) - (p >> 2)) * w;
      m++;
    }
    if (!m) continue;
    const P = V(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h);
    for (let r = 0; r < 3; r++) P.addScaledVector(grad(f, P.x, P.y, P.z), -f(P.x, P.y, P.z) * 0.8);
    const N = grad(f, P.x, P.y, P.z);
    cell[o] = pos.length / 3;
    const q = paint(P, N);
    pos.push(P.x - pivot[0], P.y - pivot[1], P.z - pivot[2]);
    nor.push(N.x, N.y, N.z);
    col.push(q.r, q.g, q.b);
  }
  const quad = (p: number, q: number, r: number, s: number, flip: boolean) => {
    if (Math.min(p, q, r, s) < 0) return;
    if (flip) idx.push(p, r, q, q, r, s);
    else idx.push(p, q, r, q, s, r);
  };
  for (let k = 1; k < c - 1; k++) for (let j = 1; j < b - 1; j++) for (let i = 1; i < a - 1; i++) {
    const o = id(i, j, k), s = v[o] < 0;
    if (s !== v[o + 1] < 0) quad(cell[o - a - a * b], cell[o - a * b], cell[o - a], cell[o], !s);
    if (s !== v[o + a] < 0) quad(cell[o - 1 - a * b], cell[o - 1], cell[o - a * b], cell[o], !s);
    if (s !== v[o + a * b] < 0) quad(cell[o - 1 - a], cell[o - a], cell[o - 1], cell[o], !s);
  }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', colorAttr(col));
  return g;
}
