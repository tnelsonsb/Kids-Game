/**
 * ZIP'S ROOFTOP SWING and the Whoosh Squad's town, all photographed while the game loads: tall houses to land
 * on, the tower, the hook, the awning, balloons, teddies, what Zip puts on, and the places behind.
 * Each one stands where the flat picture stands (scripts/make-hero-art.py): the windows of a lit house lie
 * exactly on its dark ones.
 */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { C, clay, ell, melt, type Shape, sstep } from './clay.ts';
import { zipGear } from './heroes.ts';
import { photosOf, place, star } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('swing');
export const FRAME = mat('#fff3e2', { rough: 0.55, coat: 0.2, glow: 0.08, glowColor: '#cfe4ff' });
export const PANE = mat('#8fd3f5', { rough: 0.1, coat: 1 });
const LIT = mat('#ffdc7a', { flat: true, name: 'no-shadow-lit' });
export const GOLD = mat('#ffc93d', { rough: 0.32, coat: 0.6 });
const ORANGE = soft('#ff8a4c');

// --- houses ----------------------------------------------------------------------------------------------------

/** Where the windows are, from the middle of the ground. */
const ROWS = [6.05, 4.45, 2.85];
const COLS = [-1.12, 0, 1.12];
const HOUSE = { ...standing(760, 0), margin: 60 };

function house(n: number, color: string, extras: (m: Model) => void): T.Group {
  const m = photo(`house-${n}`, HOUSE);
  const wall = mat(color, { rough: 0.7 });
  m.add(box(3.8, 7.3, 2.2, 0.08), wall, [0, 3.65, 0]);
  // The roof he lands on: a thick rim, a floor a little lower.
  m.add(box(4.16, 0.42, 2.56, 0.12, 3), FRAME, [0, 7.35, 0]);
  m.add(box(3.6, 0.05, 2.0, 0.02), mat('#e9c9a4', { rough: 0.9 }), [0, 7.57, 0]);
  m.add(box(3.94, 0.14, 2.34, 0.05), FRAME, [0, 3.65 + 1.95, 0]);
  for (const y of ROWS) for (const x of COLS) {
    m.add(box(0.82, 1.08, 0.14, 0.09, 3), FRAME, [x, y, 1.1]).add(box(0.58, 0.84, 0.14, 0.05), PANE, [x, y, 1.13]);
    m.add(box(0.05, 0.84, 0.16, 0.02), FRAME, [x, y, 1.13]).add(box(0.95, 0.12, 0.3, 0.05), FRAME, [x, y - 0.56, 1.18]);
  }
  m.add(cut(outline([[-0.5, 0], [0.5, 0], [0.5, 1.5], [-0.5, 1.5]], 0.3), 0, 0.12, 0.04), FRAME, [0, 0, 1.08]);
  m.add(cut(outline([[-0.37, 0], [0.37, 0], [0.37, 1.36], [-0.37, 1.36]], 0.25), 0, 0.14, 0.04), ORANGE, [0, 0, 1.11]).add(ball(0.06, 12), GOLD, [0.22, 0.65, 1.28]);
  extras(m);
  return m.done();
}
/** Flower box under a window. */
const flowers = (m: Model, x: number, y: number, color: string) => {
  m.add(box(0.95, 0.26, 0.34, 0.08), soft('#c98455'), [x, y - 0.66, 1.3]);
  for (let i = 0; i < 5; i++) m.add(ball(0.13, 14), mat('#5fbb52', { rough: 0.6 }), [x - 0.36 + i * 0.18, y - 0.5, 1.32]).add(ball(0.1, 14), soft(i % 2 ? color : '#fff3df'), [x - 0.36 + i * 0.18, y - 0.4 + 0.05 * (i % 2), 1.38]);
};
/** Standing at the back of the roof, off to the side: never where he lands. */
const chimney = (m: Model, x: number) => m.add(box(0.5, 0.9, 0.5, 0.05), mat('#cf7f5e', { rough: 0.8 }), [x, 7.95, -0.65]).add(box(0.64, 0.16, 0.64, 0.06), FRAME, [x, 8.42, -0.65]);

function houses(): T.Group[] {
  const lit = photo('house-lit', HOUSE);
  for (const y of ROWS) for (const x of COLS) for (const s of [-1, 1]) lit.add(box(0.265, 0.84, 0.14, 0.03), LIT, [x + s * 0.158, y, 1.135]);
  return [
    house(1, '#ff957f', (m) => { chimney(m, 1.35); for (const x of [-1.12, 1.12]) flowers(m, x, 4.45, '#ffcf4a'); }),
    house(2, '#86aef5', (m) => {
      // A little water tower.
      m.add(rod(0.36, 0.62, 'y', 28), mat('#c98455', { rough: 0.7 }), [-1.35, 8.25, -0.6]).add(rod(0.42, 0.32, 'y', 28, 0.04), soft('#ff7f6b'), [-1.35, 8.7, -0.6]);
      for (const [x, z] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) m.add(rod(0.035, 0.5, 'y', 8), mat('#5b6b8c', { rough: 0.5 }), [-1.35 + x, 7.75, -0.6 + z]);
      flowers(m, 0, 6.05, '#ff9fc6');
    }),
    house(3, '#ffcf62', (m) => { chimney(m, -1.3); flowers(m, -1.12, 6.05, '#ff7f6b'); flowers(m, 1.12, 6.05, '#8fb4f4'); }),
    house(4, '#86d4a0', (m) => {
      // A roof garden, two round bushes.
      for (const [x, r] of [[1.2, 0.34], [1.62, 0.26]]) m.add(rod(r * 0.7, 0.3, 'y', 22), soft('#ff8a4c'), [x, 7.72, -0.6]).add(ball(r, 22), mat('#4fae4c', { rough: 0.75 }), [x, 7.98 + r * 0.4, -0.6]);
      flowers(m, 0, 4.45, '#ffcf4a');
    }),
    lit.done(),
  ];
}

const TOWER_ROWS = [8.7, 7.2, 5.7, 4.2, 2.7];
function tower(): T.Group[] {
  const pose = { ...standing(1060, 0), margin: 60 };
  const m = photo('tower', pose);
  const lit = photo('tower-lit', pose);
  m.add(box(4.2, 10.2, 2.6, 0.1), mat('#bd9bf0', { rough: 0.65 }), [0, 5.1, 0]);
  m.add(box(4.75, 0.5, 3.1, 0.16, 3), GOLD, [0, 10.3, 0]).add(box(4.1, 0.05, 2.5, 0.02), mat('#f4d9a6', { rough: 0.9 }), [0, 10.56, 0]);
  m.add(box(4.5, 0.24, 2.9, 0.1), GOLD, [0, 1.95, 0]);
  // A big round clock with a sleepy smile over the door... no numbers to read.
  for (const y of TOWER_ROWS) for (const x of COLS) {
    const arch = (w: number, h: number) => cut(outline([[-w, -h], [w, -h], [w, h], [-w, h]], w * 0.98), 0, 0.13, 0.05, 10);
    m.add(arch(0.42, 0.55), FRAME, [x, y, 1.27]).add(arch(0.29, 0.42), PANE, [x, y, 1.31]);
    lit.add(arch(0.29, 0.42), LIT, [x, y, 1.32]);
  }
  m.add(cut(outline([[-0.62, 0], [0.62, 0], [0.62, 1.6], [-0.62, 1.6]], 0.5), 0, 0.14, 0.05), FRAME, [0, 0, 1.27]);
  m.add(cut(outline([[-0.47, 0], [0.47, 0], [0.47, 1.45], [-0.47, 1.45]], 0.4), 0, 0.16, 0.05), ORANGE, [0, 0, 1.31]).add(ball(0.07, 12), GOLD, [0.3, 0.7, 1.5]);
  for (const s of [-1, 1]) m.add(box(0.12, 0.9, 0.12, 0.04), mat('#5b6b8c', { rough: 0.4 }), [s * 2.0, 10.95, -1.1]).add(ball(0.17, 18), GOLD, [s * 2.0, 11.45, -1.1]);
  return [m.done(), lit.done()];
}

// --- up in the air -----------------------------------------------------------------------------------------------

const BEAR: [T.Color, T.Color] = [C('#c98d58'), C('#f3d3a6')];
function teddy(): T.Group {
  const m = photo('teddy', { yaw: -0.18, pitch: 0.1, margin: 24, sharp: 2 });
  const parts: Shape[] = [
    (x, y, z) => ell(x, y, z, [0, 0.3, 0], [0.43, 0.41, 0.38]),
    (x, y, z) => ell(x, y, z, [0, -0.38, 0], [0.4, 0.38, 0.34]),
    ...[-1, 1].flatMap((s): Shape[] => [
      (x, y, z) => ell(x, y, z, [s * 0.34, 0.62, -0.02], [0.17, 0.17, 0.1]),
      (x, y, z) => ell(x, y, z, [s * 0.44, -0.2, 0.12], [0.15, 0.2, 0.16]),
      (x, y, z) => ell(x, y, z, [s * 0.3, -0.62, 0.24], [0.18, 0.17, 0.24]),
    ]),
  ];
  const body: Shape = (x, y, z) => parts.reduce((d, f) => melt(d, f(x, y, z), 0.045), 9);
  // The muzzle, the tummy, the ears' insides and the soles are lighter.
  const spots: Array<[N3, number]> = [[[0, 0.18, 0.42], 0.2], [[0, -0.38, 0.36], 0.24], [[-0.34, 0.62, 0.1], 0.1], [[0.34, 0.62, 0.1], 0.1], [[-0.3, -0.62, 0.5], 0.12], [[0.3, -0.62, 0.5], 0.12]];
  const color = (p: T.Vector3) => BEAR[0].clone().lerp(BEAR[1], Math.max(...spots.map(([c, r]) => 1 - sstep(r * 0.8, r * 1.25, p.distanceTo(new T.Vector3(...c))))));
  const fur = Object.assign(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.75, clearcoat: 0.1 }), { name: 'teddy-fur' });
  m.add(clay(body, [-0.75, -0.95, -0.6], [0.75, 0.95, 0.75], 0.05, [0, 0, 0], color as never), fur);
  const dark = mat('#3a1c10', { rough: 0.2, coat: 1 });
  m.add(ball(1, 18), mat('#f3d3a6', { rough: 0.7 }), [0, 0.19, 0.36], [0, 0, 0], [0.19, 0.14, 0.12]);
  m.add(ball(0.075, 14), dark, [0, 0.26, 0.46], [0, 0, 0], [1, 0.75, 0.7]);
  for (const s of [-1, 1]) m.add(ball(0.055, 14), dark, [s * 0.17, 0.4, 0.355]);
  m.add(pipe([[-0.09, 0.14, 0.46], [0, 0.1, 0.485], [0.09, 0.14, 0.46]], 0.016, 10), dark);
  const bow = soft('#ff6f86');
  for (const s of [-1, 1]) m.add(ball(1, 16), bow, [s * 0.16, -0.08, 0.38], [0, 0, s * 0.3], [0.15, 0.11, 0.07]);
  m.add(ball(0.07, 14), bow, [0, -0.08, 0.42]);
  return m.done();
}

function flying(): T.Group[] {
  const hook = photo('hook', { yaw: 0, pitch: 0, margin: 20 });
  hook.add(rod(0.05, 3.8, 'y', 12), mat('#5b6b8c', { rough: 0.4, coat: 0.5 }), [0, 0.7, 0]).add(ball(0.17, 20), soft('#ff7f6b'), [0, -1.18, 0]);
  hook.add(ring(0.42, 0.13, 44, 16), mat('#ffdb5c', { rough: 0.3, coat: 0.7, glow: 0.25, glowColor: '#ffb52e' }), [0, -1.7, 0], [0, -0.35, 0]);

  // Fixed to the house on its right.
  const awning = photo('awning', { yaw: 0, pitch: 0.1, margin: 16 });
  const slab = (x: number, look: T.Material) => {
    awning.add(box(0.44, 0.1, 1.5, 0.045, 3), look, [x, 0.12, 0.35], [0.62, 0, 0]);
    awning.add(rod(0.22, 0.1, 'z', 26), look, [x, -0.3, 0.98]).add(box(0.44, 0.24, 0.1, 0.04), look, [x, -0.2, 0.98]);
  };
  for (let i = 0; i < 5; i++) slab(-0.88 + i * 0.44, i % 2 ? soft('#fff3df') : soft('#ff6f61'));
  awning.add(rod(0.09, 2.3, 'x', 16), soft('#d9534a'), [0, 0.5, -0.28]);

  const shine = photo('star', { yaw: -0.2, pitch: 0.1, margin: 20, sharp: 1.8 });
  shine.add(cut(outline(star(0.52, 0.29), 0.1), -0.13, 0.13, 0.11, 10, 5), mat('#ffd64a', { rough: 0.25, coat: 0.9, glow: 0.3, glowColor: '#ffb52e' }));

  const balloon = photo('balloon', { yaw: 0, pitch: 0, margin: 20 });
  const rubber = mat('#ffffff', { rough: 0.18, coat: 1, glow: 0.16, glowColor: '#9cc8ff' });
  balloon.add(turned([[0, -0.6], [0.06, -0.56], [0.2, -0.42], [0.42, -0.12], [0.5, 0.14], [0.42, 0.42], [0.22, 0.58], [0, 0.62]], 40), rubber, [0, 0.49, 0]).add(rod(0.09, 0.1, 'y', 18, 0.03), rubber, [0, -0.12, 0]);
  balloon.add(pipe([[0, -0.15, 0], [0.05, -0.5, 0], [-0.03, -0.85, 0], [0, -1.18, 0]], 0.02, 24), mat('#8a6a5a', { rough: 0.7 }));
  return [hook, awning, shine, balloon].map((m) => m.done());
}

// --- what Zip puts on ----------------------------------------------------------------------------------------------

function gear(): T.Group[] {
  // (The very pieces he wears, seen from the front.)
  const zip = zipGear(new Model('swing.goggles', { photo: { yaw: -0.2, pitch: 0.42, margin: 40, distance: 26, at: [0, 0], sharp: 1.6 } }, [0, 1.68, 0.6]), new Model('swing.reel', { photo: { yaw: -0.85, pitch: 0.1, margin: 20, distance: 26, at: [0, 0], sharp: 3, size: [170, 180] } }, [0.62, 0.27, 0.66]));
  zip[1].children.forEach((c) => c.scale.setScalar(2.1));
  zip[0].children.forEach((c) => c.scale.setScalar(0.76));

  return [...zip, clothCape('swing')];
}
/** An empty cape to pick, white: it takes the color. */
export function clothCape(group: string): T.Group {
  const cape = photosOf(group)('cape', { yaw: -0.25, pitch: 0.06, margin: 24, sharp: 1.6 });
  const cloth = new T.PlaneGeometry(1, 1, 60, 30);
  const p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [u, v] = [p.getX(i) * 2, 0.5 - p.getY(i)];
    const w = 0.42 + 0.52 * v ** 0.8;
    p.setXYZ(i, u * w, 1.0 - 2.0 * v - 0.12 * (1 - v) * (1 - u * u) - 0.05 * v * Math.cos(u * 9), 0.16 * Math.min(1, v * 2) * Math.cos(u * 9) + 0.2 * (1 - u * u));
  }
  cloth.computeVertexNormals();
  cloth.deleteAttribute('uv');
  const look = mat('#ffffff', { rough: 0.6, both: true, glow: 0.16, glowColor: '#9cc8ff' });
  cape.add(cloth, look);
  for (const s of [-1, 1]) cape.add(ball(0.12, 18), GOLD, [s * 0.4, 0.98, 0.1]);
  return cape.done();
}

// --- places --------------------------------------------------------------------------------------------------------

export const puffs = (m: Model, list: N3[], z: number, color = '#ffffff', glow = '#bfe0ff') => {
  const white = mat(color, { rough: 0.95, glow: 0.4, glowColor: glow, name: 'no-shadow-cloud' });
  for (const [x, y, s] of list) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45], [0, -0.1, 0.6]]) m.add(ball(r * s, 28), white, [x + dx * s, y + dy * s, z], [0, 0, 0], [1, 0.85, 0.7]);
};
export const flat = mat('#ffffff', { flat: true, fade: true });

/** The city far away: soft blue towers in a row whose two ends fit together. */
function far(): T.Group {
  const m = photo('far', { yaw: 0, pitch: 0, margin: 0, distance: 60 });
  for (let i = 0; i < 14; i++) {
    const h = 2.2 + ((i * 67) % 280) / 100;
    const look = mat(['#a3cdec', '#b4daf3', '#acd3ef'][i % 3], { rough: 0.95, glow: 0.12, glowColor: '#8fc6f2' });
    const x = -6.5 + i;
    m.add(box(0.94, h, 0.6, 0.08), look, [x, -2.8 + h / 2, 0]);
    if (i % 3 === 1) m.add(rod(0.3, 0.5, 'y', 24, 0.05), look, [x, -2.8 + h + 0.24, 0]);
    const pane = mat('#d3ebfa', { rough: 0.8, glow: 0.2, glowColor: '#d3ebfa' });
    for (let y = h - 0.5; y > 0.3; y -= 0.55) for (const s of [-1, 1]) m.add(box(0.2, 0.28, 0.04, 0.02), pane, [x + s * 0.2, -2.8 + y, 0.3]);
  }
  return m.done();
}

/** Simple towers for a skyline behind a place. */
export function skyline(m: Model, z: number, colors: string[], glow: string, from: number, to: number, step: number, low: number, high: number, seed: number, windows?: string): void {
  let i = 0;
  for (let x = from; x <= to; x += step, i++) {
    const h = low + (((i * seed) % 100) / 100) * (high - low);
    const look = mat(colors[i % colors.length], { rough: 0.9, glow: 0.1, glowColor: glow });
    m.add(box(step * 0.9, h, 1.2, 0.08), look, [x, h / 2, z]).add(box(step * 0.98, 0.18, 1.36, 0.07), look, [x, h, z]);
    if (i % 4 === 2) m.add(rod(step * 0.3, 0.8, 'y', 26, 0.04), look, [x, h + 0.45, z]);
    if (windows) for (let y = h - 0.6; y > 0.5; y -= 0.72) for (const s of [-1, 1]) if ((i * 5 + Math.round(y * 7) + s) % 3) m.add(box(step * 0.2, 0.36, 0.06, 0.03), mat(windows, { rough: 0.6, glow: 0.35 }), [x + s * step * 0.2, y, z + 0.6]);
  }
}

function places(): T.Group[] {
  const day = place('swing.bg-day', 1390).m;
  day.add(fading(70, 26, '#58b8f4', '#e3f6ff'), flat, [0, 6, -15]);
  puffs(day, [[-6.2, 10.6, 1.1], [4.9, 11.6, 0.95], [0.4, 8.6, 0.55]], -7);

  const dusk = place('swing.bg-sunset', 1060);
  const s = dusk.m;
  s.add(fading(70, 9.5, '#5d4aa6', '#f07f8e'), flat, [0, 10.2, -15]).add(fading(70, 9.5, '#f07f8e', '#ffd58c'), flat, [0, 0.75, -15]);
  for (const [r, a] of [[4.3, 0.14], [3.5, 0.2], [2.8, 1]]) s.add(new T.CircleGeometry(r, 70).deleteAttribute('uv') as T.BufferGeometry, mat('#ffe9a6', { flat: true, name: 'no-shadow-sun', ...(a < 1 ? { alpha: a } : {}) }), [0, 5.0, -13.5 + (a === 1 ? 0.2 : 0)]);
  puffs(s, [[-6.6, 8.6, 0.9], [6.2, 7.6, 1.0]], -8, '#ffb9b0', '#ff8fa0');
  skyline(s, -5.5, ['#7a5cae', '#8a66b4', '#7357a6'], '#a56bb8', -14, 14, 1.5, 1.6, 4.2, 37);
  s.add(sheet(70, 30), mat('#5f8f78', { rough: 0.95 }), [0, 0, 8], [-Math.PI / 2, 0, 0]);
  const [w0, w1] = [dusk.floor(1000, 1120)[2], dusk.floor(1000, 1230)[2]];
  s.add(box(50, 0.1, w1 - w0, 0.04), mat('#cdb3c8', { rough: 0.85 }), [0, 0.02, (w0 + w1) / 2]);
  for (let x = -11; x <= 11; x += 1.15) s.add(ball(0.62, 20), mat('#4f9a72', { rough: 0.85 }), [x, 0.3, -0.4 + 0.1 * Math.sin(x * 9)], [0, 0, 0], [1.15, 0.9 + 0.12 * Math.sin(x * 5), 0.9]);

  // The mini-hub: a sunny roof terrace, the whole city behind it.
  const hub = place('squad.bg-city', 1010);
  hub.m.group.userData.photo.menu = true;
  const h = hub.m;
  h.add(fading(70, 22, '#4fb4f2', '#e3f6ff'), flat, [0, 6, -15]);
  puffs(h, [[-5.6, 7.6, 1], [5.4, 8.2, 0.9], [0.6, 6.7, 0.5]], -9);
  skyline(h, -8, ['#a3cdec', '#b4daf3'], '#8fc6f2', -16, 16, 1.7, 2.6, 5.2, 41, '#d3ebfa');
  skyline(h, -4, ['#ff9d86', '#8fb4f4', '#ffd26b', '#8fd6a5', '#c4a4f0'], '#ffffff', -13, 13, 2.1, 1.4, 3.6, 53, '#fff0c8');
  h.add(sheet(70, 30), mat('#f0c39a', { rough: 0.9 }), [0, 0, 14.8], [-Math.PI / 2, 0, 0]);
  for (let x = -12; x <= 12; x += 1.6) h.add(box(0.05, 0.02, 12, 0.005, 1), mat('#dba87c', { rough: 0.9 }), [x, 0.01, 6]);
  for (let z = 1; z < 9; z += 1.6) h.add(box(40, 0.02, 0.05, 0.005, 1), mat('#dba87c', { rough: 0.9 }), [0, 0.01, z]);
  h.add(box(44, 0.62, 0.7, 0.14, 3), mat('#ff9d7a', { rough: 0.7 }), [0, 0.3, -0.1]).add(box(44, 0.2, 0.9, 0.08), FRAME, [0, 0.66, -0.1]);
  for (const [x, c] of [[-8.6, '#ff7f6b'], [8.4, '#ffcf4a'], [6.9, '#c4a4f0']] as Array<[number, string]>) {
    h.add(rod(0.52, 0.8, 'y', 28, 0.62), soft('#25a7a5'), [x, 0.4, 1.4]).add(ball(0.74, 26), mat('#4fae4c', { rough: 0.75 }), [x, 1.25, 1.4]);
    for (let i = 0; i < 7; i++) { const a = i * 2.4; h.add(ball(0.13, 14), soft(c), [x + Math.cos(a) * 0.5, 1.4 + 0.42 * Math.sin(i * 1.7), 1.4 + 0.58]); }
  }
  return [day.done(), s.done(), h.done()];
}

export const swing = (): T.Group[] => { const p = places(); return [...houses(), ...tower(), teddy(), ...flying(), ...gear(), far(), p[0], p[1]]; };
export const squad = (): T.Group[] => [places()[2]];
