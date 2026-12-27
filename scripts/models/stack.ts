/** STACK AND SMASH: a toy block that takes any color, food to pile up, a big box with a lid (a mole sleeps in it), a nightcap. */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf, star } from './photos.ts';
import { ball, box, cut, mat, type N3, outline, pipe, ring, rod } from './tools.ts';


const photo = photosOf('stack');
const CREAM = soft('#fff3df');
const front = { yaw: 0, pitch: 0.07, margin: 14, distance: 50 };

function food(): T.Group[] {
  const pumpkin = photo('pumpkin', { ...front, sharp: 1.2 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; pumpkin.add(ball(1, 20), soft('#ff9230'), [Math.sin(a) * 0.68, -0.08, Math.cos(a) * 0.5], [0, a, 0], [0.46, 0.66, 0.6]); }
  pumpkin.add(rod(0.13, 0.26, 'y', 14), soft('#5fae4a'), [0, 0.6, 0]);
  const donut = photo('donut', { ...front, sharp: 1.2 });
  donut.add(ball(1, 36), mat('#e0a25c', { rough: 0.55, coat: 0.3 }), [0, -0.08, 0], [0, 0, 0], [1.16, 0.46, 0.9]).add(ball(1, 36), soft('#ff8fc0'), [0, 0.09, 0.01], [0, 0, 0], [1.14, 0.42, 0.92]);
  for (let i = 0; i < 9; i++) donut.add(ball(1, 18), soft('#ff8fc0'), [-1.0 + i * 0.25, -0.05 - (i % 2) * 0.09, 0.9 * Math.sqrt(1 - ((-1 + i * 0.25) / 1.17) ** 2) - 0.02], [0, 0, 0], [0.15, 0.17, 0.08]);
  for (let i = 0; i < 12; i++) { const x = -0.85 + i * 0.155; donut.add(ball(1, 8), soft(['#fff8ea', '#ffe066', '#7fd8ff'][i % 3]), [x, 0.26 - (i % 3) * 0.09, 0.9 * Math.sqrt(Math.max(0.05, 1 - (x / 1.15) ** 2)) * 0.9 + 0.02], [0, 0, i * 1.3], [0.075, 0.03, 0.03]); }
  const cheese = photo('cheese', { ...front, sharp: 1.2 });
  const yellow = soft('#ffd34a');
  cheese.add(rod(1.14, 0.96, 'y', 56), yellow, [0, 0, 0], [0, 0, 0], [1, 1, 0.8]);
  for (const [x, y, r] of [[-0.62, 0.05, 0.16], [-0.05, -0.18, 0.12], [0.5, 0.12, 0.19], [0.85, -0.22, 0.1], [-0.25, 0.26, 0.09]]) cheese.add(ball(1, 18), mat('#e0a52a', { rough: 0.7 }), [x, y, 0.91 * Math.sqrt(1 - (x / 1.14) ** 2)], [0, x * 0.7, 0], [r, r, 0.03]);
  return [pumpkin, donut, cheese].map((m) => m.done());
}

export function stack(): T.Group[] {
  const white = mat('#ffffff', { rough: 0.35, coat: 0.6, glow: 0.1 });
  const block = photo('block', { ...front, sharp: 1.5 });
  block.add(box(2.34, 1.26, 1.1, 0.2, 4), white).add(cut(outline(star(0.4, 0.2), 0.05), 0, 0.09, 0.03), mat('#ffffff', { rough: 0.4, glow: 0.45 }), [0, 0, 0.53]);
  const card = photo('card', { yaw: 0, pitch: 0.03, margin: 12, sharp: 0.8 });
  card.add(box(3.05, 4.05, 0.3, 0.14), soft('#8f6cc8'), [0, 0, -0.1]).add(box(2.75, 3.75, 0.2, 0.08), mat('#fff8ea', { rough: 0.8 }), [0, 0, 0.1]);
  const paper = mat('#d9a566', { rough: 0.9 });
  const tape = mat('#f0d3a0', { rough: 0.6 });
  const big = photo('box', { ...front, sharp: 1.1 });
  big.add(box(3.28, 2.4, 2, 0.06), paper).add(box(0.46, 2.42, 0.1, 0.02), tape, [0, 0, 0.98]);
  for (const s of [-1, 1]) big.add(pipe([[s * 0.62 - 0.22, -0.32, 1.02], [s * 0.62, -0.02, 1.02], [s * 0.62 + 0.22, -0.32, 1.02]], 0.035, 12), mat('#8a5a34', { rough: 0.8 }));
  const lid = photo('lid', { ...front, sharp: 1.1 });
  lid.add(box(3.56, 0.6, 2.2, 0.08), mat('#c98f4e', { rough: 0.9 })).add(box(0.48, 0.62, 0.1, 0.02), tape, [0, 0, 1.08]);
  const cap = photo('nightcap', { yaw: 0, pitch: 0.06, margin: 14, sharp: 1.6 });
  const blue = mat('#6f7fe0', { rough: 0.7 });
  const tip = new T.CatmullRomCurve3([[-0.18, -0.15, 0], [0.05, 0.28, 0], [0.55, 0.32, 0.05], [0.82, -0.2, 0.2]].map((p) => new T.Vector3(...(p as N3))));
  for (let i = 0; i < 16; i++) { const p = tip.getPoint(i / 15); cap.add(ball(0.62 - 0.031 * i, 16), blue, [p.x, p.y, p.z]); }
  cap.add(ring(0.7, 0.14, 40, 10), CREAM, [-0.2, -0.42, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1]).add(ball(0.19, 18), CREAM, [0.86, -0.36, 0.24]);
  return [block.done(), ...food(), card.done(), big.done(), lid.done(), cap.done()];
}
