/** MOVING DAY: furniture that fills whole cells (150 px each), the open truck, and the new house with its four rooms. */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { PANE } from './swing.ts';
import { ball, box, cut, mat, type Model, outline, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('moving');
const CREAM = soft('#fff3df');
const WOOD = mat('#c98a4e', { rough: 0.6, coat: 0.2 });
const GOLD = soft('#ffc23c');
const front = { yaw: 0, pitch: 0.05, margin: 10, distance: 60 };

function furniture(): T.Group[] {
  const one = (key: string, fn: (m: Model) => void) => { const m = photo(key, { ...front, sharp: 1.6 }); fn(m); return m.done(); };
  return [
    one('fridge', (m) => {
      const c = soft('#a9e2ec');
      m.add(box(1.34, 1.02, 1, 0.2, 4), c, [0, 0.94, 0]).add(box(1.34, 1.84, 1, 0.2, 4), c, [0, -0.52, 0]);
      for (const [y, h] of [[0.84, 0.44], [-0.1, 0.66]]) m.add(rod(0.06, h, 'y', 14), CREAM, [-0.42, y, 0.58]);
      m.add(cut(outline([[-0.16, -0.12], [0.16, -0.12], [0.16, 0.12], [-0.16, 0.12]], 0.05), 0, 0.05, 0.02), soft('#ff8fb0'), [0.28, -0.3, 0.5], [0, 0, 0.15]);
    }),
    one('lamp', (m) => {
      m.add(rod(0.09, 1.7, 'y', 18), WOOD, [0, -0.45, 0]).add(turned([[0, -1.44], [0.56, -1.44], [0.56, -1.34], [0.2, -1.22], [0, -1.2]], 36), WOOD);
      m.add(turned([[0.36, 1.42], [0.4, 1.42], [0.7, 0.28], [0.66, 0.28]], 44), mat('#ffcf4a', { rough: 0.6, glow: 0.35, glowColor: '#ffb52e', both: true })).add(rod(0.36, 0.05, 'y', 36), GOLD, [0, 1.4, 0]).add(ring(0.69, 0.035, 40, 8), CREAM, [0, 0.3, 0], [Math.PI / 2, 0, 0]);
    }),
    one('sofa', (m) => {
      const [a, b, c] = ['#ff8a7a', '#ff6f5f', '#ffa99d'].map(soft);
      m.add(box(2.4, 1.0, 0.5, 0.22, 4), a, [0, 0.2, -0.25]).add(box(2.2, 0.5, 1, 0.14, 3), b, [0, -0.38, 0.1]);
      for (const s of [-1, 1]) m.add(box(0.56, 0.86, 1.15, 0.24, 4), b, [s * 1.17, -0.2, 0.1]).add(box(0.92, 0.32, 0.9, 0.13, 3), c, [s * 0.46, -0.1, 0.24]).add(rod(0.07, 0.2, 'y', 12), WOOD, [s * 1.12, -0.65, 0.3]);
      m.add(box(0.5, 0.46, 0.18, 0.09, 3), GOLD, [-0.62, 0.22, 0.42], [0, 0, 0.25]);
    }),
    one('bed', (m) => {
      m.add(box(0.24, 1.42, 1, 0.1, 3), WOOD, [-1.34, 0, 0]).add(box(0.24, 0.86, 1, 0.1, 3), WOOD, [1.34, -0.28, 0]).add(box(2.6, 0.2, 0.9, 0.05), WOOD, [0, -0.52, 0]);
      m.add(box(2.45, 0.42, 0.96, 0.13, 3), CREAM, [0, -0.24, 0]).add(box(1.72, 0.5, 1.04, 0.16, 4), soft('#8fa8f2'), [0.4, -0.17, 0]).add(box(0.3, 0.52, 1.06, 0.12, 3), soft('#c9d6ff'), [-0.42, -0.16, 0]).add(box(0.66, 0.36, 0.8, 0.16, 4), mat('#ffffff', { rough: 0.8 }), [-0.86, 0.12, 0.05], [0, 0, 0.12]);
      for (const [x, y] of [[0.1, -0.1], [0.6, -0.25], [1.0, -0.05]]) m.add(ball(1, 12), CREAM, [x, y, 0.52], [0, 0, 0], [0.08, 0.08, 0.02]);
    }),
    one('tub', (m) => {
      const w = mat('#ffffff', { rough: 0.2, coat: 1 });
      m.add(turned([[0, -0.6], [0.8, -0.6], [1.12, -0.42], [1.34, 0.12], [1.44, 0.18], [1.44, 0.28], [1.3, 0.28], [0, 0.2]], 52), w, [0, 0, 0], [0, 0, 0], [1, 1, 0.42]);
      for (const s of [-1, 1]) m.add(ball(1, 16), GOLD, [s * 0.76, -0.62, 0.22], [0, 0, 0], [0.15, 0.12, 0.15]);
      ([[-0.8, 0.32, 0.2], [-0.45, 0.4, 0.27], [-0.05, 0.36, 0.23], [0.35, 0.42, 0.27], [0.75, 0.33, 0.21]] as const).forEach(([x, y, r], i) => m.add(ball(r, 20), mat(i % 2 ? '#ffffff' : '#d9f3ff', { rough: 0.2, coat: 1, glow: 0.15 }), [x, y, 0.1]));
      m.add(pipe([[1.12, 0.25, 0], [1.12, 0.62, 0], [0.92, 0.66, 0], [0.88, 0.5, 0]], 0.055, 18), GOLD);
    }),
    one('table', (m) => {
      m.add(box(2.84, 0.24, 1, 0.1, 3), soft('#e6ad70'), [0, 0.2, 0]);
      for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) m.add(rod(0.1, 0.8, 'y', 14), WOOD, [s * 1.1, -0.32, z]);
      m.add(turned([[0, 0.32], [0.24, 0.32], [0.42, 0.62], [0.38, 0.62], [0, 0.5]], 32), soft('#7fd6c8'));
      for (const [x, c] of [[-0.18, '#ff6a5e'], [0.05, '#ffcf3f'], [0.22, '#7fc95e']] as const) m.add(ball(0.15, 16), soft(c), [x, 0.62, 0.05]);
    }),
    one('plant', (m) => {
      m.add(turned([[0, -0.7], [0.32, -0.7], [0.45, -0.14], [0.52, -0.14], [0.52, 0.0], [0, 0]], 34), soft('#ff8a5c'));
      for (const [x, y, r, c] of [[0, 0.36, 0.34, '#6fc65a'], [-0.34, 0.2, 0.24, '#83d46c'], [0.34, 0.2, 0.24, '#83d46c'], [0, 0.12, 0.26, '#5cb84c']] as const) m.add(ball(r, 20), mat(c, { rough: 0.8 }), [x, y, 0]);
      m.add(ball(0.09, 12), soft('#ff8fb0'), [0.12, 0.4, 0.33]).add(ball(0.08, 12), soft('#ff8fb0'), [-0.3, 0.26, 0.24]);
    }),
    one('drum', (m) => {
      m.add(rod(0.62, 1.0, 'y', 40), soft('#ff6a5e'), [0, -0.12, 0]).add(rod(0.59, 0.06, 'y', 40), CREAM, [0, 0.4, 0]);
      for (const y of [0.34, -0.56]) m.add(ring(0.63, 0.055, 40, 8), GOLD, [0, y, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 6; i++) { const [a, b] = [-1.25 + i * 0.42, -0.83 + i * 0.42]; const p = (t: number, y: number): [number, number, number] => [0.65 * Math.sin(t), y, 0.65 * Math.cos(t)]; m.add(pipe([p(a, i % 2 ? -0.5 : 0.28), p(b, i % 2 ? 0.28 : -0.5)], 0.025, 6), CREAM); }
    }),
  ];
}

/** Everything as in the flat picture (px from its upper left corner). */
const at = (w: number, h: number) => (x: number, y: number, z = 0): [number, number, number] => [(x - w / 2) / 100, (h / 2 - y) / 100, z];

function truck(): T.Group {
  const m = photo('truck', { yaw: 0, pitch: 0.04, margin: 30, sharp: 1.0, distance: 70 });
  const p = at(920, 640);
  const [yellow, blue, dark, tire] = [soft('#ffc23c'), soft('#4db2f2'), mat('#5a5f70', { rough: 0.6 }), mat('#454653', { rough: 0.85 })];
  // An open box: back wall, floor, roof, two sides.
  m.add(box(6.3, 4.8, 0.1, 0.02), mat('#b98d63', { rough: 0.9 }), p(335, 260, -1.2));
  for (let i = 1; i < 6; i++) m.add(box(0.04, 4.6, 0.04, 0.01), mat('#9c7450', { rough: 0.9 }), p(35 + i * 100, 260, -1.13));
  m.add(box(6.5, 0.28, 1.6, 0.1, 3), yellow, p(335, 22, -0.5)).add(box(6.5, 0.32, 1.6, 0.1, 3), yellow, p(335, 503, -0.5));
  for (const x of [23, 647]) m.add(box(0.26, 5.0, 1.6, 0.1, 3), yellow, p(x, 263, -0.5));
  m.add(cut(outline([[664, 180], [790, 180], [850, 235], [880, 330], [904, 350], [904, 520], [664, 520]].map(([x, y]) => { const q = p(x, y); return [q[0], q[1]]; }), 0.22), -1.1, 0.25, 0.14), blue);
  m.add(cut(outline([[700, 216], [778, 216], [818, 250], [842, 322], [700, 322]].map(([x, y]) => { const q = p(x, y); return [q[0], q[1]]; }), 0.12), 0.24, 0.3, 0.03), PANE);
  m.add(box(0.3, 0.07, 0.08, 0.03), CREAM, p(724, 380, 0.3)).add(ball(1, 18), mat('#ffe9a0', { glow: 0.5 }), p(898, 420, 0.05), [0, 0, 0], [0.1, 0.18, 0.18]).add(box(8.9, 0.36, 1.3, 0.12, 3), dark, p(455, 536, -0.4));
  for (const x of [150, 500, 780]) m.add(rod(0.62, 0.4, 'z', 40), tire, p(x, 560, 0.2)).add(rod(0.32, 0.1, 'z', 30), CREAM, p(x, 560, 0.42)).add(ball(0.13, 16), soft('#ff7f6b'), p(x, 560, 0.48));
  return m.done();
}

function house(): T.Group {
  const m = photo('house', { yaw: 0, pitch: 0.03, margin: 30, sharp: 0.95, distance: 90 });
  const p = at(1000, 860);
  const wall = soft('#fff3df');
  const slab = (x: number, y: number, w: number, h: number, look: T.Material, z = -0.6, d = 1.4) => m.add(box(w / 100, h / 100, d, 0.05), look, p(x, y, z));
  // Roof, outer walls, floors.
  m.add(cut(outline([[10, 214], [500, 8], [990, 214]].map(([x, y]) => { const q = p(x, y); return [q[0], q[1]]; }), 0.2), -1.3, 0.25, 0.12), soft('#ff7f6b'));
  m.add(ball(1, 36), PANE, p(500, 130, 0.26), [0, 0, 0], [0.42, 0.42, 0.05]).add(ring(0.43, 0.07, 40, 8), wall, p(500, 130, 0.28));
  for (const x of [41, 500, 959]) slab(x, 530, 18, 640, wall);
  for (const y of [216, 530, 848]) slab(500, y, 936, 20, wall);
  const paper = (x: number, y: number, c: string, floor: string) => {
    m.add(box(4.5, 3.05, 0.06, 0.01), mat(c, { rough: 0.95 }), p(x + 225, y + 150, -1.2));
    m.add(box(4.5, 0.05, 1.2, 0.01), mat(floor, { rough: 0.7 }), p(x + 225, y + 298, -0.6));
  };
  const flat = (x: number, y: number, w: number, h: number, look: T.Material, z = -1.12) => m.add(box(w / 100, h / 100, 0.08, 0.03), look, p(x, y, z));
  paper(46, 220, '#aebcf5', '#8f9be0');
  paper(504, 220, '#c4eef5', '#8fd0dd');
  paper(46, 540, '#ffd9b8', '#c98f5a');
  paper(504, 540, '#d9f0b8', '#b7cf86');
  // Bedroom: the moon in the window. Bathroom: tiles, a mirror, a shower. Living room: a picture with a heart. Kitchen: a shelf, a clock.
  flat(350, 310, 124, 124, wall);
  flat(350, 310, 104, 104, mat('#33438c', { rough: 0.6 }), -1.07);
  m.add(ball(1, 26), mat('#ffe9a0', { glow: 0.5 }), p(345, 305, -1.0), [0, 0, 0], [0.28, 0.28, 0.05]);
  for (const [x, y] of [[120, 270], [180, 300], [240, 262]]) m.add(ball(1, 12), wall, p(x, y, -1.14), [0, 0, 0], [0.07, 0.07, 0.03]);
  for (let i = 0; i < 9; i++) flat(529 + i * 50, 440, 46, 40, mat(i % 2 ? '#a6dfea' : '#e4f8fb', { rough: 0.3, coat: 0.5 }), -1.14);
  m.add(ball(1, 30), wall, p(610, 310, -1.12), [0, 0, 0], [0.46, 0.56, 0.05]).add(ball(1, 30), mat('#e9fbff', { rough: 0.1, coat: 1, glow: 0.2 }), p(610, 310, -1.07), [0, 0, 0], [0.37, 0.47, 0.05]);
  m.add(pipe([p(860, 235, -1.0), p(860, 265, -0.8), p(850, 285, -0.7)], 0.05, 12), GOLD).add(rod(0.26, 0.12, 'y', 28, 0.12), GOLD, p(850, 292, -0.7), [Math.PI, 0, 0]);
  flat(270, 625, 160, 110, WOOD);
  flat(270, 625, 138, 88, wall, -1.07);
  for (const s of [-1, 1]) m.add(ball(1, 18), soft('#ff5c7a'), p(270 + s * 12, 620, -1.0), [0, 0, s * -0.65], [0.16, 0.25, 0.05]);
  flat(660, 640, 200, 16, WOOD, -1.0);
  (['#ff7f6b', '#ffcf3f', '#7fd6c8'] as const).forEach((c, i) => m.add(rod(0.2, 0.34, 'y', 24), soft(c), p(600 + i * 58, 614, -0.95)));
  m.add(rod(0.42, 0.1, 'z', 40), soft('#ff8fb0'), p(850, 625, -1.08)).add(rod(0.35, 0.06, 'z', 40), wall, p(850, 625, -1.0));
  m.add(box(0.05, 0.24, 0.04, 0.02), WOOD, p(850, 614, -0.95)).add(box(0.18, 0.05, 0.04, 0.02), WOOD, p(858, 625, -0.95));
  return m.done();
}

export const moving = (): T.Group[] => [...furniture(), truck(), house()];
