/** THE FARMYARD (picture group "farm"): the yard with its barn, hay, the harvest basket, a heart; and the foods ("feed"). */
import * as T from 'three';
import { animals } from './animals.ts';
import { outdoors, soft } from './construction.ts';
import { RED, STEEL } from './look.ts';
import { bare, bins, curve, photosOf, place } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('farm');
const feedPhoto = photosOf('feed');
export const STRAW = mat('#efc552', { rough: 0.85 });
export const STRAW_DARK = mat('#d9a636', { rough: 0.9 });
export const STRAW_LIGHT = mat('#ffe08a', { rough: 0.85 });
export const GREEN = mat('#62bf4c', { rough: 0.65 });
export const LEAF = mat('#4fa540', { rough: 0.65 });
const WICKER = mat('#d99c5c', { rough: 0.75 });
const WICKER_DARK = mat('#b57a40', { rough: 0.8 });

/** Always the same "random" numbers (0 to 1), so a model comes out the same every time. */
export const chance = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** A blade of straw: a tiny plain bar (there are hundreds). */
export const blade = (long: number, wide = 0.03) => bare(new T.BoxGeometry(long, wide, wide * 0.7));
/** A tuft of grass. */
export function tuft(m: Model, at: N3, size = 1, n = 5): void {
  for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; m.add(rod(0.035 * size, (0.3 - Math.abs(k) * 0.04) * size, 'y', 6, 0.007), GREEN, [at[0] + k * 0.07 * size, at[1] + 0.12 * size, at[2]], [0, 0, -k * 0.22]); }
}
/** One leaf from `at`, pointing `turn` (0 = up, + = to the right), tipped toward us by `lean`. */
export function leaf(m: Model, at: N3, turn: number, long: number, wide: number, lean = 0.2, look: T.Material = GREEN): void {
  const e = new T.Euler(lean, 0, -turn, 'ZXY');
  const put = (g: T.BufferGeometry, l: T.Material, p: N3, s: N3 | number) => {
    const v = new T.Vector3(...p).applyEuler(e);
    const r = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(e));
    m.add(g, l, [at[0] + v.x, at[1] + v.y, at[2] + v.z], [r.x, r.y, r.z], s);
  };
  put(ball(1, 16), look, [0, long * 0.52, 0], [wide / 2, long * 0.5, 0.045]);
  put(rod(0.02, long * 0.85, 'y', 6, 0.008), LEAF, [0, long * 0.45, 0.04], 1);
}

/** A hay bale around its own middle. It lies about as a photo, and rides on the trailer as a real one. */
function bale(): T.Group {
  const m = new Model('farm.haybale', { photo: { yaw: -0.16, pitch: 0.2, margin: 40, distance: 26, at: [0, 0] } });
  const [W, H, D] = [2.92, 1.4, 1.3];
  m.add(box(W, H, D, 0.24, 3), STRAW);
  const r = chance(5);
  const bit = blade(0.34, 0.035);
  for (let i = 0; i < 74; i++) m.add(bit, [STRAW_DARK, STRAW_LIGHT, STRAW_LIGHT][i % 3], [(r() - 0.5) * (W - 0.6), (r() - 0.5) * (H - 0.35), D / 2 + 0.005], [0, (r() - 0.5) * 0.35, (r() - 0.5) * 1.1]);
  for (let i = 0; i < 30; i++) m.add(bit, [STRAW_DARK, STRAW_LIGHT][i % 2], [(r() - 0.5) * (W - 0.6), H / 2 + 0.005, (r() - 0.5) * (D - 0.4)], [0, (r() - 0.5) * 1.4, 0]);
  for (let i = 0; i < 16; i++) m.add(bit, [STRAW_DARK, STRAW_LIGHT][i % 2], [W / 2 + 0.005, (r() - 0.5) * (H - 0.5), (r() - 0.5) * (D - 0.5)], [r() * 3, Math.PI / 2, 0]);
  for (const x of [-0.7, 0.7]) m.add(box(0.1, H + 0.06, D + 0.06, 0.05, 2), soft('#e2453c'), [x, 0, 0]);
  return m.done();
}

/** The same bale, much simpler: the ones that ride on the trailer (five at once). */
function ridingBale(): T.Group {
  const m = new Model('farm.haybale-riding');
  m.add(box(2.92, 1.4, 1.3, 0.24, 1), STRAW);
  const r = chance(5);
  const bit = blade(0.38, 0.04);
  const light = mat('#ffe08a', { rough: 0.85, name: 'no-shadow-straw' });
  for (let i = 0; i < 34; i++) m.add(bit, light, i % 4 ? [(r() - 0.5) * 2.3, (r() - 0.5) * 1.05, 0.655] : [(r() - 0.5) * 2.3, 0.705, (r() - 0.5) * 0.9], [0, 0, (r() - 0.5) * 1.1]);
  for (const x of [-0.7, 0.7]) m.add(box(0.1, 1.46, 1.36, 0.05, 1), mat('#e2453c', { rough: 0.4, name: 'no-shadow-strap' }), [x, 0, 0]);
  return m.done();
}

/** The harvest basket: woven rows between posts; the back half with the handle, then the front half. */
function basket(): T.Group[] {
  const how = (up: number) => ({ yaw: 0, pitch: 0.34, margin: 40, at: [0, up] as [number, number] });
  const back = photo('basket-back', how(0.15));
  const front = photo('basket-front', how(0.45));
  const deep = 0.92;
  const R = (y: number) => 1.6 + y * 0.24;
  const weave = (m: Model, from: number, to: number, look: T.Material, dark: T.Material) => {
    for (let row = 0; row < 6; row++) {
      const y = -0.14 - row * 0.185;
      m.add(pipe(Array.from({ length: 45 }, (_, i): N3 => { const a = from + ((to - from) * i) / 44; const rr = R(y) + 0.045 * Math.sin(i * 1.571 + row * Math.PI + 0.785); return [Math.cos(a) * rr, y, Math.sin(a) * rr * deep]; }), 0.1, 88), row % 2 ? dark : look);
    }
    for (let i = 0; i <= 11; i++) { const a = from + ((to - from) * i) / 11; m.add(rod(0.05, 1.2, 'y', 8), dark, [Math.cos(a) * 1.5, -0.6, Math.sin(a) * 1.5 * deep]); }
    m.add(pipe(Array.from({ length: 30 }, (_, i): N3 => { const a = from + ((to - from) * i) / 29; return [Math.cos(a) * 1.63, 0, Math.sin(a) * 1.63 * deep]; }), 0.12, 60), look);
  };
  weave(back, Math.PI, 2 * Math.PI, WICKER_DARK, mat('#8f5c2c', { rough: 0.85 }));
  back.add(rod(1.4, 0.05, 'y', 40), mat('#6f4522', { rough: 0.9 }), [0, -0.75, 0], [0, 0, 0], [1, 1, deep]);
  back.add(pipe([[-1.6, 0, 0], [-1.35, 0.72, 0], [-0.7, 1.12, 0], [0, 1.22, 0], [0.7, 1.12, 0], [1.35, 0.72, 0], [1.6, 0, 0]], 0.09, 50), WICKER);
  weave(front, 0, Math.PI, WICKER, WICKER_DARK);
  for (const s of [-1, 1]) front.add(ball(0.17, 16), WICKER_DARK, [s * 1.62, 0.02, 0]);
  return [back.done(), front.done()];
}

function heart(): T.Group {
  const m = photo('heart', { yaw: -0.2, pitch: 0.12, margin: 10 });
  const s = curve([[[40, 66], [4, 40], [6, 22], [6, 22]], [[6, 22], [8, 4], [26, 4], [26, 4]], [[26, 4], [36, 4], [40, 16], [40, 16]], [[40, 16], [44, 4], [54, 4], [54, 4]], [[54, 4], [72, 4], [74, 22], [74, 22]], [[74, 22], [76, 40], [40, 66], [40, 66]]], 80, 72);
  m.add(cut(s, -0.1, 0.1, 0.09, 8, 4), soft('#ff5f86'));
  return m.done();
}

// --- the yard -----------------------------------------------------------------------------------------

function yard(): T.Group {
  const { m, wall, floor } = place('farm.bg-farm', 812);
  outdoors(m);
  // Seen from above, things look shorter: this makes them as tall as in the drawing.
  const tall = wall(1000, 712)[1];
  const white = mat('#ffffff', { rough: 0.6, glow: 0.12, glowColor: '#9cc8ff' });
  const red = mat('#e2513f', { rough: 0.7 });
  const redDark = mat('#c23f30', { rough: 0.75 });

  // The barn: its front wall 0.9 behind the fence.
  const Z = -0.9;
  const bx = wall(560, 812)[0] * 1.015;
  const up = (y: number) => y * tall;
  const at = (x: number, y: number): P2 => [bx + x, up(y)];
  const sides: P2[] = [[-2, 0], [-2, 2.5], [-1.2, 3.6], [1.2, 3.6], [2, 2.5], [2, 0]];
  m.add(cut(outline(sides.map(([x, y]) => at(x, y)), 0.02), Z - 4, Z, 0.02), red);
  for (let x = -1.8; x <= 1.81; x += 0.4) m.add(box(0.36, up(Math.abs(x) > 1.3 ? 2.6 : 3.45), 0.08, 0.03), Math.round(x * 5) % 4 ? red : redDark, [bx + x, up(Math.abs(x) > 1.3 ? 1.3 : 1.73), Z + 0.02]);
  // The roof: thick white edge in front, grey-red shingles behind.
  const roof = (grow: number, thick: number): T.Shape => {
    const top: P2[] = [[-2.24, 2.32], [-1.3, 3.74], [1.3, 3.74], [2.24, 2.32]];
    const low: P2[] = [[2.24 - thick, 2.26], [1.3 - thick * 0.6, 3.74 - thick], [-1.3 + thick * 0.6, 3.74 - thick], [-2.24 + thick, 2.26]];
    return outline([...top.map(([x, y]) => at(x * (1 + grow), y + grow)), ...low.map(([x, y]) => at(x, y))], 0.03);
  };
  m.add(cut(roof(0, 0.17), Z - 4.1, Z + 0.24, 0.04), mat('#8f4a42', { rough: 0.85 }));
  m.add(cut(roof(0.01, 0.17), Z + 0.2, Z + 0.34, 0.03), white);
  // Loft window with hay, and the big doors.
  const frame = (x0: number, y0: number, x1: number, y1: number, w: number, z: number) => {
    for (const [a, b, c, d] of [[x0, y0, x1, y0 + w], [x0, y1 - w, x1, y1], [x0, y0, x0 + w, y1], [x1 - w, y0, x1, y1]]) m.add(box(c - a, up(d - b), 0.12, 0.03), white, [bx + (a + c) / 2, up((b + d) / 2), z]);
  };
  const dark = mat('#4a2c22', { rough: 0.95 });
  m.add(box(0.96, up(0.74), 0.05, 0.02), dark, [bx, up(2.81), Z + 0.08]);
  frame(-0.5, 2.42, 0.5, 3.2, 0.11, Z + 0.14);
  for (const [x, r] of [[-0.24, 0.2], [0.05, 0.23], [0.28, 0.18]]) m.add(ball(r, 16), STRAW, [bx + x, up(2.55), Z + 0.12], [0, 0, 0], [1, 0.8, 0.6]);
  m.add(box(2.2, up(2), 0.06, 0.02), redDark, [bx, up(1), Z + 0.09]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) m.add(box(0.25, up(1.9), 0.05, 0.02), red, [bx + s * (0.14 + i * 0.265), up(1), Z + 0.12]);
    const [w, h] = [1.1, up(2)];
    for (const d of [-1, 1]) m.add(box(Math.hypot(w, h) - 0.12, 0.13, 0.08, 0.03), white, [bx + s * 0.55, h / 2, Z + 0.17 + d * 0.01], [0, 0, d * Math.atan2(h, w)]);
    m.add(ball(0.06, 12), mat('#ffcf3f', { rough: 0.3 }), [bx + s * 0.13, up(0.95), Z + 0.26]);
  }
  frame(-1.12, 0, 0.02, 2.05, 0.12, Z + 0.19);
  frame(-0.02, 0, 1.12, 2.05, 0.12, Z + 0.19);

  // The silo behind it.
  const sx = wall(780, 812)[0] * 1.03;
  const steel = mat('#c3cfde', { rough: 0.5, metal: 0.1 });
  m.add(rod(0.72, up(4.1), 'y', 40), steel, [sx, up(2.05), -2.4]);
  for (let i = 0; i < 9; i++) m.add(ring(0.73, 0.025, 40, 6), STEEL, [sx, up(0.3 + i * 0.46), -2.4], [Math.PI / 2, 0, 0]);
  m.add(turned([[0.8, 0], [0.78, 0.08], [0.62, 0.5], [0.32, 0.82], [0, 0.92]], 40), mat('#93a5bb', { rough: 0.45, metal: 0.15 }), [sx, up(4.08), -2.4]);

  // The apple tree on the right.
  const tx = wall(1660, 790)[0];
  m.add(rod(0.2, 1.7, 'y', 16, 0.14), mat('#a06a3c', { rough: 0.85 }), [tx, 0.8, -1.1]);
  const g = [mat('#58b548', { rough: 0.85 }), mat('#69c456', { rough: 0.85 })];
  [[0, 2.35, 0, 0.8], [-0.62, 2.0, 0.05, 0.55], [0.65, 2.0, 0.05, 0.58], [0.05, 2.9, -0.05, 0.55], [-0.42, 2.6, 0.25, 0.5], [0.45, 2.62, 0.22, 0.52], [0, 1.9, 0.4, 0.5]].forEach(([x, y, z, r], i) => m.add(ball(r, 26), g[i % 2], [tx + x, y, z - 1.1]));
  for (const [x, y, z] of [[-0.5, 2.2, 0.7], [0.35, 2.75, 0.72], [0.62, 2.15, 0.62], [-0.05, 2.0, 0.9], [-0.2, 3.0, 0.5]]) m.add(ball(0.12, 14), RED, [tx + x, y, z - 1.1]);

  // A wheat field on the far hill: a golden patch with rows.
  const hill = { c: [6.4, -2, -4.9], r: [5.6, 2.95, 2.6] };
  m.add(ball(1, 60), mat('#dcbf62', { rough: 0.95, name: 'no-shadow-wheat' }), hill.c as N3, [0, 0, 0], hill.r as N3);
  for (let i = 0; i < 9; i++) {
    const a = -0.5 + i * 0.125;
    m.add(pipe(Array.from({ length: 12 }, (_, k): N3 => { const t = 0.3 + k * 0.09; return [hill.c[0] + hill.r[0] * Math.sin(a) * Math.cos(t), hill.c[1] + hill.r[1] * Math.sin(t), hill.c[2] + hill.r[2] * Math.cos(a) * Math.cos(t)]; }), 0.05, 16), mat('#c2a24a', { rough: 0.95, name: 'no-shadow-row' }));
  }

  // The fence and the grass.
  const wood = [mat('#dba468', { rough: 0.8 }), mat('#cf9658', { rough: 0.8 })];
  for (let i = 0; i < 26; i++) m.add(box(0.22, up(0.92), 0.2, 0.05), wood[i % 2], [-15 + i * 1.2, up(0.46), 0]);
  for (const y of [0.32, 0.7]) m.add(box(31, 0.18, 0.09, 0.04), wood[1], [0, up(y), 0.12]);
  m.add(sheet(60, 30), mat('#74b957', { rough: 0.95 }), [0, 0, 14.9], [-Math.PI / 2, 0, 0]);
  for (let i = -5; i < 6; i++) m.add(sheet(1.5, 14), mat('#80c661', { rough: 0.95, name: 'no-shadow-stripe' }), [i * 3, 0.004, 7.2], [-Math.PI / 2, 0, 0]);
  // The path from the barn doors.
  const path = new T.Shape();
  const edge = (l: Array<[number, number]>): T.Vector2[] => l.map(([x, y]) => { const p = floor(x, y); return new T.Vector2(p[0], -p[2]); });
  path.setFromPoints([...new T.SplineCurve(edge([[468, 822], [462, 900], [470, 1060], [488, 1230], [505, 1420]])).getPoints(24), ...new T.SplineCurve(edge([[905, 1420], [800, 1230], [722, 1060], [672, 900], [652, 822]])).getPoints(24)]);
  m.add(bare(new T.ShapeGeometry(path)), mat('#d9b078', { rough: 0.95, name: 'no-shadow-path' }), [0, 0.008, 0], [-Math.PI / 2, 0, 0]);
  const r = chance(9);
  for (let i = 0; i < 26; i++) { const y = 850 + r() * 520; const k = (y - 812) / 590; const p = floor(480 + r() * (170 + k * 210), y); m.add(ball(0.05 + r() * 0.05, 8), mat(i % 2 ? '#c49a64' : '#ecc995', { rough: 0.95 }), [p[0], 0.02, p[2]], [0, i, 0], [1.3, 0.6, 1]); }
  for (const [x, y] of [[300, 1200], [980, 1290], [1500, 1120], [1750, 1260], [1000, 1330], [1320, 1010], [380, 930], [1580, 940], [1120, 900], [250, 1040], [1880, 1090]]) tuft(m, floor(x, y), 1.1);
  for (const [x, y, c] of [[90, 880, '#ff7aa8'], [190, 910, '#ffffff'], [1790, 890, '#ffd23f'], [1900, 915, '#ff7aa8'], [330, 860, '#ffd23f'], [1700, 1340, '#ffffff'], [130, 1290, '#b48cff']] as const) {
    const p = floor(x, y);
    m.add(rod(0.03, 0.34, 'y', 6), LEAF, [p[0], 0.16, p[2]]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; m.add(ball(0.09, 10), soft(c), [p[0] + Math.cos(a) * 0.11, 0.38 + Math.sin(a) * 0.11, p[2]], [0, 0, 0], [1, 1, 0.55]); }
    m.add(ball(0.07, 12), soft('#ffb02e'), [p[0], 0.38, p[2] + 0.05]);
  }
  return m.done();
}

export function farm(): T.Group[] {
  return [...animals(), bale(), ridingBale(), ...basket(), heart(), yard()];
}

// --- what they eat --------------------------------------------------------------------------------------

export function feed(): T.Group[] {
  const how = { yaw: -0.25, pitch: 0.16, margin: 16 };
  const hay = feedPhoto('food-hay', how);
  const r = chance(3);
  hay.add(ball(1, 26), STRAW, [0, 0, 0], [0, 0, 0], [0.68, 0.46, 0.42]);
  const bit = blade(0.5, 0.045);
  for (let i = 0; i < 120; i++) {
    const [a, b] = [r() * Math.PI * 2, (r() - 0.35) * 2.4];
    hay.add(bit, [STRAW, STRAW_DARK, STRAW_LIGHT][i % 3], [Math.cos(a) * Math.cos(b) * 0.62, Math.sin(b) * 0.43, Math.sin(a) * Math.cos(b) * 0.4], [r() * 0.6, r() * 0.8, (r() - 0.5) * 1.3]);
  }
  for (const x of [-0.27, 0.27]) hay.add(ring(0.47, 0.045, 30), soft('#e2453c'), [x, 0, 0], [0, Math.PI / 2 + x * 0.3, 0], [0.98, 1, 1]);

  const carrot = feedPhoto('food-carrot', how);
  carrot.add(turned([[0, -0.84], [0.04, -0.82], [0.13, -0.4], [0.22, 0.1], [0.27, 0.34], [0.24, 0.43], [0.1, 0.45], [0, 0.44]], 30), soft('#ff8a2b'));
  for (const [y, a] of [[0.18, 0.3], [0.02, -0.5], [-0.18, 0.4], [-0.38, -0.2]]) { const w = 0.225 + (y - 0.1) * 0.19; carrot.add(pipe([-0.45, 0, 0.45].map((d): N3 => [Math.sin(a + d) * w, y + d * 0.02, Math.cos(a + d) * w]), 0.018, 10), mat('#d96a18', { rough: 0.6 })); }
  for (const [a, l, z] of [[-0.55, 0.4, 0], [-0.2, 0.5, 0.05], [0.15, 0.48, -0.04], [0.5, 0.42, 0.02]]) leaf(carrot, [a * 0.1, 0.42, z], a, l, 0.17, z * 4);

  const corn = feedPhoto('food-corn', how);
  const cob = (y: number) => 0.27 * Math.sqrt(Math.max(0, 1 - Math.abs((y + 0.02) / 0.8) ** 2.6));
  corn.add(turned(Array.from({ length: 13 }, (_, i): P2 => { const y = -0.8 + (i / 12) * 1.56; return [cob(y) * 0.93, y]; }), 26), mat('#f0b429', { rough: 0.5 }));
  const kernel = ball(0.066, 8);
  for (let row = 0; row < 14; row++) for (let i = 0; i < 12; i++) { const y = -0.68 + row * 0.106; const a = (i / 12) * Math.PI * 2; corn.add(kernel, soft('#ffd23f'), [Math.cos(a) * cob(y), y, Math.sin(a) * cob(y)], [0, -a, 0], [0.8, 0.85, 1.05]); }
  for (const [x, turn, z] of [[-0.12, -0.34, 0.12], [0.12, 0.34, 0.12], [0, 0, -0.2], [0.02, 0.06, 0.24]]) leaf(corn, [x, -0.84, z], turn, z === 0.24 ? 0.62 : 1.02, 0.36, 0.04, mat('#79c94f', { rough: 0.6 }));

  const apple = feedPhoto('food-apple', how);
  apple.add(turned([[0, -0.4], [0.12, -0.47], [0.26, -0.44], [0.4, -0.26], [0.49, 0.04], [0.45, 0.27], [0.29, 0.38], [0.12, 0.33], [0, 0.24]], 40), mat('#f0443c', { rough: 0.22, coat: 1 }), [0, -0.06, 0]);
  apple.add(pipe([[0, 0.2, 0], [0.02, 0.38, 0], [0.09, 0.53, 0]], 0.035, 12), mat('#8a5a3a', { rough: 0.8 }));
  leaf(apple, [0.05, 0.36, 0.03], 1.1, 0.34, 0.2, 0.35);

  const crates = bins('feed', { box: '#dc9a57', inside: '#a9682f', front: '#eab474', panel: '#f5c78e' });
  crates[0].userData.key = 'feed.basket-back';
  crates[1].userData.key = 'feed.basket-front';
  return [hay.done(), carrot.done(), corn.done(), apple.done(), ...crates];
}
