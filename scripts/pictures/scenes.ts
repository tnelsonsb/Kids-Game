import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FIRE_TRUCK } from '../../src/activities/fire-truck/recipe';
import { MONSTER_TRUCK } from '../../src/activities/monster-truck/recipe';
import { POLICE_CAR } from '../../src/activities/police-car/recipe';
import { RACE_CAR } from '../../src/activities/race-car/recipe';
import { ROLLER } from '../../src/activities/road/recipe';
import { TRACTOR } from '../../src/activities/tractor/recipe';
import { GARBAGE_TRUCK as GARBAGE } from '../../src/core/city/rigs';
import { EXCAVATOR as EXC } from '../../src/core/construction/rigs';
import type { RoadVehicleSpec } from '../../src/core/construction/types';
import { ANIMAL_RIGS } from '../../src/core/farm/animalRigs';
import type { VehicleRecipe } from '../../src/core/garage/types';
import { Bear3D, loadBearModels } from '../../src/core/three/Bear3D';
import { lightUp, setTone, studioLight } from '../../src/core/three/light';
import { type Pose, strikePose } from '../../src/core/three/Props';
import { imageSize } from '../../src/manifests/images';
import { ACTS, CAPE, hero } from './heroes';
import { FIGURES, ICONS, type Thing, type Tile, TILES } from './list';

/** Takes the pictures of the menu tiles (list.ts): little 3D scenes in a thick frame, in the game's own light. */

const FILES = Object.fromEntries(Object.entries({
  ...import.meta.glob<string>('../../src/assets/models/*.glb', { query: '?url', import: 'default', eager: true }),
  ...import.meta.glob<string>('./*.glb', { query: '?url', import: 'default', eager: true }),
}).map(([p, url]) => [p.replace(/^.*\/|\.glb$/g, ''), url]));

/** Kept apart from the game's own models. */
const PLACES = new Set(['bg.home', 'bg.night', 'studio.bg-studio', 'magic.bg-meadow', 'magic.bg-night', 'scratch.bg-space', 'scratch.bg-sea', 'scratch.bg-sky', 'studio.paper', 'studio.frame']);
const files = new Map<string, Promise<Map<string, T.Object3D>>>();
async function model(key: string): Promise<T.Object3D> {
  const group = PLACES.has(key) ? 'places' : key.split('.')[0];
  if (!files.has(group)) {
    files.set(group, new GLTFLoader().loadAsync(FILES[group]).then((f) => {
      const found = new Map<string, T.Object3D>();
      f.scene.traverse((o) => { if (o.userData.key && !o.userData.whole && !o.userData.turns) found.set(o.userData.key as string, o); });
      return found;
    }));
  }
  const m = (await files.get(group)!).get(key);
  if (!m) throw new Error(`no 3D model "${key}"`);
  return m.clone();
}

function dress(o: T.Object3D, color?: string): void {
  o.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const look = (m.material as T.MeshStandardMaterial).clone();
    if (look.name === 'paint' && color) {
      look.color.set(color);
      if (color === '#ffffff') { look.emissive.set('#9cc8ff'); look.emissiveIntensity = 0.16; }
    }
    if (look.name === 'no-shadow-shade') m.visible = false;
    m.material = look;
    m.castShadow = m.receiveShadow = !look.transparent && !look.name.startsWith('no-shadow');
    if (look instanceof T.MeshBasicMaterial) look.toneMapped = false;
  });
}

type Spot = { x: number; y: number };
const put = (into: T.Object3D, o: T.Object3D, at: Spot, k = 1, turn = 0) => { o.position.set(at.x / 100, -at.y / 100, 0); o.scale.multiplyScalar(k); o.rotation.z = -turn; into.add(o); };
/** A picture that turns around another point than its middle. */
async function hinged(into: T.Object3D, key: string, at: Spot, turn: number): Promise<void> {
  // (Live models are made around the picture's own turning point already.)
  const joint = new T.Group();
  joint.add(await model(key));
  put(into, joint, at, 1, turn);
}

/** Bear, standing still in one of his poses. (He thinks he is in a real game: this plays its part.) */
async function bear(pose: 'sit' | 'stand' | 'drive', hat?: string, joy = false): Promise<T.Object3D> {
  await loadBearModels();
  const ticks: Array<(t: number, d: number) => void> = [];
  const thing = (x = 0, y = 0): unknown => {
    const data: Record<string, unknown> = {};
    const o: Record<string, unknown> = { x, y, scaleX: 1, scaleY: 1, active: true, visible: true, width: 100, height: 100, frame: { width: 100 } };
    return new Proxy(o, { get: (t, k) => (k === 'getData' ? (n: string) => data[n] : k === 'setData' ? (n: string, v: unknown) => (data[n] = v) : k in t ? t[k as string] : k === 'then' ? undefined : () => proxyOf(t)), set: (t, k, v) => ((t[k as string] = v), true) });
  };
  const seen = new Map<object, unknown>();
  const proxyOf = (t: object) => { if (!seen.has(t)) seen.set(t, new Proxy(t, { get: (q, k) => (k in q ? (q as Record<string, unknown>)[k as string] : () => proxyOf(q)) })); return seen.get(t); };
  const scene = { add: { container: thing, image: thing }, tweens: { add: () => undefined }, events: { on: (_e: string, f: (t: number, d: number) => void, me: unknown) => ticks.push(f.bind(me)), once: () => undefined, off: () => undefined }, textures: { exists: () => true } };
  const b = new Bear3D(scene as never, 0, 0, { pose });
  if (hat) b.wear(hat);
  if (joy) b.happy();
  if (joy) for (let i = 0; i < 45; i++) ticks.forEach((f) => f(0, 50));
  for (let i = 0; i < 60; i++) ticks.forEach((f) => f(0, 16));
  if (joy) { b.wave(9000); for (let i = 0; i < 40; i++) ticks.forEach((f) => f(0, 16)); }
  const root = b.model.root;
  root.traverse((o) => { if (o instanceof T.Mesh) { const see = (o.material as T.Material).type !== 'MeshBasicMaterial'; o.castShadow = o.receiveShadow = see; } });
  return root;
}

const RECIPES: Record<string, VehicleRecipe> = { 'fire-truck': FIRE_TRUCK, 'monster-truck': MONSTER_TRUCK, 'race-car': RACE_CAR, 'police-car': POLICE_CAR };
const ROAD: Record<string, RoadVehicleSpec> = { tractor: TRACTOR, roller: ROLLER };

async function vehicle(t: Thing): Promise<T.Object3D> {
  const g = new T.Group();
  const recipe = RECIPES[t.car!];
  if (recipe) {
    for (const p of [...recipe.frame, ...recipe.parts.flatMap((q) => q.pieces)]) { const o = await model(p.key); dress(o, p.paint ? t.color : undefined); put(g, o, p.at); }
    if (!t.empty) {
      const b = await bear('drive');
      b.position.set(recipe.driver.at.x / 100, -recipe.driver.at.y / 100, -0.2);
      b.scale.setScalar(recipe.driver.scale);
      g.add(b);
    }
  } else if (t.car === 'excavator') {
    for (const k of ['interior', 'body', 'glass'] as const) { const o = await model(`construction.exc-${k}`); dress(o); put(g, o, EXC[k]); }
    const [a, b] = [-0.95, 0.95];
    const elbow = { x: EXC.pivot.x + Math.cos(a) * EXC.boom, y: EXC.pivot.y + Math.sin(a) * EXC.boom };
    const tip = { x: elbow.x + Math.cos(b) * EXC.stick, y: elbow.y + Math.sin(b) * EXC.stick };
    await hinged(g, 'construction.exc-boom', EXC.pivot, a);
    await hinged(g, 'construction.exc-stick', elbow, b);
    await hinged(g, 'construction.exc-bucket', tip, 0);
    const b3 = await bear('drive', 'construction.hard-hat');
    b3.position.set(EXC.driver.x / 100, -EXC.driver.y / 100, -0.1);
    b3.scale.setScalar(0.24);
    g.add(b3);
  } else if (t.car === 'train') {
    // (Where everything is: src/core/city/Train.ts.)
    for (const k of ['engine-back', 'engine']) { const o = await model(`train.${k}`); dress(o); put(g, o, { x: 0, y: -155 }); }
    for (const [x, k] of [[-134, 0.94], [-24, 0.94], [84, 0.64], [156, 0.64]]) { const o = await model('train.wheel'); dress(o); put(g, o, { x, y: -50 * k }, k); }
    const b = await bear('drive', 'train.cap');
    b.position.set(-1.24, 1.4, -0.12);
    b.scale.setScalar(0.25);
    g.add(b);
  } else if (t.car === 'garbage-truck') {
    const box = new T.Group();
    box.position.set(GARBAGE.hinge.x / 100, -GARBAGE.hinge.y / 100, 0);
    for (const [k, at] of [['box-back', GARBAGE.boxBack], ['load', GARBAGE.loadAt], ['press', GARBAGE.pressAt], ['box', GARBAGE.box], ['gate', GARBAGE.gateAt]] as Array<[string, Spot]>) { const o = await model(`garbage.${k}`); dress(o); put(box, o, at); }
    g.add(box);
    for (const [k, at] of [['truck-interior', GARBAGE.interior], ['truck-body', GARBAGE.body], ['truck-glass', GARBAGE.glass], ...GARBAGE.wheels.map((w) => ['wheel', w])] as Array<[string, Spot]>) { const o = await model(`garbage.${k}`); dress(o); put(g, o, at); }
    const b = await bear('drive', 'city.cap');
    b.position.set(GARBAGE.driver.x / 100, -(GARBAGE.driver.y + 36) / 100, -0.2);
    b.scale.setScalar(0.215);
    g.add(b);
  } else {
    const spec = ROAD[t.car!];
    for (const p of [...(spec.back ? [spec.back] : []), spec.body, ...spec.wheels] as Array<{ key: string; at: Spot; scale?: number }>) { const o = await model(p.key); dress(o); put(g, o, p.at, p.scale ?? 1); }
    if (t.bear) { const b = await bear('drive', t.hat); b.position.set(spec.driver.x / 100, -spec.driver.y / 100, -0.1); b.scale.setScalar(spec.driverScale); g.add(b); }
  }
  g.traverse((o) => { if (o instanceof T.Mesh && !(o.material as T.Material).transparent) o.castShadow = o.receiveShadow = true; });
  return g;
}

async function animal(kind: NonNullable<Thing['animal']>): Promise<T.Object3D> {
  const r = ANIMAL_RIGS[kind];
  const g = new T.Group();
  g.add(await model(r.body));
  const head = new T.Group();
  head.position.set(r.neck.x / 100, -r.neck.y / 100, 0);
  head.rotation.y = 0.25;
  head.add(await model(r.head));
  for (const [i, e] of r.eyes.entries()) { const eye = await model(`farm.${kind}-eye-${i + 1}`); put(head, eye, e, r.eyeScale); }
  g.add(head);
  dress(g);
  return g;
}

async function snowman(): Promise<T.Object3D> {
  const g = new T.Group();
  let top = 0;
  for (const r of [1.15, 0.86, 0.62]) { const b = await model('snowman.ball'); b.scale.setScalar(r / 1.11); top += r * (top ? 0.84 : 1); b.position.y = top; b.rotation.set(r * 3, r * 5, 0); g.add(b); top += r * 0.84; }
  // (y of the middle ball and the head.)
  const [mid, head] = [1.15 * 1.84 + 0.86 * 0.84, 1.15 * 1.84 + 0.86 * 1.68 + 0.62 * 0.84];
  const on = async (key: string, x: number, y: number, z: number, k = 1, turn = 0) => { const o = await model(`snowman.${key}`); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.set(0, 0, turn); g.add(o); };
  for (const s of [-1, 1]) await on('coal', s * 0.22, head + 0.16, 0.56, 0.42);
  for (let i = -2; i <= 2; i++) await on('coal', i * 0.105, head - 0.2 + Math.abs(i) * 0.035, 0.58, 0.2);
  await on('carrot', 0.16, head, 0.72, 0.62);
  await on('scarf', 0.05, head - 0.62, 0.45, 0.85);
  await on('tophat', 0, head + 0.42, 0.05, 0.9, 0.08);
  for (const [i, y] of [0.25, -0.12, -0.5].entries()) await on('coal', 0, mid + y, 0.86 - (i === 2 ? 0.05 : i === 0 ? 0.03 : -0.02), 0.3);
  for (const s of [-1, 1]) { const o = await model('snowman.arm'); const hold = new T.Group(); hold.add(o); hold.position.set(s * 1.25, mid + 0.42, 0); hold.scale.set(s * 0.85, 0.85, 0.85); g.add(hold); }
  dress(g);
  return g;
}

/** The thing, standing at the origin: turned, its size set. */
async function thing(t: Thing): Promise<T.Object3D> {
  let o: T.Object3D;
  if (t.car) o = await vehicle(t);
  else if (t.animal) o = await animal(t.animal);
  else if (t.bear) o = await bear(t.bear, t.hat, t.joy);
  else if (t.snowman) o = await snowman();
  else if (t.hero) {
    const f = await hero(t.hero, { ...ACTS[t.act ?? 'cheer'], color: t.color ?? CAPE[t.hero] });
    f.root.updateMatrixWorld(true);
    if (t.act === 'hang') hangOn(f);
    o = f.root;
  }
  else {
    o = await model(t.key!);
    dress(o, t.color);
    // (A photographed thing takes its color all over, like in the game.)
    if (t.color) { const c = new T.Color(t.color); o.traverse((m) => { if (m instanceof T.Mesh) { const look = m.material as T.MeshStandardMaterial; look.color.multiply(c); look.emissive?.multiply(c); } }); }
  }
  if (t.deep) o.scale.z *= t.deep;
  const turn = new T.Group();
  turn.rotation.set(t.pitch ?? 0.1, t.yaw ?? (t.car || t.key ? -0.3 : 0), t.roll ?? 0, 'ZXY');
  turn.add(o);
  turn.updateMatrixWorld(true);
  const b = sizeOf(turn);
  const [w, h] = [b.max.x - b.min.x, b.max.y - b.min.y];
  const k = t.h ? t.h / h : t.w ? t.w / w : 1;
  const out = new T.Group();
  out.add(turn);
  turn.scale.setScalar(k);
  turn.position.set((-(b.min.x + b.max.x) / 2) * k, (t.hang ? -(b.min.y + b.max.y) / 2 : -b.min.y) * k, 0);
  out.position.set(t.x, t.y, t.z ?? 0);
  return out;
}
/** Zip's rope: from his hand up to the ring, and down to the reel. */
function hangOn(f: Awaited<ReturnType<typeof hero>>): void {
  const hand = f.hips.localToWorld(f.hands[1].clone());
  const look = new T.MeshPhysicalMaterial({ color: '#ff8a4c', roughness: 0.6 });
  const line = (a: T.Vector3, b: T.Vector3, sag: number, r: number) => f.root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(new T.Vector3(0, -sag, sag * 0.6)), b]), 30, r, 10), look));
  line(hand, hand.clone().add(new T.Vector3(0.62, 0.95, 0)), 0, 0.075);
  line(hand, f.hips.localToWorld(new T.Vector3(0.58, 0.28, 0.62)), 0.25, 0.05);
}
function sizeOf(o: T.Object3D): T.Box3 {
  const b = new T.Box3();
  o.traverseVisible((m) => { if (m instanceof T.Mesh && !(m.material as T.Material).name.startsWith('no-shadow')) b.union(new T.Box3().setFromObject(m, true)); });
  return b;
}

// --- the frame --------------------------------------------------------------------------------------------

function roundRect(w: number, h: number, r: number): T.Shape {
  const s = new T.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
const clay = (color: string, o: T.MeshPhysicalMaterialParameters = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
const add = (into: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; into.add(o); return o; };
const OPEN = 2.86;

function frame(t: Tile): T.Object3D {
  const g = new T.Group();
  const ring = roundRect(3.1, 3.1, 0.66);
  ring.holes.push(new T.Path(roundRect(OPEN - 0.12, OPEN - 0.12, 0.55).getPoints(24).reverse()));
  add(g, new T.ExtrudeGeometry(ring, { depth: 0.75, bevelThickness: 0.1, bevelSize: 0.07, bevelSegments: 6, curveSegments: 24 }), clay(t.frame), 0, 0, -0.85);
  // The wall behind: a soft fade.
  const cv = document.createElement('canvas');
  cv.width = 4; cv.height = 128;
  const c = cv.getContext('2d')!;
  const fade = c.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, t.wall[0]); fade.addColorStop(0.85, t.wall[1]);
  c.fillStyle = fade; c.fillRect(0, 0, 4, 128);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  const wall = new T.ShapeGeometry(roundRect(3, 3, 0.62), 24);
  const [at, uv] = [wall.attributes.position, wall.attributes.uv];
  for (let i = 0; i < at.count; i++) uv.setXY(i, 0.5, at.getY(i) / 3 + 0.5);
  add(g, wall, new T.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22 }), 0, 0, -0.8).castShadow = false;
  if (t.floor) {
    // How high it is at the left and at the right (a hill to sled down).
    const [l, r] = (t.line ?? [0.62, 0.62]).map((h) => h - 1.45);
    const s = new T.Shape();
    s.moveTo(-0.85, -1.46); s.lineTo(0.85, -1.46); s.absarc(0.85, -0.85, 0.6, -Math.PI / 2, 0, false);
    s.lineTo(1.45, r);
    if (l === r) s.bezierCurveTo(0.6, r + 0.1, -0.5, r - 0.06, -1.45, r + 0.02);
    else s.bezierCurveTo(0.6, r, 0.2, r + 0.1, -0.25, (l + r) / 2 + 0.1), s.bezierCurveTo(-0.7, l - 0.1, -1.0, l, -1.45, l);
    s.lineTo(-1.45, -0.85); s.absarc(-0.85, -0.85, 0.6, Math.PI, Math.PI * 1.5, false);
    // (The ground: a slab that slopes up toward the back.)
    const slab = new T.ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 3, curveSegments: 20 });
    const white = t.floor === '#f7fbff';
    const o = add(g, slab, clay(t.floor, { roughness: 0.85, clearcoat: 0, emissive: white ? '#8fbcff' : '#000000', emissiveIntensity: 0.2 }), 0, 0, -0.62);
    o.castShadow = false;
    if (l === r) { const ground = add(g, new T.PlaneGeometry(2.84, 1.5), new T.ShadowMaterial({ opacity: 0.32, color: '#3a2030' }), 0, -1.13, -0.06);
    ground.rotation.x = -Math.PI / 2 + 0.38;
    ground.castShadow = false; }
  }
  const puff = clay('#ffffff', { roughness: 0.9, clearcoat: 0, emissive: '#bfe0ff', emissiveIntensity: 0.35 });
  for (const [x, y, s] of t.clouds ?? []) for (const [dx, dy, r] of [[-0.3, 0, 0.17], [-0.08, 0.1, 0.23], [0.18, 0.05, 0.2], [0.36, -0.02, 0.13]]) add(g, new T.SphereGeometry(r * s, 24, 18), puff, x + dx * s, y + dy * s, -0.68).scale.z = 0.5;
  const gold = clay('#ffe27a', { emissive: '#ffd04a', emissiveIntensity: 0.35 });
  for (const [x, y, s] of t.stars ?? []) {
    const p = new T.Shape(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; const r = i % 2 ? 0.05 : 0.15; return new T.Vector2(Math.cos(a) * r * s, Math.sin(a) * r * s); }));
    add(g, new T.ExtrudeGeometry(p, { depth: 0.02, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 }), gold, x, y, -0.72);
  }
  if (t.snow) for (const [x, y, r] of [[-1.1, 1.1, 0.05], [-0.7, 0.55, 0.04], [-0.35, 1.2, 0.045], [0.3, 0.95, 0.04], [0.72, 1.2, 0.05], [1.15, 0.85, 0.045], [1.05, 0.25, 0.04], [-1.18, 0.2, 0.045], [0.55, 0.4, 0.035]]) add(g, new T.SphereGeometry(r, 14, 10), puff, x, y, -0.4);
  const film = clay('#d8f4ff', { transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false });
  const edge = clay('#ffffff', { transparent: true, opacity: 0.8, emissive: '#bfe8ff', emissiveIntensity: 0.4 });
  for (const [x, y, r] of t.bubbles ?? []) {
    add(g, new T.SphereGeometry(r, 40, 30), film, x, y, 0.6).castShadow = false;
    add(g, new T.TorusGeometry(r, 0.022, 12, 60), edge, x, y, 0.6).castShadow = false;
    const shine = add(g, new T.SphereGeometry(r * 0.17, 16, 12), edge, x - r * 0.42, y + r * 0.45, 0.6 + r * 0.8);
    shine.scale.set(1.3, 0.8, 0.4);
    shine.rotation.z = 0.7;
    shine.castShadow = false;
  }
  return g;
}

// --- the picture ------------------------------------------------------------------------------------------

let camera3d: { renderer: T.WebGLRenderer; light: T.Texture } | undefined;
function studio(): { renderer: T.WebGLRenderer; light: T.Texture } {
  if (!camera3d) {
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    setTone(renderer);
    renderer.setClearColor(0, 0);
    camera3d = { renderer, light: studioLight(renderer) };
  }
  return camera3d;
}

/** A photo of a 3D place (or the paper, the frame), posed exactly like the game poses its photos (Props.ts). */
async function makePlace(key: string, scale: number): Promise<HTMLCanvasElement> {
  const { renderer, light } = studio();
  const scene = new T.Scene();
  scene.environment = light;
  const sun = lightUp(scene, 4096);
  const o = await model(key);
  o.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const made = m.material as T.Material;
    m.castShadow = m.receiveShadow = !made.transparent && !made.name.startsWith('no-shadow');
    if (made instanceof T.MeshBasicMaterial) made.toneMapped = false;
  });
  const turn = new T.Group();
  turn.add(o);
  scene.add(turn);
  const { width, height } = imageSize(key);
  const camera = new T.PerspectiveCamera();
  strikePose(o.userData.photo as Pose, width, height, turn, camera, sun);
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
  const over = w > 1500 ? 1.5 : 2;
  renderer.setSize(w * over, h * over, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  [out.width, out.height] = [w, h];
  const c = out.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  if (key === 'studio.paper' || key === 'studio.frame') Object.assign(c, { shadowColor: 'rgba(52,28,30,0.42)', shadowBlur: 16 * scale, shadowOffsetX: 5 * scale, shadowOffsetY: 9 * scale });
  c.drawImage(renderer.domElement, 0, 0, w, h);
  sun.dispose();
  return out;
}

/** The app icon: things on a plain sky, right to the edges. */
async function makeIcon(key: string): Promise<HTMLCanvasElement> {
  const { wall, things } = ICONS[key];
  const { renderer, light } = studio();
  const scene = new T.Scene();
  scene.environment = light;
  const sun = lightUp(scene, 4096);
  sun.position.set(-4, 7.5, 8);
  sun.shadow.radius = 7;
  sun.shadow.intensity = 0.55;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 26 });
  for (const t of things) scene.add(await thing(t));
  const camera = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(1.7 / 16)), 1, 1, 60);
  camera.position.z = 16;
  renderer.setSize(2048, 2048, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = out.height = 1024;
  const c = out.getContext('2d')!;
  const fade = c.createLinearGradient(0, 0, 0, 1024);
  fade.addColorStop(0, wall[0]);
  fade.addColorStop(1, wall[1]);
  c.fillStyle = fade;
  c.fillRect(0, 0, 1024, 1024);
  c.imageSmoothingQuality = 'high';
  c.drawImage(renderer.domElement, 0, 0, 1024, 1024);
  sun.dispose();
  return out;
}

/** One figure on nothing, at the size of its picture. */
async function makeFigure(key: string, scale: number): Promise<HTMLCanvasElement> {
  const { renderer, light } = studio();
  const scene = new T.Scene();
  scene.environment = light;
  const sun = lightUp(scene, 2048);
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 24 });
  scene.add(await thing(FIGURES[key]));
  const { width, height } = imageSize(key);
  const camera = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(height / 200 / 26)), width / height, 1, 60);
  camera.position.z = 26;
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
  renderer.setSize(w * 2, h * 2, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  [out.width, out.height] = [w, h];
  const c = out.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.drawImage(renderer.domElement, 0, 0, w, h);
  sun.dispose();
  return out;
}

export async function makeScene(key: string, scale: number): Promise<HTMLCanvasElement> {
  if (FIGURES[key]) return makeFigure(key, scale);
  if (ICONS[key]) return makeIcon(key);
  if (!TILES[key]) return makePlace(key, scale);
  const tile = TILES[key];
  const { renderer, light } = studio();
  const scene = new T.Scene();
  scene.environment = light;
  const sun = lightUp(scene, 2048);
  sun.position.set(-4, 7.5, 8);
  sun.shadow.radius = 7;
  sun.shadow.intensity = 0.62;
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 24 });
  scene.add(frame(tile));
  for (const t of tile.things) scene.add(await thing(t));
  const size = imageSize(key).width;
  // (A long lens; at z = 0 the tile's 3.4 units fill the picture.)
  const camera = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(1.7 / 16)), 1, 1, 60);
  camera.position.z = 16;
  const big = Math.round(size * scale * 2);
  renderer.setSize(big, big, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = out.height = Math.round(size * scale);
  const c = out.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.shadowColor = 'rgba(52,28,30,0.4)';
  c.shadowBlur = 6 * scale;
  c.shadowOffsetY = 3 * scale;
  c.drawImage(renderer.domElement, 0, 0, out.width, out.height);
  sun.dispose();
  return out;
}
