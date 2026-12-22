/** THE WINTER WORLD's shared things (picture group "winter"): snow, fir trees, the light bulb, the star, the sled, the gift boxes, the snowy yard. */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { soft } from './construction.ts';
import { chance } from './farm.ts';
import { CHROME } from './look.ts';
import { photosOf, place, star } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, rod, sheet, turned } from './tools.ts';

const photo = photosOf('winter');
/** Snow: the warm sunlight would make it look like cream, so it shines a little blue by itself. */
export const SNOW = mat('#ffffff', { rough: 0.8, glow: 0.2, glowColor: '#8fbcff' });
export const SNOW_BLUE = mat('#dfeafa', { rough: 0.85, glow: 0.16, glowColor: '#8fbcff' });
export const GOLD = mat('#ffc62e', { rough: 0.28, coat: 0.8 });
export const RIBBON = mat('#ee4148', { rough: 0.35, coat: 0.5 });
export const BLACK = mat('#33323c', { rough: 0.5, coat: 0.3 });
export const BARK = mat('#9a6638', { rough: 0.85 });
const FIR = ['#3f9d49', '#4caf52', '#348c42'].map((c) => mat(c, { rough: 0.7 }));
const FIR_DEEP = mat('#24703a', { rough: 0.9 });

/** A turned shape whose edge goes in and out in waves (a tree's branches, the edge of melting snow). */
function wavy(pts: P2[], waves: number, much: number, droop: number, turn = 0): T.BufferGeometry {
  const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), waves * 6);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const out = mergeVertices(g, 1e-4);
  const p = out.attributes.position;
  const wide = Math.max(...pts.map((q) => q[0]));
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = Math.hypot(x, z);
    const t = (r / wide) ** 2;
    const w = Math.cos(Math.atan2(z, x) * waves + turn);
    p.setXYZ(i, x * (1 + much * w * t), y - droop * w * t, z * (1 + much * w * t));
  }
  out.computeVertexNormals();
  return out;
}

/** A simple snowy fir for the backgrounds, `h` high, its trunk at `at`. */
export function pine(m: Model, at: N3, h: number, looks: { green?: T.Material; snow?: T.Material; bark?: T.Material } = {}): void {
  const green = looks.green ?? FIR[2];
  const k = h / 6.4;
  m.add(rod(0.34, 1.6, 'y', 14), looks.bark ?? BARK, [at[0], at[1] + 0.6 * k, at[2]], [0, 0, 0], k);
  ([[0.95, 3.5, 2.5], [2.45, 4.9, 2.0], [3.95, 6.4, 1.45]] as const).forEach(([y0, y1, r], i) => {
    const up = y1 - y0;
    m.add(wavy([[r * 0.45, 0.22], [r * 0.97, 0], [r, 0.1], [r * 0.8, up * 0.22], [r * 0.4, up * 0.6], [0.04, up]], 9, 0.07, 0.12, i * 2), green, [at[0], at[1] + y0 * k, at[2]], [0, i, 0], k);
    m.add(wavy([[r * 0.5, up * 0.3], [r * 0.86, up * 0.1], [r * 0.9, up * 0.17], [r * 0.8, up * 0.29], [r * 0.42, up * 0.66], [0.1, up + 0.07], [0, up + 0.08]], 7, 0.1, 0.16, i * 3), looks.snow ?? SNOW, [at[0], at[1] + y0 * k, at[2]], [0, i, 0], k);
  });
}

/** Turns something that points down (-y) so it points outward at angle `a`, lifted by `lift`. */
function outward(a: number, lift: number): N3 {
  const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -lift));
  const e = new T.Euler().setFromQuaternion(q);
  return [e.x, e.y, e.z];
}

/** THE Christmas tree: three tiers of soft little branches. Same outline as the drawing, so the lights land on it. */
function fir(): T.Group {
  const m = photo('tree', { yaw: 0, pitch: 0.08, margin: 24, distance: 60, at: [0, -3.17] });
  m.add(rod(0.36, 1.4, 'y', 24, 0.32), BARK, [0, 0.75, 0]);
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; m.add(rod(0.03, 0.9, 'y', 6), mat('#7d4f29', { rough: 0.9 }), [Math.sin(a) * 0.36, 0.5, Math.cos(a) * 0.36]); }
  // A little branch: fat at the top, a soft point at the end.
  const branch = ball(1, 10);
  const p = branch.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 0.72 + 0.28 * y; p.setXYZ(i, p.getX(i) * 0.25 * k, y * 0.44 - 0.2, p.getZ(i) * 0.12 * k); }
  branch.computeVertexNormals();
  const r = chance(3);
  const places: Array<Array<[N3, N3, number]>> = [[], [], []];
  ([[0.95, 3.3, 2.24], [2.45, 4.8, 1.8], [3.95, 6.02, 1.22]] as const).forEach(([y0, y1, wide], tier) => {
    const up = y1 - y0;
    m.add(turned([[wide * 0.5, 0.25], [wide * 0.92, 0.12], [wide * 0.45, up * 0.5], [0.02, up * 0.96]], 32), FIR_DEEP, [0, y0, 0]);
    const rows = 7;
    for (let row = 0; row < rows; row++) {
      const t = 1 - row / rows;
      const rr = Math.max(0.06, wide * t ** 1.08);
      const n = Math.max(5, Math.round((rr * 6.28) / 0.36));
      for (let i = 0; i < n; i++) {
        const a = ((i + (row % 2) * 0.5) / n) * 6.283 + (r() - 0.5) * 0.08;
        if (Math.cos(a) < -0.25) continue; // (its back is never seen)
        places[Math.floor(r() * 3)].push([[Math.sin(a) * rr, y0 + 0.2 + (1 - t) * up * 0.98, Math.cos(a) * rr], outward(a, 0.62 + (r() - 0.5) * 0.16), 0.9 + r() * 0.2]);
      }
    }
  });
  places.forEach((list, i) => m.repeat(branch, FIR[i], list));
  return m.done();
}

function small(): T.Group[] {
  // A light: white glass (the game tints it), brightest in its middle.
  const bulb = photo('bulb', { yaw: 0, pitch: 0.05, margin: 4, sharp: 2.6 });
  bulb.add(turned([[0, -0.28], [0.07, -0.25], [0.145, -0.12], [0.165, 0.02], [0.12, 0.13], [0.09, 0.15]], 28), mat('#ffffff', { rough: 0.2, glow: 0.35, coat: 1 }));
  bulb.add(rod(0.095, 0.14, 'y', 20), mat('#8f949c', { rough: 0.4, metal: 0.2 }), [0, 0.2, 0]);

  const s = photo('star', { yaw: -0.14, pitch: 0.1, margin: 14, sharp: 1.6 });
  s.add(cut(outline(star(0.76, 0.4), 0.13), -0.15, 0.15, 0.13, 10, 5), GOLD, [0, -0.03, 0]);
  for (const x of [-0.14, 0.14]) {
    s.add(ball(0.055, 14), BLACK, [x, 0, 0.15], [0, 0, 0], [1, 1.15, 0.5]);
    s.add(ball(0.05, 12), mat('#ff9d5c', { rough: 0.6 }), [x * 1.75, -0.12, 0.145], [0, 0, 0], [1.1, 0.8, 0.3]);
  }
  s.add(pipe([[-0.09, -0.1, 0.16], [-0.045, -0.145, 0.165], [0.045, -0.145, 0.165], [0.09, -0.1, 0.16]], 0.02, 16), BLACK);
  return [bulb, s].map((m) => m.done());
}

/** The sled, its runners on y = 0.18: for the picture of it, and the real one Bear rides. */
function sled(m: Model): T.Group {
  const red = soft('#ee4148');
  const steel = m.group.userData.photo ? CHROME : mat('#c3d0e2', { rough: 0.35, metal: 0.2 });
  const seg = m.group.userData.photo ? 60 : 30;
  for (const z of [-0.46, 0.46]) {
    m.add(pipe([[-1.72, 0.3, z], [-1.5, 0.25, z], [0, 0.25, z], [1.1, 0.25, z], [1.55, 0.32, z], [1.78, 0.6, z], [1.66, 0.92, z], [1.42, 0.98, z]], 0.075, seg), steel);
    for (const x of [-1.2, -0.2, 0.8]) m.add(rod(0.055, 0.5, 'y', 10), steel, [x, 0.48, z]);
  }
  for (const x of [-1.2, -0.2, 0.8]) m.add(box(0.16, 0.1, 1.16, 0.04), BARK, [x, 0.74, 0]);
  for (const z of [-0.42, 0, 0.42]) m.add(box(3.1, 0.15, 0.36, 0.07, 3), red, [-0.08, 0.87, z]);
  m.add(rod(0.06, 1.04, 'z', 12), steel, [1.42, 0.98, 0]);
  return m.done();
}

function boxes(): T.Group[] {
  const green = soft('#2f9a4d');
  const inside = mat('#1f6b36', { rough: 0.7 });
  const back = photo('box-back', { yaw: 0, pitch: 0.2, margin: 16 });
  back.add(box(2.44, 1.5, 0.14, 0.06), green, [0, 0.02, -0.5]);
  back.add(box(2.14, 1.24, 0.1, 0.04), inside, [0, 0, -0.41]);
  for (const s of [-1, 1]) back.add(box(0.12, 1.42, 1, 0.05), green, [s * 1.15, -0.04, -0.05]);
  back.add(box(2.3, 0.14, 1, 0.05), inside, [0, -0.7, -0.05]);
  const front = photo('box-front', { yaw: 0, pitch: 0.2, margin: 16 });
  front.add(box(2.48, 1.14, 0.2, 0.06, 4), soft('#ee4148'));
  front.add(box(0.36, 1.18, 0.24, 0.05, 3), GOLD);
  for (const [x, y] of [[-0.8, 0.28], [-0.55, -0.1], [-0.95, -0.3], [0.8, 0.28], [0.55, -0.1], [0.95, -0.3]]) front.add(ball(0.07, 14), SNOW, [x, y, 0.09], [0, 0, 0], [1, 1, 0.5]);
  return [back.done(), front.done()];
}

// --- places --------------------------------------------------------------------------------------------

/** Snowy ground with soft dips and rises, from the back (z = 0) to the front. */
export function snowfield(m: Model, look: T.Material = SNOW, seed = 1, high = 0.1): void {
  const g = new T.PlaneGeometry(56, 34, 150, 110);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, 14);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)];
    p.setY(i, high * (Math.sin(x * 0.7 + seed) * Math.sin(z * 0.9 + seed * 2) + 0.5 * Math.sin(x * 1.7 - z * 1.1 + seed) + 0.35 * Math.sin(x * 0.4 + z * 2.3 + seed * 3)));
  }
  g.computeVertexNormals();
  m.add(g, look);
}
/** A drift of snow: a low soft heap. */
export const drift = (m: Model, at: N3, wide: number, high: number, look: T.Material = SNOW, deep = 0.6) => m.add(ball(1, 40), look, [at[0], at[1] - high * 0.8, at[2]], [0, 0, 0], [wide * 1.35, high * 1.8, deep * 1.5]);
/** Sky from one color (top) to another, far behind. */
export function sky(m: Model, top: string, bottom: string, z = -16): void {
  m.add(fading(70, 18, top, bottom), mat('#ffffff', { flat: true, fade: true }), [0, 5, z]);
  m.add(sheet(70, 16), mat(bottom, { flat: true, name: 'no-shadow-low-sky' }), [0, -11.9, z - 0.02]);
}
export function clouds(m: Model, far: (x: number, y: number, z: number) => N3, list: Array<[number, number, number]>, color = '#ffffff', glow = '#bfe0ff'): void {
  const look = mat(color, { rough: 0.95, glow: 0.4, glowColor: glow, name: 'no-shadow-cloud' });
  for (const [px, py, s] of list) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45], [0, -0.1, 0.6]]) m.add(ball(r * s, 20), look, [far(px, py, -8)[0] + dx * s, far(px, py, -8)[1] + dy * s, -8], [0, 0, 0], [1, 0.85, 0.7]);
}
/** Big soft hills behind: [middle x, top, half as wide as], back to front. */
export function hills(m: Model, list: Array<[number, number, number]>, looks: T.Material[], z = -6): void {
  list.forEach(([x, top, wide], i) => m.add(ball(1, 72), looks[i % looks.length], [x, -2, z + i * 0.5], [0, 0, 0], [wide, 2 + top, 2.6]));
}
/** `[x, foot, height]` of a tree in the old picture's px; `back` = how far behind the ground's edge it stands. */
export function pines(m: Model, wall: (x: number, y: number, z?: number) => N3, line: number, list: Array<[number, number, number]>, looks = {}, back = 1.4, deeper = 0.012): void {
  for (const [x, foot, h] of list) {
    const [px, py] = wall(x, foot);
    pine(m, [px * 1.03, Math.min(py, 0.3) - 0.05, -back - Math.max(0, line - foot) * deeper], wall(1000, line - h)[1] * 1.03, looks);
  }
}
const snowHill = (c: string) => mat(c, { rough: 0.95, glow: 0.14, glowColor: '#8fbcff', name: `no-shadow-hill${c}` });

/** Bear's log cabin with snow on its roof; its front wall at `at` (bottom middle), 1 unit = `k`. */
function cabin(m: Model, x: number, up: (px: number) => number): void {
  const z = -0.9;
  const logs = [mat('#c98d53', { rough: 0.8 }), mat('#b97d45', { rough: 0.8 })];
  for (let i = 0; i < 8; i++) m.add(rod(up(14.5), 3, 'x', 14), logs[i % 2], [x, up(14 + i * 26), z]);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) m.add(rod(up(14.5), 2.4, 'z', 14), logs[(i + 1) % 2], [x + s * 1.42, up(14 + i * 26), z - 1.05]);
  m.add(cut(outline([[-1.7, up(205)], [0, up(335)], [1.7, up(205)]], 0.04), z - 0.06, z + 0.06, 0.02), logs[0], [x, 0, 0]);
  // The roof, and thick snow on it.
  for (const s of [-1, 1]) {
    const [w, h] = [1.85, up(345) - up(200)];
    const long = Math.hypot(w, h);
    const a = Math.atan2(h, w);
    m.add(box(long, 0.12, 2.9, 0.04), mat('#c23d3f', { rough: 0.7 }), [x + (s * w) / 2, up(200) + h / 2, z - 1], [0, 0, -s * a]);
    m.add(box(long + 0.1, 0.26, 3.05, 0.13, 4), SNOW, [x + (s * w) / 2, up(200) + h / 2 + 0.2, z - 1], [0, 0, -s * a]);
  }
  m.add(box(0.42, 0.9, 0.42, 0.04), mat('#a5695a', { rough: 0.9 }), [x + 0.8, up(330), z - 1.4]);
  m.add(ball(0.32, 20), SNOW, [x + 0.8, up(330) + 0.46, z - 1.4], [0, 0, 0], [1, 0.5, 1]);
  const lamp = mat('#ffd873', { rough: 0.4, glow: 0.55, glowColor: '#ffb938' });
  const trim = mat('#fff3df', { rough: 0.6 });
  m.add(box(0.84, up(72), 0.05, 0.02), lamp, [x - 0.62, up(125), z + 0.17]);
  for (const s of [-1, 1]) m.add(box(0.09, up(84), 0.1, 0.03), trim, [x - 0.62 + s * 0.42, up(125), z + 0.2]);
  for (const y of [-1, 0, 1]) m.add(box(0.9, y ? 0.09 : 0.05, 0.1, 0.02), trim, [x - 0.62, up(125 + y * 38), z + 0.2]);
  m.add(box(0.05, up(72), 0.1, 0.02), trim, [x - 0.62, up(125), z + 0.2]);
  drift(m, [x - 0.62, up(125 - 38) + 0.09, z + 0.28], 0.5, 0.09, SNOW, 0.14);
  m.add(box(0.74, up(142), 0.1, 0.05), mat('#8a5631', { rough: 0.75 }), [x + 0.6, up(71), z + 0.17]);
  m.add(ball(0.05, 12), GOLD, [x + 0.34, up(70), z + 0.26]);
  m.add(ball(0.05, 12), RIBBON, [x + 0.6, up(98), z + 0.28]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; m.add(ball(0.075, 10), FIR[i % 3], [x + 0.6 + Math.cos(a) * 0.17, up(112) + Math.sin(a) * 0.17, z + 0.25]); }
  for (const [dx, w] of [[-1.35, 0.7], [0, 0.9], [1.4, 0.7]]) drift(m, [x + dx, 0, z + 0.35], w, 0.26);
}

function yard(): T.Group {
  const line = 850;
  const { m, wall, floor, far } = place('winter.bg-snow', line);
  sky(m, '#6fbdf2', '#e8f6ff');
  m.add(ball(0.8, 40), mat('#ffe88a', { flat: true, name: 'no-shadow-sun' }), far(1420, 250, -12), [0, 0, 0], [1, 1, 0.3]);
  clouds(m, far, [[820, 250, 0.85], [1700, 330, 0.6]]);
  hills(m, [[-6, 2.1, 7], [5.5, 2.2, 8], [-0.5, 1.5, 6], [12, 1.6, 6]], [snowHill('#bfd7f2'), snowHill('#d2e3f6')]);
  const up = (px: number) => wall(1000, line - px)[1];
  pines(m, wall, line, [[203, 790, 350], [1870, 780, 330], [1691, 800, 230], [770, 775, 130], [1290, 775, 120], [1420, 785, 160]]);
  cabin(m, wall(510, line)[0] * 1.03, up);
  snowfield(m, SNOW, 1);
  for (const [x, y, w] of [[90, 870, 1.6], [760, 862, 1.4], [1180, 866, 1.7], [1760, 872, 2], [300, 1330, 2.2], [1720, 1300, 1.8]]) { const p = floor(x, y); drift(m, [p[0], -0.05, p[2]], w, 0.3, SNOW, 0.7); }
  // Little footprints up to the door.
  const print = mat('#c3d6ee', { rough: 0.95, name: 'no-shadow-print' });
  for (let i = 0; i < 13; i++) { const k = i / 12; const p = floor(575 + Math.sin(k * 3) * 60 + k * 90 + (i % 2) * 34 * (0.5 + k), 868 + k ** 1.5 * 500); m.add(rod(1, 0.02, 'y', 16), print, [p[0], 0.12, p[2]], [0, 0, 0], [0.1 + k * 0.03, 1, 0.16 + k * 0.05]); }
  return m.done();
}

export function winter(): T.Group[] {
  return [
    fir(),
    ...small(),
    sled(photo('sled', { yaw: -0.16, pitch: 0.2, margin: 30, distance: 40, at: [0, -0.64] })),
    sled(new Model('winter.sled-ride')),
    ...boxes(),
    yard(),
  ];
}

