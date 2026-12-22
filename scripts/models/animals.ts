/**
 * THE FARM ANIMALS: cow, pig, hen, bunny (picture group "farm"), shaped from the same clay
 * as Bear (clay.ts). For each one:
 *   farm.<name>-body    (0, 0, 0) = the ground under its middle; its body points left
 *   farm.<name>-head    (0, 0, 0) = its neck
 *   farm.<name>-eye-1, -eye-2, -mouth   its eyes and open mouth, lying exactly on its face
 * The places come from the flat drawings (scripts/make-farm-art.py, animalRigs.ts), so the
 * game moves them just the same.
 */
import * as T from 'three';
import { ANIMAL_RIGS, type AnimalKind } from '../../src/core/farm/animalRigs.ts';
import { C, carve, clamp, clay, ell, grad, limb, melt, mix, type N3, type Paint, type Shape, sstep, touch, V } from './clay.ts';
import { ball, mat, Model, pipe, rod } from './tools.ts';

const soft = (o: T.MeshPhysicalMaterialParameters, name: string) => Object.assign(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.3, clearcoatRoughness: 0.38, ...o }), { name });
const FUR = soft({}, 'animal-fur');
/** White fur: a little cool glow, or the warm light makes it look like cream. */
const WHITE_FUR = soft({ emissive: '#9cc8ff', emissiveIntensity: 0.1 }, 'animal-white');
const EYE = mat('#2a1510', { rough: 0.12, coat: 1, name: 'no-shadow-eye' });
const SHINE = mat('#ffffff', { flat: true, name: 'no-shadow-shine' });
const LINE = mat('#3d2016', { rough: 0.5, name: 'no-shadow-line' });
const INSIDE = mat('#8a2430', { rough: 0.6, name: 'no-shadow-mouth' });
const TONGUE = mat('#ff7f90', { rough: 0.35, name: 'no-shadow-tongue' });
const BEAK = mat('#ff9a35', { rough: 0.4, coat: 0.4 });
const COMB = mat('#f5483f', { rough: 0.42, coat: 0.35 });

const PINK = C('#ff9d96');
/** The darker color in creases, painted in like Bear's: under the chin, between the legs. */
const creases = (near: Shape, tone: string) => (c: T.Color, p: T.Vector3, n: T.Vector3, k = 1): T.Color => {
  let a = 0;
  let w = 0.5;
  for (let i = 1; i <= 5; i++) {
    const h = 0.07 * i;
    a += w * (h - near(p.x + n.x * h, p.y + n.y * h, p.z + n.z * h));
    w *= 0.8;
  }
  return c.lerp(c.clone().multiply(C(tone)), clamp(a * 1.7 * k, 0, 0.75));
};
/** How far inside a soft round spot a point is (1 = in it, 0 = outside). */
const spot = (p: T.Vector3, c: number[], r: number[], edge = 0.1) => sstep(1 + edge, 1 - edge, Math.hypot((p.x - c[0]) / r[0], (p.y - c[1]) / r[1], (p.z - c[2]) / r[2]));

interface Animal {
  name: AnimalKind;
  fur: T.Material;
  /** The shade in its creases. */
  shade: string;
  body: Shape;
  bodyBox: [N3, N3];
  bodyPaint: Paint;
  head: Shape;
  headBox: [N3, N3];
  headPaint: Paint;
  /** Extra parts: tail, hooves, horns... */
  bodyMore?: (m: Model) => void;
  headMore?: (m: Model, on: (x: number, y: number, out?: number) => N3) => void;
  /** How fine (units per cell). */
  fine: number;
  eye: [number, number];
  /** Half width, and how far it opens (0 = it has a beak). */
  mouth: [number, number];
}

function make(a: Animal): T.Group[] {
  const rig = ANIMAL_RIGS[a.name];
  const neck: N3 = [rig.neck.x / 100, -rig.neck.y / 100, 0];
  // (Each shades the other: a soft shadow under the chin.)
  const headThere: Shape = (x, y, z) => a.head(x - neck[0], y - neck[1], z);
  const shadeBody = creases((x, y, z) => Math.min(a.body(x, y, z), headThere(x, y, z), y + 0.02), a.shade);
  const shadeHead = creases((x, y, z) => a.head(x, y, z), a.shade);

  const body = new Model(`farm.${a.name}-body`);
  body.add(clay(a.body, a.bodyBox[0], a.bodyBox[1], a.fine, [0, 0, 0], (p, n) => shadeBody(a.bodyPaint(p, n), p, n)), a.fur);
  a.bodyMore?.(body);

  /** A spot on its face. */
  const on = (x: number, y: number, out = 0): N3 => {
    const p = touch(a.head, V(x, y, 4), V(0, 0, -1));
    return p.addScaledVector(grad(a.head, p.x, p.y, p.z), out).toArray() as N3;
  };
  const head = new Model(`farm.${a.name}-head`);
  head.add(clay(a.head, a.headBox[0], a.headBox[1], a.fine * 0.9, [0, 0, 0], (p, n) => shadeHead(a.headPaint(p, n), p, n, 0.8)), a.fur);
  a.headMore?.(head, on);

  // Eyes: (0, 0) = the eye's own spot; the depth is built in.
  const s = rig.eyeScale;
  const eyes = rig.eyes.map((e, i) => {
    const m = new Model(`farm.${a.name}-eye-${i + 1}`);
    const at = on(e.x / 100, -e.y / 100);
    const z = at[2] / s;
    const n = grad(a.head, at[0], at[1], at[2]).lerp(V(0, 0, 1), 0.5).normalize();
    const turn = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n));
    const put = (g: T.BufferGeometry, look: T.Material, p: N3, size: N3) => {
      const v = V(...p).applyEuler(turn);
      m.add(g, look, [v.x, v.y, z + v.z], [turn.x, turn.y, turn.z], size);
    };
    const [w, h] = a.eye;
    put(ball(1, 18), EYE, [0, 0, 0], [w, h, 0.09]);
    put(ball(1, 10), SHINE, [-w * 0.3, h * 0.38, 0.076], [w * 0.31, h * 0.27, 0.02]);
    put(ball(1, 8), SHINE, [w * 0.33, -h * 0.4, 0.074], [w * 0.14, h * 0.12, 0.016]);
    return m.done();
  });

  // The open mouth, laid over the smile.
  const mouth = new Model(`farm.${a.name}-mouth`);
  const mx = rig.mouth.x / 100;
  const my = -rig.mouth.y / 100;
  const k = rig.mouth.scale;
  if (a.mouth[0]) {
    const [w, open] = a.mouth;
    const at = (t: number, r: number): N3 => {
      const y = Math.sin(t);
      const p = on(mx + Math.cos(t) * w * r, my + 0.05 + (y > 0 ? y * 0.045 : y * open) * r, 0.02);
      return [(p[0] - mx) / k, (p[1] - my) / k, p[2] / k];
    };
    const pos: number[] = [];
    const ix: number[] = [];
    const [R, S] = [5, 24];
    for (let r = 0; r <= R; r++) for (let i = 0; i <= S; i++) pos.push(...at((i / S) * Math.PI * 2, r / R));
    for (let r = 0; r < R; r++) for (let i = 0; i < S; i++) { const q = r * (S + 1) + i; const b = q + S + 1; ix.push(q, b, q + 1, b, b + 1, q + 1); }
    const g = new T.BufferGeometry();
    g.setIndex(ix);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    mouth.add(g, INSIDE);
    mouth.add(pipe(Array.from({ length: 20 }, (_, i) => at((i / 20) * Math.PI * 2, 1)), 0.026 / k, 40, true), LINE);
    const t = at(-Math.PI / 2, 0.6);
    mouth.add(ball(1, 14), TONGUE, t, [0.35, 0, 0], [(w * 0.55) / k, (open * 0.3) / k, 0.035 / k]);
  } else {
    // A beak: the lower half drops open.
    const z = on(mx, my + 0.1)[2] - 0.04;
    mouth.add(beak(0.2, 0.2), BEAK, [0, 0.09, z], [-0.28, 0, 0], [1.05, 0.6, 1]);
    mouth.add(beak(0.15, 0.17), BEAK, [0, -0.09, z - 0.02], [0.6, 0, 0], [1, 0.45, 1]);
    mouth.add(ball(1, 14), INSIDE, [0, 0.0, z + 0.03], [0, 0, 0], [0.12, 0.08, 0.06]);
  }
  return [body.done(), head.done(), ...eyes, mouth.done()];
}
/** A soft cone pointing at us. */
const beak = (r: number, long: number) => rod(r, long * 1.6, 'z', 24, 0.035);

/** A line lying on a face (a smile, whiskers). */
const smile = (m: Model, on: (x: number, y: number, out?: number) => N3, y: number, w: number, dip: number, r = 0.026) =>
  m.add(pipe(Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1; return on(u * w, y - dip * (1 - u * u), 0.008); }), r, 26), LINE);

// --- cow --------------------------------------------------------------------------------------------

const cowLegs: Shape = (x, y, z) => limb(Math.abs(x - 0.02), y, Math.abs(z), [1.3, 1.1, 0.42], [1.36, 0.27, 0.45], 0.33, 0.25);
const cow: Animal = {
  name: 'cow',
  fur: WHITE_FUR,
  shade: '#a08a94',
  fine: 0.128,
  body: (x, y, z) => {
    let d = melt(ell(x, y, z, [-0.55, 1.46, 0], [1.28, 0.84, 0.86]), ell(x, y, z, [0.75, 1.44, 0], [1.12, 0.8, 0.84]), 0.4);
    d = melt(d, limb(x, y, z, [-1.1, 1.55, 0.2], [-1.28, 2.05, 0.6], 0.55, 0.42), 0.3);
    d = melt(d, cowLegs(x, y, z), 0.22);
    return Math.max(d, 0.02 - y);
  },
  bodyBox: [[-2.1, -0.1, -1.1], [2.1, 2.8, 1.3]],
  bodyPaint: (p) => {
    let c = C('#ffffff');
    const dark = Math.max(
      spot(p, [-0.45, 1.95, 0.6], [0.42, 0.42, 0.6]), spot(p, [-0.15, 1.6, 0.8], [0.3, 0.27, 0.5]), spot(p, [1.0, 1.3, 0.75], [0.42, 0.38, 0.5]),
      spot(p, [1.62, 1.95, 0.35], [0.4, 0.38, 0.6]), spot(p, [-0.9, 1.5, -0.8], [0.6, 0.5, 0.5]), spot(p, [0.7, 1.9, -0.6], [0.5, 0.45, 0.6]), spot(p, [-1.32, 0.75, 0.62], [0.3, 0.2, 0.3]),
    );
    c = mix(c, C('#4a4048'), dark);
    return mix(c, C('#7a5540'), sstep(0.29, 0.23, p.y));
  },
  bodyMore: (m) => {
    m.add(ball(1, 22), mat('#ff9fb0', { rough: 0.45, coat: 0.3 }), [0.72, 0.72, 0.12], [0, 0, 0], [0.36, 0.24, 0.36]);
    for (const [x, z] of [[0.6, 0.3], [0.84, 0.3]]) m.add(rod(0.055, 0.16, 'y', 12), mat('#f58aa0', { rough: 0.5 }), [x, 0.5, z]);
    m.add(pipe([[1.75, 1.85, 0], [2.0, 1.75, 0.08], [2.08, 1.3, 0.14], [2.02, 0.98, 0.16]], 0.055, 24), mat('#f4f1f4', { rough: 0.6 }));
    m.add(ball(1, 16), mat('#4a4048', { rough: 0.8 }), [2.01, 0.82, 0.17], [0, 0, 0.12], [0.12, 0.23, 0.12]);
  },
  head: (x, y, z) => {
    const s = Math.abs(x);
    let d = melt(ell(x, y, z, [0, 0.98, 0.95], [0.8, 0.7, 0.68]), ell(x, y, z, [0, 0.36, 1.3], [0.68, 0.44, 0.52]), 0.16);
    const ear = carve(ell(...tip(s, y, z, [1.0, 1.06, 0.85], -0.25), [0, 0, 0], [0.38, 0.19, 0.14]), ell(...tip(s, y, z, [1.02, 1.05, 1.02], -0.25), [0, 0, 0], [0.27, 0.11, 0.12]), 0.05);
    d = melt(d, ear, 0.07);
    return d;
  },
  headBox: [[-1.55, -0.25, 0.1], [1.55, 1.95, 2.0]],
  headPaint: (p) => {
    let c = C('#ffffff');
    c = mix(c, C('#4a4048'), spot(p, [-0.5, 1.2, 1.35], [0.5, 0.52, 0.7]));
    c = mix(c, C('#4a4048'), spot(p, [0.75, 1.5, 0.6], [0.4, 0.3, 0.6]));
    c = mix(c, C('#ffb0bb'), sstep(0.1, 0.02, ell(p.x, p.y, p.z, [0, 0.36, 1.3], [0.68, 0.44, 0.52])));
    c = mix(c, C('#ffb0bb'), spot(p, [Math.sign(p.x) * 1.04, 1.05, 1.05], [0.26, 0.12, 0.17], 0.2));
    return c;
  },
  headMore: (m, on) => {
    for (const s of [-1, 1]) {
      const horn = mat('#f3dfb8', { rough: 0.4, coat: 0.4 });
      const pts: N3[] = [[s * 0.4, 1.5, 0.85], [s * 0.54, 1.72, 0.85], [s * 0.5, 1.93, 0.87], [s * 0.42, 2.02, 0.88]];
      pts.forEach((p, i) => i < 3 && m.add(pipe([p, [(p[0] + pts[i + 1][0]) / 2, (p[1] + pts[i + 1][1]) / 2, p[2]], pts[i + 1]], [0.13, 0.105, 0.075][i], 6), horn));
      pts.forEach((p, i) => m.add(ball([0.13, 0.115, 0.09, 0.075][i], 14), horn, p));
      const n = on(s * 0.24, 0.47, -0.015);
      m.add(ball(1, 14), mat('#c8566f', { rough: 0.6 }), n, [0, s * 0.3, s * 0.2], [0.08, 0.105, 0.045]);
    }
    m.add(ball(1, 18), mat('#ffffff', { rough: 0.55, glow: 0.1, glowColor: '#9cc8ff' }), [0, 1.62, 1.05], [0.4, 0, 0], [0.24, 0.14, 0.22]);
    smile(m, on, 0.19, 0.24, 0.07);
  },
  eye: [0.145, 0.185],
  mouth: [0.23, 0.17],
};
/** A point seen from a part that is tipped by `a` around `c`. */
function tip(x: number, y: number, z: number, c: N3, a: number): [number, number, number] {
  const [dx, dy] = [x - c[0], y - c[1]];
  return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a), z - c[2]];
}

// --- pig --------------------------------------------------------------------------------------------

const pig: Animal = {
  name: 'pig',
  fur: FUR,
  shade: '#c0566e',
  fine: 0.12,
  body: (x, y, z) => {
    let d = ell(x, y, z, [0.02, 1.12, 0], [1.6, 0.86, 0.88]);
    d = melt(d, limb(Math.abs(x - 0.02), y, Math.abs(z), [1.0, 0.75, 0.42], [1.06, 0.2, 0.46], 0.3, 0.22), 0.2);
    return Math.max(d, 0.02 - y);
  },
  bodyBox: [[-1.8, -0.1, -1.1], [1.8, 2.15, 1.1]],
  bodyPaint: (p) => mix(mix(C('#ffaebb'), C('#ffc9d0'), sstep(1.2, 1.9, p.y) * 0.6), C('#d8687f'), sstep(0.24, 0.18, p.y)),
  bodyMore: (m) => {
    // A curly tail.
    m.add(pipe(Array.from({ length: 22 }, (_, i): N3 => { const t = i / 21; const a = t * Math.PI * 3.2; return [1.52 + t * 0.34, 1.35 + Math.sin(a) * 0.12 + t * 0.06, 0.1 + Math.cos(a) * 0.12]; }), 0.05, 50), mat('#ff9db0', { rough: 0.45, coat: 0.3 }));
  },
  head: (x, y, z) => {
    const s = Math.abs(x);
    let d = melt(ell(x, y, z, [0, 0.84, 0.8], [0.9, 0.8, 0.76]), ell(s, y, z, [0.42, 0.5, 0.98], [0.42, 0.36, 0.45]), 0.25);
    d = melt(d, ell(x, y, z, [0, 0.2, 1.2], [0.5, 0.3, 0.42]), 0.14); // (a chin, for its mouth)
    d = melt(d, limb(x, y, z, [0, 0.6, 1.3], [0, 0.6, 1.72], 0.35, 0.34) , 0.07);
    d = Math.max(d, z - 1.86 + ((x * x) + (y - 0.6) ** 2) * 0.2);
    // Ears that flop forward.
    const ear = ell(...tip(s, y, z - (1.45 - y) * 0.35, [0.66, 1.52, 0.75], 0.55), [0, 0, 0], [0.27, 0.36, 0.11]);
    return melt(d, ear, 0.08);
  },
  headBox: [[-1.2, -0.15, -0.1], [1.2, 2.0, 2.1]],
  headPaint: (p) => {
    let c = C('#ffaebb');
    c = mix(c, C('#ff8ea4'), sstep(1.5, 1.6, p.z) * sstep(0.44, 0.36, Math.hypot(p.x, p.y - 0.6)));
    c = mix(c, C('#ff8298'), spot(p, [Math.sign(p.x) * 0.62, 1.46, 1.05], [0.17, 0.24, 0.2], 0.25));
    return mix(c, PINK, spot(p, [Math.sign(p.x) * 0.62, 0.62, 1.4], [0.2, 0.15, 0.4], 0.6) * 0.7);
  },
  headMore: (m, on) => {
    for (const s of [-1, 1]) m.add(ball(1, 14), mat('#b8455f', { rough: 0.6 }), on(s * 0.14, 0.61, -0.01), [0, 0, 0], [0.07, 0.115, 0.03]);
    smile(m, on, 0.18, 0.2, 0.05);
  },
  eye: [0.14, 0.18],
  mouth: [0.21, 0.13],
};

// --- hen --------------------------------------------------------------------------------------------

const hen: Animal = {
  name: 'chicken',
  fur: WHITE_FUR,
  shade: '#b59a94',
  fine: 0.098,
  body: (x, y, z) => {
    let d = ell(x, y, z, [-0.02, 1.0, 0], [0.92, 0.72, 0.72]);
    d = melt(d, limb(x, y, z, [-0.35, 1.2, 0.08], [-0.46, 1.72, 0.16], 0.5, 0.4), 0.3);
    // Three tail feathers.
    for (const [tx, ty, r] of [[1.08, 1.9, 0.13], [1.22, 1.62, 0.13], [1.2, 1.34, 0.12]]) d = melt(d, limb(x, y, z, [0.55, 1.15, 0], [tx, ty, 0], 0.3, r), 0.09);
    // Wings.
    return melt(d, ell(...tip(x, y, Math.abs(z), [0.2, 1.02, 0.68], -0.18), [0, 0, 0], [0.5, 0.31, 0.15]), 0.04);
  },
  bodyBox: [[-1.15, 0.15, -1.0], [1.5, 2.25, 1.0]],
  bodyPaint: (p) => {
    let c = C('#ffffff');
    const wing = ell(...tip(p.x, p.y, Math.abs(p.z), [0.2, 1.02, 0.68], -0.18), [0, 0, 0], [0.5, 0.31, 0.15]);
    c = mix(c, C('#ffe9c4'), sstep(0.06, 0.0, wing));
    return mix(c, C('#ffe3b4'), sstep(0.85, 1.15, p.x) * 0.9);
  },
  bodyMore: (m) => {
    for (const [x, z] of [[-0.22, 0.26], [0.24, -0.2]]) {
      m.add(rod(0.05, 0.42, 'y', 12), BEAK, [x, 0.22, z]);
      for (const a of [-0.6, 0, 0.6]) m.add(pipe([[x, 0.06, z], [x - 0.06 + Math.sin(a) * 0.1, 0.06, z + 0.12], [x - 0.08 + Math.sin(a) * 0.2, 0.045, z + 0.24]], 0.042, 8), BEAK);
    }
    // Feather lines on the wing.
    for (const s of [-1, 1]) for (const [y, x0, x1] of [[1.0, 0.1, 0.52], [0.88, 0.12, 0.46]]) m.add(pipe([[x0, y, s * 0.835], [(x0 + x1) / 2, y - 0.05, s * 0.845], [x1, y - 0.01, s * 0.815]], 0.018, 10), mat('#e0bd8c', { rough: 0.6 }));
  },
  head: (x, y, z) => ell(x, y, z, [0, 0.66, 0.3], [0.63, 0.62, 0.58]),
  headBox: [[-0.8, -0.1, -0.45], [0.8, 1.45, 1.05]],
  headPaint: (p) => mix(C('#ffffff'), PINK, spot(p, [Math.sign(p.x) * 0.42, 0.47, 0.75], [0.13, 0.1, 0.3], 0.6) * 0.75),
  headMore: (m, on) => {
    for (const [x, y, r] of [[-0.17, 1.27, 0.14], [0, 1.4, 0.17], [0.17, 1.29, 0.14]]) m.add(ball(1, 18), COMB, [x, y, 0.36], [0, 0, -x], [r, r * 1.35, 0.1]);
    m.add(ball(1, 16), COMB, [-0.05, 0.22, 0.84], [0, 0, -0.1], [0.085, 0.14, 0.07]);
    m.add(ball(1, 16), COMB, [0.06, 0.2, 0.84], [0, 0, 0.1], [0.085, 0.15, 0.07]);
    const p = on(0, 0.48);
    m.add(beak(0.18, 0.2), BEAK, [0, 0.47, p[2] + 0.02], [0.1, 0, 0], [1, 0.72, 1]);
  },
  eye: [0.13, 0.165],
  mouth: [0, 0],
};

// --- bunny ------------------------------------------------------------------------------------------

const bunnyEar = (s: number, y: number, z: number, r: N3, dz: number): number => ell(...tip(s, y, z, [0.41, 1.75, 0.12 + dz], 0.17), [0, 0, 0], r);
const bunny: Animal = {
  name: 'bunny',
  fur: FUR,
  shade: '#a2694c',
  fine: 0.096,
  body: (x, y, z) => {
    let d = ell(x, y, z, [0.02, 0.84, 0], [0.88, 0.8, 0.74]);
    d = melt(d, ell(x, y, z, [-0.18, 1.25, 0.05], [0.55, 0.5, 0.5]), 0.3);
    // Haunches, big feet, little paws.
    d = melt(d, ell(x, y, z, [0.62, 0.55, 0.4], [0.42, 0.48, 0.4]), 0.1);
    for (const [fx, fz] of [[-0.6, 0.5], [0.62, 0.62]]) d = melt(d, ell(x, y, z, [fx, 0.17, fz], [0.4, 0.17, 0.27]), 0.05);
    for (const px of [-0.3, 0.12]) d = melt(d, limb(x, y, z, [px, 0.72, 0.6], [px + 0.03, 0.3, 0.8], 0.17, 0.15), 0.05);
    return Math.max(d, 0.01 - y);
  },
  bodyBox: [[-1.1, -0.1, -0.9], [1.15, 1.9, 1.15]],
  bodyPaint: (p) => {
    let c = C('#d6a878');
    c = mix(c, C('#ffedd2'), spot(p, [-0.1, 0.72, 0.8], [0.52, 0.56, 0.6], 0.12));
    for (const px of [-0.27, 0.15]) c = mix(c, C('#ffedd2'), spot(p, [px, 0.28, 0.85], [0.17, 0.16, 0.2], 0.2));
    return c;
  },
  bodyMore: (m) => m.add(ball(1, 22), mat('#ffffff', { rough: 0.8, glow: 0.1, glowColor: '#9cc8ff' }), [0.95, 0.78, -0.25], [0, 0, 0], [0.27, 0.26, 0.26]),
  head: (x, y, z) => {
    const s = Math.abs(x);
    let d = melt(ell(x, y, z, [0, 0.68, 0.28], [0.74, 0.64, 0.62]), ell(s, y, z, [0.3, 0.46, 0.5], [0.4, 0.32, 0.38]), 0.2);
    d = melt(d, ell(s, y, z, [0.13, 0.42, 0.82], [0.22, 0.18, 0.2]), 0.08);
    return melt(d, carve(bunnyEar(s, y, z, [0.25, 0.8, 0.15], 0), bunnyEar(s, y, z, [0.16, 0.65, 0.12], 0.16), 0.06), 0.08);
  },
  headBox: [[-1.0, -0.05, -0.5], [1.0, 2.7, 1.2]],
  headPaint: (p) => {
    let c = C('#d6a878');
    const s = Math.abs(p.x);
    c = mix(c, C('#ffedd2'), sstep(0.09, 0.02, ell(s, p.y, p.z, [0.13, 0.42, 0.82], [0.24, 0.2, 0.22])));
    if (p.z > 0.1 && p.y > 1.15) c = mix(c, C('#ffa9ae'), sstep(0.05, -0.01, bunnyEar(s, p.y, p.z, [0.165, 0.66, 0.2], 0.12)));
    return mix(c, PINK, spot(p, [Math.sign(p.x) * 0.5, 0.52, 0.75], [0.14, 0.1, 0.3], 0.6) * 0.8);
  },
  headMore: (m, on) => {
    m.add(ball(1, 18), mat('#ff7f95', { rough: 0.3, coat: 0.7 }), on(0, 0.56, 0.015), [0, 0, 0], [0.11, 0.075, 0.07]);
    m.add(pipe([0.52, 0.45, 0.38].map((y) => on(0, y, 0.01)), 0.02, 10), LINE);
    for (const s of [-1, 1]) {
      m.add(pipe(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return on(s * u * 0.2, 0.38 - 0.06 * Math.sin(u * Math.PI), 0.01); }), 0.022, 16), LINE);
      for (const [y, dy] of [[0.46, 0.08], [0.39, -0.05]]) { const p = on(s * 0.3, y); m.add(pipe([p, [s * 0.52, y + dy * 0.4, p[2] + 0.06], [s * 0.78, y + dy, p[2]]], 0.012, 8), mat('#fff6e6', { rough: 0.5 })); }
    }
    const t = on(0, 0.3);
    m.add(rod(0.085, 0.13, 'y', 4), mat('#ffffff', { rough: 0.3, glow: 0.15 }), [0, 0.27, t[2] - 0.01], [0, Math.PI / 4, 0], [1, 1, 0.5]);
  },
  eye: [0.15, 0.19],
  mouth: [0.15, 0.13],
};

export function animals(): T.Group[] {
  return [cow, pig, hen, bunny].flatMap(make);
}
