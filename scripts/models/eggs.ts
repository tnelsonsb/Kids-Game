/** EGG HUNT (picture group "eggs"): eggs and their shells, hiding places, the hen's nest, the chick. */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { mound } from './dirt.ts';
import { blade, chance, GREEN, LEAF, leaf, STRAW, STRAW_DARK, STRAW_LIGHT } from './farm.ts';
import { CHROME } from './look.ts';
import { patch, photosOf } from './photos.ts';
import { ball, mat, type Model, type N3, pipe, rod, turned } from './tools.ts';

const photo = photosOf('eggs');

// --- the egg: white, the game gives it any color ------------------------------------------------------------

const how = { yaw: 0, pitch: 0.08, margin: 10, sharp: 2 };
const WHITE = mat('#ffffff', { rough: 0.32, coat: 0.7, both: true, glow: 0.14, glowColor: '#b8d4ff' });
const PALE = mat('#d9d9de', { rough: 0.4, coat: 0.5, both: true });
/** How wide the egg is at a height (-0.53 to 0.53). */
const wide = (y: number) => { const t = (y + 0.53) / 1.06; return 0.41 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)) ** 0.82) ** 0.62; };
const onEgg = (a: number, y: number, out = 0): N3 => [Math.sin(a) * (wide(y) + out), y, Math.cos(a) * (wide(y) + out)];
const zig = (a: number) => 0.02 + 0.055 * (Math.abs((((a / (Math.PI * 2)) * 15 + 30) % 1) * 2 - 1) * 2 - 1);

/** Part of the egg's shell, from a broken (or no) edge to its tip. */
function shell(up: boolean, broken: boolean): T.BufferGeometry {
  const [A, R] = [90, 18];
  const pos: number[] = [];
  const ix: number[] = [];
  for (let r = 0; r <= R; r++) for (let i = 0; i <= A; i++) {
    const a = (i / A) * Math.PI * 2;
    const edge = broken ? zig(a) : 0;
    const t = 1 - (1 - r / R) ** 1.7;
    pos.push(...onEgg(a, edge + (up ? 0.53 - edge : -0.53 - edge) * t));
  }
  for (let r = 0; r < R; r++) for (let i = 0; i < A; i++) { const a = r * (A + 1) + i; const b = a + A + 1; ix.push(...(up ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
  const g = new T.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** Its pale pattern: a wave round the middle, and dots. */
function pattern(m: Model, up: boolean, down: boolean): void {
  if (down) m.add(pipe(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return onEgg(a, -0.11 + 0.045 * Math.sin(a * 7), -0.012); }), 0.04, 100, true), PALE);
  const dots: Array<[number, number]> = [...(up ? [[-0.5, 0.24], [0.45, 0.27], [0, 0.36], [1.3, 0.2], [-1.35, 0.22]] : []), ...(down ? [[0, -0.33], [-0.75, -0.3], [0.75, -0.31]] : [])] as Array<[number, number]>;
  for (const [a, y] of dots) m.add(ball(0.05, 14), PALE, onEgg(a, y, -0.006), [0, a, 0], [1, 1, 0.35]);
}
function eggs(): T.Group[] {
  const egg = photo('egg', how);
  egg.add(shell(true, false), WHITE).add(shell(false, false), WHITE);
  pattern(egg, true, true);
  const top = photo('shell-top', how);
  top.add(shell(true, true), WHITE);
  pattern(top, true, false);
  const bottom = photo('shell-bottom', how);
  bottom.add(shell(false, true), WHITE);
  pattern(bottom, false, true);
  const line = mat('#5a3a2c', { rough: 0.7 });
  const crack = (m: Model, pts: Array<[number, number]>, r: number) => m.add(pipe(pts.map(([x, y]) => { const dy = (58 - y) / 100; const dx = (x - 45) / 100; return onEgg(Math.asin(Math.max(-1, Math.min(1, dx / wide(dy)))), dy, 0.005); }), r, pts.length * 8), line);
  const c1 = photo('crack-1', how);
  crack(c1, [[30, 40], [40, 52], [34, 60], [46, 70]], 0.02);
  const c2 = photo('crack-2', how);
  crack(c2, [[30, 40], [40, 52], [34, 60], [46, 70], [56, 58], [66, 68]], 0.022);
  crack(c2, [[40, 52], [46, 47], [52, 44]], 0.016);
  crack(c2, [[56, 58], [60, 52], [62, 46]], 0.016);
  crack(c2, [[34, 60], [28, 63], [22, 64]], 0.016);
  return [egg, top, bottom, c1, c2].map((m) => m.done());
}

// --- hiding places -----------------------------------------------------------------------------------------

function flower(m: Model, at: N3, color: string, size = 1, turn = 0): void {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; m.add(ball(0.085 * size, 12), soft(color), [at[0] + Math.cos(a) * 0.1 * size, at[1] + Math.sin(a) * 0.1 * size, at[2]], [0, turn, 0], [1, 1, 0.6]); }
  m.add(ball(0.07 * size, 12), soft(color === '#ffd23f' ? '#ff9a35' : '#ffd23f'), [at[0], at[1], at[2] + 0.05 * size]);
}

function places(): T.Group[] {
  const out: T.Group[] = [];
  const make = (id: string, h: number, fill: (m: Model) => void, yaw = -0.2) => { const m = photo(`hide-${id}`, standing(h, yaw)); fill(m); out.push(m.done()); };
  const r = chance(21);
  make('bush', 180, (m) => {
    patch(m, 1.15, 0.55);
    const g = [mat('#5cba4a', { rough: 0.85 }), mat('#72cc5c', { rough: 0.85 })];
    ([[-0.62, 0.55, 0, 0.5], [0, 0.88, -0.05, 0.62], [0.62, 0.56, 0, 0.5], [-0.3, 0.42, 0.25, 0.44], [0.32, 0.4, 0.25, 0.42], [-0.35, 0.95, 0.12, 0.38], [0.38, 0.98, 0.1, 0.36]] as const).forEach(([x, y, z, s], i) => {
      m.add(ball(s, 26), g[i % 2], [x, y, z]);
      // Little leaves all over, so it looks bushy.
      for (let k = 0; k < 16; k++) { const a = r() * 6.3; const b = (r() - 0.3) * 1.5; const v: N3 = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.abs(Math.sin(a)) * Math.cos(b)]; m.add(ball(1, 7), g[(i + 1) % 2], [x + v[0] * s, y + v[1] * s, z + v[2] * s], [0, 0, r() * 3], [0.1, 0.055, 0.05]); }
    });
    for (const [x, y, z, c] of [[-0.42, 0.86, 0.52, '#ff7aa8'], [0.3, 1.12, 0.5, '#ff7aa8'], [0.62, 0.62, 0.52, '#ffffff'], [-0.12, 0.45, 0.7, '#ff7aa8'], [-0.78, 0.5, 0.45, '#ffffff']] as const) flower(m, [x, y, z], c, 0.9);
  });
  make('hay', 150, (m) => {
    patch(m, 1.2, 0.6);
    const shape: Array<[number, number]> = [[0, 1], [0.3, 0.93], [0.62, 0.62], [0.86, 0.26], [1, 0]];
    m.add(mound(shape, 2, 0.05), STRAW, [0, 0, 0], [0, 0, 0], [1.1, 1.18, 0.72]);
    const at = (q: number) => { const i = Math.max(1, shape.findIndex((p) => p[0] >= q)); const [a, b] = [shape[i - 1], shape[i]]; return a[1] + ((b[1] - a[1]) * (q - a[0])) / (b[0] - a[0]); };
    const bit = blade(0.42, 0.04);
    for (const [k, look] of [STRAW_DARK, STRAW_LIGHT, STRAW_LIGHT].entries()) m.repeat(bit, look, Array.from({ length: 75 }, (_, i): [N3, N3, number] => { const a = r() * 6.3; const q = Math.sqrt(r()) * 0.96; return [[Math.cos(a) * q * 1.1, 1.18 * at(q) + 0.02, Math.sin(a) * q * 0.73], [r() - 0.5, r() * 3, (i % 2 ? 1 : -1) * (0.3 + q * 0.7)], 0.8 + k * 0.1]; }));
  });
  make('pumpkin', 150, (m) => {
    patch(m, 0.92, 0.6);
    const orange = soft('#ff8f35');
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.17; m.add(ball(1, 22), orange, [Math.sin(a) * 0.42, 0.56, Math.cos(a) * 0.42 * 0.85], [0, a, 0], [0.33, 0.55, 0.42]); }
    m.add(pipe([[0, 1.0, 0], [-0.02, 1.2, 0], [0.09, 1.36, 0.04]], 0.075, 12), LEAF);
    leaf(m, [0.05, 1.08, 0.1], 1.15, 0.52, 0.34, 0.5);
    m.add(pipe(Array.from({ length: 16 }, (_, i): N3 => { const t = i / 15; return [-0.08 - t * 0.42, 1.1 + 0.07 * Math.sin(t * 9), 0.15 + 0.09 * Math.cos(t * 9)]; }), 0.022, 34), GREEN);
  });
  make('pot', 190, (m) => {
    patch(m, 0.6, 0.45);
    const clay = mat('#e07b4d', { rough: 0.7 });
    m.add(turned([[0, 0], [0.42, 0], [0.45, 0.04], [0.6, 0.7], [0.7, 0.72], [0.72, 0.76], [0.72, 0.96], [0.69, 1.0], [0.6, 1.0], [0.58, 0.9], [0, 0.88]], 40), clay);
    m.add(rod(0.57, 0.04, 'y', 30), mat('#7d4c29', { rough: 0.95 }), [0, 0.9, 0]);
    for (const [x, y, c, z] of [[-0.32, 1.46, '#ff7aa8', 0.1], [0.32, 1.52, '#ffd23f', 0.1], [0, 1.68, '#a98bff', 0]] as const) {
      m.add(pipe([[x * 0.2, 0.9, 0], [x * 0.5, 1.2, z], [x, y, z]], 0.035, 12), LEAF);
      flower(m, [x, y, z + 0.05], c, 1.25);
    }
    for (const s of [-1, 1]) leaf(m, [0, 0.95, 0.2], s * 0.9, 0.5, 0.24, 0.3);
  });
  make('bucket', 160, (m) => {
    patch(m, 0.62, 0.45);
    m.add(turned([[0, 0], [0.44, 0], [0.47, 0.03], [0.6, 1.02], [0.64, 1.05], [0.63, 1.1], [0.56, 1.1], [0.54, 1.0], [0.44, 0.12], [0, 0.12]], 40), soft('#5bbcff'));
    m.add(turned([[0.51, 0.3], [0.535, 0.31], [0.555, 0.45], [0.53, 0.46]], 40), soft('#ffffff'));
    m.add(pipe([[-0.62, 1.0, 0], [-0.48, 1.36, -0.05], [0, 1.52, -0.08], [0.48, 1.36, -0.05], [0.62, 1.0, 0]], 0.035, 30), CHROME);
    for (const s of [-1, 1]) m.add(ball(0.07, 14), CHROME, [s * 0.62, 1.0, 0]);
  });
  make('grass', 130, (m) => {
    patch(m, 1, 0.35);
    const g = [mat('#5cba4a', { rough: 0.8 }), mat('#76d05f', { rough: 0.8 }), mat('#4aa53d', { rough: 0.8 })];
    for (let i = 0; i < 46; i++) {
      const x = (i / 45 - 0.5) * 1.75 + (r() - 0.5) * 0.12;
      const z = (r() - 0.5) * 0.5;
      const h = (0.85 + r() * 0.35) * (1 - Math.abs(x) * 0.22);
      const lean = x * 0.22 + (r() - 0.5) * 0.3;
      const base = 0.075;
      for (let k = 0; k < 4; k++) { const [a, b] = [k / 4, (k + 1) / 4]; const at = (t: number): N3 => [x + lean * t * t, h * t, z]; const [p, q] = [at(a), at(b)]; m.add(rod(base * (1 - a * 0.8), Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.12, 'y', 6, base * (1 - b * 0.85)), g[i % 3], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z], [0, 0, -Math.atan2(q[0] - p[0], q[1] - p[1])], [1, 1, 0.5]); }
    }
    flower(m, [0.42, 0.62, 0.35], '#ffffff', 0.9);
    flower(m, [-0.5, 0.45, 0.35], '#ffd23f', 0.8);
  });
  return out;
}

/** The nest: twigs and straw wound round and round; its back, and its front. */
function nest(): T.Group[] {
  const pitch = 0.34;
  const [R, D] = [1.2, 0.95];
  const back = photo('nest-back', { yaw: 0, pitch, margin: 26, at: [0, (55 - 60) / 100] });
  const front = photo('nest-front', { yaw: 0, pitch, margin: 26, at: [0, (50 - 22) / 100] });
  const looks = [STRAW, STRAW_DARK, STRAW_LIGHT, mat('#b5823f', { rough: 0.9 })];
  const wind = (m: Model, from: number, to: number, seed: number) => {
    const r = chance(seed);
    for (let i = 0; i < 46; i++) {
      const a0 = from + r() * (to - from) * 0.75;
      const len = Math.min(to - a0, 0.7 + r() * 0.9);
      const t = r() * Math.PI * 2;
      const [dr, y] = [Math.cos(t) * 0.17, Math.sin(t) * 0.2 - 0.08];
      const w = r() * 6;
      m.add(pipe(Array.from({ length: 9 }, (_, k): N3 => { const a = a0 + (len * k) / 8; const q = R + dr + 0.03 * Math.sin(k * 1.3 + w); return [Math.cos(a) * q, y + 0.04 * Math.sin(k + w), Math.sin(a) * q * D]; }), 0.035 + r() * 0.02, 16), looks[i % 4]);
    }
    // The solid part under the straws, and ends sticking out.
    m.add(pipe(Array.from({ length: 24 }, (_, k): N3 => { const a = from + ((to - from) * k) / 23; return [Math.cos(a) * R, -0.1, Math.sin(a) * R * D]; }), 0.19, 50), looks[1]);
    for (let i = 0; i < 12; i++) { const a = from + r() * (to - from); m.add(blade(0.4, 0.035), looks[i % 3], [Math.cos(a) * (R + 0.18), r() * 0.25 - 0.12, Math.sin(a) * (R + 0.15) * D], [0, -a + (r() - 0.5), (r() - 0.4) * 1.2]); }
  };
  wind(back, Math.PI, Math.PI * 2, 4);
  wind(front, 0, Math.PI, 8);
  back.add(rod(1, 0.04, 'y', 40), mat('#9a6a34', { rough: 0.95 }), [0, -0.2, 0], [0, 0, 0], [R, 1, R * D]);
  const r = chance(12);
  back.repeat(blade(0.5, 0.04), STRAW, Array.from({ length: 40 }, (): [N3, N3, number] => { const a = r() * 6.3; const q = r() * 0.95; return [[Math.cos(a) * q, -0.16, Math.sin(a) * q * D], [0, r() * 3, 0], 1]; }));
  return [back.done(), front.done()];
}

function chicks(): T.Group[] {
  return [false, true].map((peep) => {
    // (Looking to the right, turned toward us so both eyes show.)
    const m = photo(peep ? 'chick-peep' : 'chick', { yaw: -1.02, pitch: 0.12, margin: 12, sharp: 1.7, at: [-0.04, -0.6] });
    const fluff = mat('#ffd94f', { rough: 0.7, glow: 0.05 });
    const beak = soft('#ff9430');
    m.add(ball(1, 34), fluff, [0, 0.5, 0], [0, 0, 0], [0.44, 0.4, 0.42]);
    m.add(ball(1, 34), fluff, [0.06, 0.72, 0], [0, 0, 0], [0.36, 0.34, 0.36]);
    for (const [x, y, a] of [[0.0, 1.07, 0.35], [0.06, 1.11, 0], [0.12, 1.07, -0.35]]) m.add(ball(1, 12), fluff, [x, y, 0], [0, 0, a], [0.04, 0.11, 0.04]);
    m.add(ball(1, 16), fluff, [-0.42, 0.56, 0], [0, 0, 0.7], [0.18, 0.1, 0.13]);
    for (const s of [-1, 1]) {
      m.add(ball(1, 20), mat('#ffc531', { rough: 0.7 }), [-0.06, 0.47, s * 0.4], [s * 0.15, 0, -0.35], [0.22, 0.14, 0.07]);
      const e = new T.Vector3(0.84, 0.2, s * 0.46).normalize();
      const at = (k: number): N3 => [0.06 + e.x * 0.36 * k, 0.72 + e.y * 0.34 * k, e.z * 0.36 * k];
      m.add(ball(0.062, 18), mat('#2a1510', { rough: 0.12, coat: 1 }), at(0.97), [0, 0, 0], [1, 1.2, 1]);
      m.add(ball(0.02, 8), mat('#ffffff', { flat: true, name: 'no-shadow-shine' }), [at(1.12)[0], at(1.12)[1] + 0.03, at(1.12)[2]]);
      const c = new T.Vector3(0.74, -0.2, s * 0.68).normalize();
      m.add(ball(0.06, 14), mat('#ff9a6b', { rough: 0.7 }), [0.06 + c.x * 0.352, 0.72 + c.y * 0.335, c.z * 0.352], [0, s > 0 ? 0.83 : Math.PI - 0.83, 0], [1, 0.8, 0.3]);
      m.add(rod(0.028, 0.16, 'y', 8), beak, [0.02, 0.08, s * 0.15]);
      for (const a of [-0.5, 0, 0.5]) m.add(pipe([[0.0, 0.03, s * 0.15], [0.08, 0.03, s * 0.15 + a * 0.08], [0.17, 0.025, s * 0.15 + a * 0.17]], 0.024, 6), beak);
    }
    const cone = rod(0.095, 0.2, 'x', 20, 0.02);
    if (peep) m.add(cone, beak, [0.47, 0.75, 0], [0, 0, 0.42], [1, 0.62, 1]).add(cone, beak, [0.45, 0.63, 0], [0, 0, -0.5], [0.85, 0.5, 0.85]).add(ball(0.05, 10), mat('#c23a3f', { rough: 0.6 }), [0.42, 0.69, 0]);
    else m.add(cone, beak, [0.48, 0.7, 0], [0, 0, 0], [1, 0.75, 1]);
    return m.done();
  });
}

export function eggHunt(): T.Group[] {
  return [...eggs(), ...places(), ...nest(), ...chicks()];
}
