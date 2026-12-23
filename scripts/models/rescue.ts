/**
 * THE FIRE RESCUE GAME's 3D models. The fire truck is the garage's (firetruck.glb); here are the
 * pieces it gets for this game. LIVE (they move): the ladder that grows, its basket, the trim with an
 * empty hose reel, the wheel. PHOTOS: helmet, hose, kitten, kite, big tree, station, park, campfire, cars.
 * Joints are where the flat drawings have them (scripts/make-rescue-art.py).
 */
import * as T from 'three';
import { FIRE_TRUCK_LAYOUT as L } from '../../src/activities/fire-truck/layout.ts';
import { sky } from './city.ts';
import { C, carve, clay, ell, grad, limb, melt, mix, type Shape, sstep, touch, V } from './clay.ts';
import { soft, standing } from './construction.ts';
import { trim } from './firetruck.ts';
import { campfire, moments, wheel } from './garage.ts';
import { CHROME, DARK, STEEL } from './look.ts';
import { patch, photosOf, place, star } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('rescue');
const RED = mat('#ff5a4d', { rough: 0.35, coat: 0.6 });
const RED_DEEP = mat('#d43c38', { rough: 0.4, coat: 0.5 });
const YELLOW = mat('#ffc93d', { rough: 0.38, coat: 0.5 });
const GOLD = mat('#ffc62e', { rough: 0.25, coat: 1, metal: 0.15 });
const HOSE = mat('#ffcb45', { rough: 0.5, coat: 0.3 });
const HOSE_DEEP = mat('#f5a92c', { rough: 0.5, coat: 0.3 });
const WHITE = mat('#ffffff', { rough: 0.4, coat: 0.5, glow: 0.14, glowColor: '#a8ceff' });
const LEAF = mat('#5fb844', { rough: 0.75 });
const LEAF_LIGHT = mat('#74c955', { rough: 0.75 });
const BARK = mat('#a8703f', { rough: 0.8 });

/** Something from the garage, under this game's name (so the whole garage need not load). */
const borrow = (groups: T.Group[], sharp?: number) => groups.map((g) => {
  const key = g.name.replace('garage.', 'rescue.');
  g.name = key;
  g.userData = { ...g.userData, key };
  if (sharp && g.userData.photo) g.userData.photo = { ...g.userData.photo, sharp };
  return g;
});

/** The ladder, tipped toward us so its rungs show. Its joint is at (0, 0); each section slides out of the one before. */
function ladder(): T.Group[] {
  const LEAN = 0.62;
  const LONG = 3.5;
  const section = (name: string, half: number, rail: T.Material, up: number, thick: number) => {
    const m = new Model(`rescue.${name}`);
    const at = (x: number, across: number): N3 => [x, up + Math.sin(-LEAN) * across, Math.cos(LEAN) * across + 0.1];
    for (const s of [-1, 1]) m.add(box(LONG, thick, thick * 0.9, 0.05), rail, at(LONG / 2, s * half), [LEAN, 0, 0]);
    for (let x = 0.28; x < LONG - 0.1; x += 0.4) m.add(rod(0.05, half * 2, 'z', 12), CHROME, at(x, 0), [LEAN, 0, 0]);
    return m;
  };
  const base = section('ladder-base', 0.42, mat('#f3f6fa', { rough: 0.3, coat: 0.6 }), 0, 0.16);
  // (The joint: a round turntable post.)
  base.add(rod(0.26, 0.5, 'z', 28), STEEL, [0, 0, 0.05]);
  base.add(rod(0.16, 0.7, 'z', 24), CHROME, [0, 0, 0.05]);
  const top = section('ladder-top', 0.3, YELLOW, 0.05, 0.12);
  const basket = new Model('rescue.ladder-basket');
  basket.add(cut(outline([[-0.54, 0.22], [0.54, 0.22], [0.42, -0.36], [-0.42, -0.36]], 0.08), -0.42, 0.42, 0.06), RED);
  basket.add(box(1.24, 0.13, 1.0, 0.06), CHROME, [0, 0.24, 0]);
  basket.add(cut(outline(star(0.19, 0.09), 0.02), 0.42, 0.47, 0.02), YELLOW, [0, -0.07, 0]);
  return [base.done(), top.done(), basket.done()];
}

/** The helmet, standing at (0, 0, 0): a dome with a comb on top, a brim that is longer behind, a gold badge. */
function helmet(m: Model): void {
  m.add(turned([[1.0, 0], [1.02, 0.1], [0.98, 0.42], [0.82, 0.74], [0.5, 0.96], [0, 1.02]], 56), RED);
  m.add(turned([[0.9, -0.02], [1.24, -0.12], [1.34, -0.1], [1.34, -0.04], [1.2, 0.04], [0.98, 0.1]], 60), RED_DEEP, [0, 0, -0.12], [0.1, 0, 0], [1, 1, 1.14]);
  m.add(pipe(Array.from({ length: 15 }, (_, i): N3 => { const t = (i / 14) * Math.PI; return [0, 0.03 + Math.sin(t) * 1.03, Math.cos(t) * 1.0]; }), 0.09, 48), RED_DEEP);
  m.add(cut(outline([[-0.34, 0.86], [0.34, 0.86], [0.34, 0.42], [0, 0.12], [-0.34, 0.42]], 0.1), 0.92, 1.08, 0.05), GOLD, [0, 0.02, 0.02], [-0.12, 0, 0]);
  m.add(cut(outline(star(0.19, 0.09), 0.02), 1.08, 1.14, 0.02), WHITE, [0, 0.58, 0.0], [-0.06, 0, 0]);
}

const FUR = Object.assign(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.3, clearcoatRoughness: 0.38 }), { name: 'kitten-fur' });
/** A little orange kitten, sitting and looking at us (made of the same clay as Bear and the farm animals). */
function kitten(): T.Group {
  const m = photo('kitten', { ...standing(172, 0), pitch: 0.12, margin: 30, sharp: 1.8 });
  const [orange, cream, stripe, pink] = ['#ff9c3f', '#fff0d8', '#df7422', '#ff9d96'].map(C);
  const ear = (s: number, y: number, z: number, r: number) => limb(s, y, z, [0.34, 1.32, 0.05], [0.46, 1.66, 0.06], r, 0.035);
  const f: Shape = (x, y, z) => {
    const s = Math.abs(x);
    let d = ell(x, y, z, [0, 0.4, 0], [0.42, 0.44, 0.38]);
    d = melt(d, ell(s, y, z, [0.3, 0.2, 0.08], [0.2, 0.2, 0.28]), 0.08);
    d = melt(d, ell(s, y, z, [0.18, 0.1, 0.34], [0.14, 0.1, 0.17]), 0.05);
    let h = melt(ell(x, y, z, [0, 1.06, 0.1], [0.56, 0.46, 0.44]), ell(s, y, z, [0.3, 0.95, 0.2], [0.28, 0.24, 0.3]), 0.12);
    h = melt(h, ell(s, y, z, [0.09, 0.9, 0.5], [0.14, 0.1, 0.1]), 0.05);
    h = melt(h, carve(ear(s, y, z, 0.17), limb(s, y, z, [0.35, 1.34, 0.22], [0.45, 1.58, 0.17], 0.09, 0.02), 0.03), 0.05);
    d = melt(d, h, 0.06);
    // (The tail curls up at its side.)
    const tail = Math.min(limb(x, y, z, [0.3, 0.14, -0.15], [0.68, 0.24, -0.05], 0.1, 0.11), limb(x, y, z, [0.68, 0.24, -0.05], [0.74, 0.62, 0], 0.11, 0.1));
    return Math.max(melt(d, tail, 0.05), -y);
  };
  m.add(clay(f, [-0.8, -0.05, -0.55], [0.95, 1.85, 0.75], 0.032, [0, 0, 0], (p) => {
    const s = Math.abs(p.x);
    let c = orange;
    const bands = p.y > 1.2 && p.z > -0.1 ? sstep(0.05, 0.02, Math.min(s, Math.abs(s - 0.15))) * sstep(1.24, 1.32, p.y) * (s < 0.24 ? 1 : 0) : 0;
    c = mix(c, stripe, bands);
    if (p.y < 0.75) c = mix(c, stripe, (s > 0.26 ? 1 : 0) * sstep(0.35, 0.7, Math.sin(p.y * 24)));
    c = mix(c, cream, sstep(0.06, 0, ell(s, p.y, p.z, [0.1, 0.9, 0.5], [0.2, 0.14, 0.14])));
    c = mix(c, cream, sstep(0.05, -0.02, ell(p.x, p.y, p.z, [0, 0.42, 0.38], [0.22, 0.26, 0.2])));
    c = mix(c, cream, sstep(0.04, 0, ell(s, p.y, p.z, [0.18, 0.08, 0.44], [0.15, 0.12, 0.14])));
    if (p.y > 0.6 && p.x > 0.6 && p.y < 0.8) c = cream;
    if (p.z > 0.08 && p.y > 1.3 && s > 0.24) c = mix(c, pink, sstep(0.04, 0, limb(s, p.y, p.z, [0.35, 1.36, 0.18], [0.45, 1.56, 0.15], 0.08, 0.02)));
    return mix(c, pink, sstep(1, 0.4, Math.hypot((s - 0.38) / 0.12, (p.y - 0.92) / 0.07)) * (p.z > 0.2 ? 0.7 : 0));
  }), FUR);
  const on = (x: number, y: number, out = 0): N3 => { const p = touch(f, V(x, y, 3), V(0, 0, -1)); return p.addScaledVector(grad(f, p.x, p.y, p.z), out).toArray() as N3; };
  const line = mat('#3d2016', { rough: 0.5 });
  for (const s of [-1, 1]) {
    const e = on(s * 0.23, 1.06);
    m.add(ball(1, 24), mat('#2a1510', { rough: 0.12, coat: 1 }), e, [0, s * 0.35, 0], [0.105, 0.13, 0.06]);
    m.add(ball(1, 12), mat('#ffffff', { flat: true }), [e[0] - 0.032, e[1] + 0.05, e[2] + 0.052], [0, 0, 0], [0.034, 0.036, 0.014]);
    m.add(pipe(Array.from({ length: 7 }, (_, i) => on(s * (i / 6) * 0.13, 0.875 - 0.045 * Math.sin((i / 6) * Math.PI), 0.004)), 0.014, 14), line);
    for (const dy of [0.03, -0.05]) { const p = on(s * 0.2, 0.92); m.add(pipe([p, [s * 0.4, 0.92 + dy * 0.6, p[2] + 0.04], [s * 0.66, 0.92 + dy * 1.6, p[2] - 0.04]], 0.009, 8), WHITE); }
  }
  m.add(ball(1, 16), mat('#ff7f95', { rough: 0.3, coat: 0.7 }), on(0, 0.945, 0.01), [0, 0, 0], [0.055, 0.038, 0.035]);
  return m.done();
}

function kite(): T.Group {
  const m = photo('kite', { yaw: -0.12, pitch: 0.06, margin: 30, sharp: 1.6 });
  const at = (pts: P2[]) => pts.map(([x, y]): P2 => [(x - 85) / 100, (150 - y) / 100]);
  const [top, left, mid, right, low]: P2[] = [[85, 8], [12, 78], [85, 78], [158, 78], [85, 194]];
  for (const [pts, color] of [[[top, mid, left], '#ff5f57'], [[top, right, mid], '#ffcf3f'], [[left, mid, low], '#4da3ff'], [[mid, right, low], '#74d04a']] as Array<[P2[], string]>) m.add(cut(outline(at(pts), 0.01), -0.05, 0.05, 0.04), soft(color));
  const rail = mat('#fff3df', { rough: 0.5 });
  m.add(rod(0.028, 1.86, 'y', 12), rail, [0, 0.49, 0.07]);
  m.add(rod(0.028, 1.44, 'x', 12), rail, [0, 0.72, 0.07]);
  m.add(pipe([[0, -0.42, 0], [-0.14, -0.66, 0], [0.08, -0.94, 0], [0.05, -1.36, 0]], 0.022, 30), rail);
  for (const [x, y, c, turn] of [[-0.1, -0.7, '#ffcf3f', 0.4], [0.1, -1.08, '#ff5f57', -0.35]] as Array<[number, number, string, number]>) {
    for (const s of [-1, 1]) m.add(cut(outline([[0, 0], [0.24, 0.13], [0.24, -0.13]].map(([a, b]): P2 => [a * s, b]) , 0.03), -0.04, 0.04, 0.03), soft(c), [x, y, 0.03], [0, 0, turn]);
    m.add(ball(0.06, 14), soft(c), [x, y, 0.05]);
  }
  return m.done();
}

/** The big tree (800 x 960): the kitten's branch reaches left, about halfway up. */
function tree(): T.Group {
  const m = photo('tree', { yaw: 0, pitch: 0.12, margin: 60, at: [0, -4.68], distance: 40 });
  const x = (px: number) => (px - 400) / 100;
  const y = (py: number) => (944 - py) / 100;
  patch(m, 2.6, 1.1, x(520));
  m.add(rod(0.62, 4.6, 'y', 30, 0.46), BARK, [x(512), 2.3, 0]);
  for (const [dx, dz, turn] of [[-0.6, 0.2, 0.5], [0.62, 0.15, -0.5], [0.1, 0.55, 0]]) m.add(ball(1, 20), BARK, [x(512) + dx, 0.14, dz], [0, 0, turn], [0.42, 0.22, 0.3]);
  m.add(pipe([[x(520), y(570), 0.1], [x(400), y(512), 0.3], [x(230), y(496), 0.4], [x(70), y(500), 0.4]], 0.23, 40), BARK);
  m.add(ball(0.23, 20), BARK, [x(70), y(500), 0.4]);
  for (const [px, py, r] of [[44, 474, 0.3], [90, 456, 0.22], [26, 512, 0.2]]) m.add(ball(r, 24), LEAF_LIGHT, [x(px), y(py), 0.2], [0, 0, 0], [1.15, 0.8, 0.9]);
  // Round clouds of leaves, each with smaller ones around it.
  const crown: Array<[number, number, number, number]> = [[640, 420, 1.35, 0], [385, 330, 1.3, 0.1], [520, 230, 1.6, -0.2], [520, 420, 1.3, 0.5], [670, 270, 1.15, 0.2], [450, 160, 0.9, 0.2], [600, 140, 0.85, 0]];
  crown.forEach(([px, py, r, z], i) => {
    m.add(ball(r, 44), i % 2 ? LEAF_LIGHT : LEAF, [x(px), y(py), z]);
    for (let k = 0; k < 7; k++) { const a = i + (k / 7) * Math.PI * 2; m.add(ball(r * 0.36, 16), (i + k) % 2 ? LEAF : LEAF_LIGHT, [x(px) + Math.cos(a) * r * 0.78, y(py) + Math.sin(a) * r * 0.78, z + r * 0.35]); }
  });
  for (const [px, py] of [[330, 390], [600, 330], [690, 440], [470, 250], [560, 160]]) m.add(ball(0.13, 18), soft('#ff5f57'), [x(px), y(py), 1.62]);
  return m.done();
}

function station(): T.Group {
  const { m, wall } = place('rescue.bg-station', 900);
  sky(m, [[-7.6, 5.4, 0.9], [7.4, 5.2, 0.9]]);
  m.add(sheet(60, 30), mat('#b4bdc8', { rough: 0.92 }), [0, 0, 11.9], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) m.add(sheet(24, 9), mat('#6fae57', { rough: 0.95 }), [s * 18.7, 0.01, -1.6], [-Math.PI / 2, 0, 0]);
  const brick = mat('#ee7f6b', { rough: 0.8 });
  const line = mat('#d96a58', { rough: 0.85 });
  const cream = mat('#fff0d6', { rough: 0.6 });
  const [a, b] = [wall(420, 330), wall(1660, 330)];
  const h = a[1];
  m.add(box(b[0] - a[0], h, 3, 0.06), brick, [(a[0] + b[0]) / 2, h / 2, -1.6]);
  for (let i = 1; i * 0.34 < h; i++) m.add(box(b[0] - a[0] + 0.02, 0.025, 0.04, 0.01, 1), line, [(a[0] + b[0]) / 2, i * 0.34, -0.095]);
  m.add(box(b[0] - a[0] + 0.6, 0.5, 3.4, 0.14), cream, [(a[0] + b[0]) / 2, h + 0.1, -1.5]);
  // The little tower with the bell.
  const [t0, t1, top] = [wall(900, 300), wall(1180, 300), wall(1040, 176)];
  const mid = (t0[0] + t1[0]) / 2;
  for (const s of [-1, 1]) m.add(box(0.4, top[1] - h, 1.4, 0.06), brick, [mid + s * ((t1[0] - t0[0]) / 2 - 0.2), (top[1] + h) / 2, -0.8]);
  m.add(box(t1[0] - t0[0], top[1] - h, 0.2, 0.04), line, [mid, (top[1] + h) / 2, -1.4]);
  m.add(cut(outline([[-1.85, 0], [1.85, 0], [0, 1.05]], 0.12), -1.6, 0.1, 0.08), soft('#4da3ff'), [mid, top[1], 0]);
  m.add(turned([[0.5, -0.4], [0.42, -0.28], [0.32, 0.1], [0.2, 0.3], [0, 0.36]], 36), GOLD, [mid, h + 0.85, -0.3]);
  m.add(ball(0.11, 16), DARK, [mid, h + 0.44, -0.3]);
  // Two big doors, half open.
  for (const px of [850, 1250]) {
    const [p, r] = [wall(px, 440), wall(px + 350, 440)];
    const [w, x] = [r[0] - p[0], (p[0] + r[0]) / 2];
    m.add(box(w + 0.36, p[1] + 0.18, 0.12, 0.06), cream, [x, (p[1] + 0.18) / 2, -0.08]);
    m.add(box(w, p[1], 0.1, 0.03), mat('#55646f', { rough: 0.9 }), [x, p[1] / 2, -0.04]);
    for (let i = 0; i < 4; i++) m.add(rod(0.19, w, 'x', 16), mat('#e7ecf2', { rough: 0.4, metal: 0.15 }), [x, p[1] - 0.18 - i * 0.33, 0.03]);
  }
  // The small yellow door, a window with a striped awning.
  const [d0, d1] = [wall(530, 620), wall(690, 620)];
  const dx = (d0[0] + d1[0]) / 2;
  m.add(box(d1[0] - d0[0] + 0.24, d0[1] + 0.12, 0.12, 0.08), cream, [dx, (d0[1] + 0.12) / 2, -0.06]);
  m.add(box(d1[0] - d0[0], d0[1], 0.16, 0.1), YELLOW, [dx, d0[1] / 2, -0.05]);
  m.add(ball(0.08, 14), CHROME, [d1[0] - 0.22, d0[1] * 0.45, 0.08]);
  const win = wall(610, 490);
  m.add(box(2.1, 1.15, 0.14, 0.06), cream, [win[0], win[1], -0.06]);
  m.add(box(1.86, 0.92, 0.16, 0.04), mat('#a8dcff', { rough: 0.1, coat: 1 }), [win[0], win[1], -0.05]);
  for (let k = 0; k < 8; k++) m.add(box(0.29, 0.07, 0.7, 0.03), k % 2 ? WHITE : RED, [win[0] - 1.02 + k * 0.29, win[1] + 0.72, 0.18], [0.55, 0, 0]);
  return m.done();
}

function park(): T.Group {
  const { m, floor } = place('rescue.bg-park', 850);
  sky(m, [[-7, 5.2, 1], [6.4, 5.6, 0.9], [0.6, 6.0, 0.6]]);
  m.add(sheet(60, 34), mat('#7cc956', { rough: 0.95 }), [0, 0, 13.4], [-Math.PI / 2, 0, 0]);
  // A sandy path where the truck stands.
  const [p0, p1] = [floor(1000, 950)[2], floor(1000, 1090)[2]];
  m.add(sheet(60, p1 - p0), mat('#e8cf9c', { rough: 0.95 }), [0, 0.01, (p0 + p1) / 2], [-Math.PI / 2, 0, 0]);
  // Bushes and small round trees far behind.
  for (const [px, r] of [[70, 0.9], [330, 0.6], [640, 0.75], [1010, 0.55], [1500, 0.7], [1900, 0.95]]) { const p = floor(px, 852); for (const [dx, k] of [[-0.8, 0.7], [0, 1], [0.8, 0.75]]) m.add(ball(r * k, 20), dx ? LEAF : LEAF_LIGHT, [p[0] + dx * r, r * k * 0.6, -0.5], [0, 0, 0], [1, 0.9, 0.8]); }
  for (const px of [190, 830, 1330, 1720]) { const p = floor(px, 856); m.add(rod(0.12, 1.4, 'y', 14), BARK, [p[0], 0.7, -0.7]); m.add(ball(0.72, 22), LEAF, [p[0], 1.8, -0.7]); m.add(ball(0.46, 24), LEAF_LIGHT, [p[0] + 0.25, 2.35, -0.6]); }
  // Flowers in the grass.
  let n = 0;
  for (const [px, py] of [[120, 1220], [300, 1290], [520, 1180], [760, 1280], [1000, 1200], [1240, 1300], [1480, 1190], [1700, 1270], [1880, 1180], [240, 905], [900, 900], [1580, 905]]) {
    const p = floor(px, py);
    const petal = soft(['#ffffff', '#ffd84d', '#ff9fc6'][n++ % 3]);
    for (let k = 0; k < 5; k++) m.add(ball(0.07, 8), petal, [p[0] + Math.cos(k * 1.257) * 0.09, 0.12, p[2] + Math.sin(k * 1.257) * 0.09], [0, 0, 0], [1, 0.6, 1]);
    m.add(ball(0.06, 8), YELLOW, [p[0], 0.15, p[2]]);
  }
  return m.done();
}

export function rescue(): T.Group[] {
  const details = trim(new Model('rescue.truck-details', {}, [L.details.x / 100, -L.details.y / 100, 0]), false).done();
  const hat = photo('helmet', { yaw: -0.25, pitch: 0.2, margin: 40, at: [0, -0.42], sharp: 1.5 });
  const inner = new Model('inner');
  helmet(inner);
  const whole = inner.done();
  for (const o of whole.children) { const mesh = o as T.Mesh; hat.add(mesh.geometry, mesh.material as T.Material, [0, 0, 0], [0, 0, 0], 0.76); }

  const hose = photo('hose', { yaw: -0.28, pitch: 0.24, margin: 24, sharp: 1.5 });
  hose.add(rod(0.62, 0.16, 'z', 48), HOSE_DEEP);
  for (const [i, r] of [0.58, 0.42, 0.27].entries()) hose.add(ring(r, 0.095, 52, 14), i % 2 ? HOSE_DEEP : HOSE, [0, 0, 0.08]);
  hose.add(rod(0.16, 0.36, 'z', 28), RED, [0, 0, 0.06]);

  // The ladder that waits to be packed, seen from the front.
  const item = photo('ladder-item', { yaw: -0.12, pitch: 0.3, margin: 30, sharp: 1.4 });
  for (const s of [-1, 1]) item.add(box(3.4, 0.15, 0.16, 0.06), YELLOW, [0, s * 0.3, 0]);
  for (let x = -1.5; x < 1.6; x += 0.42) item.add(rod(0.05, 0.6, 'y', 14), CHROME, [x, 0, 0]);

  const nozzle = photo('nozzle', { yaw: -0.2, pitch: 0.16, margin: 20, sharp: 1.5 });
  const P = (px: number) => (px - 95) / 100;
  nozzle.add(rod(0.17, 0.86, 'x', 28), HOSE, [P(51), 0, 0]);
  for (const px of [18, 80]) nozzle.add(rod(0.21, 0.12, 'x', 28), CHROME, [P(px), 0, 0]);
  nozzle.add(rod(0.26, 0.52, 'x', 32, 0.17), RED, [P(114), 0, 0]);
  nozzle.add(rod(0.25, 0.38, 'x', 32), CHROME, [P(156), 0, 0]);
  nozzle.add(rod(0.19, 0.4, 'x', 32), DARK, [P(156) + 0.004, 0, 0]);

  const line = photo('hose-line', { yaw: 0, pitch: 0.2, margin: 40, at: [0, 0] });
  const Q = (px: number, py: number, z = 0): N3 => [(px - 280) / 100, (110 - py) / 100, z];
  line.add(pipe([Q(548, 16), Q(494, 50), Q(480, 130, 0.1), Q(440, 184, 0.3), Q(330, 198, 0.4), Q(200, 186, 0.1), Q(8, 180)], 0.105, 70), HOSE);

  return [
    ...ladder(), details, hat.done(), hose.done(), item.done(), nozzle.done(), line.done(), kitten(), kite(), tree(), station(), park(),
    ...borrow(wheel()), ...borrow(campfire(), 1.6),
    ...borrow(moments().filter((g) => g.name.includes('toy-car')), 2.6),
  ];
}
