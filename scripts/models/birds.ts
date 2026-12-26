/** BABY BIRDS: four round fluffy birds (sitting, beak open, asleep), nests with a bow, their tree, berries on a slice of wood. */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { ball, mat, type Model, type N3, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('birds');
const DARK = mat('#3a1c10', { rough: 0.2, coat: 1 });
const SHINE = mat('#ffffff', { flat: true });
const BEAK = soft('#ff9a35');

function bird(n: number, look: 'sit' | 'open' | 'sleep', color: string, light: string): T.Group {
  const m = photo(`bird-${n}-${look}`, { yaw: -0.22, pitch: 0.06, margin: 14, sharp: 1.5 });
  const fur = mat(color, { rough: 0.75 });
  m.add(ball(0.68, 28), fur, [0, -0.1, 0], [0, 0, 0], [1, 0.98, 0.94]).add(ball(0.46, 20), mat(light, { rough: 0.8 }), [0, -0.38, 0.28], [0, 0, 0], [1, 0.8, 0.86]);
  for (const [x, t] of [[-0.09, 0.5], [0, 0], [0.09, -0.5]]) m.add(ball(1, 12), fur, [x, 0.64, 0], [0, 0, t], [0.05, 0.17, 0.05]);
  for (const s of [-1, 1]) {
    m.add(ball(1, 14), fur, [s * 0.64, -0.2, 0], [0, 0, s * 0.35], [0.14, 0.32, 0.26]);
    if (look === 'sleep') m.add(pipe([[s * 0.27 - 0.1, 0.1, 0.6], [s * 0.27, 0.05, 0.63], [s * 0.27 + 0.1, 0.1, 0.6]], 0.024, 12), DARK);
    else m.add(ball(0.1, 20), DARK, [s * 0.27, 0.1, 0.56]).add(ball(0.034, 10), SHINE, [s * 0.27 + 0.03, 0.14, 0.65]);
    m.add(ball(1, 14), mat('#ff9fae', { rough: 0.8 }), [s * 0.43, -0.07, 0.5], [0, s * 0.7, 0], [0.09, 0.06, 0.04]);
  }
  if (look === 'open') m.add(ball(1, 26), BEAK, [0, -0.12, 0.62], [0, 0, 0], [0.24, 0.23, 0.12]).add(ball(1, 22), mat('#c93a50', { rough: 0.5 }), [0, -0.13, 0.71], [0, 0, 0], [0.16, 0.15, 0.06]);
  else m.add(ball(1, 22), BEAK, [0, -0.04, 0.7], [0.3, 0, 0], [0.15, 0.09, 0.17]);
  return m.done();
}

function nest(): T.Group {
  const m = photo('nest', { yaw: 0, pitch: 0.12, margin: 16, sharp: 1.1 });
  const bark = ['#b07a45', '#c8955c', '#94632f'].map((c) => mat(c, { rough: 0.95 }));
  m.add(turned([[0, -0.72], [0.75, -0.66], [1.2, -0.3], [1.36, 0.2], [1.2, 0.26], [0, 0.1]], 50), bark[0], [0, 0.05, 0], [0, 0, 0], [1, 1, 0.8]);
  for (let i = 0; i < 9; i++) { const y = -0.5 + i * 0.09; m.add(ring(0.92 + 0.45 * Math.sin((i / 8) * 1.45), 0.065, 36, 6), bark[(i * 2) % 3], [0, y, 0], [Math.PI / 2 + 0.05 * Math.sin(i * 2), 0.05 * Math.cos(i * 3), 0], [1, 0.8, 1]); }
  for (let i = 0; i < 9; i++) { const a = 0.25 + i * 0.33; m.add(pipe([[1.3 * Math.cos(a), 0.15, 1.05 * Math.sin(a)], [1.42 * Math.cos(a + 0.2), 0.36 + (i % 3) * 0.05, 1.1 * Math.sin(a + 0.2)]], 0.028, 6), bark[i % 3]); }
  return m.done();
}

function tree(): T.Group {
  const m = photo('tree', { yaw: 0, pitch: 0.06, margin: 0, sharp: 0.8, distance: 60 });
  const at = (x: number, y: number, z = 0): N3 => [(x - 430) / 100, (580 - y) / 100, z];
  const bark = mat('#a8703f', { rough: 0.9 });
  m.add(pipe([at(465, 1190), at(450, 900), at(465, 600), at(450, 250)], 0.55, 40), bark);
  for (const p of [[at(455, 660), at(580, 560), at(730, 510)], [at(450, 400), at(320, 300), at(180, 222)], [at(455, 960), at(320, 850), at(150, 806)]]) m.add(pipe(p, 0.24, 24), bark);
  for (const [dx, t] of [[-0.7, 0.9], [0.65, -0.9]]) m.add(ball(1, 20), bark, [at(465, 1150)[0] + dx, at(0, 1150)[1], 0.2], [0, 0, t], [0.3, 0.7, 0.35]);
  const leaf = ['#6fc65a', '#5cb84c', '#83d46c'].map((c) => mat(c, { rough: 0.9 }));
  ([[450, 160, 1.45], [300, 130, 1.1], [600, 150, 1.2], [180, 250, 0.85], [720, 270, 0.95], [450, 330, 0.95], [760, 500, 0.8], [680, 610, 0.5], [110, 800, 0.72], [230, 880, 0.5]] as const).forEach(([x, y, r], i) => m.add(ball(r, 24), leaf[i % 3], at(x, y, -0.7 - (i % 2) * 0.3), [0, 0, 0], [1, 0.88, 0.7]));
  return m.done();
}

export function birds(): T.Group[] {
  const all = ([['#6ec3f7', '#d6f0ff'], ['#ff8fbd', '#ffdcea'], ['#8fdc7a', '#e2f8d8'], ['#b48ff0', '#e6dbfd']] as const).flatMap(([c, l], i) => (['sit', 'open', 'sleep'] as const).map((k) => bird(i + 1, k, c, l)));
  const bow = photo('bow', { yaw: 0, pitch: 0.05, margin: 10, sharp: 1.4 });
  const silk = mat('#ffffff', { rough: 0.45, glow: 0.12 });
  for (const s of [-1, 1]) bow.add(ball(1, 26), silk, [s * 0.32, 0.02, 0], [0, 0, s * 0.25], [0.32, 0.25, 0.14]).add(ball(1, 16), silk, [s * 0.16, -0.26, -0.04], [0, 0, s * 0.5], [0.09, 0.2, 0.05]);
  bow.add(ball(0.14, 18), silk, [0, 0, 0.08]);
  const berry = photo('berry', { yaw: -0.2, pitch: 0.1, margin: 12, sharp: 1.5 });
  const green = mat('#62c650', { rough: 0.5, coat: 0.4 });
  berry.add(ball(0.37, 30), soft('#ea3f58'), [0, -0.1, 0]).add(pipe([[0, 0.22, 0], [0.03, 0.36, 0], [0.14, 0.45, 0]], 0.03, 12), green).add(ball(1, 18), green, [-0.17, 0.3, 0.03], [0, 0, -0.5], [0.2, 0.08, 0.06]);
  // A slice of a tree trunk with bark around it: the berries lie on it.
  const tray: Model = photo('tray', { yaw: 0, pitch: 0.3, margin: 20, sharp: 0.9 });
  tray.add(rod(2.9, 0.34, 'y', 60), mat('#94632f', { rough: 0.95 }), [0, -0.1, 0], [0, 0, 0], [1, 1, 0.62]).add(rod(2.72, 0.06, 'y', 60), mat('#e0b277', { rough: 0.8 }), [0, 0.09, 0], [0, 0, 0], [1, 1, 0.6]);
  for (const r of [0.9, 1.8]) tray.add(ring(r, 0.025, 50, 5), mat('#c08a52', { rough: 0.9 }), [0, 0.12, 0], [Math.PI / 2, 0, 0], [1, 0.6, 1]);
  return [...all, nest(), tree(), bow.done(), berry.done(), tray.done()];
}
