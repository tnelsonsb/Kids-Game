/**
 * THE GARAGE'S SHARED 3D MODELS (picture group "garage"): the wheel, and everything the
 * game takes one 3D picture of while loading (`photo`): the room, the road, the lift,
 * paint cans, bins, stickers, trees, houses, and what the special moments need (campfire,
 * ramp and toy cars, finish line, duck).
 */
import * as T from 'three';
import { CAMERA_TILT, CHROME, DARK, RED, STEEL, TIRE, TURN, WHITE, YELLOW } from './look.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

/** How a model is photographed: turned how, and how far things may stick out of the old picture (stage px). */
interface Photo {
  yaw?: number;
  pitch?: number;
  margin?: number;
  /** How far away the camera is (units). */
  distance?: number;
  /** Where the model's middle is in the picture (units from the picture's middle). */
  at?: [number, number];
}
const photo = (key: string, p: Photo = {}) => new Model(`garage.${key}`, { photo: { yaw: -0.3, pitch: 0.26, margin: 30, distance: 26, at: [0, 0], ...p } });
/** The same outline, a bit smaller, for a second layer. */
const star = (r: number, r2: number, n = 5): P2[] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n; const k = i % 2 ? r2 : r; return [Math.cos(a) * k, Math.sin(a) * k]; });
/** Points of a 120 x 120 drawing (y down) as units around its middle. */
const pic = (pts: P2[], w = 120, h = w): P2[] => pts.map(([x, y]) => [(x - w / 2) / 100, (h / 2 - y) / 100]);
const curve = (d: Array<[P2, P2, P2, P2]>, w = 120, h = w): T.Shape => {
  const s = new T.Shape();
  d.forEach((c, i) => {
    const [a, b, e, f] = pic(c, w, h);
    if (!i) s.moveTo(...a);
    s.bezierCurveTo(...b, ...e, ...f);
  });
  return s;
};

function wheel(): T.Group[] {
  const m = new Model('garage.wheel');
  const R = 0.84;
  const tire = turned([[0.5, -0.24], [0.68, -0.26], [0.79, -0.21], [R, -0.1], [R, 0.1], [0.79, 0.21], [0.68, 0.26], [0.5, 0.24], [0.48, 0.1]], 44).rotateX(Math.PI / 2);
  const put = (to: Model, z: number, s: number) => {
    to.add(tire, TIRE, [0, 0, z]);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; to.add(box(0.12, 0.07, 0.4, 0.03, 1), TIRE, [Math.cos(a) * R, Math.sin(a) * R, z], [0, 0, a + Math.PI / 2]); }
    to.add(ring(0.62, 0.025, 44), mat('#6a6b7a', { rough: 0.7 }), [0, 0, z + s * 0.25]);
    to.add(rod(0.5, 0.36, 'z', 36), CHROME, [0, 0, z]);
    to.add(ring(0.45, 0.05, 36), WHITE, [0, 0, z + s * 0.18]);
    to.add(rod(0.2, 0.18, 'z', 28), RED, [0, 0, z + s * 0.2]);
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i / 5) * Math.PI * 2; to.add(ball(0.06, 12), STEEL, [Math.cos(a) * 0.32, Math.sin(a) * 0.32, z + s * 0.18]); }
  };
  put(m, 0.86, 1);
  // The wheel on the far side: only once it is on a vehicle.
  const far = new Model('far', { whole: true });
  put(far, -0.86, -1);
  const g = m.done();
  g.add(far.done());
  return [g];
}

function lift(): T.Group {
  const m = photo('lift', { yaw: TURN.yaw, pitch: TURN.pitch + CAMERA_TILT, margin: 70 });
  const top = 1.02;
  m.add(box(8.6, 0.3, 2.9, 0.1), YELLOW, [0, top - 0.15, -0.1]);
  for (let x = -4; x <= 4; x += 0.62) m.add(cut(outline([[x - 0.17, 0.1], [x + 0.05, 0.1], [x + 0.17, -0.1], [x - 0.05, -0.1]], 0.02), 1.33, 1.37, 0.01), DARK, [0, top - 0.15, 0]);
  m.add(box(8.2, 0.05, 1.0, 0.02), mat('#8996a6', { rough: 0.6 }), [0, top + 0.005, 0.8]);
  m.add(box(1.3, 1.6, 1.2, 0.12), CHROME, [0, 0, -0.1]);
  for (const y of [0.45, 0.05, -0.35]) m.add(box(1.36, 0.07, 1.26, 0.03), STEEL, [0, y, -0.1]);
  m.add(box(3, 0.32, 2, 0.12), STEEL, [0, -0.86, -0.1]);
  return m.done();
}

function cans(): T.Group[] {
  const how = { yaw: 0, pitch: 0.42, margin: 24, at: [0, -0.1] as [number, number] };
  const body = photo('can-body', how);
  const paint = photo('can-paint', how);
  const R = 0.58;
  body.add(turned([[0, -0.6], [R - 0.05, -0.6], [R, -0.55], [R, 0.48], [R + 0.04, 0.5], [R + 0.04, 0.56], [R - 0.04, 0.56], [R - 0.06, 0.4], [0, 0.4]], 40), CHROME);
  body.add(pipe([[-R - 0.03, 0.42, 0], [-0.45, 0.95, -0.12], [0, 1.12, -0.16], [0.45, 0.95, -0.12], [R + 0.03, 0.42, 0]], 0.035), STEEL);
  for (const s of [-1, 1]) body.add(ball(0.08, 14), STEEL, [s * (R + 0.02), 0.42, 0]);
  const p = mat('#ffffff', { rough: 0.22, coat: 1, glow: 0.14, glowColor: '#9cc8ff' });
  // The paint itself, a fat drip over the rim, and a label in its color.
  paint.add(turned([[R - 0.04, 0.46], [R - 0.1, 0.49], [0, 0.49]], 40), p);
  for (const [a, len, r] of [[-0.8, 0.22, 0.085], [-0.5, 0.52, 0.1], [0.05, 0.2, 0.09], [0.6, 0.36, 0.085]]) {
    const x = Math.sin(a) * (R + 0.02);
    const z = Math.cos(a) * (R + 0.02);
    paint.add(bare(new T.CapsuleGeometry(r, len, 6, 14)), p, [x, 0.5 - len / 2, z]);
    paint.add(ball(r * 1.15, 16), p, [x, 0.52, z - 0.03]);
  }
  paint.add(turned([[R - 0.02, -0.42], [R + 0.02, -0.4], [R + 0.02, -0.1], [R - 0.02, -0.08]], 40), p);
  return [body.done(), paint.done()];
}
const bare = (g: T.BufferGeometry) => (g.deleteAttribute('uv'), g);

function bins(): T.Group[] {
  const blue = mat('#5b9fe0', { rough: 0.42, coat: 0.4 });
  const deep = mat('#3a78bd', { rough: 0.6 });
  const back = photo('bin-back', { yaw: 0, pitch: 0.2, margin: 16 });
  back.add(box(2.44, 1.5, 0.14, 0.07), blue, [0, 0.02, -0.5]);
  back.add(box(2.1, 1.2, 0.1, 0.05), deep, [0, 0, -0.41]);
  for (const s of [-1, 1]) back.add(box(0.14, 1.42, 1, 0.07), blue, [s * 1.15, -0.04, -0.05]);
  back.add(box(2.3, 0.14, 1, 0.06), deep, [0, -0.7, -0.05]);
  const front = photo('bin-front', { yaw: 0, pitch: 0.2, margin: 16 });
  const light = mat('#86bdf2', { rough: 0.38, coat: 0.6 });
  front.add(box(2.48, 1.14, 0.2, 0.1, 5), light);
  front.add(box(2.02, 0.7, 0.1, 0.05, 4), mat('#9dcdfa', { rough: 0.38, coat: 0.6 }), [0, -0.02, 0.09]);
  for (const x of [-1.12, 1.12]) for (const y of [-0.42, 0.42]) front.add(ball(0.055, 12), CHROME, [x, y, 0.09], [0, 0, 0], [1, 1, 0.6]);
  return [back.done(), front.done()];
}

/** The things to stick on: puffy, like foam stickers. */
function stickers(): T.Group[] {
  const how = { yaw: -0.22, pitch: 0.16, margin: 10 };
  const soft = (color: string) => mat(color, { rough: 0.3, coat: 0.8 });
  const puffy = (s: T.Shape, z = 0.13) => cut(s, -z, z, 0.11, 10, 5);
  const white = soft('#ffffff');
  const out: T.Group[] = [];
  const make = (id: string, fill: (m: Model) => void) => {
    const m = photo(`acc-${id}`, how);
    fill(m);
    out.push(m.done());
  };
  make('star', (m) => m.add(puffy(outline(star(0.6, 0.31), 0.13)), soft('#ffcf30')));
  make('heart', (m) => m.add(puffy(curve([[[60, 108], [30, 84], [10, 66], [10, 42]], [[10, 42], [10, 10], [48, 6], [60, 32]], [[60, 32], [72, 6], [110, 10], [110, 42]], [[110, 42], [110, 66], [90, 84], [60, 108]]])), soft('#ff5fa2')));
  make('flame', (m) => {
    m.add(puffy(curve([[[60, 110], [20, 110], [8, 84], [20, 58]], [[20, 58], [26, 66], [34, 66], [38, 60]], [[38, 60], [34, 36], [48, 18], [66, 8]], [[66, 8], [62, 34], [86, 40], [98, 62]], [[98, 62], [110, 88], [96, 110], [60, 110]]])), soft('#ff7a2e'));
    m.add(puffy(curve([[[60, 106], [38, 106], [34, 86], [46, 72]], [[46, 72], [52, 64], [56, 56], [62, 48]], [[62, 48], [66, 64], [84, 72], [84, 88]], [[84, 88], [84, 100], [74, 106], [60, 106]]]), 0.12), soft('#ffd23c'), [0, 0, 0.09]);
  });
  make('bolt', (m) => m.add(puffy(outline(pic([[74, 6], [24, 66], [52, 68], [40, 114], [98, 48], [66, 46], [86, 6]]), 0.08)), soft('#ffdf33')));
  make('smiley', (m) => {
    m.add(ball(0.52, 36), soft('#ffcf30'), [0, 0, 0], [0, 0, 0], [1, 1, 0.42]);
    for (const s of [-1, 1]) m.add(ball(0.075, 16), DARK, [s * 0.17, 0.11, 0.2], [0, 0, 0], [0.85, 1.25, 0.6]);
    m.add(pipe([[-0.25, -0.09, 0.19], [-0.14, -0.21, 0.2], [0, -0.25, 0.2], [0.14, -0.21, 0.2], [0.25, -0.09, 0.19]], 0.035, 24), DARK);
  });
  make('flag', (m) => {
    m.add(rod(0.05, 1.1, 'y', 16), CHROME, [-0.38, 0, 0]);
    m.add(ball(0.08, 16), soft('#ffcf30'), [-0.38, 0.55, 0]);
    m.add(box(0.8, 0.58, 0.1, 0.05), white, [0.06, 0.21, 0]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2 === 0) m.add(box(0.185, 0.175, 0.04, 0.015, 2), DARK, [-0.225 + c * 0.19, 0.39 - r * 0.18, 0.05]);
  });
  make('horn', (m) => {
    m.add(turned([[0.1, -0.34], [0.12, 0], [0.18, 0.2], [0.34, 0.4], [0.46, 0.5], [0.44, 0.54], [0.3, 0.42], [0, 0.3]], 32), soft('#ffbf2e'), [0.02, 0, 0], [0, 0, -Math.PI / 2]);
    m.add(ball(0.2, 24), soft('#ff5a4d'), [-0.4, 0, 0]);
  });
  make('light', (m) => {
    m.add(rod(0.48, 0.24, 'z', 36), CHROME);
    m.add(ring(0.44, 0.05, 36), CHROME, [0, 0, 0.12]);
    m.add(ball(0.37, 30), mat('#fff0a0', { glow: 0.45, rough: 0.12, coat: 1 }), [0, 0, 0.1], [0, 0, 0], [1, 1, 0.45]);
  });
  return out;
}

function roadside(): T.Group[] {
  const tree = photo('tree', { at: [0, -1.45], yaw: 0, pitch: 0.16 });
  const leaf = mat('#66c24a', { rough: 0.75 });
  const leaf2 = mat('#7ad15b', { rough: 0.75 });
  tree.add(turned([[0.26, 0], [0.19, 0.15], [0.15, 0.6], [0.17, 1.3], [0, 1.4]], 20), mat('#a8713f', { rough: 0.8 }));
  const puffs: Array<[number, number, number, number]> = [[0, 1.75, 0, 0.8], [-0.5, 1.5, 0.1, 0.52], [0.52, 1.55, 0.05, 0.55], [0.08, 2.3, -0.05, 0.6], [-0.35, 2.05, 0.15, 0.5], [0.42, 2.05, 0.1, 0.48]];
  puffs.forEach(([x, y, z, r], i) => tree.add(ball(r, 30), i % 2 ? leaf2 : leaf, [x, y, z]));
  for (const [x, y, z] of [[0.3, 1.6, 0.78], [-0.42, 1.75, 0.62], [0.12, 2.25, 0.55]]) tree.add(ball(0.12, 18), RED, [x, y, z]);

  const house = photo('house', { at: [0, -1.24], yaw: -0.4, pitch: 0.18, margin: 50 });
  const wall = mat('#fff0d4', { rough: 0.7 });
  house.add(box(1.7, 1.35, 1.4, 0.06), wall, [0, 0.67, 0]);
  house.add(cut(outline([[-0.84, 1.3], [0.84, 1.3], [0, 2.15]], 0.05), -0.68, 0.68, 0.03), wall);
  const slope = Math.atan2(0.88, 0.98);
  for (const s of [-1, 1]) house.add(box(1.42, 0.14, 1.75, 0.06), RED, [s * 0.5, 1.76, 0], [0, 0, -s * slope]);
  house.add(box(0.3, 0.6, 0.3, 0.04), mat('#d9876a', { rough: 0.7 }), [0.5, 2.05, -0.2]);
  house.add(box(0.44, 0.78, 0.1, 0.05), mat('#4fb0f0', { rough: 0.4, coat: 0.5 }), [0, 0.39, 0.7]);
  house.add(ball(0.04, 12), YELLOW, [0.13, 0.4, 0.77]);
  const pane = mat('#a8e0ff', { rough: 0.1, coat: 1 });
  for (const x of [-0.55, 0.55]) {
    house.add(box(0.4, 0.4, 0.1, 0.04), WHITE, [x, 0.8, 0.69]);
    house.add(box(0.29, 0.29, 0.06, 0.02), pane, [x, 0.8, 0.73]);
  }
  house.add(rod(0.15, 0.08, 'z', 24), WHITE, [0, 1.55, 0.68]);
  house.add(rod(0.1, 0.1, 'z', 24), pane, [0, 1.55, 0.7]);
  return [tree.done(), house.done()];
}

function campfire(): T.Group[] {
  const logs = photo('fire-logs', { at: [0, -0.3], yaw: 0.1, pitch: 0.42, margin: 40 });
  const stone = [mat('#b4bdc8', { rough: 0.85 }), mat('#9ca7b4', { rough: 0.85 })];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    logs.add(ball(0.2, 14), stone[i % 2], [Math.cos(a) * 1.02, 0.08, Math.sin(a) * 0.78], [0, a, 0], [1.1, 0.75 + (i % 3) * 0.1, 0.9]);
  }
  logs.add(rod(0.85, 0.06, 'y', 30), mat('#7a5a44', { rough: 0.95 }), [0, 0.02, 0], [0, 0, 0], [1, 1, 0.75]);
  const bark = mat('#a06a3c', { rough: 0.85 });
  const ends = mat('#e8bf8a', { rough: 0.8 });
  for (const [turn, tilt, z, y] of [[0.35, 0.16, 0.1, 0.22], [-0.4, -0.18, 0.12, 0.38], [1.2, 0, -0.1, 0.25]]) {
    const q = new T.Euler(0, turn, tilt);
    logs.add(rod(0.15, 1.5, 'x', 20), bark, [0, y, z], [q.x, q.y, q.z]);
    for (const s of [-1, 1]) {
      const p = new T.Vector3(s * 0.755, 0, 0).applyEuler(q);
      logs.add(rod(0.115, 0.03, 'x', 20), ends, [p.x, y + p.y, z + p.z], [q.x, q.y, q.z]);
    }
  }
  const flame = photo('flame', { yaw: 0, pitch: 0.1, margin: 20 });
  const fire = (color: string, glow: number) => mat(color, { glow, rough: 0.5 });
  // Teardrops with bent tips: orange behind, yellow in front, nearly white in the middle.
  const drop = (r: number, h: number, bend: number) => {
    const g = turned([[0, 0], [r * 0.55, r * 0.1], [r * 0.9, r * 0.42], [r, r * 0.85], [r * 0.9, h * 0.5], [r * 0.62, h * 0.68], [r * 0.32, h * 0.84], [r * 0.1, h * 0.96], [0, h]].map(([x, y]) => [x, y] as P2), 36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + bend * (p.getY(i) / h) ** 2);
    g.computeVertexNormals();
    return g;
  };
  const orange = fire('#ff7426', 0.55);
  for (const [x, z, r, h, bend] of [[0, 0, 0.58, 1.88, 0.12], [-0.36, 0.05, 0.36, 1.2, -0.14], [0.36, 0.05, 0.38, 1.34, 0.16]]) flame.add(drop(r, h, bend), orange, [x, -0.95, z]);
  for (const [x, r, h, bend] of [[0.02, 0.4, 1.25, 0.1], [-0.22, 0.24, 0.75, -0.08], [0.25, 0.26, 0.85, 0.1]]) flame.add(drop(r, h, bend), fire('#ffb52a', 0.6), [x, -0.94, 0.36]);
  flame.add(drop(0.25, 0.75, 0.05), fire('#fff0a0', 0.7), [0.02, -0.93, 0.6]);
  return [logs.done(), flame.done()];
}

/** A soft dark patch on the ground, so things stand on it instead of floating. */
const patch = (m: Model, w: number, d: number, x = 0) => m.add(rod(1, 0.01, 'y', 40), mat('#28203a', { alpha: 0.2, flat: true, name: 'no-shadow-patch' }), [x, 0.01, 0], [0, 0, 0], [w, 1, d]);

/** What the special moments need: the ramp and toy cars, the finish line and flag, a duck. */
function moments(): T.Group[] {
  // The ramp (its flat picture is 280 x 150, standing on its bottom edge).
  const ramp = photo('ramp', { at: [0, -0.68], yaw: TURN.yaw, pitch: TURN.pitch + CAMERA_TILT, margin: 80 });
  const plank = mat('#e2a868', { rough: 0.7 });
  const beam = mat('#c17f45', { rough: 0.75 });
  patch(ramp, 1.6, 1.25);
  ramp.add(cut(outline([[-1.32, 0], [1.3, 1.24], [1.3, 0]], 0.03), -0.85, 0.85, 0.04), plank);
  for (const x of [-0.55, 0.05, 0.65]) { const h = (x + 1.32) * 0.473; ramp.add(box(0.12, h, 1.78, 0.03), beam, [x, h / 2, 0]); }
  ramp.add(box(0.14, 1.3, 1.8, 0.03), beam, [1.27, 0.65, 0]);
  const slope = Math.atan2(1.24, 2.62);
  ramp.add(box(2.98, 0.12, 2, 0.05), mat('#8d9aab', { rough: 0.5, metal: 0.15 }), [-0.02, 0.68, 0], [0, 0, slope]);
  for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) ramp.add(box(0.5, 0.03, 0.1, 0.01, 1), YELLOW, [i * 0.8 * Math.cos(slope) - 0.05, 0.75 + i * 0.8 * Math.sin(slope), s * 0.2], [0, s * 0.7, slope]);

  // Smiling toy cars.
  const car = (name: string, color: string) => {
    const m = photo(`toy-car-${name}`, { at: [0, -0.5], yaw: TURN.yaw, pitch: TURN.pitch + CAMERA_TILT, margin: 40 });
    const body = mat(color, { rough: 0.32, coat: 0.8 });
    patch(m, 0.8, 0.5);
    m.add(cut(outline([[-0.7, 0.18], [-0.7, 0.56], [-0.42, 0.66], [0.46, 0.66], [0.7, 0.52], [0.7, 0.18]], 0.14), -0.42, 0.42, 0.11, 8, 4), body);
    m.add(cut(outline([[-0.42, 0.6], [-0.26, 1.0], [0.24, 1.0], [0.46, 0.6]], 0.16), -0.36, 0.36, 0.12, 8, 4), body);
    m.add(cut(outline([[-0.3, 0.65], [-0.2, 0.91], [0.18, 0.91], [0.33, 0.65]], 0.08), 0.34, 0.385, 0.01), mat('#c9ecff', { rough: 0.15, coat: 1 }));
    for (const x of [-0.09, 0.12]) m.add(ball(0.055, 14), DARK, [x, 0.77, 0.38], [0, 0, 0], [0.85, 1.25, 0.6]);
    m.add(pipe([[-0.1, 0.49, 0.425], [-0.04, 0.42, 0.43], [0.03, 0.4, 0.43], [0.1, 0.42, 0.43], [0.16, 0.49, 0.425]], 0.024, 20), DARK);
    for (const x of [-0.4, 0.4]) for (const s of [-1, 1]) {
      m.add(rod(0.2, 0.2, 'z', 26), TIRE, [x, 0.2, s * 0.38]);
      m.add(rod(0.1, 0.22, 'z', 20), CHROME, [x, 0.2, s * 0.39]);
    }
    for (const z of [-0.27, 0.27]) m.add(ball(0.08, 14), mat('#fff0a8', { glow: 0.5, rough: 0.2 }), [0.69, 0.45, z], [0, 0, 0], [0.5, 1, 1]);
    return m.done();
  };

  // The finish line, lying on the road (seen like the road itself).
  const line = photo('finish-line', { yaw: 0, pitch: PLACE.pitch, margin: 20, distance: PLACE.distance });
  const long = 2.3 / Math.sin(PLACE.pitch);
  line.add(box(0.8, 0.03, long, 0.01, 1), WHITE);
  for (let r = 0; r < 8; r++) line.add(box(0.36, 0.03, long / 8 - 0.02, 0.005, 1), DARK, [r % 2 ? 0.19 : -0.19, 0.012, ((r - 3.5) * long) / 8]);

  // The flag, waving (200 x 320, its pole at the left).
  const flag = photo('finish-flag', { at: [0, -1.6], yaw: -0.2, pitch: 0.12, margin: 40 });
  const pole = -0.77;
  flag.add(rod(0.07, 3.0, 'y', 18), CHROME, [pole, 1.5, 0]);
  flag.add(ball(0.13, 20), YELLOW, [pole, 3.05, 0]);
  const wave = (x: number) => Math.sin(x * 4.2) * 0.13 * Math.min(1, x * 2);
  const cloth = [mat('#ffffff', { rough: 0.8, both: true, glow: 0.1, glowColor: '#9cc8ff' }), mat('#454653', { rough: 0.8, both: true })];
  const [cw, ch] = [0.3, 0.27];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const g = new T.PlaneGeometry(cw, ch, 6, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, wave(p.getX(i) + (c + 0.5) * cw));
    g.computeVertexNormals();
    flag.add(bare(g), cloth[(r + c) % 2], [pole + 0.05 + (c + 0.5) * cw, 2.88 - (r + 0.5) * ch, 0]);
  }

  // A duck, looking left (her ducklings are the same one, smaller).
  const duck = photo('duck', { at: [0, -0.7], yaw: 0.5, pitch: 0.2, margin: 40 });
  const yellow = mat('#ffd84d', { rough: 0.55 });
  const wing = mat('#f7c22f', { rough: 0.55 });
  const orange = mat('#ff9a3d', { rough: 0.45, coat: 0.3 });
  patch(duck, 0.62, 0.42);
  duck.add(ball(0.58, 36), yellow, [0.05, 0.48, 0], [0, 0, 0], [1.05, 0.72, 0.82]);
  duck.add(ball(0.24, 24), yellow, [0.56, 0.68, 0], [0, 0, 0.7], [1.3, 0.7, 0.8]);
  duck.add(ball(0.35, 34), yellow, [-0.24, 1.0, 0]);
  duck.add(ball(0.09, 14), yellow, [-0.2, 1.36, 0], [0, 0, -0.5], [0.6, 1.2, 0.6]);
  duck.add(ball(0.17, 22), orange, [-0.6, 0.95, 0], [0, 0, 0.12], [1.15, 0.42, 0.95]);
  for (const s of [-1, 1]) {
    duck.add(ball(0.3, 24), wing, [0.16, 0.55, s * 0.43], [s * 0.2, 0, 0.25], [1.15, 0.65, 0.35]);
    duck.add(ball(0.06, 16), DARK, [-0.45, 1.09, s * 0.23]);
    duck.add(ball(0.022, 10), mat('#ffffff', { flat: true }), [-0.49, 1.12, s * 0.25 + 0.02]);
    duck.add(rod(0.035, 0.16, 'y', 10), orange, [0, 0.08, s * 0.18]);
    duck.add(ball(0.12, 16), orange, [-0.06, 0.03, s * 0.18], [0, 0, 0], [1.2, 0.3, 0.9]);
  }

  return [ramp.done(), car('red', '#ff6b5a'), car('blue', '#4da3ff'), car('yellow', '#ffd23c'), line.done(), flag.done(), duck.done()];
}

/** The monster truck's giant wheel: deep, chunky and wide apart. */
function bigWheel(): T.Group[] {
  const R = 1.27;
  // (Plain boxes: there are many, and they're dark.)
  const knob = bare(new T.BoxGeometry(0.24, 0.22, 0.38));
  const tire = turned([[0.62, -0.4], [0.9, -0.43], [1.14, -0.38], [R, -0.22], [R, 0.22], [1.14, 0.38], [0.9, 0.43], [0.62, 0.4], [0.58, 0.2]], 48).rotateX(Math.PI / 2);
  const put = (to: Model, z: number, s: number) => {
    to.add(tire, TIRE, [0, 0, z]);
    for (let i = 0; i < 14; i++) for (const side of [-1, 1]) {
      const a = ((i + (side > 0 ? 0.5 : 0)) / 14) * Math.PI * 2;
      to.add(knob, TIRE, [Math.cos(a) * R, Math.sin(a) * R, z + side * 0.2], [0, 0, a + Math.PI / 2]);
    }
    to.add(ring(0.96, 0.03, 48), mat('#6a6b7a', { rough: 0.7 }), [0, 0, z + s * 0.42]);
    to.add(rod(0.64, 0.6, 'z', 40), CHROME, [0, 0, z]);
    to.add(ring(0.58, 0.07, 40), WHITE, [0, 0, z + s * 0.31]);
    to.add(rod(0.26, 0.24, 'z', 30), RED, [0, 0, z + s * 0.34]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; to.add(ball(0.075, 12), STEEL, [Math.cos(a) * 0.42, Math.sin(a) * 0.42, z + s * 0.3]); }
  };
  const m = new Model('garage.wheel-big');
  put(m, 1.12, 1);
  const far = new Model('far', { whole: true });
  put(far, -1.12, -1);
  const g = m.done();
  g.add(far.done());
  return [g];
}

// --- the two places --------------------------------------------------------------------------------

/**
 * A place is a floor (y = 0) and a back wall (z = 0) seen a little from above. `wall` and
 * `floor` turn a spot in the old 2000 x 1400 picture into a spot on them.
 */
const PLACE = { pitch: 0.38, distance: 60 };
function place(key: string, lineY: number) {
  const { pitch, distance: D } = PLACE;
  const up = (y: number) => (700 - y) / 100;
  const m = photo(key, { yaw: 0, pitch, margin: 0, distance: D, at: [0, up(lineY)] });
  const [s, c, Yp] = [Math.sin(pitch), Math.cos(pitch), up(lineY)];
  const wall = (x: number, y: number, z = 0): N3 => {
    const q = up(y);
    const h = ((q - Yp) * D) / (c * D + q * s);
    return [((x - 1000) / 100) * ((D - h * s) / D), h, z];
  };
  const floor = (x: number, y: number, h = 0): N3 => {
    const q = up(y);
    const z = ((Yp - q) * D) / (s * D - q * c);
    return [((x - 1000) / 100) * ((D - z * c) / D), h, z];
  };
  return { m, wall, floor };
}

function room(): T.Group {
  const { m, wall, floor } = place('bg-room', 862);
  m.add(sheet(26, 14), mat('#b4d6f7', { rough: 0.9, glow: 0.3, glowColor: '#8fc2f5' }), [0, 7, 0]);
  // Wall boards.
  for (let i = 0; i < 9; i++) m.add(box(26, 0.05, 0.05, 0.02, 1), mat('#d6eafd', { rough: 0.9, glow: 0.3, glowColor: '#a9d2fa' }), [0, 1.05 + i * 1.05, 0]);
  m.add(box(26, 0.42, 0.16, 0.06), mat('#7fa9d6', { rough: 0.6 }), [0, 0.21, 0.06]);
  m.add(sheet(30, 24), mat('#97a9bd', { rough: 0.6 }), [0, 0, 11.9], [-Math.PI / 2, 0, 0]);
  // The yellow and dark line on the floor.
  const line = floor(1000, 1058)[2];
  for (let x = -13; x < 13; x += 1.1) {
    m.add(box(0.55, 0.02, 0.42, 0.01, 1), mat('#f8cf4a', { rough: 0.7 }), [x, 0.01, line]);
    m.add(box(0.55, 0.02, 0.42, 0.01, 1), mat('#5d5e69', { rough: 0.7 }), [x + 0.55, 0.01, line]);
  }

  // The tool board.
  const wood = mat('#e9c594', { rough: 0.75 });
  const a = wall(300, 180);
  const b = wall(1020, 580);
  const mid = (z: number): N3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z];
  m.add(box(b[0] - a[0] + 0.2, a[1] - b[1] + 0.2, 0.16, 0.08), mat('#c98f55', { rough: 0.7 }), mid(0.08));
  m.add(box(b[0] - a[0] - 0.14, a[1] - b[1] - 0.14, 0.12, 0.04), wood, mid(0.14));
  for (let x = 350; x < 1000; x += 65) for (let y = 230; y < 560; y += 65) { const p = wall(x, y); m.add(rod(0.05, 0.02, 'z', 10), mat('#b98a58', { rough: 0.9 }), [p[0], p[1], 0.2]); }
  const steel = mat('#8b99ab', { rough: 0.3, metal: 0.35 });
  const wrench = (x: number, y: number, turn: number) => {
    const p = wall(x, y);
    const s = new T.Shape();
    s.moveTo(-0.11, -0.95); s.quadraticCurveTo(0, -1.08, 0.11, -0.95); s.lineTo(0.11, 0.2);
    s.bezierCurveTo(0.42, 0.28, 0.4, 0.62, 0.22, 0.75); s.lineTo(0.12, 0.42); s.lineTo(-0.12, 0.42); s.lineTo(-0.22, 0.75);
    s.bezierCurveTo(-0.4, 0.62, -0.42, 0.28, -0.11, 0.2);
    m.add(cut(s, 0.24, 0.42, 0.06), steel, [p[0], p[1], 0], [0, 0, turn]);
  };
  wrench(430, 370, 0.35);
  wrench(560, 370, -0.1);
  const hammer = wall(700, 370);
  m.add(rod(0.09, 1.7, 'y', 16), mat('#b9783f', { rough: 0.7 }), [hammer[0], hammer[1] - 0.15, 0.36]);
  m.add(box(0.95, 0.38, 0.34, 0.12), RED, [hammer[0], hammer[1] + 0.75, 0.38]);
  const driver = wall(830, 370);
  m.add(rod(0.05, 1, 'y', 12), steel, [driver[0], driver[1] + 0.4, 0.34]);
  m.add(rod(0.17, 0.75, 'y', 20, 0.14), YELLOW, [driver[0], driver[1] - 0.45, 0.38]);
  const saw = wall(935, 380);
  m.add(cut(outline([[-0.16, 0.95], [0.16, 0.95], [0.26, -0.5], [-0.26, -0.5]], 0.05), 0.26, 0.32, 0.02), steel, [saw[0], saw[1] + 0.05, 0]);
  m.add(ring(0.24, 0.09, 26), mat('#4da3ff', { rough: 0.4, coat: 0.5 }), [saw[0], saw[1] - 0.72, 0.34]);

  // The window, with a cloud outside.
  const w0 = wall(1300, 150);
  const w1 = wall(1780, 570);
  const W = w1[0] - w0[0];
  const H = w0[1] - w1[1];
  const c: N3 = [(w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2, 0];
  m.add(box(W - 0.3, H - 0.3, 0.06, 0.01), mat('#9fdcff', { flat: true }), [c[0], c[1], 0.04]);
  for (const [x, y, r] of [[-0.75, 0.05, 0.3], [-0.35, 0.2, 0.42], [0.12, 0.08, 0.32]]) m.add(ball(r, 22), mat('#ffffff', { flat: true }), [c[0] + x - 0.4, c[1] + y - 0.3, 0.1], [0, 0, 0], [1, 1, 0.12]);
  for (const s of [-1, 1]) {
    m.add(box(0.3, H, 0.34, 0.1), WHITE, [c[0] + s * (W / 2 - 0.1), c[1], 0.14]);
    m.add(box(W + 0.1, 0.3, 0.34, 0.1), WHITE, [c[0], c[1] + s * (H / 2 - 0.1), 0.14]);
  }
  m.add(box(0.12, H - 0.2, 0.16, 0.04), WHITE, [c[0], c[1], 0.12]);
  m.add(box(W + 0.5, 0.16, 0.6, 0.07), WHITE, [c[0], c[1] - H / 2 - 0.02, 0.28]);
  // A flower on the window sill.
  m.add(rod(0.2, 0.36, 'y', 20, 0.26), mat('#ff8f5a', { rough: 0.6 }), [c[0] + 1.35, c[1] - H / 2 + 0.25, 0.34]);
  m.add(rod(0.03, 0.5, 'y', 8), mat('#5cb648', { rough: 0.8 }), [c[0] + 1.35, c[1] - H / 2 + 0.62, 0.34]);
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; m.add(ball(0.12, 14), mat('#ff8fc8', { rough: 0.6 }), [c[0] + 1.35 + Math.cos(t) * 0.17, c[1] - H / 2 + 0.95 + Math.sin(t) * 0.17, 0.36], [0, 0, 0], [1, 1, 0.6]); }
  m.add(ball(0.11, 14), YELLOW, [c[0] + 1.35, c[1] - H / 2 + 0.95, 0.43]);

  // Party flags on a string (the picture is mirrored at the sides on phones, so its ends match).
  const string = (x: number) => 74 + 46 * Math.sin((x / 2000) * Math.PI * 2 + 0.3) * 0.5 + 24;
  m.add(pipe(Array.from({ length: 21 }, (_, i) => { const x = i * 110 - 100; const p = wall(x, string(x)); return [p[0], p[1], 0.32] as N3; }), 0.03, 80), mat('#8a5a3a', { rough: 0.8 }));
  const colors = ['#ff6b5a', '#ffd84d', '#4da3ff', '#6cd35a'];
  for (let i = 0; i < 10; i++) {
    const x = 110 + i * 200;
    const p = wall(x, string(x));
    m.add(cut(outline([[-0.42, 0.02], [0.42, 0.02], [0, -0.78]], 0.06), -0.04, 0.04, 0.035), mat(colors[i % 4], { rough: 0.55 }), [p[0], p[1], 0.34], [0.05, i % 2 ? 0.12 : -0.12, i % 2 ? 0.05 : -0.05]);
  }

  // A stack of tires and a red tool chest on wheels, by the wall.
  const tire = turned([[0.42, -0.2], [0.75, -0.24], [0.95, -0.18], [1.02, 0], [0.95, 0.18], [0.75, 0.24], [0.42, 0.2], [0.38, 0]], 44);
  const t = floor(150, 905);
  for (let i = 0; i < 3; i++) m.add(tire, TIRE, [t[0] + [0, 0.07, -0.05][i], 0.24 + i * 0.47, t[2]]);
  const k = floor(1860, 905);
  m.add(box(1.7, 1.7, 1, 0.12), RED, [k[0], 1.1, k[2]]);
  for (let i = 0; i < 3; i++) {
    m.add(box(1.46, 0.44, 0.08, 0.05), mat('#ff7a6b', { rough: 0.35, coat: 0.6 }), [k[0], 0.62 + i * 0.5, k[2] + 0.5]);
    m.add(rod(0.045, 0.7, 'x', 12), CHROME, [k[0], 0.68 + i * 0.5, k[2] + 0.6]);
  }
  for (const s of [-1, 1]) m.add(rod(0.16, 0.14, 'x', 20), DARK, [k[0] + s * 0.6, 0.16, k[2] + 0.35]);
  return m.done();
}

function road(): T.Group {
  const { m, floor } = place('bg-road', 860);
  m.add(fading(60, 16, '#4fb4f2', '#dff5ff'), mat('#ffffff', { flat: true, fade: true }), [0, 5, -14]);
  const cloud = mat('#ffffff', { rough: 0.95, glow: 0.4, glowColor: '#bfe0ff', name: 'no-shadow-cloud' });
  for (const [x, y, s] of [[-5.6, 5, 1], [3.6, 5.9, 0.8], [7.6, 3.9, 0.6]]) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45], [0, -0.1, 0.6]]) m.add(ball(r * s, 26), cloud, [x + dx * s, y + dy * s, -6], [0, 0, 0], [1, 0.85, 0.7]);
  // Hills, then the grass, the road and the grass in front.
  const far = mat('#64ab55', { rough: 0.95, name: 'no-shadow-far' });
  const near = mat('#79b85c', { rough: 0.95, name: 'no-shadow-near' });
  for (const [x, top, wide] of [[4, 1.5, 8], [-11, 1.3, 7]]) m.add(ball(1, 60), far, [x, -2, -7], [0, 0, 0], [wide, 2 + top, 2.5]);
  for (const [x, top, wide] of [[-5, 0.9, 8], [10, 1.1, 7], [2.5, 0.35, 7]]) m.add(ball(1, 60), near, [x, -2, -4.2], [0, 0, 0], [wide, 2 + top, 2.5]);
  const grass = mat('#5b9c48', { rough: 0.95 });
  m.add(sheet(60, 30), grass, [0, -0.02, 10.6], [-Math.PI / 2, 0, 0]);
  const z0 = floor(1000, 884)[2];
  const z1 = floor(1000, 1106)[2];
  m.add(sheet(40, z1 - z0), mat('#8590a0', { rough: 0.9 }), [0, 0, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]);
  for (const z of [z0, z1]) m.add(box(40, 0.16, 0.3, 0.07), mat('#e9edf2', { rough: 0.7 }), [0, 0.04, z]);
  return m.done();
}

export function garage(): T.Group[] {
  return [...wheel(), ...bigWheel(), lift(), ...cans(), ...bins(), ...stickers(), ...roadside(), ...campfire(), ...moments(), room(), road()];
}
