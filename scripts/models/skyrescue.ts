/**
 * KITE'S SKY RESCUE, photographed while the game loads: clouds with friendly faces, ducklings and their umbrellas, the
 * thirsty flowers, the pond, and the three pieces of ground that slide in under her (hill, garden, pond bank).
 * Each one stands where the flat picture stands (scripts/make-hero-art.py).
 */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { kiteMask, ribbon, wing } from './heroes.ts';
import { dome } from './kitchen.ts';
import { patch, photosOf, place, star } from './photos.ts';
import { flat, puffs } from './swing.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('sky');
const DARK = mat('#3a1c10', { rough: 0.2, coat: 1 });
const SHINE = mat('#ffffff', { flat: true });
const CREAM = soft('#fff3df');
const ORANGE = soft('#ff9a35');
const GRASS = mat('#8ed165', { rough: 0.95 });
const LEAF = mat('#5fbb52', { rough: 0.7 });

/** Two eyes, a smile and pink cheeks, lying at depth z. */
export function smiley(m: Model, x: number, y: number, z: number, k: number, shut = false): void {
  for (const s of [-1, 1]) {
    if (shut) m.add(pipe([[-0.13, 0, 0], [0, -0.07, 0.02], [0.13, 0, 0]].map(([a, b, c]): N3 => [x + (s * 0.36 + a) * k, y + b * k, z + c]), 0.03 * k, 12), DARK);
    else m.add(ball(1, 18), DARK, [x + s * 0.36 * k, y, z], [0, 0, 0], [0.09 * k, 0.12 * k, 0.05]).add(ball(0.032 * k, 8), SHINE, [x + (s * 0.36 - 0.03) * k, y + 0.045 * k, z + 0.05]);
    m.add(ball(1, 16), mat('#ffa9b4', { rough: 0.8 }), [x + s * 0.62 * k, y - 0.17 * k, z - 0.05], [0, 0, 0], [0.14 * k, 0.09 * k, 0.05]);
  }
  m.add(pipe([[-0.17, -0.13, 0], [0, -0.23, 0.02], [0.17, -0.13, 0]].map(([a, b, c]): N3 => [x + a * k, y + b * k, z + c]), 0.034 * k, 16), DARK);
}

function clouds(): T.Group[] {
  const white = mat('#ffffff', { rough: 0.95, glow: 0.34, glowColor: '#cfe6ff' });
  const cloud = (key: string, w: number, h: number, list: N3[], face?: N3, shut = false) => {
    const m = photo(key, { yaw: 0, pitch: 0.05, margin: 16, sharp: 1 });
    list.forEach(([x, y, r], i) => m.add(ball(r / 100, 36), white, [(x - w / 2) / 100, (h / 2 - y) / 100, (i % 2) * 0.12], [0, 0, 0], [1, 0.94, 0.72]));
    if (face) smiley(m, (face[0] - w / 2) / 100, (h / 2 - face[1]) / 100, 0.76 * face[2], face[2], shut);
    return m.done();
  };
  return [
    cloud('cloud-1', 440, 260, [[84, 170, 66], [165, 122, 88], [275, 116, 84], [358, 172, 64], [220, 172, 78]], [218, 140, 1.02]),
    cloud('cloud-2', 340, 200, [[66, 134, 50], [140, 90, 66], [225, 98, 60], [278, 138, 46], [170, 134, 56]], [178, 108, 0.8], true),
    cloud('cloud-3', 300, 150, [[56, 98, 42], [126, 66, 54], [196, 76, 48], [244, 104, 38], [150, 102, 42]]),
    cloud('cloud-rain', 560, 340, [[100, 226, 84], [200, 150, 116], [348, 140, 112], [458, 220, 88], [280, 226, 104]], [278, 180, 1.3]),
  ];
}

/** A duckling, sitting. `mask` = with Kite's mask on. */
export function duckling(key: string, mask: boolean, photo = photosOf('sky'), color = '#ffd84a', light = '#ffec9e', wing = '#f9bf30'): T.Group {
  const m = photo(key, { yaw: 0.5, pitch: 0.12, margin: 24, sharp: 1.6 });
  const y = soft(color);
  m.add(ball(0.44, 34), y, [0, -0.34, -0.06], [0, 0, 0], [1, 0.8, 1.15]).add(ball(0.16, 18), y, [0, -0.18, -0.6], [0.7, 0, 0], [0.9, 0.7, 1.2]);
  m.add(ball(0.28, 26), soft(light), [0, -0.38, 0.22], [0, 0, 0], [1, 0.9, 0.9]);
  for (const s of [-1, 1]) m.add(ball(0.24, 22), soft(wing), [s * 0.41, -0.3, -0.02], [0.35, 0, s * 0.3], [0.4, 0.72, 1.15]);
  m.add(ball(0.4, 34), y, [0, 0.22, 0.04]);
  for (const [x, t] of [[-0.05, 0.4], [0.05, -0.25]]) m.add(ball(0.06, 12), y, [x, 0.65, 0.02], [0, 0, t], [0.7, 1.8, 0.7]);
  if (mask) {
    // A band all around, wide at the eyes, tied behind.
    const band = turned([[0.36, 0.14], [0.415, 0.16], [0.43, 0.29], [0.4, 0.42], [0.35, 0.44]], 40);
    m.add(band, soft('#f2811f'), [0, 0, 0.04]);
    for (const s of [-1, 1]) m.add(ball(0.09, 14), soft('#f2811f'), [s * 0.1, 0.22, -0.42], [0.4, 0, s * 0.8], [0.6, 1.7, 0.4]).add(ball(1, 20), soft('#fff3df'), [s * 0.165, 0.29, 0.4], [0, s * 0.4, 0], [0.13, 0.13, 0.05]);
  }
  for (const s of [-1, 1]) {
    m.add(ball(0.078, 18), DARK, [s * 0.165, 0.29, mask ? 0.44 : 0.4]).add(ball(0.026, 8), SHINE, [s * 0.165 + 0.02, 0.32, mask ? 0.51 : 0.465]);
    m.add(ball(0.07, 14), soft('#ff9f8a'), [s * 0.27, 0.13, 0.33], [0, s * 0.7, 0], [1, 0.7, 0.3]);
  }
  m.add(ball(0.16, 24), ORANGE, [0, 0.13, 0.47], [0.15, 0, 0], [1.15, 0.34, 0.95]).add(ball(0.12, 20), ORANGE, [0, 0.06, 0.44], [-0.2, 0, 0], [1, 0.3, 0.8]);
  return m.done();
}

/** Mama, swimming toward the ducklings on the left. */
function mama(): T.Group {
  const m = photo('mama', { yaw: -0.75, pitch: 0.14, margin: 30, sharp: 1.5 });
  const w = mat('#fffaf0', { rough: 0.45, coat: 0.4, glow: 0.1, glowColor: '#ffe9c8' });
  m.add(ball(0.86, 40), w, [0, -0.55, -0.1], [0, 0, 0], [0.92, 0.66, 1.18]).add(ball(0.3, 22), w, [0, -0.22, -1.05], [0.8, 0, 0], [0.9, 0.7, 1.3]);
  m.add(pipe([[0, -0.4, 0.5], [0, 0, 0.56], [0, 0.35, 0.48]], 0.3, 20), w).add(ball(0.46, 36), w, [0, 0.52, 0.46]);
  for (const s of [-1, 1]) {
    m.add(ball(0.5, 28), mat('#f3e6d2', { rough: 0.5, coat: 0.3 }), [s * 0.74, -0.42, -0.18], [0.3, 0, s * 0.25], [0.34, 0.66, 1.2]);
    m.add(ball(0.085, 18), DARK, [s * 0.2, 0.6, 0.86]).add(ball(0.028, 8), SHINE, [s * 0.2 + 0.025, 0.635, 0.93]);
    m.add(pipe([[s * 0.13, 0.71, 0.88], [s * 0.22, 0.74, 0.87], [s * 0.3, 0.7, 0.82]], 0.02, 10), DARK);
    m.add(ball(0.085, 14), soft('#ffab9e'), [s * 0.31, 0.42, 0.8], [0, s * 0.7, 0], [1, 0.7, 0.3]);
    m.add(ball(1, 18), soft('#ff7fae'), [s * 0.17, 0.97, 0.36], [0, 0, s * 0.35], [0.2, 0.14, 0.09]);
  }
  m.add(ball(0.09, 14), soft('#ff5f97'), [0, 0.96, 0.4]);
  m.add(ball(0.2, 24), ORANGE, [0, 0.45, 0.96], [0.12, 0, 0], [1.15, 0.36, 1.1]).add(ball(0.15, 20), ORANGE, [0, 0.36, 0.92], [-0.2, 0, 0], [1, 0.3, 0.9]);
  return m.done();
}

function umbrellas(): T.Group[] {
  return [['#ff6f86', 1], ['#4db7ea', 2], ['#7ed67a', 3], ['#b48ff0', 4]].map(([color, n]) => {
    const m = photo(`umbrella-${n}`, { yaw: 0.2, pitch: -0.12, margin: 16, sharp: 1.3 });
    const line: Array<[number, number]> = [[0.92, 0], [0.86, 0.22], [0.62, 0.48], [0.3, 0.63], [0, 0.67]];
    for (let i = 0; i < 8; i++) {
      const g = new T.LatheGeometry(line.map(([r, y]) => new T.Vector2(r, y)), 5, (i / 8) * Math.PI * 2, Math.PI / 4);
      g.deleteAttribute('uv');
      m.add(g, mat(i % 2 ? '#fff3df' : (color as string), { rough: 0.35, coat: 0.6, both: true }), [0, 0.42, 0]);
    }
    m.add(ball(0.08, 12), soft('#ffc93d'), [0, 1.12, 0]);
    m.add(pipe([[0, 1.0, 0], [0, 0, 0], [0, -0.72, 0], [0.04, -0.95, 0], [0.17, -0.98, 0], [0.22, -0.82, 0]], 0.04, 40), soft('#a8602f'));
    return m.done();
  });
}

function flowers(): T.Group[] {
  const out: T.Group[] = [];
  const how = { ...standing(260, 0), margin: 24, sharp: 1.4 };
  const leaves = (m: Model, droop: number) => { for (const s of [-1, 1]) m.add(ball(1, 18), LEAF, [s * 0.27, 0.42 - droop * 0.12, 0.05], [0, 0, s * (0.6 - droop)], [0.3, 0.1, 0.16]); };
  const petals = (m: Model, x: number, y: number, r: number, color: string, n: number, yaw = 0) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.3; m.add(ball(1, 18), soft(color), [x + Math.cos(a) * r, y + Math.sin(a) * r, -0.04 + yaw], [0, 0, a], [r * 0.62, r * 0.5, 0.13]); } };
  // Thirsty: the head hangs down, eyes shut.
  const sad = photo('flower-sad', how);
  sad.add(pipe([[0, 0, 0], [-0.05, 0.6, 0], [0.02, 1.1, 0], [0.24, 1.32, 0.04], [0.42, 1.14, 0.08]], 0.055, 30), mat('#a9b86a', { rough: 0.7 }));
  for (const s of [-1, 1]) sad.add(ball(1, 18), mat('#a9b86a', { rough: 0.7 }), [s * 0.2, 0.3, 0.05], [0, 0, s * -0.7], [0.27, 0.09, 0.15]);
  for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.52; sad.add(ball(1, 16), mat('#d9b9a6', { rough: 0.7 }), [0.47 + Math.cos(a) * 0.23, 0.86 + Math.sin(a) * 0.23, 0.05], [0, 0, a], [0.19, 0.12, 0.1]); }
  sad.add(ball(1, 24), mat('#e3cf98', { rough: 0.7 }), [0.47, 0.88, 0.1], [0, 0, 0], [0.27, 0.27, 0.16]);
  for (const s of [-1, 1]) sad.add(pipe([[0.47 + s * 0.1 - 0.045, 0.89, 0.255], [0.47 + s * 0.1, 0.865, 0.265], [0.47 + s * 0.1 + 0.045, 0.89, 0.255]], 0.015, 8), DARK);
  out.push(sad.done());
  [['#ff6f86', 8], ['#ffffff', 10], ['#b48ff0', 7]].forEach(([color, n], i) => {
    const m = photo(`flower-${i + 1}`, how);
    m.add(pipe([[0, 0, 0], [0.05, 0.6, 0], [0, 1.3, 0], [0, 1.7, 0]], 0.06, 24), LEAF);
    leaves(m, 0);
    petals(m, 0, 1.78, 0.42, color as string, n as number);
    m.add(ball(1, 28), soft('#ffcf3f'), [0, 1.78, 0.06], [0, 0, 0], [0.34, 0.34, 0.2]);
    smiley(m, 0, 1.82, 0.25, 0.42);
    out.push(m.done());
  });
  return out;
}

function things(): T.Group[] {
  const shine = photo('star', { yaw: -0.2, pitch: 0.1, margin: 20, sharp: 1.6 });
  shine.add(cut(outline(star(0.52, 0.29), 0.1), -0.13, 0.13, 0.11, 10, 5), mat('#ffd64a', { rough: 0.25, coat: 0.9, glow: 0.3, glowColor: '#ffb52e' }));
  const drop = photo('drop', { yaw: 0, pitch: 0, margin: 6, sharp: 1.6 });
  drop.add(turned([[0, -0.24], [0.1, -0.215], [0.165, -0.12], [0.16, -0.03], [0.08, 0.13], [0, 0.26]], 24), mat('#4fb4f2', { rough: 0.08, coat: 1, glow: 0.25, glowColor: '#7fd0ff' }));

  // Seven soft bands, a cloud at each foot.
  const bow = photo('rainbow', { yaw: 0, pitch: 0, margin: 20, sharp: 0.7, distance: 60 });
  ['#ff6f6b', '#ffa04a', '#ffd84a', '#7ed67a', '#5bbcf5', '#8a8df0', '#c48ff0'].forEach((c, i) => bow.add(new T.TorusGeometry(5.6 - i * 0.29, 0.15, 14, 90, Math.PI).deleteAttribute('uv') as T.BufferGeometry, mat(c, { rough: 0.5, coat: 0.3, glow: 0.18 }), [0, -2.5, 0]));
  puffs(bow, [[-4.75, -2.5, 0.95], [4.75, -2.5, 0.95]], 0.5);

  // The big soft button with an arrow going up.
  const button = photo('button', { yaw: 0, pitch: 0.28, margin: 24, sharp: 1.4 });
  button.add(rod(1.3, 0.3, 'z', 60), soft('#f08a2c'), [0, 0, -0.1]).add(dome(1.14, 0.42, 3, undefined, 60, 16), soft('#ffcb2e'), [0, 0, 0.06]);
  button.add(cut(outline([[0, 0.66], [0.62, 0.02], [0.26, 0.02], [0.26, -0.56], [-0.26, -0.56], [-0.26, 0.02], [-0.62, 0.02]], 0.1), 0.4, 0.62, 0.07), CREAM);

  // What Kite puts on: the very same mask, wings and ribbon.
  const mask = kiteMask(new Model('sky.mask', { photo: { yaw: -0.25, pitch: 0.1, margin: 30, distance: 26, at: [0, 0], sharp: 1.6 } }, [0, 1, 0.95]), mat('#fff3df', { rough: 0.6 }));
  const wings = photo('wings', { yaw: 0, pitch: 0.05, margin: 30, sharp: 1.5 });
  // (All white, so they take the color; the light stripes stay lighter.)
  const [a, b] = [mat('#d9dce6', { rough: 0.6, both: true }), mat('#ffffff', { rough: 0.6, both: true, glow: 0.3, glowColor: '#ffffff' })];
  for (const s of [-1, 1]) {
    const one = wing(new Model('x'), a, b);
    for (const o of one.children as T.Mesh[]) {
      const g = o.geometry.clone().scale(s * 0.66, 0.8, 0.8);
      if (s > 0) { const i = g.index!; for (let k = 0; k < i.count; k += 3) { const t = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, t); } }
      wings.add(g, o.material as T.Material, [0, -0.1, 0]);
    }
  }
  const tail = ribbon('sky.ribbon', [[-0.2, 1.0, 0], [0.45, 0.65, 0.1], [-0.4, 0.2, 0], [0.4, -0.3, 0.1], [-0.35, -0.75, 0], [0.25, -1.05, 0.05]], new Model('sky.ribbon', { photo: { yaw: 0, pitch: 0.05, margin: 24, distance: 26, at: [0, 0], sharp: 1.6 } }));
  return [shine.done(), drop.done(), bow.done(), button.done(), mask, wings.done(), tail];
}

// --- the ground -----------------------------------------------------------------------------------------------

/** A long piece of land seen from a little above, nothing behind it: its middle is the picture's middle, `top` = how far its far edge is below the upper side. */
const land = (key: string, h: number, top: number) => photo(key, { yaw: 0, pitch: 0.3, margin: 0, distance: 60, sharp: 1, at: [0, (h / 2 - top) / 100] });
const tuft = (m: Model, x: number, y: number, z: number) => { for (const [d, t] of [[-0.09, 0.35], [0, 0], [0.09, -0.35]]) m.add(ball(1, 10), LEAF, [x + d, y + 0.1, z], [0, 0, t], [0.045, 0.2, 0.04]); };
const daisy = (m: Model, x: number, y: number, z: number, color: string) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; m.add(ball(0.08, 10), soft(color), [x + Math.cos(a) * 0.1, y + 0.12, z + Math.sin(a) * 0.1], [0, 0, 0], [1, 0.6, 1]); } m.add(ball(0.065, 10), soft('#ffcf3f'), [x, y + 0.16, z]); };
const FLOWER = ['#ff8fb0', '#fff8ea', '#b48ff0', '#ffb04a'];

function grounds(): T.Group[] {
  // Kite's hill: round on top, a little picket of flowers, a windmill toy to show that it's windy.
  const hill = land('hill', 560, 120);
  hill.add(ball(1, 90), GRASS, [-1.5, -8.0, 0], [0, 0, 0], [22, 8, 6]).add(ball(1, 60), mat('#7cc457', { rough: 0.95 }), [11, -5.2, -4], [0, 0, 0], [9, 5, 3]);
  const hy = (x: number, z: number) => -8 + 8 * Math.sqrt(Math.max(0, 1 - ((x + 1.5) / 22) ** 2 - (z / 6) ** 2));
  for (let i = 0; i < 26; i++) { const x = -13 + i * 1.02; const z = 1.1 + ((i * 7) % 5) * 0.62; if (i % 3) tuft(hill, x, hy(x, z), z); else daisy(hill, x, hy(x, z), z, FLOWER[(i / 3) % 4]); }
  const wx = 6.3;
  hill.add(rod(0.07, 2.0, 'y', 14), CREAM, [wx, hy(wx, 2.4) + 0.9, 2.4]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.3; hill.add(ball(1, 20), soft(['#ff6f61', '#ffcf3f', '#4db7ea', '#7ed67a'][i]), [wx + Math.cos(a) * 0.42, hy(wx, 2.4) + 1.9 + Math.sin(a) * 0.42, 2.55], [0, 0, a + 0.4], [0.42, 0.2, 0.06]); }
  hill.add(ball(0.12, 16), soft('#ffc93d'), [wx, hy(wx, 2.4) + 1.9, 2.65]);

  // The garden: a dry bed with a fence behind it.
  const garden = land('garden', 420, 130);
  garden.add(box(40, 1, 12, 0.3, 3), GRASS, [0, -0.5, 4]);
  for (let x = -13.4; x <= 13.4; x += 0.62) garden.add(cut(outline([[-0.2, 0], [0.2, 0], [0.2, 0.75], [0, 0.98], [-0.2, 0.75]], 0.07), 0, 0.12, 0.04), CREAM, [x, 0, -1.5]);
  for (const y of [0.25, 0.6]) garden.add(box(30, 0.12, 0.08, 0.03), CREAM, [0, y, -1.58]);
  garden.add(ball(1, 60), mat('#b98354', { rough: 1 }), [3.6, 0, 1.2], [0, 0, 0], [5.3, 0.34, 1.7]);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; garden.add(ball(0.24, 16), mat(['#cfc6bd', '#e2dad0', '#bdb3aa'][i % 3], { rough: 0.8 }), [3.6 + Math.cos(a) * 5.35, 0.05, 1.2 + Math.sin(a) * 1.75], [0, i, 0], [1.2, 0.75, 1]); }
  for (let i = 0; i < 18; i++) { const x = -13 + i * 0.62; tuft(garden, x, 0, 0.4 + ((i * 7) % 5) * 0.6); }
  for (const [x, c] of [[-5.2, 0], [-3.6, 1], [-8, 2], [10.5, 3], [12, 0]]) daisy(garden, x, 0, 1.6, FLOWER[c]);

  // The pond: a soft bank for landing, water, lily pads and reeds.
  const pond = land('pond', 520, 120);
  pond.add(box(40, 1, 16, 0.3, 3), GRASS, [0, -0.5, 6]);
  for (let x = -13.5; x <= 13.5; x += 1.05) pond.add(ball(0.6, 20), mat('#69b858', { rough: 0.85 }), [x, 0.1, -1.7], [0, 0, 0], [1.15, 0.8 + 0.2 * Math.sin(x * 5), 0.8]);
  const [px, pz] = [4.2, 3.6];
  pond.add(rod(1, 0.05, 'y', 90), mat('#f1ddb2', { rough: 0.95 }), [px, 0.0, pz], [0, 0, 0], [7.6, 1, 4.3]).add(rod(1, 0.05, 'y', 90), mat('#5cc0f0', { rough: 0.06, coat: 1, glow: 0.12, glowColor: '#8fdcff' }), [px, 0.03, pz], [0, 0, 0], [7.1, 1, 3.85]);
  for (const [x, z, r] of [[1.0, 1.9, 1.1], [5.4, 5.2, 1.5], [8.4, 2.4, 1.0]]) pond.add(ring(r, 0.025, 60, 6), mat('#c9f0ff', { flat: true, alpha: 0.6, name: 'no-shadow-ripple' }), [x, 0.07, z], [Math.PI / 2, 0, 0], [1.5, 1, 1]);
  for (const [x, z, r] of [[9.6, 4.3, 0.5], [-0.6, 5.0, 0.55], [2.7, 0.75, 0.42]]) { pond.add(rod(r, 0.06, 'y', 34), LEAF, [x, 0.08, z]); daisy(pond, x + 0.1, 0.08, z, '#ff9fc6'); }
  for (const x of [10.6, 11.0, 11.45, 11.9]) pond.add(rod(0.045, 1.7, 'y', 10), LEAF, [x, 0.8, 1.2], [0, 0, (x - 11.2) * -0.1]).add(ball(0.13, 14), mat('#8a5a34', { rough: 0.8 }), [x + (x - 11.2) * 0.09, 1.7, 1.2], [0, 0, 0], [1, 2.4, 1]);
  for (let i = 0; i < 12; i++) { const x = -13 + i * 0.75; if (i % 4) tuft(pond, x, 0, 1.2 + ((i * 7) % 5) * 1.0); else daisy(pond, x, 0, 2.4, FLOWER[i / 4]); }

  const day = place('sky.bg-sky', 1390).m;
  day.add(fading(70, 26, '#4aaef2', '#e9f8ff'), flat, [0, 6, -15]);
  // A soft sun, and a floor of clouds far below.
  for (const [r, a] of [[2.1, 0.16], [1.65, 0.25], [1.2, 1]]) day.add(new T.CircleGeometry(r, 60).deleteAttribute('uv') as T.BufferGeometry, mat('#fff0a8', { flat: true, name: 'no-shadow-sun', ...(a < 1 ? { alpha: a } : {}) }), [4.7, 11.2, -12 + (a === 1 ? 0.2 : 0)]);
  puffs(day, Array.from({ length: 12 }, (_, i): N3 => [-13 + i * 2.35, 0.9 + 0.5 * Math.sin(i * 2.1), 1.5]), -6);
  puffs(day, Array.from({ length: 9 }, (_, i): N3 => [-12.4 + i * 3.1, 3.2 + 0.5 * Math.sin(i * 1.7), 0.7]), -9, '#f3faff');
  return [hill.done(), garden.done(), pond.done(), day.done()];
}

export const sky = (): T.Group[] => [...clouds(), duckling('duck', false), duckling('duck-mask', true), mama(), ...umbrellas(), ...flowers(), ...things(), ...grounds()];
