/**
 * MAKES BEAR'S 3D MODEL FILES (npm run make-models). The approved look comes from
 * Docs/bear-3d-reference.html: the same soft "clay" shapes, colors and joints. That page
 * shapes Bear while it opens; here it is done ONCE, on this computer, and saved as
 *   src/assets/models/bear.glb        the full Bear
 *   src/assets/models/bear-small.glb  a much simpler one for vehicle cabs
 * so the iPad only has to load a finished file. Never edit the .glb files by hand: change
 * this script and run it again.
 *
 * 1 unit = 100 stage px, y goes UP, (0, 0, 0) = Bear's middle, the same as the flat Bear.
 * Nothing in the files needs textures or compression, so the app's security rules are happy.
 * What each part is made of (fur, cloth, shiny eyes) is chosen in the game by material
 * name: see src/core/three/bearMaterials.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { type N3, type Shape, V, C, clamp, sstep, mix, ell, limb, melt, carve, grad, touch, colorAttr, clay } from './models/clay.ts';

// The exporter was written for browsers; Node lacks this one small helper.
(globalThis as Record<string, unknown>).FileReader = class {
  result: ArrayBuffer | null = null;
  onloadend?: () => void;
  readAsArrayBuffer(blob: Blob): void {
    void blob.arrayBuffer().then((b) => {
      this.result = b;
      this.onloadend?.();
    });
  }
};

// --- Bear's shapes and colors (from the approved page) -----------------------------------
const FLOOR = -2.02;
const FUR = C('#cb9059'), CREAM = C('#ffe7c2'), PINK = C('#ff9d96'), SHADE = C('#a5583a');
const legA: N3 = [0.82, -1.5, 0.45], legB: N3 = [1.12, -1.52, 1.5];
/** Sitting, legs out in front: the approved Bear. */
const sitF: Shape = (x, y, z) => {
  const d = melt(ell(x, y, z, [0, -0.72, 0], [1.5, 1.32, 1.22]), ell(x, y, z, [0, 0.3, 0.02], [1.02, 0.9, 0.88]), 0.5);
  return melt(d, limb(Math.abs(x), y, z, legA, legB, 0.46, 0.5), 0.18);
};
/** Standing: a smaller tummy, held up by two short legs with big soft feet. */
const standF: Shape = (x, y, z) => {
  const s = Math.abs(x);
  let d = melt(ell(x, y, z, [0, -0.5, 0.02], [1.32, 1.08, 1.08]), ell(x, y, z, [0, 0.3, 0.02], [1.02, 0.9, 0.88]), 0.5);
  const leg = melt(limb(s, y, z, [0.6, -1.15, 0], [0.66, -1.7, 0.04], 0.5, 0.42), ell(s, y, z, [0.7, -1.76, 0.24], [0.47, 0.27, 0.64]), 0.16);
  d = melt(d, leg, 0.14);
  return d;
};
const MZ: [N3, N3] = [[0, 1.27, 1.02], [0.84, 0.62, 0.66]];
const headF: Shape = (x, y, z) => {
  let d = ell(x, y, z, [0, 1.74, 0], [1.7, 1.44, 1.32]);
  d = melt(d, ell(Math.abs(x), y, z, [0.85, 1.32, 0.35], [0.8, 0.72, 0.8]), 0.4);
  return melt(d, ell(x, y, z, ...MZ), 0.1);
};
/** Soft shadows in the creases (under the chin, where the legs meet the tummy), painted in. */
const creaser = (body: Shape) => (c: T.Color, p: T.Vector3, n: T.Vector3, k = 1) => {
  let a = 0, w = 0.5;
  for (let i = 1; i <= 5; i++) {
    const h = 0.09 * i, x = p.x + n.x * h, y = p.y + n.y * h, z = p.z + n.z * h;
    a += w * (h - Math.min(body(x, y, z), headF(x, y, z), y - FLOOR + 0.05));
    w *= 0.8;
  }
  return c.lerp(c.clone().multiply(SHADE), clamp(a * 1.5 * k, 0, 0.8));
};

const WAIST = -1;
const NECK: N3 = [0, 0.62, 0];
const EYE = [0.6, 2.02];
const MY = 1.19;
/** How each expression moves a point of the face: jaw down, left cheek, right cheek, grin. */
const pull: Array<(p: T.Vector3) => T.Vector3> = [
  (p) => { const w = sstep(1.24, 0.95, p.y) * sstep(0.55, 1.15, p.z) * sstep(1, 0.35, Math.abs(p.x)); return V(0, -0.24 * w, -0.06 * w); },
  ...[-1, 1].map((s) => (p: T.Vector3) => { const w = Math.exp(-((p.x - s * 0.98) ** 2 + (p.y - 1.12) ** 2 + (p.z - 1) ** 2) / 0.17); return V(s * 0.3 * w, -0.02 * w, 0.24 * w); }),
  (p) => { const w = Math.exp(-((Math.abs(p.x) - 1) ** 2 / 0.16 + (p.y - 1.5) ** 2 / 0.1 + (p.z - 1) ** 2 / 0.3)); return V(0, 0.11 * w, 0.07 * w); },
];
const front = (x: number, y: number) => touch(headF, V(x, y, 4), V(0, 0, -1));
const local = (p: T.Vector3) => p.clone().sub(V(...NECK));

/** The mesh for a pose, blended between several key shapes at play time ("morphs"). */
function addMorphs(g: T.BufferGeometry, others: Array<{ pos: Float32Array }>): void {
  const base = g.attributes.position;
  const normals = (pos: ArrayLike<number>) => {
    const h = new T.BufferGeometry();
    h.setIndex(g.index);
    h.setAttribute('position', new T.BufferAttribute(Float32Array.from(pos), 3));
    h.computeVertexNormals();
    return h.attributes.normal.array;
  };
  const n0 = normals(base.array);
  g.morphAttributes.position = others.map((o) => new T.BufferAttribute(o.pos.map((v, i) => v - base.array[i]), 3));
  g.morphAttributes.normal = others.map((o) => new T.BufferAttribute(normals(o.pos).map((v: number, i: number) => v - n0[i]) as Float32Array, 3));
  g.morphTargetsRelative = true;
}

function makeBear(small: boolean): T.Group {
  const q = small ? 3.5 : 2.4; // how much coarser than the approved page
  const seg = (n: number) => Math.max(6, Math.round(n / (small ? 3 : 2)));
  const mats = new Map<string, T.Material>();
  const mat = (name: string) => {
    if (!mats.has(name)) mats.set(name, Object.assign(new T.MeshStandardMaterial(), { name }));
    return mats.get(name)!;
  };
  const ball = new T.SphereGeometry(1, seg(36), seg(24));
  const dot = new T.SphereGeometry(1, small ? 8 : 14, small ? 6 : 10); // for tiny things
  const root = new T.Group();
  root.name = 'bear';
  const node = (name: string, p: number[], parent: T.Object3D) => {
    const g = new T.Group();
    g.name = name;
    g.position.set(p[0], p[1], p[2]);
    parent.add(g);
    return g;
  };
  const add = (name: string, g: T.BufferGeometry, m: string, p: number[], parent: T.Object3D) => {
    const o = new T.Mesh(g, mat(m));
    o.name = name;
    o.position.set(p[0], p[1], p[2]);
    if (g.morphAttributes.position) o.updateMorphTargets();
    parent.add(o);
    return o;
  };
  const bone = (name: string, x: number, y: number, z: number) => {
    const b = new T.Bone();
    b.name = name;
    b.position.set(x, y, z);
    root.add(b);
    return b;
  };
  /** Give a mesh bones: `w(point)` says how much each bone pulls on it. */
  const boned = (name: string, geo: T.BufferGeometry, m: string, bones: T.Bone[], w: (p: T.Vector3) => number[]) => {
    const n = geo.attributes.position, I: number[] = [], W: number[] = [];
    for (let i = 0; i < n.count; i++) {
      const a = w(V().fromBufferAttribute(n, i));
      while (a.length < 4) a.push(0);
      a.forEach((v, j) => (I.push(v > 0 ? j : 0), W.push(v)));
    }
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4));
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(W, 4));
    const o = new T.SkinnedMesh(geo, mat(m));
    o.name = name;
    root.add(o);
    root.updateMatrixWorld(true);
    o.bind(new T.Skeleton(bones), new T.Matrix4());
    return o;
  };

  // Body, once sitting and once standing: hips stay put, the chest leans and breathes, feet wiggle.
  const hips = bone('hips', 0, 0, 0), chest = bone('chest', 0, WAIST, 0);
  const chestW = (p: T.Vector3) => sstep(-1.15, 0, p.y) * (1 - sstep(0.9, 1.4, p.z) * sstep(-0.7, -1, p.y));
  const poses = [
    { name: 'sit', f: sitF, ankle: [1, -1.5, 0.95], foot: (p: T.Vector3) => sstep(0.75, 1.25, p.z) * sstep(0.45, 0.75, Math.abs(p.x)) * sstep(-0.75, -1.02, p.y) },
    { name: 'stand', f: standF, ankle: [0.62, -1.2, 0], foot: (p: T.Vector3) => sstep(-1.15, -1.5, p.y) * sstep(0.02, 0.2, Math.abs(p.x)) },
  ];
  for (const { name, f, ankle, foot } of poses) {
    const crease = creaser(f);
    const feet = [bone(`${name}-foot-l`, -ankle[0], ankle[1], ankle[2]), bone(`${name}-foot-r`, ankle[0], ankle[1], ankle[2])];
    const geo = clay(f, [-1.95, -2.2, -1.5], [1.95, 1.4, 2.2], 0.042 * q, [0, 0, 0], (p, n) => {
      const s = Math.abs(p.x);
      const clear = name === 'sit' ? sstep(0.03, 0.1, limb(s, p.y, p.z, legA, legB, 0.46, 0.5)) : sstep(-1.42, -1.3, p.y);
      const belly = sstep(1.05, 0.95, Math.hypot(p.x / 0.98, (p.y + 0.62) / 1)) * sstep(0.2, 0.45, p.z) * clear;
      let c = mix(FUR, CREAM, belly);
      if (name === 'sit' && p.z > 1.6) {
        const a = p.x > 0 ? 1.14 : -1.14;
        const d = Math.min(Math.hypot((p.x - a) / 0.26, (p.y + 1.64) / 0.21), ...[-0.23, 0, 0.23].map((t) => Math.hypot((p.x - a - t) / 0.092, (p.y + 1.27 - (t ? 0 : 0.06)) / 0.092)));
        c = mix(c, PINK, sstep(1.06, 0.96, d));
      }
      return crease(c, p, n);
    });
    boned(`body-${name}`, geo, 'fur', [hips, chest, ...feet], (p) => {
      const t = foot(p), c = chestW(p) * (1 - t);
      return [1 - t - c, c, p.x < 0 ? t : 0, p.x > 0 ? t : 0];
    });

    // Bib: a cloth triangle laid over his chest, moving with it.
    const U = small ? 28 : 56, W = small ? 10 : 22, pos: number[] = [], uv: number[] = [], ix: number[] = [];
    for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) {
      const u = (i / U) * 2 - 1, v = j / W, ang = u * 1.38, top = 0.62, bot = top - 0.12 - 1.42 * (1 - Math.abs(u) ** 1.25), y = top + (bot - top) * v;
      const P = touch((x, yy, z) => f(x, yy, z) - 0.05 - 0.035 * v - 0.02 * Math.sin(u * 11 + v * 2) * v, V(Math.sin(ang) * 3, y, Math.cos(ang) * 3), V(-Math.sin(ang), 0, -Math.cos(ang)));
      pos.push(P.x, P.y, P.z);
      uv.push(u * 1.45, -y);
    }
    for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) {
      const a = j * (U + 1) + i, b = a + U + 1;
      ix.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new T.BufferGeometry();
    g.setIndex(ix);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const cw = (p: T.Vector3) => { const c = chestW(p); return [1 - c, c]; };
    boned(`bib-${name}`, g, 'cloth', [hips, chest], cw);
    const edge: T.Vector3[] = [];
    for (let i = 0; i <= U; i++) { const a = (W * (U + 1) + i) * 3; edge.push(V(pos[a], pos[a + 1], pos[a + 2])); }
    boned(`hem-${name}`, new T.TubeGeometry(new T.CatmullRomCurve3(edge), small ? 40 : 90, 0.034, small ? 5 : 8), 'hem', [hips, chest], cw);
  }

  // Head: jaw drops, cheeks fill up, grin.
  const crease = creaser(sitF);
  const head = node('head', [NECK[0], NECK[1] - WAIST, NECK[2]], chest);
  const headG = clay(headF, [-1.95, 0.1, -1.55], [1.95, 3.4, 1.95], 0.038 * q, NECK, (p, n) => {
    const mz = ell(p.x, p.y, p.z, ...MZ);
    const blush = p.z > 0.4 ? sstep(1, 0.15, Math.hypot((Math.abs(p.x) - 1.2) / 0.42, (p.y - 1.42) / 0.28)) : 0;
    return crease(mix(mix(FUR, PINK, blush * 0.8), CREAM, sstep(0.1, 0.015, mz)), p, n, p.y < 0.8 ? 1 : 0.6);
  });
  const hp = headG.attributes.position;
  addMorphs(headG, (small ? pull.slice(0, 1) : pull).map((f) => {
    const out = new Float32Array(hp.count * 3);
    for (let i = 0; i < hp.count; i++) {
      const P = V().fromBufferAttribute(hp, i), v = f(P.clone().add(V(...NECK)));
      out.set([P.x + v.x, P.y + v.y, P.z + v.z], i * 3);
    }
    return { pos: out };
  }));
  add('face', headG, 'fur', [0, 0, 0], head);

  // Eyes: dark brown and wet-looking, warmer at the bottom, with real eyelids.
  const eyeG = ball.clone();
  {
    const p = eyeG.attributes.position, c: number[] = [];
    for (let i = 0; i < p.count; i++) { const k = mix(C('#1d0c06'), C('#8a4c24'), sstep(0.1, -0.95, p.getY(i)) * 0.8); c.push(k.r, k.g, k.b); }
    eyeG.setAttribute('color', colorAttr(c));
  }
  const lidG = new T.SphereGeometry(1.09, seg(36), seg(18), 0, Math.PI * 2, 0, Math.PI / 2);
  const lashG = new T.TorusGeometry(1.1, 0.085, small ? 5 : 8, seg(40));
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'l' : 'r';
    const P = front(s * EYE[0], EYE[1]), n = grad(headF, P.x, P.y, P.z), g = node(`eye-${k}`, local(P).toArray(), head);
    g.quaternion.setFromUnitVectors(V(0, 0, 1), n.lerp(V(0, 0, 1), 0.45).normalize());
    const open = node(`eye-open-${k}`, [0, 0, 0.02], g);
    open.scale.set(0.215, 0.262, 0.14);
    add(`eyeball-${k}`, eyeG, 'eye', [0, 0, 0], open);
    const shine = node(`shine-${k}`, [0, 0, 0], open);
    add(`shine-big-${k}`, dot, 'white', [-0.3, 0.38, 0.82], shine).scale.set(0.29, 0.25, 0.16);
    add(`shine-small-${k}`, dot, 'white', [0.33, -0.4, 0.8], shine).scale.set(0.13, 0.11, 0.1);
    const lid = add(`lid-${k}`, lidG, 'lid', [0, 0, 0], open);
    add(`lash-${k}`, lashG, 'dark', [0, 0, 0], lid).rotation.x = -Math.PI / 2;
    add(`joy-${k}`, new T.TubeGeometry(new T.QuadraticBezierCurve3(V(-0.21, -0.07, 0.03), V(0, 0.29, 0.1), V(0.21, -0.07, 0.03)), seg(24), 0.044, small ? 5 : 8), 'dark', [0, 0, 0.03], g);
    const B = local(front(s * 0.6, 2.44)), brow = node(`brow-${k}`, [B.x, B.y, B.z + 0.015], head);
    brow.rotation.y = s * 0.35;
    add(`brow-hair-${k}`, new T.CapsuleGeometry(0.042, 0.17, 4, seg(14)), 'brow', [0, 0, 0], brow).rotation.z = Math.PI / 2 - s * 0.16;
  }
  const nose = node('nose', local(front(0, 1.6)).toArray(), head);
  add('nose-tip', ball, 'nose', [0, 0, 0.02], nose).scale.set(0.29, 0.205, 0.19);

  // Closed mouth: a little smile, and the line up to his nose.
  const still = (x: number, y: number, o: number) => local(front(x, y)).add(V(0, 0, o));
  const tube = (p: T.Vector3[], r: number) => new T.TubeGeometry(new T.CatmullRomCurve3(p), seg(48), r, small ? 5 : 8);
  const smile = node('smile', [0, 0, 0], head), curve: T.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const x = (i / 10 - 1) * 0.31;
    curve.push(still(x, MY - 0.13 * Math.abs(Math.sin((x / 0.31) * Math.PI)) + 0.03 * Math.abs(x / 0.31) + 0.02, 0.03));
  }
  add('smile-line', tube(curve, 0.032), 'dark', [0, 0, 0], smile);
  for (const i of [0, 20]) add(`smile-end-${i}`, dot, 'dark', curve[i].toArray(), smile).scale.setScalar(0.032);
  add('nose-line', tube([1.42, 1.34, 1.26, MY + 0.02].map((y) => still(0, y, 0.03)), 0.03), 'dark', [0, 0, 0], head);

  // Open mouth: shaped here at three openings (a crack, half, wide); the game blends between them.
  const RI = small ? 5 : 10, SE = small ? 20 : 40;
  const mouthAt = (m: number) => {
    const jaw = Math.min(1, m * 0.9), w = 0.25 + 0.09 * m, up = 0.05 + 0.06 * m, dn = 0.27 * m;
    const onFace = (x: number, y: number, o: number) => { const P = front(x, y); return local(P.clone().addScaledVector(pull[0](P), jaw)).add(V(0, 0, o)); };
    const at = (a: number, k: number) => { const y = Math.sin(a) * k; return onFace(Math.cos(a) * k * w * (y < 0 ? 1 - 0.12 * y * y : 1), MY - 0.02 + (y > 0 ? y * up : y * dn), 0.022); };
    const pos: number[] = [], ring: T.Vector3[] = [];
    for (let r = 0; r <= RI; r++) for (let s = 0; s <= SE; s++) {
      const v = at((s / SE) * Math.PI * 2, r / RI);
      pos.push(v.x, v.y, v.z);
      if (r === RI && s < SE && s % 2 === 0) ring.push(v);
    }
    const tongue = dot.clone().applyMatrix4(new T.Matrix4().compose(onFace(0, MY - 0.02 - dn * 0.62, 0.01), new T.Quaternion(), V(w * 0.6, dn * 0.36, 0.05)));
    return {
      inside: Float32Array.from(pos),
      lip: new T.TubeGeometry(new T.CatmullRomCurve3(ring, true), seg(48), 0.026, small ? 5 : 8, true),
      tongue,
    };
  };
  const keys = [0.09, 0.55, 1.1].map(mouthAt);
  const inside = new T.BufferGeometry();
  {
    const ix: number[] = [], col: number[] = [];
    for (let r = 0; r < RI; r++) for (let s = 0; s < SE; s++) { const a = r * (SE + 1) + s, b = a + SE + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    for (let r = 0; r <= RI; r++) for (let s = 0; s <= SE; s++) {
      const y = (Math.sin((s / SE) * Math.PI * 2) * r) / RI, c = r === RI ? C('#3a1a0d') : mix(C('#8c2219'), C('#3d0b08'), sstep(-0.7, 0.7, y));
      col.push(c.r, c.g, c.b);
    }
    inside.setIndex(ix);
    inside.setAttribute('position', new T.BufferAttribute(keys[0].inside, 3));
    inside.setAttribute('color', colorAttr(col));
    inside.computeVertexNormals();
  }
  addMorphs(inside, keys.slice(1).map((k) => ({ pos: k.inside })));
  const asKeys = (geos: T.BufferGeometry[]) => {
    addMorphs(geos[0], geos.slice(1).map((g) => ({ pos: g.attributes.position.array as Float32Array })));
    return geos[0];
  };
  const mouth = node('mouth', [0, 0, 0], head);
  add('mouth-inside', inside, 'mouth', [0, 0, 0], mouth);
  add('mouth-lip', asKeys(keys.map((k) => k.lip)), 'dark', [0, 0, 0], mouth);
  add('mouth-tongue', asKeys(keys.map((k) => k.tongue)), 'tongue', [0, 0, 0], mouth);
  // The tongue that licks his lips; it slides through these spots, left to right.
  add('lick', dot, 'tongue', [0, 0, 0], head).scale.set(0.1, 0.12, 0.055);
  root.userData.lick = [-0.2, -0.1, 0, 0.1, 0.2].map((x) => still(x, MY - 0.1, 0.04).toArray().map((v) => +v.toFixed(4)));

  // Ears.
  for (const s of [-1, 1]) {
    const c = [s * 1.22, 2.84, -0.05], piv = [s * 0.98, 2.5, -0.05];
    const f: Shape = (x, y, z) => carve(ell(x, y, z, c, [0.56, 0.56, 0.3]), ell(x, y, z, [c[0], c[1] - 0.02, 0.36], [0.37, 0.37, 0.27]), 0.09);
    const g = node(s < 0 ? 'ear-l' : 'ear-r', [piv[0] - NECK[0], piv[1] - NECK[1], piv[2] - NECK[2]], head);
    add(`${g.name}-fur`, clay(f, [c[0] - 0.7, 2.15, -0.5], [c[0] + 0.7, 3.55, 0.45], 0.034 * q, piv, (p, n) => {
      const d = Math.hypot(p.x - c[0], p.y - c[1] + 0.02);
      return crease(mix(FUR, p.z > 0 ? mix(C('#f07f78'), PINK, sstep(0.1, 0.36, d)) : PINK, p.z > 0.02 ? sstep(0.385, 0.35, d) : 0), p, n, 0.7);
    }), 'fur', [0, 0, 0], g);
  }

  // Arms with elbows (shoulder, elbow, wrist): the game says where the paw goes.
  const UP = 0.7, LOW = 0.7;
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'l' : 'r';
    const f: Shape = (x, y, z) => melt(melt(limb(x, y, z, [0, 0, 0], [0, -0.7, 0], 0.38, 0.35), limb(x, y, z, [0, -0.7, 0], [0, -1.2, 0], 0.35, 0.36), 0.05), ell(x, y, z, [0, -1.4, 0.03], [0.45, 0.45, 0.4]), 0.2);
    const g = clay(f, [-0.6, -2, -0.55], [0.6, 0.5, 0.6], 0.036 * q, [0, 0, 0], (p) => {
      const d = Math.min(Math.hypot(p.x / 0.19, (p.y + 1.35) / 0.16), ...[-0.2, 0, 0.2].map((t) => Math.hypot((p.x - t) / 0.076, (p.y + 1.625 - (t ? 0.055 : 0)) / 0.076)));
      return mix(FUR, PINK, p.z > 0.1 ? sstep(1.07, 0.95, d) : 0);
    });
    boned(`arm-${k}`, g, 'fur', [bone(`shoulder-${k}`, 0, 0, 0), bone(`elbow-${k}`, 0, -UP, 0), bone(`wrist-${k}`, 0, -UP - LOW, 0)], (p) => {
      const e = sstep(-UP + 0.24, -UP - 0.24, p.y), w = sstep(-1.05, -1.25, p.y);
      return [1 - e, e * (1 - w), e * w];
    });
  }

  // The hard hat (hidden until he wears it).
  const hat = node('hard-hat', [0, 2.1, 0.02], head);
  hat.scale.setScalar(1.1);
  add('hat-dome', new T.SphereGeometry(1, seg(48), seg(24), 0, Math.PI * 2, 0, Math.PI / 2), 'hat', [0, 0, 0], hat).scale.set(0.98, 0.86, 0.98);
  add('hat-brim', new T.LatheGeometry([[0.9, 0], [1.13, -0.02], [1.19, 0], [1.19, 0.05], [1.12, 0.08], [0.95, 0.13]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'hat', [0, 0, 0.1], hat).scale.z = 1.12;
  [-0.34, 0, 0.34].forEach((x, i) => {
    const r = Math.sqrt(1 - (x / 0.98) ** 2), t = add(`hat-rib-${i}`, new T.TorusGeometry(1, 0.06, small ? 6 : 10, seg(44), Math.PI), 'hat', [x, 0, 0], hat);
    t.rotation.y = Math.PI / 2;
    t.scale.set(0.99 * r, 0.88 * r, 1);
  });

  // The farmer's straw hat: a soft wavy brim, woven in rings, with a red band.
  const straw = node('straw-hat', [0, 2.08, 0.02], head);
  straw.scale.setScalar(1.1);
  const weave: T.Vector2[] = [];
  const along = (x0: number, y0: number, x1: number, y1: number, n: number) => { for (let i = 0; i < n; i++) weave.push(new T.Vector2(x0 + ((x1 - x0) * i) / n + (i % 2) * 0.012, y0 + ((y1 - y0) * i) / n + (i % 2) * 0.022)); };
  const fine = small ? 1 : 2;
  weave.push(new T.Vector2(1.0, -0.06));
  along(1.66, 0, 1.0, 0.03, 7 * fine);
  along(0.97, 0.06, 0.84, 0.66, 5 * fine);
  along(0.8, 0.74, 0.5, 0.88, 3 * fine);
  weave.push(new T.Vector2(0.2, 0.86), new T.Vector2(0, 0.84));
  const strawG = new T.LatheGeometry(weave, seg(64));
  {
    const p = strawG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)], r = Math.hypot(x, z), a = Math.atan2(z, x);
      if (r > 1.0) p.setY(i, p.getY(i) + (r - 1) * (0.2 * Math.cos(a * 2) + 0.05 * Math.sin(a * 5)));
    }
    strawG.computeVertexNormals();
  }
  add('straw-weave', strawG, 'straw', [0, 0, 0], straw);
  add('straw-band', new T.LatheGeometry([[0.96, 0.05], [1.0, 0.07], [0.965, 0.25], [0.92, 0.27]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'hem', [0, 0, 0], straw);

  // The city cap: a soft round top, a button, a peak in front and a white badge.
  const cap = node('city-cap', [0, 2.06, 0.02], head);
  cap.scale.setScalar(1.1);
  add('cap-dome', new T.LatheGeometry([[1.0, -0.04], [1.05, 0.1], [1.06, 0.36], [0.94, 0.62], [0.62, 0.8], [0.25, 0.87], [0, 0.88]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'cap', [0, 0, 0], cap);
  add('cap-band', new T.TorusGeometry(1.03, 0.07, small ? 6 : 10, seg(56)).rotateX(Math.PI / 2), 'capPeak', [0, 0.02, 0], cap);
  add('cap-peak', new T.SphereGeometry(1, seg(40), seg(16)), 'capPeak', [0, 0.0, 0.78], cap).scale.set(0.86, 0.075, 0.78);
  add('cap-button', new T.SphereGeometry(0.1, seg(18), seg(12)), 'capPeak', [0, 0.88, 0], cap);
  add('cap-badge', new T.SphereGeometry(0.25, seg(28), seg(16)), 'capBadge', [0, 0.42, 1.0], cap).scale.set(1, 1, 0.3);

  // The engine driver's cap: a puffy blue top with white stripes, a dark band and a peak.
  const driver = node('engine-cap', [0, 2.06, 0.02], head);
  driver.scale.setScalar(1.1);
  add('driver-dome', new T.LatheGeometry([[1.0, 0.1], [1.1, 0.3], [1.12, 0.56], [1.0, 0.78], [0.7, 0.92], [0.3, 0.98], [0, 0.98]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'driverCap', [0, 0, 0], driver);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const line = [[1.02, 0.12], [1.12, 0.32], [1.14, 0.56], [1.02, 0.79], [0.71, 0.935], [0.3, 0.99]].map(([r, y]) => new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r));
    add(`driver-stripe-${i}`, new T.TubeGeometry(new T.CatmullRomCurve3(line), small ? 8 : 16, 0.05, 6), 'capBadge', [0, 0, 0], driver);
  }
  add('driver-band', new T.LatheGeometry([[0.98, -0.06], [1.06, -0.04], [1.06, 0.16], [0.98, 0.18]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'driverBand', [0, 0, 0], driver);
  add('driver-peak', new T.SphereGeometry(1, seg(40), seg(16)), 'driverBand', [0, 0.0, 0.78], driver).scale.set(0.86, 0.075, 0.78);

  // The pilot's cap: a wide flat blue top, a dark band, a shiny black peak and a gold badge.
  const pilot = node('pilot-cap', [0, 2.06, 0.02], head);
  pilot.scale.setScalar(1.1);
  add('pilot-top', new T.LatheGeometry([[0.98, 0.16], [1.26, 0.42], [1.28, 0.52], [1.18, 0.6], [0.7, 0.68], [0, 0.7]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'pilotCap', [0, 0, 0], pilot).rotation.x = 0.08;
  add('pilot-band', new T.LatheGeometry([[0.98, -0.06], [1.05, -0.04], [1.05, 0.2], [0.98, 0.22]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'pilotBand', [0, 0, 0], pilot);
  add('pilot-peak', new T.SphereGeometry(1, seg(40), seg(16)), 'dark', [0, -0.02, 0.76], pilot).scale.set(0.84, 0.07, 0.7);
  add('pilot-badge', new T.SphereGeometry(1, seg(28), seg(16)), 'hat', [0, 0.32, 1.13], pilot).scale.set(0.24, 0.24, 0.09);

  // The fire helmet: a red dome with a comb, a brim that is longer behind, a gold badge.
  const fire = node('fire-helmet', [0, 2.06, 0.02], head);
  fire.scale.setScalar(1.1);
  add('fire-dome', new T.LatheGeometry([[1.0, -0.04], [1.04, 0.1], [1.0, 0.42], [0.84, 0.74], [0.5, 0.95], [0, 1.0]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'hem', [0, 0, 0], fire);
  const brim = add('fire-brim', new T.LatheGeometry([[0.9, -0.04], [1.24, -0.14], [1.34, -0.12], [1.34, -0.05], [1.2, 0.03], [0.98, 0.1]].map((p) => new T.Vector2(p[0], p[1])), seg(56)), 'helmetTrim', [0, 0.02, -0.12], fire);
  brim.rotation.x = 0.1;
  brim.scale.z = 1.14;
  add('fire-comb', new T.TorusGeometry(1, 0.09, small ? 6 : 10, seg(44), Math.PI).rotateY(Math.PI / 2), 'helmetTrim', [0, 0, 0], fire).scale.set(1, 1.04, 1);
  add('fire-badge', new T.SphereGeometry(1, seg(28), seg(16)), 'hat', [0, 0.45, 1.0], fire).scale.set(0.3, 0.34, 0.1);
  add('fire-badge-dot', new T.SphereGeometry(1, seg(18), seg(12)), 'capBadge', [0, 0.45, 1.09], fire).scale.set(0.13, 0.13, 0.05);

  // The winter hat: knitted (ribs all round), a fluffy white cuff and a pompom.
  const wool = node('wool-hat', [0, 2.06, 0.02], head);
  wool.scale.setScalar(1.1);
  const ribs = 22, round = small ? ribs * 2 : ribs * 4;
  const knit = new T.LatheGeometry([[1.03, 0], [1.05, 0.2], [0.99, 0.5], [0.82, 0.82], [0.55, 1.05], [0.25, 1.17], [0, 1.2]].map((p) => new T.Vector2(p[0], p[1])), round);
  {
    const p = knit.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)], k = 1 + 0.028 * Math.cos(Math.atan2(z, x) * ribs);
      p.setXYZ(i, x * k, p.getY(i), z * k);
    }
    knit.computeVertexNormals();
  }
  add('wool-knit', knit, 'knit', [0, 0, 0], wool);
  const fluffy = (g: T.BufferGeometry, much: number) => {
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = much * Math.sin(x * 13 + 1) * Math.sin(y * 14 + 2) * Math.sin(z * 12);
      p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  };
  const cuff = new T.TorusGeometry(1.04, 0.2, small ? 8 : 14, small ? 36 : 72);
  cuff.rotateX(Math.PI / 2);
  add('wool-cuff', fluffy(cuff, 0.05), 'wool', [0, 0.06, 0], wool);
  add('wool-pompom', fluffy(new T.SphereGeometry(0.33, small ? 16 : 30, small ? 12 : 22), 0.05), 'wool', [0, 1.36, 0], wool);
  return root;
}

mkdirSync('src/assets/models', { recursive: true });
for (const small of [false, true]) {
  const bear = makeBear(small);
  let tris = 0; // on screen at once: one body (sitting or standing), no hat
  bear.traverse((o) => { const g = (o as T.Mesh).geometry; if (g && !/stand|^hat|^straw|^wool|^cap/.test(o.name)) tris += (g.index ? g.index.count : g.attributes.position.count) / 3; });
  const glb = (await new GLTFExporter().parseAsync(bear, { binary: true, onlyVisible: false })) as ArrayBuffer;
  const file = `src/assets/models/bear${small ? '-small' : ''}.glb`;
  writeFileSync(file, Buffer.from(glb));
  console.log(`${file}: ${Math.round(tris).toLocaleString()} triangles, ${(glb.byteLength / 1e6).toFixed(2)} MB`);
}
