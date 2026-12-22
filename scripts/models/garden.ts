/** GROW A GARDEN (picture group "garden"): the bed, holes, plants, vegetables, spade, can, seed packets, the sun. */
import * as T from 'three';
import { soft } from './construction.ts';
import { dome, mound, scatter } from './dirt.ts';
import { chance, LEAF, leaf, tuft } from './farm.ts';
import { CHROME } from './look.ts';
import { photosOf } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('garden');
const SOIL = mat('#a56c3e', { rough: 0.95 });
const SOIL_DARK = mat('#7d4c29', { rough: 0.95 });
const SOIL_LIGHT = mat('#c58d58', { rough: 0.95 });
const SOILS = [SOIL_DARK, SOIL_LIGHT, SOIL];
/** The bed is seen from above at this angle. */
const PITCH = 0.42;
const flat = (y: number, h: number, margin = 20) => ({ yaw: 0, pitch: PITCH, distance: 120, margin, at: [0, (h / 2 - y) / 100] as [number, number] });

/** Adds a finished model's shapes to another one. */
export function copy(to: Model, from: T.Group, at: N3, turn: N3, size: number | N3): void {
  for (const o of from.children as T.Mesh[]) to.add(o.geometry, o.material as T.Material, at, turn, size);
}

function soil(): T.Group[] {
  const bed = photo('bed', flat(122, 230));
  const deep = 1.72 / Math.sin(PITCH);
  bed.add(cut(outline([[-5.2, -deep / 2], [-5.2, deep / 2], [5.2, deep / 2], [5.2, -deep / 2]], 1.5), -0.1, 0.16, 0.12, 14, 4), SOIL, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  // Raked rows, clods, and grass round the edge.
  for (const z of [-1.35, -0.7, 0.7, 1.35]) bed.add(rod(0.13, 9.4 - Math.abs(z) * 0.8, 'x', 12), z > 0 ? SOIL : SOIL_LIGHT, [0, 0.13, z], [0, 0, 0], [1, 0.8, 1]);
  const r = chance(7);
  const clod = ball(0.07, 8);
  bed.repeat(clod, SOIL_DARK, Array.from({ length: 70 }, (): [N3, N3, N3] => [[(r() - 0.5) * 9.8, 0.17, (r() - 0.5) * 3.3], [r(), r(), 0], [1 + r(), 0.7, 1]]));
  bed.repeat(clod, SOIL_LIGHT, Array.from({ length: 60 }, (): [N3, N3, N3] => [[(r() - 0.5) * 9.8, 0.17, (r() - 0.5) * 3.3], [r(), r(), 0], [1 + r(), 0.7, 1]]));
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + r() * 0.1; const c = Math.cos(a); const s = Math.sin(a); tuft(bed, [Math.sign(c) * Math.abs(c) ** 0.45 * 5.2, 0, Math.sign(s) * Math.abs(s) ** 0.45 * (deep / 2)], 0.8 + r() * 0.4, 4); }

  const hole = photo('hole', flat(42, 80));
  const rz = 0.34 / Math.sin(PITCH);
  hole.add(mound([[0.6, -0.1], [0.68, 0.1], [0.8, 0.15], [0.92, 0.08], [1, -0.03]], 3, 0.02), SOIL_LIGHT, [0, 0, 0], [0, 0, 0], [0.78, 1, rz]);
  hole.add(rod(1, 0.02, 'y', 36), mat('#3f2616', { rough: 1 }), [0, 0.02, 0], [0, 0, 0], [0.58, 1, rz * 0.74]);
  hole.add(rod(1, 0.02, 'y', 36), mat('#5a3820', { rough: 1 }), [0, 0.03, -rz * 0.2], [0, 0, 0], [0.48, 1, rz * 0.42]);
  for (let i = 0; i < 16; i++) { const a = i * 2.4; hole.add(ball(0.045 + (i % 3) * 0.012, 8), SOILS[i % 3], [Math.cos(a) * 0.63, 0.13, Math.sin(a) * rz * 0.81], [i, i, 0], [1.2, 0.8, 1]); }

  const heap = photo('mound', { ...flat(58, 70), pitch: 0.3 });
  heap.add(dome(2, 0.05), SOIL_LIGHT, [0, 0, 0], [0, 0, 0], [0.76, 0.46, 0.5]);
  scatter(heap, SOILS, 24, 0.72, (q) => 0.44 * Math.sqrt(1 - q * q), 0.47, 0.05);

  const wet = photo('wet', { ...flat(40, 80), margin: 6 });
  wet.add(rod(1, 0.01, 'y', 44), mat('#4a2a12', { alpha: 0.5, flat: true, name: 'no-shadow-wet' }), [0, 0, 0], [0, 0, 0], [0.96, 1, 0.36 / Math.sin(PITCH)]);

  const seeds = photo('seeds', { yaw: 0, pitch: 0.2, margin: 10, sharp: 2 });
  for (const [x, y, a] of [[16, 20, 0.35], [36, 14, -0.2], [54, 24, -0.5], [30, 30, 0.7]]) seeds.add(ball(1, 16), mat('#f0dcae', { rough: 0.4, coat: 0.4 }), [(x - 35) / 100, (20 - y) / 100, 0], [0, 0, a], [0.08, 0.115, 0.06]);
  return [bed, hole, heap, wet, seeds].map((m) => m.done());
}

// --- the vegetables, around the spot where the soil line is ----------------------------------------------

interface Veg { w: number; h: number; line: number; make: (m: Model, y: (px: number) => number) => void }
const BEET_LEAF = mat('#5fb544', { rough: 0.6 });
const PURPLE = soft('#b04a86');
const VEG: Record<string, Veg> = {
  carrot: { w: 120, h: 236, line: 96, make: (m, y) => {
    m.add(turned([[0, y(228)], [0.04, y(226)], [0.13, y(180)], [0.26, y(126)], [0.35, y(92)], [0.33, y(78)], [0.16, y(70)], [0, y(72)]], 34), soft('#ff8a2b'));
    for (const [at, a] of [[112, 0.3], [134, -0.5], [158, 0.4], [184, -0.2]]) { const r = 0.36 - (at - 92) * 0.00245; m.add(pipe([-0.45, 0, 0.45].map((d): N3 => [Math.sin(a + d) * r, y(at) + d * 0.02, Math.cos(a + d) * r]), 0.02, 10), mat('#d96a18', { rough: 0.6 })); }
    // Feathery tops: thin stalks with pairs of little leaves.
    for (const [a, long, z] of [[-0.8, 0.72, 0], [-0.35, 0.78, 0.1], [0.05, 0.76, -0.1], [0.42, 0.78, 0.08], [0.84, 0.7, 0]]) {
      const [sx, sy] = [Math.sin(a), Math.cos(a)];
      m.add(pipe([[0, y(74), z * 0.5], [sx * long * 0.5, y(74) + sy * long * 0.5, z], [sx * long * 1.05, y(74) + sy * long * 0.96, z * 1.5]], 0.028, 12), LEAF);
      for (const k of [0.45, 0.68, 0.92]) for (const s of [-1, 1]) leaf(m, [sx * long * k, y(74) + sy * long * k, z * (0.5 + k)], a + s * 0.85, 0.24, 0.12, 0.1);
    }
  } },
  radish: { w: 112, h: 210, line: 112, make: (m, y) => {
    m.add(turned([[0, y(204)], [0.02, y(200)], [0.05, y(176)], [0.17, y(164)], [0.33, y(150)], [0.44, y(126)], [0.42, y(104)], [0.28, y(86)], [0.1, y(80)], [0, y(80)]], 38), soft('#f5476a'));
    m.add(turned([[0, y(204)], [0.028, y(200)], [0.06, y(176)], [0.182, y(163)], [0.27, y(156)]], 34), soft('#fff4f4'));
    for (const [a, l, z] of [[-0.5, 0.74, 0], [0, 0.82, -0.06], [0.5, 0.74, 0], [-0.2, 0.62, 0.14], [0.26, 0.6, 0.14]]) leaf(m, [a * 0.08, y(86), z * 0.4], a, l, 0.3, z);
  } },
  beet: { w: 124, h: 222, line: 108, make: (m, y) => {
    m.add(turned([[0, y(216)], [0.02, y(212)], [0.05, y(188)], [0.18, y(172)], [0.38, y(154)], [0.47, y(126)], [0.42, y(100)], [0.26, y(84)], [0.1, y(78)], [0, y(78)]], 38), PURPLE);
    for (const [a, l, z] of [[-0.52, 0.78, 0], [0, 0.88, -0.06], [0.52, 0.78, 0], [-0.22, 0.66, 0.14], [0.26, 0.64, 0.14]]) {
      leaf(m, [a * 0.08, y(84), z * 0.4], a, l, 0.31, z, BEET_LEAF);
      m.add(pipe([[a * 0.08, y(84), z * 0.4 + 0.02], [Math.sin(a) * l * 0.4, y(84) + Math.cos(a) * l * 0.4, z * 0.8 + 0.06], [Math.sin(a) * l * 0.75, y(84) + Math.cos(a) * l * 0.75, z + 0.05]], 0.028, 10), PURPLE);
    }
  } },
  potato: { w: 150, h: 160, line: 84, make: (m, y) => {
    const skin = mat('#d3a262', { rough: 0.6, coat: 0.2 });
    m.add(dome(5, 0.03), skin, [0.02, y(110), 0], [0, 0, -0.1], [0.49, 0.42, 0.42]);
    m.add(dome(6, 0.03), skin, [0.02, y(110), 0], [Math.PI, 0, 0.1], [0.49, 0.38, 0.42]);
    for (const [x, py] of [[56, 96], [90, 92], [100, 124], [64, 130], [76, 112]]) { const dx = (x - 77) / 100; const dy = y(py) - y(110); m.add(ball(0.04, 10), mat('#a3743c', { rough: 0.8 }), [dx + 0.02, y(py), 0.42 * Math.sqrt(Math.max(0, 1 - (dx / 0.49) ** 2 - (dy / 0.4) ** 2)) - 0.012], [0, 0, 0], [1.2, 0.8, 0.5]); }
    m.add(rod(0.045, 0.2, 'y', 10), LEAF, [-0.03, y(66), 0]);
    for (const [a, l, z] of [[-0.75, 0.54, 0], [-0.2, 0.62, -0.05], [0.36, 0.58, 0], [0.86, 0.48, 0.05], [-0.4, 0.42, 0.16], [0.14, 0.42, 0.18]]) leaf(m, [-0.03, y(60), z * 0.4], a, l, 0.27, z);
  } },
};
const how = { yaw: -0.2, pitch: 0.16, margin: 16, sharp: 1.7 };

function plants(): T.Group[] {
  const out: T.Group[] = [];
  for (const [name, v] of Object.entries(VEG)) {
    const whole = photo(`veg-${name}`, how);
    v.make(whole, (px) => (v.h / 2 - px) / 100);
    out.push(whole.done());
    // In the soil: everything under the soil line is folded away, and a little heap lies around it.
    const h = v.line + 26;
    const top = photo(`top-${name}`, how);
    const above = new Model('above');
    v.make(above, (px) => (h / 2 - px) / 100);
    const y0 = (h / 2 - v.line - 4) / 100;
    const g = above.done();
    for (const o of g.children as T.Mesh[]) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < y0) p.setY(i, y0); }
    copy(top, g, [0, 0, 0], [0, 0, 0], 1);
    const [w, low] = [(v.w + 40) / 200 - 0.04, (h / 2 - v.line - 14) / 100];
    top.add(mound([[0, 0.9], [0.5, 1], [0.76, 0.7], [0.92, 0.25], [1, -0.1]], 2, 0.03), SOIL, [0, low, 0], [0, 0, 0], [w, 0.17, 0.52]);
    for (let i = 0; i < 14; i++) { const a = i * 2.4; top.add(ball(0.035 + (i % 3) * 0.012, 8), SOILS[i % 3], [Math.cos(a) * w * 0.78, low + 0.11, Math.abs(Math.sin(a)) * 0.4], [i, i, 0], [1.2, 0.8, 1]); }
    out.push(top.done());
  }
  const sprout = photo('sprout', { ...how, at: [0, (45 - 88) / 100] });
  sprout.add(pipe([[0, 0, 0], [0.02, 0.2, 0], [0, 0.36, 0]], 0.035, 10), LEAF);
  for (const s of [-1, 1]) leaf(sprout, [0, 0.34, 0], s * 0.95, 0.44, 0.24, 0.35);
  const leaves = photo('leaves', { ...how, at: [0, (75 - 148) / 100] });
  leaves.add(pipe([[0, 0, 0], [0.02, 0.4, 0], [0, 0.76, 0]], 0.04, 14), LEAF);
  for (const [y, a, l, z] of [[0.26, -1.05, 0.58, 0.1], [0.28, 1.05, 0.58, 0.1], [0.4, -0.5, 0.5, 0.45], [0.42, 0.55, 0.5, 0.42], [0.66, -0.46, 0.68, 0], [0.66, 0.46, 0.68, 0], [0.72, 0, 0.66, -0.05]]) leaf(leaves, [0, y, 0], a, l, 0.28, z);
  return [...out, sprout.done(), leaves.done()];
}

function tools(): T.Group[] {
  const spade = photo('spade', { yaw: -0.35, pitch: 0.14, margin: 14 });
  const wood = mat('#d49a5b', { rough: 0.6 });
  const red = soft('#f5504a');
  spade.add(rod(0.075, 1.62, 'y', 18), wood, [0, 0.52, 0]);
  spade.add(rod(0.105, 0.62, 'x', 18), red, [0, 1.25, 0]);
  spade.add(rod(0.1, 0.2, 'y', 16), red, [0, 1.12, 0]);
  const bladeOf = new T.Shape();
  bladeOf.moveTo(-0.36, -0.3); bladeOf.lineTo(0.36, -0.3); bladeOf.lineTo(0.32, -0.94); bladeOf.quadraticCurveTo(0, -1.4, -0.32, -0.94); bladeOf.closePath();
  spade.add(cut(bladeOf, -0.05, 0.05, 0.03, 12), CHROME);
  spade.add(rod(0.1, 0.42, 'y', 16, 0.085), CHROME, [0, -0.22, 0.02]);
  for (const s of [-1, 1]) spade.add(rod(0.045, 0.32, 'x', 10), CHROME, [s * 0.2, -0.3, 0]);

  const can = photo('can', { yaw: 0, pitch: 0.24, margin: 20 });
  const at = (x: number, y: number, z = 0): N3 => [(x - 160) / 100, (110 - y) / 100, z];
  const green = soft('#6fcf4f');
  const blue = soft('#5bbcff');
  const X = at(191, 0)[0];
  can.add(turned([[0, -0.94], [0.74, -0.94], [0.8, -0.9], [0.92, 0.36], [0.96, 0.4], [0.95, 0.46], [0.9, 0.46], [0.88, 0.38], [0.84, 0.3], [0, 0.3]], 44), green, [X, 0, 0], [0, 0, 0], [1, 1, 0.8]);
  can.add(rod(0.85, 0.02, 'y', 36), mat('#7fd4ff', { rough: 0.15, coat: 1 }), [X, 0.33, 0], [0, 0, 0], [1, 1, 0.8]);
  for (const [y, r] of [[-0.6, 0.835], [0.14, 0.905]]) can.add(ring(r, 0.03, 44, 8), mat('#57b63b', { rough: 0.4 }), [X, y, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1]);
  can.add(pipe([at(112, 160), at(88, 120), at(56, 72), at(24, 38)], 0.095, 30), blue);
  can.add(turned([[0.08, -0.1], [0.12, 0], [0.24, 0.12], [0.24, 0.16], [0, 0.18]], 28), blue, at(20, 36), [0, 0, 0.87]);
  can.add(pipe([at(190, 72), at(200, 26), at(245, 4), at(292, 26), at(290, 92)], 0.085, 34), green);
  can.add(pipe([at(276, 100), at(312, 116), at(306, 166), at(266, 182)], 0.075, 24), green);
  for (const [a, y] of [[-0.55, -0.2], [0.02, -0.42], [0.5, -0.1], [-0.12, 0.0]]) { const r = 0.875 + y * 0.09; can.add(ball(0.125, 18), soft('#ffd63f'), [X + Math.sin(a) * r, y, Math.cos(a) * r * 0.8], [0, a, 0], [1, 1, 0.3]); }
  return [spade.done(), can.done()];
}

function packets(): T.Group[] {
  const bg: Record<string, string> = { carrot: '#ffdca8', radish: '#ffccd6', beet: '#ecccf0', potato: '#dff2bd' };
  return Object.entries(VEG).map(([name, v]) => {
    const m = photo(`packet-${name}`, { yaw: -0.22, pitch: 0.12, margin: 16 });
    const zig: P2[] = [[-0.62, 0.71], [-0.46, 0.87], [-0.3, 0.71], [-0.14, 0.87], [0.02, 0.71], [0.18, 0.87], [0.34, 0.71], [0.5, 0.87], [0.62, 0.71]];
    m.add(cut(outline([[-0.62, -0.85], ...zig, [0.62, -0.85]], 0.03), -0.09, 0.09, 0.05), mat('#fff6e4', { rough: 0.65, glow: 0.08, glowColor: '#9cc8ff' }));
    m.add(box(1, 1.34, 0.05, 0.025, 2), mat(bg[name], { rough: 0.5 }), [0, -0.07, 0.09]);
    const veg = new Model('mini');
    v.make(veg, (px) => (v.h / 2 - px) / 100);
    copy(m, veg.done(), [0, 0.02, 0.16], [0, 0, 0], Math.min(95 / v.w, 108 / v.h));
    for (const x of [-0.24, 0, 0.24]) m.add(ball(1, 12), mat('#e8cf98', { rough: 0.4 }), [x, -0.65, 0.13], [0, 0, x], [0.055, 0.075, 0.04]);
    return m.done();
  });
}

function sun(): T.Group {
  const m = photo('sun', { yaw: 0, pitch: 0, margin: 16 });
  const gold = mat('#ffd33a', { rough: 0.35, coat: 0.5, glow: 0.28 });
  m.add(ball(1, 44), gold, [0, 0, 0], [0, 0, 0], [0.94, 0.94, 0.5]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    m.add(ball(1, 20), mat('#ffae33', { rough: 0.35, coat: 0.5, glow: 0.22 }), [Math.cos(a) * 1.13, Math.sin(a) * 1.13, -0.1], [0, 0, a], [0.31, 0.13, 0.12]);
  }
  const dark = mat('#4a2413', { rough: 0.15, coat: 1 });
  const z = (x: number, y: number) => 0.5 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 0.8836));
  for (const s of [-1, 1]) {
    m.add(ball(1, 20), dark, [s * 0.32, 0.14, z(0.32, 0.14)], [0, s * 0.2, 0], [0.105, 0.135, 0.05]);
    m.add(ball(0.035, 10), mat('#ffffff', { flat: true, name: 'no-shadow-shine' }), [s * 0.32 - 0.03, 0.2, z(0.32, 0.14) + 0.045]);
    m.add(ball(1, 18), mat('#ff9a5c', { rough: 0.6, glow: 0.15 }), [s * 0.54, -0.15, z(0.54, 0.15) - 0.01], [0, s * 0.5, 0], [0.14, 0.1, 0.03]);
  }
  m.add(pipe(Array.from({ length: 11 }, (_, i): N3 => { const u = i / 5 - 1; const [x, y] = [u * 0.36, -0.3 + 0.17 * u * u - 0.05]; return [x, y, z(x, y) + 0.015]; }), 0.038, 24), dark);
  return m.done();
}

export function garden(): T.Group[] {
  return [...soil(), ...plants(), ...tools(), ...packets(), sun()];
}
