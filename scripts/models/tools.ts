/**
 * TOOLS FOR MAKING 3D MODELS on this computer (used by scripts/make-*-models.ts): smooth
 * toy shapes, their materials, and saving them as .glb files.
 * 1 unit = 100 stage px, y goes UP, z comes toward the viewer.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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

export type N3 = [number, number, number];
export type P2 = [number, number];

// --- materials ---------------------------------------------------------------------------------

const made = new Map<string, T.Material>();
interface Look {
  rough?: number;
  metal?: number;
  /** A layer of lacquer (0 to 1): shiny toy plastic. */
  coat?: number;
  /** Shines by itself, this much. */
  glow?: number;
  /** The color it shines in (default: its own). */
  glowColor?: string;
  /** See-through. */
  alpha?: number;
  /** Plain color, no light falls on it (the sky). */
  flat?: boolean;
  both?: boolean;
  /** The color comes from the shape itself (see fading). */
  fade?: boolean;
  /** The game looks for this name ("paint" and "flash" change color, "no-shadow..." throws none). */
  name?: string;
}
/** A material: a color and how it looks. The same one is shared by everything that uses it. */
export function mat(color: string, look: Look = {}): T.Material {
  const id = color + JSON.stringify(look);
  let m = made.get(id);
  if (!m) {
    const side = look.both ? T.DoubleSide : T.FrontSide;
    const see = look.alpha === undefined ? {} : { transparent: true, opacity: look.alpha, depthWrite: false };
    if (look.flat) m = new T.MeshBasicMaterial({ color, side, vertexColors: !!look.fade, ...see });
    else {
      const o = { color, side, roughness: look.rough ?? 0.5, metalness: look.metal ?? 0, emissive: look.glow ? (look.glowColor ?? color) : '#000000', emissiveIntensity: look.glow ?? 1, ...see };
      m = look.coat ? new T.MeshPhysicalMaterial({ ...o, clearcoat: look.coat, clearcoatRoughness: 0.18 }) : new T.MeshStandardMaterial(o);
    }
    m.name = look.name ?? id;
    made.set(id, m);
  }
  return m;
}

// --- shapes --------------------------------------------------------------------------------------

/** Smooth where the surface bends gently, a crisp edge where it folds. Big faces stay flat. */
function smooth(geo: T.BufferGeometry, crease = 50): T.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const n of Object.keys(g.attributes)) if (n !== 'position') g.deleteAttribute(n);
  const p = g.attributes.position;
  const at = (i: number) => new T.Vector3().fromBufferAttribute(p, i);
  const key = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join();
  const faces: Array<{ n: T.Vector3; dir: T.Vector3 }> = [];
  const around = new Map<string, number[]>();
  for (let f = 0; f < p.count / 3; f++) {
    const [a, b, c] = [at(f * 3), at(f * 3 + 1), at(f * 3 + 2)];
    const n = b.sub(a).cross(c.sub(a)); // (as long as the face is big: big faces count for more)
    faces.push({ n, dir: n.clone().normalize() });
    for (let k = 0; k < 3; k++) {
      const id = key(f * 3 + k);
      if (!around.has(id)) around.set(id, []);
      around.get(id)!.push(f);
    }
  }
  const limit = Math.cos((crease * Math.PI) / 180);
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const me = faces[Math.floor(i / 3)];
    const sum = new T.Vector3();
    for (const f of around.get(key(i))!) if (faces[f].dir.dot(me.dir) > limit) sum.add(faces[f].n);
    sum.normalize().toArray(out, i * 3);
  }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
  return mergeVertices(g, 1e-4);
}

const bare = (g: T.BufferGeometry) => (g.deleteAttribute('uv'), g.index ? g : mergeVertices(g));
/** A box with soft edges (tiny edges get fewer triangles). */
export const box = (w: number, h: number, d: number, r = 0.06, seg = r < 0.055 ? 1 : 2) => bare(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
export const ball = (r: number, seg = 24) => bare(new T.SphereGeometry(r, seg, Math.round(seg * 0.7)));
/** A round bar lying along x, y or z. */
export function rod(r: number, length: number, axis: 'x' | 'y' | 'z' = 'y', seg = 20, r2 = r): T.BufferGeometry {
  const e = Math.min(r * 0.3, length * 0.2, 0.05);
  const pts: P2[] = [[0, -length / 2], [r - e, -length / 2], [r - e * 0.3, -length / 2 + e * 0.3], [r, -length / 2 + e], [r2, length / 2 - e], [r2 - e * 0.3, length / 2 - e * 0.3], [r2 - e, length / 2], [0, length / 2]];
  const g = turned(pts, seg);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return g;
}
/** Turned on a lathe: [distance from the middle, height] points, around the y axis. */
export const turned = (pts: P2[], seg = 32) => smooth(new T.LatheGeometry(pts.map((p) => new T.Vector2(Math.max(0, p[0]), p[1])), seg), 45);
export const ring = (r: number, thick: number, seg = 32, round = 10) => bare(new T.TorusGeometry(r, thick, round, seg));
export const pipe = (pts: N3[], r: number, seg = 40, closed = false) => bare(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), closed), seg, r, 10, closed));
/** A flat sheet, fading from one color (top) to another; use with a `fade` material. */
export function fading(w: number, h: number, top: string, bottom: string): T.BufferGeometry {
  const g = sheet(w, h);
  const [a, b] = [new T.Color(top), new T.Color(bottom)];
  const p = g.attributes.position;
  g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => (p.getY(i) > 0 ? a : b).toArray()).flat(), 3));
  return g;
}
export const sheet = (w: number, h: number) => bare(new T.PlaneGeometry(w, h));

/** An outline with rounded corners. */
export function outline(pts: P2[], r = 0.1): T.Shape {
  const s = new T.Shape();
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const toward = (q: P2): P2 => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = Math.min(r, d / 2.05) / d;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const u = toward(a);
    const v = toward(b);
    if (i) s.lineTo(...u);
    else s.moveTo(...u);
    s.quadraticCurveTo(...p, ...v);
  });
  s.closePath();
  return s;
}
/** An outline cut out of thick material, from z0 to z1, with soft edges. */
export function cut(shape: T.Shape, z0: number, z1: number, soft = 0.05, curve = 8, seg = 3): T.BufferGeometry {
  const b = Math.min(soft, (z1 - z0) / 2.01);
  const g = new T.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve, bevelEnabled: b > 0 });
  g.translate(0, 0, z0 + b);
  return smooth(g);
}

// --- putting a model together ----------------------------------------------------------------------

/** One model being put together: add shapes, then `done()` (joins everything of one material). */
export class Model {
  private parts = new Map<T.Material, T.BufferGeometry[]>();
  readonly group = new T.Group();
  constructor(
    /** The picture this replaces ("garage.wheel"). */
    key: string,
    /** Extra facts for the game (see src/core/three/Props.ts). */
    facts: Record<string, unknown> = {},
    /** What counts as its middle, for shapes added in bigger (whole truck) coordinates. */
    middle: N3 = [0, 0, 0],
  ) {
    this.group.name = key;
    this.group.userData = { key, ...facts };
    this.middle = middle;
  }
  private middle: N3;

  private many: T.Mesh[] = [];
  /** The same shape many times (a field of wheat): kept once in the file. Only for photographed models. */
  repeat(g: T.BufferGeometry, m: T.Material, places: Array<[at: N3, turn: N3, size: number | N3]>): this {
    for (const [at, turn, size] of places) {
      const o = new T.Mesh(g, m);
      o.position.set(at[0], at[1], at[2]);
      o.rotation.set(turn[0], turn[1], turn[2]);
      if (typeof size === 'number') o.scale.setScalar(size);
      else o.scale.set(size[0], size[1], size[2]);
      this.many.push(o);
    }
    return this;
  }

  add(g: T.BufferGeometry, m: T.Material, at: N3 = [0, 0, 0], turn: N3 = [0, 0, 0], size: number | N3 = 1): this {
    const s: N3 = typeof size === 'number' ? [size, size, size] : size;
    const c = g.clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn)), new T.Vector3(...s)));
    c.translate(-this.middle[0], -this.middle[1], -this.middle[2]);
    if (!this.parts.has(m)) this.parts.set(m, []);
    this.parts.get(m)!.push(c);
    return this;
  }

  done(): T.Group {
    for (const [m, list] of this.parts) {
      const g = mergeGeometries(list);
      g.normalizeNormals();
      this.group.add(new T.Mesh(g, m));
    }
    if (this.many.length) this.group.add(...this.many);
    return this.group;
  }
}

/** Saves models as src/assets/models/<name>.glb (or in another folder: models the game itself doesn't need). */
export async function save(name: string, models: T.Group[], folder = 'src/assets/models'): Promise<void> {
  const all = new T.Group();
  all.name = name;
  all.add(...models);
  let tris = 0;
  all.traverse((o) => {
    if (o instanceof T.Mesh) tris += o.geometry.index!.count / 3;
  });
  const glb = (await new GLTFExporter().parseAsync(all, { binary: true, onlyVisible: false })) as ArrayBuffer;
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/${name}.glb`, Buffer.from(glb));
  console.log(`${folder}/${name}.glb: ${tris.toLocaleString()} triangles, ${(glb.byteLength / 1e6).toFixed(2)} MB`);
}
