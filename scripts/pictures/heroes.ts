import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { lightUp, setTone, studioLight } from '../../src/core/three/light';
import { FACE, faceZ, type HeroName, HEROES, joints, MOLE } from '../../src/core/hero/heroRigs';
import heroUrl from './hero.glb?url';
import menuUrl from './menu.glb?url';

/**
 * PICTURES OF THE WHOOSH SQUAD to look at and decide about (Docs/HERO_PLAN.md, phase 1), in the game's own light.
 * Every hero is put together from the same joints with the same few lines (`hero()`): a pose is only a handful of
 * directions, so the same poses fit all four.
 */
type N3 = [number, number, number];
type Limb = [upper: N3, lower: N3];
interface Pose {
  /** Turned: forward, to the side (we see more of one side), sideways. */
  turn?: N3;
  head?: N3;
  armL: Limb; armR: Limb; legL: Limb; legR: Limb;
  /** Arms a bit longer, cartoon style, to reach up past the big head. */
  reach?: number;
  joy?: boolean;
  smile?: boolean;
  fly?: boolean;
  color?: string;
}
const STAND: Pick<Pose, 'armL' | 'armR' | 'legL' | 'legR'> = { armL: [[-0.42, -1, 0.05], [-0.12, -1, 0.3]], armR: [[0.42, -1, 0.05], [0.12, -1, 0.3]], legL: [[-0.06, -1, 0], [0, -1, 0]], legR: [[0.06, -1, 0], [0, -1, 0]] };

const files = new Map<string, Promise<Map<string, T.Object3D>>>();
async function model(url: string, key: string, color?: string): Promise<T.Object3D> {
  if (!files.has(url)) files.set(url, new GLTFLoader().loadAsync(url).then((f) => { const all = new Map<string, T.Object3D>(); f.scene.traverse((o) => { if (o.userData.key) all.set(o.userData.key as string, o); }); return all; }));
  const o = (await files.get(url)!).get(key)?.clone();
  if (!o) throw new Error(`no 3D model "${key}"`);
  o.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const look = (m.material as T.MeshStandardMaterial).clone();
    if (look.name === 'paint' && color) { look.color.set(color); look.emissive.set(color); look.emissiveIntensity = 0.16; }
    if (look instanceof T.MeshBasicMaterial) look.toneMapped = false;
    m.material = look;
    m.castShadow = m.receiveShadow = !look.transparent;
  });
  return o;
}
const get = (key: string, color?: string) => model(heroUrl, `hero.${key}`, color);
const DOWN = new T.Vector3(0, -1, 0);
const V = (p: N3) => new T.Vector3(...p);

interface Figure { root: T.Group; hips: T.Group; hands: T.Vector3[] }

/** An arm or a leg: two pieces along two directions. Returns where it ends. */
async function limb(into: T.Object3D, upper: string, lower: string, at: T.Vector3, [a, b]: Limb, long: [number, number], stretch: number, mirror: boolean): Promise<T.Vector3> {
  let p = at.clone();
  for (const [i, key] of [upper, lower].entries()) {
    const d = V(i ? b : a).normalize();
    const o = await get(key);
    const joint = new T.Group();
    joint.add(o);
    if (mirror) o.scale.x = -1;
    o.scale.y = stretch;
    joint.position.copy(p);
    joint.quaternion.setFromUnitVectors(DOWN, d);
    into.add(joint);
    p = p.clone().addScaledVector(d, long[i] * stretch);
  }
  return p;
}

export async function hero(name: HeroName, pose: Partial<Pose>): Promise<Figure> {
  const p: Pose = { ...STAND, ...pose };
  const b = HEROES[name];
  const j = joints(b);
  const root = new T.Group();
  const hips = new T.Group();
  hips.position.y = j.hips;
  hips.rotation.set(...(p.turn ?? [0, 0, 0]), 'YZX');
  root.add(hips);
  hips.add(await get(`${name}-torso`));
  const hands: T.Vector3[] = [];
  for (const s of [-1, 1]) {
    const left = s < 0;
    const end = await limb(hips, `${name}-arm-upper`, `${name}-arm-lower`, new T.Vector3(s * j.shoulder.x, j.shoulder.y, 0), left ? p.armL : p.armR, [b.arm[0], b.arm[1] + 0.02], p.reach ?? 1, !left);
    const d = V((left ? p.armL : p.armR)[1]).normalize();
    hands.push(end.addScaledVector(d, name === 'tug' ? 0.36 : 0.19));
    await limb(hips, `${name}-thigh`, `${name}-shin`, new T.Vector3(s * j.leg.x, 0, 0), left ? p.legL : p.legR, [b.leg[0], b.leg[1]], 1, !left);
  }
  const head = new T.Group();
  head.position.set(0, j.neck, 0);
  head.rotation.set(...(p.head ?? [0, 0, 0]), 'YXZ');
  head.scale.setScalar(b.head);
  head.add(await get(`${name}-head`));
  if (name === 'zip') { head.add(await get('zip-goggles')); hips.add(await get('zip-reel')); }
  if (name === 'scoot') head.add(await get('scoot-helmet'));
  if (name === 'kite') head.add(await get('kite-mask'));
  const face = async (key: string, at: { x: number; y: number }, s: number, tilt = false) => {
    const o = await get(key);
    o.position.set(s * at.x, at.y, faceZ(at.x, at.y) + (name === 'kite' && key.startsWith('eye') ? 0.07 : key === 'brow' ? 0.05 : 0));
    if (s < 0 && !tilt) o.scale.x = -1;
    if (tilt) o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3((s * at.x) / FACE.size[0] ** 2, (at.y - FACE.at) / FACE.size[1] ** 2, faceZ(at.x, at.y) / FACE.size[2] ** 2).normalize());
    head.add(o);
    return o;
  };
  for (const s of [-1, 1]) {
    await face(p.joy ? 'eye-happy' : 'eye', FACE.eye, s, !p.joy);
    // (The others have goggles, a helmet or a mask there.)
    if (name === 'tug') (await face('brow', FACE.brow, s)).rotation.z = s * -0.2;
  }
  await face(p.smile ? 'mouth-smile' : 'mouth-open', FACE.mouth, 1);
  hips.add(head);
  // What flutters behind.
  if (name === 'kite') {
    for (const s of [-1, 1]) {
      const w = await get('kite-wing', p.color);
      const joint = new T.Group();
      joint.position.set(s * 0.2, 0.92, -0.48);
      joint.rotation.y = s * (p.fly ? -0.05 : 0.22);
      if (s > 0) w.scale.x = -1;
      w.scale.multiplyScalar(p.fly ? 1.25 : 1);
      joint.add(w);
      hips.add(joint);
    }
  } else {
    const c = await get(`${name === 'zip-a' ? 'zip' : name}-cape${p.fly ? '-fly' : ''}`, p.color);
    hips.add(c);
  }
  return { root, hips, hands };
}

/** The poses the menu tiles and the cheering friends use (list.ts). */
export const ACTS = {
  cheer: { armL: [[-1, 0.3, 0.1], [-0.45, 1, 0.1]], armR: [[1, 0.3, 0.1], [0.45, 1, 0.1]], reach: 1.12 },
  proud: { reach: 1.12, armR: [[1, 0.1, 0.2], [0.55, 1, 0.15]], armL: [[-0.75, -0.7, 0.1], [0.55, -0.8, 0.45]] },
  hang: { fly: true, reach: 1.25, turn: [-0.12, 0.45, -0.3], head: [0.02, -0.15, 0.16], armR: [[1, 0.42, 0.3], [0.6, 1, 0.25]], armL: [[-1, 0.1, -0.1], [-0.9, 0.5, 0.1]], legL: [[-0.1, -0.8, -0.6], [0, -0.5, -1]], legR: [[0.1, -0.5, 0.9], [0.05, -1, 0.35]] },
  skate: { fly: true, turn: [0.22, 0.75, 0], head: [-0.12, -0.38, 0.06], armR: [[0.5, -0.5, 0.9], [0.2, 0.35, 1]], armL: [[-1, -0.15, -0.5], [-0.8, 0.45, -0.5]], legR: [[0.05, -1, 0.7], [0, -1, 0.22]], legL: [[-0.15, -0.75, -0.8], [-0.1, -0.35, -1]] },
  fly: { fly: true, turn: [0.5, 0.3, -0.12], head: [-0.42, -0.12, 0.06], armL: [[-1, 0.12, 0.1], [-1, 0.35, 0.15]], armR: [[1, 0.12, 0.1], [1, 0.35, 0.15]], legL: [[-0.12, -1, -0.12], [0, -1, -0.35]], legR: [[0.12, -1, 0.05], [0, -1, -0.6]] },
  lift: { reach: 1.34, armL: [[-0.68, 1, 0.12], [0, 1, 0.12]], armR: [[0.68, 1, 0.12], [0, 1, 0.12]], legL: [[-0.5, -1, 0.1], [-0.1, -1, 0]], legR: [[0.5, -1, 0.1], [0.1, -1, 0]] },
} satisfies Record<string, Partial<Pose>>;

async function mole(color: string, up: boolean): Promise<T.Group> {
  const g = new T.Group();
  g.add(await get('mole-body'));
  const head = new T.Group();
  head.position.y = MOLE.neck;
  head.rotation.z = up ? 0.12 : -0.05;
  head.add(await get('mole-head', color));
  for (const s of [-1, 1]) {
    const e = await get('mole-eye');
    e.position.set(s * MOLE.eye.x, MOLE.eye.y, 0.86);
    e.rotation.y = s * 0.35;
    head.add(e);
    const a = await get('mole-arm');
    a.position.set(s * MOLE.arm.x, MOLE.arm.y, 0.18);
    a.rotation.set(-0.35, 0, s * (up ? 2.2 : 0.45));
    if (s > 0) a.scale.x = -1;
    g.add(a);
  }
  g.add(head);
  return g;
}

// --- the picture ----------------------------------------------------------------------------------------------

const paint = (color: string, o: T.MeshPhysicalMaterialParameters = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.6, ...o });
function shape(into: T.Object3D, g: T.BufferGeometry, m: T.Material, at: N3 = [0, 0, 0], size: N3 = [1, 1, 1]): T.Mesh {
  const o = new T.Mesh(g, m);
  o.position.set(...at);
  o.scale.set(...size);
  o.castShadow = o.receiveShadow = !m.transparent;
  into.add(o);
  return o;
}
const at = <O extends T.Object3D>(o: O, x: number, y: number, z = 0, yaw = 0, k = 1): O => { o.position.set(x, y, z); o.rotation.y += yaw; o.scale.multiplyScalar(k); return o; };
const cloud = (into: T.Object3D, x: number, y: number, z: number, k: number) => {
  const puff = paint('#ffffff', { roughness: 0.95, emissive: '#bfe0ff', emissiveIntensity: 0.35 });
  for (const [dx, dy, r] of [[-1.1, 0, 0.62], [-0.3, 0.3, 0.9], [0.65, 0.18, 0.75], [1.35, -0.05, 0.5]]) shape(into, new T.SphereGeometry(r * k, 30, 22), puff, [x + dx * k, y + dy * k, z], [1, 0.9, 0.7]);
};
const ground = (into: T.Object3D, color: string, y = 0, deep = 80) => { const o = shape(into, new T.BoxGeometry(400, 1, deep), paint(color, { roughness: 0.95 }), [0, y - 0.5, 0]); o.castShadow = false; };
function bubble(into: T.Object3D, x: number, y: number, z: number, r: number, look: T.Vector3): void {
  const g = new T.Group();
  g.position.set(x, y, z);
  into.add(g);
  g.lookAt(look);
  shape(g, new T.SphereGeometry(r, 48, 36), new T.MeshPhysicalMaterial({ color: '#d4f4ff', transparent: true, opacity: 0.2, roughness: 0.04, clearcoat: 1, depthWrite: false }));
  for (const [k, color, o] of [[0.985, '#ff9ad0', 0.5], [0.955, '#8fe9ff', 0.45], [0.925, '#fff2a8', 0.25]] as Array<[number, string, number]>) shape(g, new T.TorusGeometry(r * k, r * 0.022, 10, 80), new T.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, toneMapped: false }));
  const shine = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
  const s = shape(g, new T.CircleGeometry(r * 0.17, 28), shine, [-r * 0.5, r * 0.55, r * 0.72], [1.5, 0.75, 1]);
  s.rotation.z = 0.75;
  shape(g, new T.CircleGeometry(r * 0.06, 20), shine, [-r * 0.7, r * 0.26, r * 0.7]);
}
/** A rope from one place to another, with a bright thread around it; `sag` = how loose it hangs. */
function rope(into: T.Object3D, a: T.Vector3, b: T.Vector3, sag: number, r = 0.075): void {
  const mid = a.clone().lerp(b, 0.5).add(new T.Vector3(0, -sag, sag * 0.6));
  const c = new T.CatmullRomCurve3([a, mid, b]);
  shape(into, new T.TubeGeometry(c, 60, r, 12), paint('#ff8a4c', { clearcoat: 0.4 }));
  const n = 300;
  const long = c.getLength();
  const f = c.computeFrenetFrames(n);
  const pts = Array.from({ length: n + 1 }, (_, i) => { const w = (i / n) * long * 7; return c.getPointAt(i / n).addScaledVector(f.normals[i], Math.cos(w) * r * 0.8).addScaledVector(f.binormals[i], Math.sin(w) * r * 0.8); });
  shape(into, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 700, r * 0.36, 6), paint('#fff3df'));
}

interface Shot { size: [number, number]; sky: [string, string]; eye: N3; look: N3; high: number; build: (s: T.Scene, eye: T.Vector3) => Promise<void> }
export const CAPE = { zip: '#ff7f6b', scoot: '#5fe0c0', tug: '#8f6cc8', kite: '#4db7ea' };

const SHOTS: Record<string, Shot> = {
  lineup: {
    size: [2400, 1200], sky: ['#8fd3fa', '#e3f6ff'], eye: [0.35, 5.2, 34], look: [0.35, 2.0, 0], high: 8.9,
    build: async (s) => {
      ground(s, '#9bdc6c');
      s.add(at((await hero('zip', { color: CAPE.zip, reach: 1.12, armR: [[1, 0.1, 0.2], [0.55, 1, 0.15]], armL: [[-0.75, -0.7, 0.1], [0.55, -0.8, 0.45]] })).root, -6.4, 0, 0, 0.14));
      s.add(at((await hero('scoot', { color: CAPE.scoot, joy: true, armL: [[-1, 0.05, 0.2], [-0.5, 1, 0.2]], armR: [[1, 0.05, 0.2], [0.5, 1, 0.2]] })).root, -2.85, 0, 0, 0.1));
      s.add(at((await hero('kite', { color: CAPE.kite, smile: true, armL: [[-0.55, -1, 0.1], [-0.4, -0.9, 0.3]], armR: [[0.55, -1, 0.1], [0.4, -0.9, 0.3]] })).root, 0.75, 0, -0.2, 0));
      const r = at(await get('kite-ribbon'), 0.85, 1.15, -0.75);
      r.rotation.z = 0.3;
      s.add(r);
      s.add(at((await hero('tug', { color: CAPE.tug, armL: [[-0.75, -0.8, 0.15], [-0.45, -0.7, 0.5]], armR: [[0.75, -0.8, 0.15], [0.45, -0.7, 0.5]] })).root, 4.35, 0, 0, -0.1));
      s.add(at(await mole('#ff6f86', true), 7.15, 0, 0.3, -0.22, 0.82));
    },
  },
  'zip-options': {
    size: [1800, 1200], sky: ['#8fd3fa', '#e3f6ff'], eye: [0, 5.2, 34], look: [0, 2.2, 0], high: 6.0,
    build: async (s) => {
      ground(s, '#9bdc6c');
      const pose: Partial<Pose> = { color: CAPE.zip, reach: 1.12, armR: [[1, 0.1, 0.2], [0.55, 1, 0.15]], armL: [[-0.75, -0.7, 0.1], [0.55, -0.8, 0.45]] };
      s.add(at((await hero('zip-a', pose)).root, -1.9, 0, 0, 0.12));
      s.add(at((await hero('zip', pose)).root, 1.9, 0, 0, -0.05));
    },
  },
  'zip-swings': {
    size: [1600, 1200], sky: ['#6cc4f7', '#dff4ff'], eye: [0, 5.5, 34], look: [0, 3.9, 0], high: 9.4,
    build: async (s) => {
      cloud(s, -4.2, 7.6, -9, 1); cloud(s, 5.5, 5.6, -10, 0.8);
      for (const [k, x, y, h, z] of [['tower-1', -5.4, -6.5, 8.6, -1.5], ['tower-2', 5.6, -6.5, 9.4, -1.5], ['tower-2', -1.5, -6.6, 7.4, -7], ['tower-1', 2.6, -6.6, 8.2, -8]] as Array<[string, number, number, number, number]>) {
        const o = await model(menuUrl, `menu.${k}`);
        const b = new T.Box3().setFromObject(o);
        o.scale.setScalar(h / (b.max.y - b.min.y));
        o.position.set(x, y - b.min.y * o.scale.y, z);
        s.add(o);
      }
      const hook = at(await get('hook'), 2.9, 7.0, 0, -0.3);
      s.add(hook);
      // (It hangs from a post on the next roof.)
      const post = paint('#5b6b8c', { roughness: 0.4, clearcoat: 0.5 });
      shape(s, new T.CapsuleGeometry(0.13, 6, 8, 20), post, [5.3, 5.0, -1]);
      shape(s, new T.CapsuleGeometry(0.11, 2.6, 8, 20).rotateZ(Math.PI / 2), post, [4.05, 7.9, -0.5]).rotation.y = 0.38;
      shape(s, new T.CapsuleGeometry(0.05, 0.4, 6, 12), post, [2.9, 7.72, 0]);
      const f = await hero('zip', { color: CAPE.zip, fly: true, reach: 1.25, turn: [-0.12, 0.45, -0.3], head: [0.02, -0.15, 0.16], armR: [[1, 0.42, 0.3], [0.6, 1, 0.25]], armL: [[-1, 0.1, -0.1], [-0.9, 0.5, 0.1]], legL: [[-0.1, -0.8, -0.6], [0, -0.5, -1]], legR: [[0.1, -0.5, 0.9], [0.05, -1, 0.35]] });
      at(f.root, -0.7, 1.6);
      s.add(f.root);
      s.updateMatrixWorld(true);
      const hand = f.hips.localToWorld(f.hands[1].clone());
      rope(s, hand, new T.Vector3(2.85, 6.6, 0), 0);
      rope(s, hand, f.hips.localToWorld(new T.Vector3(0.58, 0.28, 0.62)), 0.25, 0.05);
    },
  },
  'scoot-skates': {
    size: [1600, 1200], sky: ['#8fd3fa', '#e8f8ff'], eye: [0, 6, 34], look: [0, 2.35, 0], high: 6.6,
    build: async (s, eye) => {
      ground(s, '#aab4c6');
      shape(s, new T.BoxGeometry(300, 0.3, 36.6), paint('#9bdc6c', { roughness: 0.95 }), [0, 0.05, -21.7]);
      shape(s, new T.BoxGeometry(60, 0.24, 0.5), paint('#e8ebf2'), [0, 0.1, -3.2]);
      for (let i = -3; i < 4; i++) shape(s, new T.BoxGeometry(1.5, 0.02, 0.2), paint('#fff3df'), [i * 3 + 0.8, 0.012, 1.7]);
      const f = await hero('scoot', { color: CAPE.scoot, fly: true, joy: false, turn: [0.22, 0.85, 0], head: [-0.12, -0.38, 0.06], armR: [[0.5, -0.5, 0.9], [0.2, 0.35, 1]], armL: [[-1, -0.15, -0.5], [-0.8, 0.45, -0.5]], legR: [[0.05, -1, 0.7], [0, -1, 0.22]], legL: [[-0.15, -0.75, -0.8], [-0.1, -0.35, -1]] });
      at(f.root, -1.75, 0);
      s.add(f.root);
      // (Her wheels on the road, however her knee is bent.)
      f.root.position.y -= new T.Box3().setFromObject(f.root, true).min.y;
      s.updateMatrixWorld(true);
      const hand = f.hips.localToWorld(f.hands[1].clone());
      const w = await get('wand');
      w.position.copy(hand);
      w.rotation.set(0, 0.35, -0.35);
      s.add(w);
      s.add(at(await mole('#4db7ea', true), 2.55, 1.85, -0.4, -0.35, 0.72));
      bubble(s, 2.6, 3.0, -0.4, 1.72, eye);
      for (const [x, y, z, r] of [[0.75, 3.95, 0.4, 0.3], [0.5, 4.85, 0, 0.42], [1.0, 1.35, 0.8, 0.24], [-3.6, 4.6, -1, 0.3], [1.35, 5.2, -0.5, 0.2]]) bubble(s, x, y, z, r, eye);
      for (const [y, l] of [[0.7, 1.3], [1.5, 0.9], [2.3, 1.2]]) shape(s, new T.CapsuleGeometry(0.045, l, 4, 10).rotateZ(Math.PI / 2), paint('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.3 }), [-4.2 + y * 0.12, y, 0]).castShadow = false;
    },
  },
  'kite-flies': {
    size: [1600, 1200], sky: ['#6cc4f7', '#e8f8ff'], eye: [0, 5, 34], look: [0, 0, 0], high: 7.4,
    build: async (s) => {
      cloud(s, -3.6, -2.5, -3, 1.05); cloud(s, 3.7, -2.9, -1, 1.2); cloud(s, 3.9, 2.7, -8, 0.8); cloud(s, -4.6, 2.5, -9, 0.6);
      const f = await hero('kite', { color: CAPE.kite, fly: true, turn: [0.85, 0.42, -0.12], head: [-0.72, -0.12, 0.06], armL: [[-1, 0.12, 0.1], [-1, 0.35, 0.15]], armR: [[1, 0.12, 0.1], [1, 0.35, 0.15]], legL: [[-0.12, -1, -0.12], [0, -1, -0.35]], legR: [[0.12, -1, 0.05], [0, -1, -0.6]] });
      at(f.root, 0.75, -1.45);
      s.add(f.root);
      s.updateMatrixWorld(true);
      const r = await get('kite-ribbon-fly');
      r.position.copy(f.hips.localToWorld(new T.Vector3(0, 0.1, -0.5)));
      r.rotation.set(0, Math.PI, -0.1);
      s.add(r);
    },
  },
  'tug-lifts': {
    size: [1600, 1200], sky: ['#8fd3fa', '#e8f8ff'], eye: [0, 5, 34], look: [0, 3.0, 0], high: 7.9,
    build: async (s) => {
      ground(s, '#aab4c6');
      shape(s, new T.BoxGeometry(300, 0.3, 36.6), paint('#9bdc6c', { roughness: 0.95 }), [0, 0.05, -21.7]);
      cloud(s, -4.4, 6.0, -10, 0.7);
      shape(s, new T.CylinderGeometry(1, 1, 0.03, 60), paint('#6cc4f0', { roughness: 0.08, clearcoat: 1 }), [2.9, 0.01, 0.6], [1.5, 1, 0.8]);
      const f = await hero('tug', { color: CAPE.tug, reach: 1.34, armL: [[-0.68, 1, 0.12], [0, 1, 0.12]], armR: [[0.68, 1, 0.12], [0, 1, 0.12]], legL: [[-0.5, -1, 0.1], [-0.1, -1, 0]], legR: [[0.5, -1, 0.1], [0.1, -1, 0]] });
      at(f.root, 0, 0);
      s.add(f.root);
      const b = at(await get('bus'), 0, 3.95, -0.05, -0.14);
      b.rotation.z = 0.05;
      s.add(b);
      for (const [x, y] of [[-2.0, 3.6], [1.75, 3.5], [2.2, 3.1]]) shape(s, new T.SphereGeometry(0.09, 16, 12), paint('#6cc4f0', { roughness: 0.08, clearcoat: 1 }), [x, y, 0.8], [0.8, 1.3, 0.8]);
    },
  },
};

let camera3d: { renderer: T.WebGLRenderer; light: T.Texture } | undefined;
export async function makeHeroPicture(key: string): Promise<HTMLCanvasElement> {
  const shot = SHOTS[key.replace('hero.', '')];
  if (!camera3d) {
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    setTone(renderer);
    renderer.setClearColor(0, 0);
    camera3d = { renderer, light: studioLight(renderer) };
  }
  const { renderer, light } = camera3d;
  const scene = new T.Scene();
  scene.environment = light;
  const [w, h] = shot.size;
  const eye = V(shot.eye);
  const look = V(shot.look);
  const camera = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(shot.high / 2 / eye.distanceTo(look))), w / h, 1, 260);
  camera.position.copy(eye);
  camera.lookAt(look);
  const sun = lightUp(scene, 4096);
  sun.position.copy(look).add(new T.Vector3(-5, 10, 11));
  sun.target.position.copy(look);
  sun.shadow.radius = 7;
  sun.shadow.intensity = 0.75;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 45 });
  // The ground melts into the sky far away.
  scene.fog = new T.Fog(shot.sky[1], 37, 72);
  await shot.build(scene, eye);
  renderer.setSize(w * 2, h * 2, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  [out.width, out.height] = [w, h];
  const c = out.getContext('2d')!;
  const fade = c.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, shot.sky[0]);
  // (The sky ends in the color the far ground fades to.)
  const edge = new T.Vector3(0, 0, -40).project(camera).y;
  fade.addColorStop(T.MathUtils.clamp((1 - edge) / 2, 0.3, 0.8), shot.sky[1]);
  c.fillStyle = fade;
  c.fillRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high';
  c.drawImage(renderer.domElement, 0, 0, w, h);
  sun.dispose();
  return out;
}
