/** LUMPY THINGS: heaps of dirt and gravel, clods, splats of cement. */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, type Model, type P2 } from './tools.ts';

/** A round shape with bumps all over (always the same ones for the same `seed`). */
function bumpy(g: T.BufferGeometry, seed: number, much: number): T.BufferGeometry {
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const out = mergeVertices(g, 1e-3);
  const p = out.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 7 + seed) * Math.sin(v.y * 6 + seed * 2) * Math.sin(v.z * 8 + seed * 3) + 0.6 * Math.sin(v.x * 15 + seed) * Math.sin(v.z * 13 - seed);
    v.multiplyScalar(1 + n * much);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  out.computeVertexNormals();
  return out;
}

/** The top half of a bumpy ball, 1 wide and 1 high, standing on y = 0. */
export const dome = (seed = 1, much = 0.07) => bumpy(new T.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI * 0.53), seed, much);
/** A heap that slopes out softly: [distance from the middle, height] from the middle outwards. */
export function mound(shape: P2[], seed = 1, much = 0.05): T.BufferGeometry {
  const curve = new T.SplineCurve([...shape].reverse().map((p) => new T.Vector2(...p)));
  return bumpy(new T.LatheGeometry(curve.getPoints(16), 48), seed, much);
}

/** Several lumps together: [x, y (px, down), z (units), size]. */
export function lumps(m: Model, look: T.Material, list: Array<[number, number, number, number]>, seg = 14): void {
  list.forEach(([x, y, z, r], i) => m.add(bumpy(new T.SphereGeometry(1, seg, Math.round(seg * 0.7)), i + 2, 0.09), look, [x / 100, -y / 100, z], [i, i * 2, 0], [r, r * 0.9, r]));
}

/** Stones scattered over a heap `wide` x `high` x `deep` (units). */
export function scatter(m: Model, looks: T.Material[], n: number, wide: number, high: (r: number) => number, deep: number, size = 0.08, base = 0): void {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt((i + 0.5) / n) * 0.92;
    const s = size * (0.7 + ((i * 7) % 5) * 0.16);
    m.add(ball(s, 10), looks[i % looks.length], [Math.cos(a) * r * wide, base + high(r), Math.sin(a) * r * deep], [i, i * 3, 0], [1.25, 0.8, 1]);
  }
}
