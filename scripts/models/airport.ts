/**
 * THE AIRPORT GAME's 3D models. LIVE: Bear's plane in two parts (the far wall inside, the hull with real
 * open windows: Bear and the animals sit between them), its door, its landing wheels. PHOTOS: the bags and
 * their cart, the duck, the stairs, clouds, stars, a balloon, what stands along the runway, three places.
 * The plane is built around (0, 0) = the ground under its middle, 1 unit = 100 px, and sits where the flat
 * drawings have it (scripts/make-airport-art.py). The passengers are the farm's.
 */
import * as T from 'three';
import { sky } from './city.ts';
import { soft, standing } from './construction.ts';
import { CHROME, DARK, STEEL } from './look.ts';
import { patch, photosOf, place, star } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('airport');
const WHITE = mat('#ffffff', { rough: 0.3, coat: 0.7, glow: 0.1, glowColor: '#a8ceff' });
const BLUE = mat('#3f96f2', { rough: 0.35, coat: 0.6 });
const RED = mat('#ff5a4d', { rough: 0.35, coat: 0.6 });
const GOLD = mat('#ffc62e', { rough: 0.25, coat: 0.9, metal: 0.1 });
const CREAM = mat('#fff0d2', { rough: 0.5, coat: 0.3 });
const INSIDE = mat('#7fa8d8', { rough: 0.8 });
const GRASS = mat('#7cc956', { rough: 0.95 });
const LEAF = mat('#5fb844', { rough: 0.75 });
const LEAF_LIGHT = mat('#74c955', { rough: 0.75 });
const TRUNK = mat('#b98a55', { rough: 0.85 });
const TAR = mat('#8b95a3', { rough: 0.9 });
const PALE = mat('#cfd6df', { rough: 0.9 });
const PUFF = mat('#ffffff', { rough: 0.95, glow: 0.22, glowColor: '#cfe6ff' });
const PANE = mat('#a8dcff', { rough: 0.1, coat: 1 });

// --- the plane ----------------------------------------------------------------------------------------
/** The body's middle line is this high; how thick it is along the way: [x, radius]. */
const AXIS = 1.95;
const BODY: P2[] = [[-4.3, 0.05], [-4.1, 0.2], [-3.5, 0.5], [-2.7, 0.86], [-1.9, 1.06], [-1.0, 1.14], [0, 1.16], [1.2, 1.16], [2.0, 1.12], [2.7, 0.98], [3.3, 0.72], [3.7, 0.45], [3.93, 0.2], [4.0, 0.02]];
const line = new T.CatmullRomCurve3(BODY.map(([x, r]) => new T.Vector3(x, r, 0)));
const SHAPE = Array.from({ length: 401 }, (_, i) => line.getPoint(i / 400));
const thick = (x: number): number => { const i = SHAPE.findIndex((p) => p.x >= x); if (i <= 0) return SHAPE[i === 0 ? 0 : 400].y; const [a, b] = [SHAPE[i - 1], SHAPE[i]]; return a.y + ((b.y - a.y) * (x - a.x)) / Math.max(1e-6, b.x - a.x); };

/** Openings on our side: middle (y from the middle line), half size, and how square (2 = round). */
interface Hole { x: number; y: number; a: number; b: number; p: number }
const WINDOWS: Hole[] = [-1.9, -0.95, 0].map((x) => ({ x, y: 0.22, a: 0.4, b: 0.43, p: 2.4 }));
const COCKPIT: Hole = { x: 2.15, y: 0.3, a: 0.5, b: 0.43, p: 2.6 };
const DOOR: Hole = { x: 0.98, y: -0.09, a: 0.35, b: 0.71, p: 5 };
const HOLES = [...WINDOWS, COCKPIT, DOOR];
const inHole = (h: Hole, x: number, y: number) => (Math.abs((x - h.x) / h.a) ** h.p + Math.abs((y - h.y) / h.b) ** h.p) ** (1 / h.p);
/** Points round an opening's edge, on the hull. */
const edge = (h: Hole, n: number, out = 0): N3[] => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const [x, y] = [h.x + Math.sign(c) * Math.abs(c) ** (2 / h.p) * h.a, h.y + Math.sign(s) * Math.abs(s) ** (2 / h.p) * h.b];
  return [x, AXIS + y, Math.sqrt(Math.max(0, thick(x) ** 2 - y * y)) + out];
});

/** The skin of the body: only the pieces `keep` says yes to (x, y from the middle line, z). `inside` = seen from within. */
function skin(keep: (x: number, y: number, z: number) => boolean, size = 1, inside = false): T.BufferGeometry {
  const [nx, na] = [74, 56];
  // (Closer together where the openings are.)
  const xs = Array.from({ length: nx + 1 }, (_, i) => { const t = i / nx; return t < 0.13 ? -4.3 + (t / 0.13) * 1.7 : t > 0.88 ? 2.85 + ((t - 0.88) / 0.12) * 1.15 : -2.6 + ((t - 0.13) / 0.75) * 5.45; });
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (const x0 of xs) for (let j = 0; j <= na; j++) {
    const t = (j / na) * Math.PI * 2;
    let [x, y] = [x0, Math.sin(t) * thick(x0)];
    let z = Math.cos(t) * thick(x0);
    // A corner close to an opening's edge moves right onto it: clean cuts.
    if (z > 0.1 && !inside) for (const h of HOLES) {
      const d = inHole(h, x, y);
      if (Math.abs(d - 1) < 0.16) { x = h.x + (x - h.x) / d; y = h.y + (y - h.y) / d; z = Math.sqrt(Math.max(0, thick(x) ** 2 - y * y)); }
    }
    const slope = (thick(x + 0.02) - thick(x - 0.02)) / 0.04;
    const n = new T.Vector3(-slope, y / thick(x), z / thick(x)).normalize().multiplyScalar(inside ? -1 : 1);
    pos.push(x, y * size, z * size);
    nor.push(n.x, n.y, n.z);
  }
  const mid = (a: number, b: number, c: number, k: number) => (pos[a * 3 + k] + pos[b * 3 + k] + pos[c * 3 + k]) / 3;
  const face = (a: number, b: number, c: number) => {
    const [x, y, z] = [mid(a, b, c, 0), mid(a, b, c, 1), mid(a, b, c, 2)];
    if (!inside && z > 0.1 && HOLES.some((h) => inHole(h, x, y) < 0.985)) return;
    if (keep(x, y, z)) idx.push(a, ...(inside ? [c, b] : [b, c]));
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) {
    const [a, b, c, d] = [i * (na + 1) + j, (i + 1) * (na + 1) + j, i * (na + 1) + j + 1, (i + 1) * (na + 1) + j + 1];
    // (Turned so the outside is the front.)
    face(a, b, c);
    face(b, d, c);
  }
  // Make sure of the winding: compare one face with its normal.
  const g = new T.BufferGeometry();
  const [p, q, r] = [idx[0], idx[1], idx[2]].map((i) => new T.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]));
  const f = q.clone().sub(p).cross(r.clone().sub(p));
  const want = new T.Vector3(nor[idx[0] * 3], nor[idx[0] * 3 + 1], nor[idx[0] * 3 + 2]);
  if (f.dot(want) < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

function plane(): T.Group[] {
  const mid: N3 = [0, 2.15, 0]; // (the picture's middle)
  // Inside: the far wall and a floor.
  const back = new Model('airport.plane-back', {}, mid);
  back.add(skin((x, y, z) => z < 0.35 && x > -3.2 && x < 3.3, 0.96, true), INSIDE, [0, AXIS, 0]);
  back.add(box(3.5, 0.06, 1.05, 0.02), mat('#5f86b8', { rough: 0.9 }), [0.1, AXIS - 0.82, 0]);

  const m = new Model('airport.plane', {}, mid);
  // White on top, a red line, a blue belly (the lines follow the body, so they run together at both ends).
  const high = (x: number, y: number) => y / thick(x);
  m.add(skin((x, y) => high(x, y) > -0.46), WHITE, [0, AXIS, 0]);
  m.add(skin((x, y) => high(x, y) <= -0.46 && high(x, y) > -0.6), RED, [0, AXIS, 0]);
  m.add(skin((x, y) => high(x, y) <= -0.6), BLUE, [0, AXIS, 0]);
  for (const h of [...WINDOWS, COCKPIT]) m.add(pipe(edge(h, 22), 0.065, 44, true), GOLD);
  m.add(pipe(edge(DOOR, 28), 0.05, 56, true), GOLD);
  // Tail, tail wings, wings, engines.
  m.add(cut(outline([[-3.85, 0.35], [-2.35, 0.75], [-3.45, 2.12], [-4.35, 2.12]], 0.2), -0.09, 0.09, 0.07), RED, [0, AXIS, 0]);
  m.add(cut(outline([[-3.62, 1.35], [-3.2, 1.35], [-3.5, 1.68], [-3.85, 1.68]], 0.06), -0.1, 0.1, 0.02, 3, 1), WHITE, [0, AXIS, 0]);
  for (const s of [-1, 1]) {
    m.add(cut(outline([[-2.8, 0], [-3.75, 0], [-4.2, 1.35], [-3.6, 1.35]], 0.18), -0.07, 0.07, 0.055), RED, [0, AXIS + 0.22, s * 0.3], [(s * Math.PI) / 2, 0, 0]);
    m.add(cut(outline([[0.35, 0], [-1.45, 0], [-1.95, 2.1], [-0.95, 2.1]], 0.3), -0.09, 0.09, 0.075), RED, [0, AXIS - 0.62, s * 0.96], [(s * Math.PI) / 2, 0, 0]);
    m.add(rod(0.33, 1.05, 'x', 28, 0.33), GOLD, [-0.55, AXIS - 0.98, s * 2.05]);
    m.add(ring(0.3, 0.07, 28, 8), WHITE, [-0.01, AXIS - 0.98, s * 2.05], [0, Math.PI / 2, 0]);
    m.add(rod(0.25, 0.04, 'x', 24), DARK, [-0.01, AXIS - 0.98, s * 2.05]);
  }
  m.add(ball(0.2, 20), RED, [3.92, AXIS, 0], [0, 0, 0], [1, 1, 1]);

  // The door: the piece of skin that fits its opening, built from its left edge (it folds away there).
  const hinge = DOOR.x - DOOR.a;
  const door = new Model('airport.door', {}, [hinge, AXIS + DOOR.y, thick(DOOR.x) - 0.12]); // (its hinge is on the wall: see Plane.ts DOOR_OUT)
  const pts = (k: number, z: number): N3[] => edge({ ...DOOR, a: DOOR.a * k, b: DOOR.b * k }, 32, z);
  const middle: N3 = [DOOR.x, AXIS + DOOR.y, thick(DOOR.x) + 0.02];
  const rows = [pts(0.98, 0.01), pts(0.66, 0.015), pts(0.33, 0.02)];
  const g = new T.BufferGeometry();
  const all = [...rows.flat(), middle];
  const ix: number[] = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 32; i++) { const [a, b, c, d] = [r * 32 + i, r * 32 + ((i + 1) % 32), (r + 1) * 32 + i, (r + 1) * 32 + ((i + 1) % 32)]; ix.push(a, b, c, b, d, c); }
  for (let i = 0; i < 32; i++) ix.push(64 + i, 64 + ((i + 1) % 32), 96);
  g.setAttribute('position', new T.Float32BufferAttribute(all.flat(), 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  door.add(g, mat('#ffffff', { rough: 0.35, coat: 0.6, both: true, glow: 0.05, glowColor: '#a8ceff' }));
  door.add(box(0.05, 0.2, 0.08, 0.02), GOLD, [DOOR.x + 0.22, AXIS + DOOR.y, thick(DOOR.x) + 0.03]);

  const gear = new Model('airport.gear', {}, [0, 0.5, 0]);
  gear.add(rod(0.07, 0.75, 'y', 12), CHROME, [0, 0.62, 0]);
  gear.add(rod(0.05, 1.0, 'z', 10), STEEL, [0, 0.29, 0]);
  for (const z of [-0.5, 0.5]) { gear.add(rod(0.29, 0.22, 'z', 26), DARK, [0, 0.29, z]); gear.add(rod(0.14, 0.26, 'z', 18), WHITE, [0, 0.29, z]); }
  return [back.done(), m.done(), door.done(), gear.done()];
}

// --- bags ------------------------------------------------------------------------------------------------
function bag(key: string, w: number, h: number, color: string, dark: string, spot?: string): T.Group {
  const m = photo(key, { yaw: -0.16, pitch: 0.14, margin: 26 });
  const [W, H] = [(w - 24) / 100, ((h * 0.82 - 16) / 100)];
  const y = -(h * 0.09) / 100;
  const deep = Math.min(0.9, W * 0.42);
  const [c, d] = [soft(color), soft(dark)];
  m.add(box(W, H, deep, Math.min(0.2, H * 0.16), 5), c, [0, y, 0]);
  for (const x of [-0.28, 0.28]) m.add(box(W * 0.09, H * 1.012, deep * 1.03, 0.04), d, [x * W, y, 0]);
  const top = y + H / 2;
  const hh = h * 0.0014;
  m.add(pipe([[-W * 0.15, top - 0.02, 0], [-W * 0.15, top + hh, 0], [0, top + hh * 1.12, 0], [W * 0.15, top + hh, 0], [W * 0.15, top - 0.02, 0]], 0.02 + h * 0.00014, 30), d);
  for (const x of [-1, 1]) for (const v of [-1, 1]) m.add(ball(H * 0.055, 14), CHROME, [x * (W / 2 - H * 0.07), y + v * (H / 2 - H * 0.07), deep / 2], [0, 0, 0], [1, 1, 0.5]);
  if (spot) {
    m.add(rod(H * 0.17, 0.04, 'z', 34), soft('#ffffff'), [0, y, deep / 2 + 0.01]);
    if (spot === 'plane') m.add(cut(outline(star(H * 0.12, H * 0.055), 0.01), 0, 0.03, 0.01), RED, [0, y, deep / 2 + 0.02]);
    else for (const [x, v, r] of [[-0.05, 0.02, 0.055], [0.045, 0.055, 0.04], [0.03, -0.04, 0.045]]) m.add(ball(r * H, 12), GOLD, [x * H * 1.6, y + v * H * 1.6, deep / 2 + 0.03], [0, 0, 0], [1, 1, 0.5]);
  }
  return m.done();
}

function duck(): T.Group {
  const m = photo('duck', { yaw: 0, pitch: 0.1, margin: 20 });
  const y = soft('#ffd23f');
  m.add(ball(0.42, 34), y, [0, -0.32, -0.04], [0, 0, 0], [1.02, 0.86, 1]);
  m.add(ball(0.27, 26), soft('#ffe58a'), [0, -0.36, 0.2], [0, 0, 0], [1, 1, 0.9]);
  for (const s of [-1, 1]) {
    m.add(ball(0.24, 22), soft('#f7b928'), [s * 0.42, -0.28, 0.02], [0, 0, s * 0.45], [0.42, 1, 0.8]);
    m.add(ball(0.15, 18), soft('#ff9a35'), [s * 0.19, -0.69, 0.16], [0, s * 0.25, 0], [0.95, 0.32, 1.35]);
  }
  m.add(ball(0.42, 34), y, [0, 0.24, 0]);
  for (const [x, t] of [[-0.05, 0.4], [0.05, -0.2]]) m.add(ball(0.06, 12), y, [x, 0.69, 0], [0, 0, t], [0.7, 1.7, 0.7]);
  for (const s of [-1, 1]) { m.add(ball(0.075, 18), DARK, [s * 0.17, 0.3, 0.37]); m.add(ball(0.025, 8), WHITE, [s * 0.17 + 0.02, 0.33, 0.435]); m.add(ball(0.07, 14), soft('#ff9f8a'), [s * 0.29, 0.17, 0.3], [0, s * 0.7, 0], [1, 0.7, 0.3]); }
  const beak = soft('#ff9a35');
  m.add(ball(0.17, 24), beak, [0, 0.15, 0.44], [0.15, 0, 0], [1.15, 0.32, 0.9]);
  m.add(ball(0.13, 20), beak, [0, 0.08, 0.42], [-0.2, 0, 0], [1, 0.3, 0.8]);
  return m.done();
}

function cart(): T.Group[] {
  const m = photo('cart', { yaw: 0, pitch: 0.16, margin: 24, distance: 60 });
  const ORANGE = mat('#ff9a3d', { rough: 0.35, coat: 0.6 });
  m.add(box(8.4, 0.5, 2.0, 0.12), ORANGE, [-0.06, -0.06, -1.0]);
  m.add(box(8.2, 0.06, 1.8, 0.03), mat('#6f7a88', { rough: 0.9 }), [-0.06, 0.2, -1.0]);
  for (let i = 0; i < 12; i++) m.add(box(0.36, 0.12, 0.04, 0.02), CREAM, [-4.0 + i * 0.716, -0.06, 0.0]);
  m.add(rod(0.06, 0.6, 'x', 12), STEEL, [4.3, -0.16, -0.5]);
  for (const x of [-3.0, 2.9]) m.add(box(1.5, 0.2, 0.8, 0.06), DARK, [x, -0.38, -0.7]);
  const w = photo('cart-wheel', { yaw: 0, pitch: 0, margin: 6 });
  w.add(rod(0.5, 0.3, 'z', 44), DARK);
  w.add(ring(0.42, 0.08, 44, 10), DARK, [0, 0, 0.15]);
  w.add(rod(0.27, 0.36, 'z', 32), GOLD);
  for (let i = 0; i < 5; i++) w.add(ball(0.045, 10), DARK, [Math.cos(i * 1.257) * 0.17, Math.sin(i * 1.257) * 0.17, 0.18]);
  return [m.done(), w.done()];
}

/** The stairs go up away from us, to the door (the top step is the farthest). */
function stairs(): T.Group {
  const m = photo('stairs', { yaw: 0, pitch: 0.3, margin: 30, distance: 40, at: [0, -1.0] });
  patch(m, 1.05, 0.9);
  for (let i = 0; i < 5; i++) {
    const h = 0.3 * (i + 1);
    m.add(box(1.5, h, 0.34, 0.05), i % 2 ? PALE : WHITE, [0, h / 2, 0.75 - i * 0.32]);
    m.add(box(1.52, 0.06, 0.36, 0.03), i % 2 ? RED : GOLD, [0, h, 0.75 - i * 0.32]);
  }
  for (const s of [-1, 1]) {
    m.add(pipe([[s * 0.8, 0.95, 0.85], [s * 0.8, 1.05, 0.7], [s * 0.8, 2.2, -0.55], [s * 0.8, 2.25, -0.7]], 0.055, 24), RED);
    for (let i = 0; i < 5; i++) m.add(rod(0.035, 0.95, 'y', 10), CHROME, [s * 0.8, 0.52 + i * 0.29, 0.75 - i * 0.32]);
  }
  return m.done();
}

// --- outdoors ----------------------------------------------------------------------------------------------
const blob = (key: string, list: Array<[number, number, number]>, w: number, h: number) => {
  const m = photo(key, { yaw: 0, pitch: 0.05, margin: 14, sharp: 0.9 });
  list.forEach(([x, y, r], i) => m.add(ball(r / 100, 36), PUFF, [(x - w / 2) / 100, (h / 2 - y) / 100, (i % 2) * 0.14], [0, 0, 0], [1, 0.94, 0.8]));
  return m.done();
};
const clouds = () => [blob('cloud-1', [[84, 150, 62], [170, 104, 84], [270, 96, 78], [352, 150, 66], [220, 160, 66]], 440, 230), blob('cloud-2', [[66, 118, 48], [140, 80, 64], [220, 88, 56], [258, 124, 44], [160, 126, 48]], 320, 180)];

function starry(): T.Group {
  const m = photo('star', { yaw: -0.2, pitch: 0.06, margin: 12 });
  m.add(cut(outline(star(0.7, 0.35), 0.12), -0.15, 0.15, 0.14, 4, 5), mat('#ffd02e', { rough: 0.25, coat: 1, glow: 0.18 }), [0, -0.04, 0]);
  for (const s of [-1, 1]) m.add(ball(0.045, 12), DARK, [s * 0.13, 0.03, 0.155], [0, 0, 0], [1, 1.4, 0.5]);
  m.add(pipe([[-0.1, -0.1, 0.16], [0, -0.15, 0.165], [0.1, -0.1, 0.16]], 0.018, 12), DARK);
  return m.done();
}

function balloon(): T.Group {
  const m = photo('balloon', { yaw: 0, pitch: -0.06, margin: 16 });
  const P: P2[] = [[0, -0.86], [0.36, -0.86], [0.62, -0.5], [0.95, 0], [1.15, 0.5], [1.12, 0.98], [0.86, 1.42], [0.45, 1.68], [0, 1.76]];
  const curveP = new T.CatmullRomCurve3(P.map(([r, y]) => new T.Vector3(r, y, 0)));
  const pts = curveP.getPoints(24);
  for (let i = 0; i < 12; i++) {
    const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 6, (i / 12) * Math.PI * 2 + 0.26, Math.PI / 6);
    g.deleteAttribute('uv');
    m.add(g, soft(['#ff5f57', '#ffd23f', '#4da3ff', '#ffffff'][i % 4]), [0, 0.02, 0]);
  }
  for (const [x, z] of [[-0.26, 0.2], [0.26, 0.2], [-0.26, -0.2], [0.26, -0.2]]) m.add(rod(0.018, 0.5, 'y', 8), TRUNK, [x, -1.08, z], [0, 0, x > 0 ? -0.12 : 0.12]);
  m.add(box(0.66, 0.5, 0.56, 0.1), TRUNK, [0, -1.52, 0]);
  m.add(box(0.74, 0.1, 0.64, 0.04), mat('#8f6238', { rough: 0.8 }), [0, -1.28, 0]);
  return m.done();
}

function palm(): T.Group {
  const m = photo('palm', { ...standing(360, 0), margin: 40 });
  patch(m, 0.6, 0.4);
  const bend = (t: number): N3 => [-0.05 + 0.2 * Math.sin(t * 2.4), t * 2.5, 0];
  for (let i = 0; i < 12; i++) { const p = bend(i / 12); m.add(rod(0.2 - i * 0.006, 0.26, 'y', 18, 0.15 - i * 0.005), TRUNK, [p[0], p[1] + 0.12, 0]); }
  const top = bend(1);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    for (let k = 0; k < 6; k++) { const t = (k + 0.6) / 6; m.add(ball(0.24 * (1.15 - t * 0.75), 14), i % 2 ? LEAF : LEAF_LIGHT, [top[0] + dx * t * 1.3, top[1] + 0.1 + Math.sin(t * 2.6) * 0.42 - t * t * 0.7, dz * t * 0.9], [0, -a, -0.6 * t], [1.3, 0.3, 0.75]); }
  }
  for (const [x, z] of [[-0.16, 0.16], [0.14, 0.2], [0, -0.1]]) m.add(ball(0.13, 16), mat('#8a5a34', { rough: 0.7 }), [top[0] + x, top[1] - 0.06, z]);
  return m.done();
}

function umbrella(): T.Group {
  const m = photo('umbrella', { ...standing(250, 0), margin: 30 });
  patch(m, 1.2, 0.5, 0.2);
  m.add(rod(0.05, 2.1, 'y', 14), WHITE, [0, 1.05, 0]);
  for (let i = 0; i < 10; i++) {
    const g = new T.LatheGeometry([[1.25, 0], [1.05, 0.34], [0.65, 0.62], [0.2, 0.76], [0, 0.78]].map(([r, y]) => new T.Vector2(r, y)), 5, (i / 10) * Math.PI * 2, Math.PI / 5);
    g.deleteAttribute('uv');
    m.add(g, i % 2 ? RED : WHITE, [0, 1.5, 0], [0.12, 0, 0]);
  }
  m.add(ball(0.08, 12), GOLD, [0, 2.32, 0.08]);
  // A beach chair and a ball.
  m.add(box(0.9, 0.09, 0.5, 0.04), BLUE, [0.85, 0.3, 0.3]);
  m.add(box(0.55, 0.09, 0.5, 0.04), BLUE, [1.36, 0.5, 0.3], [0, 0, 0.95]);
  for (const x of [0.5, 1.15]) m.add(rod(0.035, 0.3, 'y', 8), WHITE, [x, 0.15, 0.5]);
  m.add(ball(0.24, 24), GOLD, [-0.8, 0.24, 0.45]);
  m.add(ring(0.235, 0.03, 26, 6), RED, [-0.8, 0.24, 0.45], [0.3, 0.6, 0]);
  return m.done();
}

function windsock(): T.Group {
  const m = photo('windsock', { ...standing(270, 0), margin: 24 });
  patch(m, 0.4, 0.25, -0.68);
  m.add(rod(0.06, 2.55, 'y', 14), WHITE, [-0.68, 1.27, 0]);
  m.add(ball(0.09, 14), RED, [-0.68, 2.56, 0]);
  for (let i = 0; i < 5; i++) m.add(rod(0.35 - i * 0.045, 0.31, 'x', 28, 0.35 - (i + 1) * 0.045), i % 2 ? WHITE : soft('#ff9a3d'), [-0.46 + i * 0.3, 2.12 - i * 0.03, 0]);
  return m.done();
}

function small(): T.Group[] {
  const dash = photo('dash', { yaw: 0, pitch: 0, margin: 0 });
  dash.add(cut(outline([[-0.6, 0.11], [0.73, 0.11], [0.6, -0.11], [-0.73, -0.11]], 0.03), 0, 0.02, 0.005), mat('#ffffff', { flat: true }));
  const lamp = photo('lamp', { ...standing(80, 0), margin: 14 });
  patch(lamp, 0.3, 0.18);
  lamp.add(rod(0.08, 0.4, 'y', 14), STEEL, [0, 0.2, 0]);
  lamp.add(ball(0.19, 22), mat('#ffd84d', { rough: 0.2, coat: 1, glow: 0.45 }), [0, 0.52, 0]);
  const tree = photo('tree', { ...standing(320), margin: 40 });
  patch(tree, 0.75, 0.5);
  tree.add(rod(0.17, 1.3, 'y', 18, 0.12), TRUNK, [0, 0.65, 0]);
  for (const [x, y, z, r] of [[0, 1.95, 0, 0.86], [-0.42, 1.65, 0.2, 0.56], [0.45, 1.7, 0.15, 0.55], [0.1, 2.45, 0.05, 0.52]]) tree.add(ball(r, 32), r > 0.8 ? LEAF : LEAF_LIGHT, [x, y, z]);
  return [dash.done(), lamp.done(), tree.done()];
}

// --- places ------------------------------------------------------------------------------------------------
/** The control tower: white, with a room of glass on top. */
function tower(m: Model, x: number, z: number, s: number): void {
  const at = (y: number): N3 => [x, y * s, z];
  m.add(rod(0.42 * s, 3.3 * s, 'y', 34, 0.32 * s), WHITE, at(1.65));
  for (const y of [0.8, 1.7, 2.6]) m.add(rod(0.42 * s, 0.12 * s, 'y', 34), RED, at(y));
  m.add(turned([[0, 0], [0.5, 0], [0.85, 0.3], [0.85, 0.42], [0, 0.42]].map(([r, y]): P2 => [r * s, y * s]), 34), WHITE, at(3.2));
  m.add(turned([[0, 0], [0.76, 0], [0.92, 0.7], [0, 0.7]].map(([r, y]): P2 => [r * s, y * s]), 34), PANE, at(3.62));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; m.add(rod(0.03 * s, 0.74 * s, 'y', 8), WHITE, [x + Math.cos(a) * 0.86 * s, 3.97 * s, z + Math.sin(a) * 0.86 * s], [Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22]); }
  m.add(turned([[1.06, 0], [1.06, 0.1], [0.5, 0.3], [0, 0.34]].map(([r, y]): P2 => [r * s, y * s]), 34), RED, at(4.32));
  m.add(rod(0.03 * s, 0.6 * s, 'y', 8), STEEL, at(4.9));
  m.add(ball(0.09 * s, 14), RED, at(5.2));
}

function apron(): T.Group {
  const { m, wall, floor } = place('airport.bg-apron', 860);
  sky(m, [[-2, 5.6, 0.9], [7, 5.2, 0.8]]);
  m.add(sheet(60, 34), GRASS, [0, 0, 5], [-Math.PI / 2, 0, 0]);
  const z0 = floor(1000, 878)[2];
  m.add(sheet(60, 30), PALE, [0, 0.02, z0 + 15], [-Math.PI / 2, 0, 0]);
  const seam = mat('#b9c1cc', { rough: 0.9 });
  for (let x = -16; x <= 16; x += 3.2) m.add(box(0.05, 0.02, 24, 0.005, 1), seam, [x, 0.03, z0 + 12]);
  for (const y of [960, 1200]) m.add(box(60, 0.02, 0.05, 0.005, 1), seam, [0, 0.03, floor(1000, y)[2]]);
  m.add(sheet(60, 0.32), GOLD, [0, 0.04, floor(1000, 1090)[2]], [-Math.PI / 2, 0, 0]);
  tower(m, wall(420, 800)[0], -0.6, 1.05);
  // The terminal: cream walls, big windows, a wavy blue roof.
  const [l, r] = [wall(580, 660), wall(1500, 660)];
  const [w, h, mid] = [r[0] - l[0], l[1], (l[0] + r[0]) / 2];
  m.add(box(w, h, 2.2, 0.08), CREAM, [mid, h / 2, -1.2]);
  const roof = new T.Shape([...Array.from({ length: 25 }, (_, i): P2 => { const t = i / 24; return [mid - w / 2 - 0.4 + (w + 0.8) * t, h + 0.25 + Math.sin(t * Math.PI) * 0.75]; }), [mid + w / 2 + 0.4, h - 0.05] as P2, [mid - w / 2 - 0.4, h - 0.05] as P2].map(([x, y]) => new T.Vector2(x, y)));
  m.add(cut(roof, -2.4, 0.35, 0.1), BLUE);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = mid + (i - (n - 1) / 2) * (w / n);
    if (i === 3) { m.add(box(1.05, 1.62, 0.14, 0.06), RED, [x, 0.8, -0.08]); for (const s of [-1, 1]) m.add(box(0.42, 1.4, 0.16, 0.03), PANE, [x + s * 0.23, 0.72, -0.07]); continue; }
    m.add(box(1.0, 1.2, 0.14, 0.06), WHITE, [x, 1.1, -0.08]);
    m.add(box(0.86, 1.06, 0.16, 0.04), PANE, [x, 1.1, -0.08]);
  }
  // A little plane's picture over the door.
  m.add(rod(0.44, 0.16, 'z', 36), WHITE, [mid, h + 0.42, 0.36]);
  m.add(cut(outline(star(0.3, 0.13), 0.03), 0, 0.06, 0.02), GOLD, [mid, h + 0.42, 0.44]);
  for (const px of [130, 1640, 1870]) { const p = floor(px, 860); m.add(rod(0.11, 1.3, 'y', 14), TRUNK, [p[0], 0.65, -0.7]); m.add(ball(0.68, 24), LEAF, [p[0], 1.7, -0.7]); m.add(ball(0.44, 22), LEAF_LIGHT, [p[0] + 0.22, 2.2, -0.6]); }
  return m.done();
}

function runway(): T.Group {
  const { m, floor } = place('airport.bg-runway', 830);
  sky(m, [[-4.6, 4.9, 1], [4, 5.4, 0.8]]);
  m.add(sheet(60, 40), GRASS, [0, 0, 16], [-Math.PI / 2, 0, 0]);
  const [a, b] = [floor(1000, 920)[2], floor(1000, 1180)[2]];
  m.add(sheet(60, b - a), TAR, [0, 0.03, (a + b) / 2], [-Math.PI / 2, 0, 0]);
  for (const z of [a + 0.25, b - 0.25]) m.add(sheet(60, 0.16), WHITE, [0, 0.05, z], [-Math.PI / 2, 0, 0]);
  return m.done();
}

/** High up: the sea far below, green islands with tiny trees and houses. */
function high(): T.Group {
  const { m, floor } = place('airport.bg-sky', 1080);
  m.add(sheet(80, 40), mat('#a6defc', { flat: true }), [0, 0, -30]);
  sky(m, [], false);
  const sea = mat('#58b8f2', { rough: 0.35, coat: 0.5 });
  m.add(sheet(80, 40), sea, [0, 0.3, 14], [-Math.PI / 2, 0, 0]);
  m.add(box(80, 6, 0.2, 0.01, 1), sea, [0, -2.7, -5.2]);
  const sand = mat('#ecd9a0', { rough: 0.95 });
  for (const [px, py, w, d] of [[420, 1220, 3.1, 1.2], [1500, 1260, 3.4, 1.3], [980, 1330, 1.7, 0.7]]) {
    const p = floor(px, py);
    m.add(ball(1, 40), sand, [p[0], 0.25, p[2]], [0, 0, 0], [w, 0.22, d]);
    m.add(ball(1, 40), GRASS, [p[0], 0.32, p[2]], [0, 0, 0], [w * 0.86, 0.34, d * 0.82]);
    for (let i = 0; i < 6; i++) { const t = (i / 5 - 0.5) * 1.3; const x = p[0] + t * w; const z = p[2] + (i % 2 ? 0.25 : -0.3) * d; m.add(ball(0.15, 14), i % 3 ? LEAF : LEAF_LIGHT, [x, 0.72, z]); m.add(rod(0.03, 0.2, 'y', 8), TRUNK, [x, 0.55, z]); }
    const x = p[0] + w * 0.12;
    m.add(box(0.36, 0.28, 0.3, 0.03), CREAM, [x, 0.75, p[2] + 0.1]);
    m.add(cut(outline([[-0.26, 0], [0.26, 0], [0, 0.24]], 0.02), -0.2, 0.2, 0.02), RED, [x, 0.88, p[2] + 0.1]);
  }
  return m.done();
}

export function airport(): T.Group[] {
  return [...plane(), bag('bag-big', 290, 300, '#4da3ff', '#2f7fd6', 'plane'), bag('bag-middle', 216, 216, '#ffc93d', '#f08a2c', 'paw'), bag('bag-small', 144, 140, '#ff8fc0', '#d95f98'), duck(), ...cart(), stairs(), ...clouds(), starry(), balloon(), palm(), umbrella(), windsock(), ...small(), apron(), runway(), high()];
}
