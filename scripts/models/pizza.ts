/** THE PIZZA and its magic sister, the RAINBOW PIZZA; plus what the pizza shares with others (oven, wheel, plate). */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { soft } from './construction.ts';
import { dots, heap, heartFood, leaf, smile, starFood } from './food.ts';
import { ABOVE, bowl, crate, CREAM, cutterHandle, dent, dining, dome, FLAGS, food, kitchen, ladle, LIE, maker, METAL, oven as ovenParts, pot, rope, round, scatter, servingPlate, shade, traced, waves, WHITE } from './kitchen.ts';
import { tomato } from './pancake.ts';
import { star } from './photos.ts';
import { ball, box, cut, mat, type Model, type N3, outline, pipe, ring, turned } from './tools.ts';

const DOUGH = mat('#ffe9c6', { rough: 0.6, coat: 0.12 });
const MEDIUM = 'M240 30 C350 22 450 90 452 200 C454 300 380 392 250 394 C120 396 34 320 28 214 C22 110 120 36 240 30 Z';
const MELTED = 'M280 18 C330 14 360 40 400 40 C450 44 470 84 500 110 C540 150 524 190 540 230 C556 280 530 320 536 360 C540 420 490 440 470 480 C440 530 390 520 350 540 C300 556 260 548 220 540 C170 530 140 520 110 490 C70 450 40 430 30 380 C20 330 40 300 26 260 C14 210 40 170 60 140 C90 90 120 70 160 50 C200 30 240 22 280 18 Z';
/** How far an outline goes in a direction. */
function reach(d: string, w: number, h: number): (a: number) => number {
  const pts = traced(d, w, h).getSpacedPoints(200).map((p) => [Math.atan2(p.y, p.x), p.length()]).sort((a, b) => a[0] - b[0]);
  return (a) => { const t = Math.atan2(Math.sin(a), Math.cos(a)); const i = pts.findIndex((p) => p[0] > t); return (i < 0 ? pts[0] : pts[i])[1]; };
}
const oval = (rx: number, ry: number) => (a: number) => 1 / Math.hypot(Math.cos(a) / rx, Math.sin(a) / ry);
/** Three stripes over the pink dough. */
const stripes = (m: Model, w: number, high: number, r: (a: number) => number) => ['#ff7189', '#ffd84a', '#5fb9ff'].forEach((c, i) => {
  const y0 = 0.42 - i * 0.32;
  m.add(rope(Array.from({ length: 13 }, (_, k): N3 => { const x = -w + (k / 12) * 2 * w; const y = y0 + 0.13 * (1 - (x / w) ** 2); const t = Math.hypot(x, y) / r(Math.atan2(y, x)); return [x, y, high * Math.sqrt(Math.max(0, 1 - t ** 3)) ]; }), (u) => 0.055 * Math.min(1, Math.sin(u * Math.PI) * 4 + 0.1), 50, 12), food(c, 0.5));
});

export function pizza(): T.Group[] {
  const make = maker('pizza');
  const cheese = food('#ffd04a', 0.4);
  const shred = (key: string, bend: number) => make(key, { ...ABOVE, margin: 6, sharp: 2 }, (m) => m.add(rope([[-0.17, -bend, 0.05], [0, bend, 0.05], [0.17, -bend, 0.05]], () => 0.05, 20, 14), cheese));
  return [
    ...crate('pizza', { box: '#96602f', inside: '#6e431f', front: '#efc08a', board: '#e2a968' }),
    ...pot('pizza', ['sauce-pot-back', 'sauce-pot-front'], { pot: '#ff7a66', dots: '#ffffff', inside: '#e03a28' }),
    ladle('pizza', '#dda05c', '#e8402e'),
    bowl('pizza', 'cheese-bowl', { bowl: '#55b0f5', rim: '#9ad4ff' }, (m) => heap(m, 1.22, 0.62, 170, rope([[-0.2, -0.02, 0], [0, 0.04, 0], [0.2, -0.02, 0]], () => 0.05, 10, 8), ['#ffd04a', '#ffc233', '#ffdf78'].map((c) => food(c, 0.3)))),
    cutterHandle('pizza', '#f26f58'),
    make('pizza-board', { ...ABOVE, margin: 26 }, (m) => {
      shade(m, 3.62);
      m.add(round([[3.5, -0.3], [3.62, -0.12], [3.56, 0.0], [3.4, 0.05], [0, 0.05]], 140), mat('#e0a566', { rough: 0.5, coat: 0.25 }));
      m.add(ring(3.36, 0.016, 140, 6), mat('#c98c4c', { rough: 0.7 }), [0, 0, 0.05]);
      const grain = mat('#d0935a', { rough: 0.7 });
      for (let i = 0; i < 11; i++) { const y = -2.8 + i * 0.56; const w = Math.sqrt(3.25 ** 2 - y * y); m.add(pipe(Array.from({ length: 8 }, (_, k): N3 => [-w + (k / 7) * 2 * w, y + 0.06 * Math.sin(k * 1.4 + i * 2), 0.052]), 0.012, 50), grain); }
    }),
    make('dough-ball', LIE, (m) => { shade(m, 1.3, 1.02, 0, 0, -0.08); m.add(dent(ball(1, 60), (p) => p.set(p.x * 1.3 * (1 - 0.06 * p.y), p.y * 1.05, p.z * 0.9 + 0.75)), DOUGH); }),
    make('dough-medium', LIE, (m) => { shade(m, 2.12, 1.82); m.add(dome(reach(MEDIUM, 480, 420), 0.7, 2.6, (x, y) => 0.02 * Math.sin(x * 2.5) * Math.cos(y * 3), 120, 30), DOUGH); }),
    make('dough-flat', { ...ABOVE, margin: 18 }, (m) => {
      const w = waves(4);
      m.add(dome((a) => 3.0 + 0.03 * w(a), 0.2, 9, undefined, 160, 24), DOUGH);
      m.add(dent(ring(2.8, 0.225, 200, 24), (p) => { const a = Math.atan2(p.y, p.x); const k = 1 + 0.018 * w(a * 2) + 0.012 * Math.sin(a * 23); p.x *= k; p.y *= k; p.z = p.z * (1.15 + 0.16 * Math.sin(a * 9 + w(a) * 2)) + 0.12; }), mat('#e8b26a', { rough: 0.55, coat: 0.2 }));
      dots(m, ball(1, 12), mat('#cf8f48', { rough: 0.7 }), Array.from({ length: 34 }, (_, i) => { const a = i * 0.1848 + 0.1 * Math.sin(i * 5); return [Math.cos(a) * (2.8 + 0.1 * Math.sin(i * 3)), Math.sin(a) * (2.8 + 0.1 * Math.sin(i * 3)), 0.37]; }), [0.09, 0.06, 0.03]);
      dots(m, ball(1, 10), CREAM, scatter(40, 2.4, 3).map(([x, y]) => [x, y, 0.2]), [0.04, 0.035, 0.016]);
    }),
    make('cheese-melted', { ...ABOVE, margin: 14 }, (m) => {
      m.add(dome(reach(MELTED, 560, 560), 0.14, 7, (x, y) => 0.018 * Math.sin(x * 4 + 1) * Math.cos(y * 3.4) + 0.014 * Math.sin(x * 7 + y * 5), 200, 50), food('#ffcb45', 0.6, 0.34));
      for (const [x, y, s] of [[-1, 0.8, 0.26], [0.9, 1.2, 0.22], [1.2, -0.8, 0.3], [-0.8, -1.2, 0.24], [0.1, -0.1, 0.16], [-1.7, -0.3, 0.17], [1.9, 0.5, 0.18], [0.2, 1.9, 0.18], [0.3, -2.0, 0.2]]) m.add(dome((a) => s * (1 + 0.14 * waves(x)(a)), 0.03, 3, undefined, 30, 8), food('#f0a63a', 0.6), [x, y, 0.13], [0, 0, 0], [1, 0.7, 1]);
    }),
    shred('cheese-shred-1', 0), shred('cheese-shred-2', 0.045),
    make('topping-basil', LIE, (m) => leaf(m, -0.42, -0.1, 0, 0.24, 0.9, 0.27, mat('#43a63f', { rough: 0.4, coat: 0.4, both: true }), mat('#a5e07a', { rough: 0.5 }))),
    make('topping-mushroom', LIE, (m) => {
      const cap = traced('M 14 58 C 12 20 40 10 55 10 C 70 10 98 20 96 58 Q 90 66 76 60 L 72 88 Q 55 96 38 88 L 34 60 Q 20 66 14 58 Z', 110, 100);
      m.add(cut(cap, 0, 0.16, 0.05, 20, 4), food('#b98a5a', 0.3));
      const inner = traced('M 24 54 C 24 28 44 19 55 19 C 66 19 86 28 86 54 Q 80 56 70 52 L 66 84 Q 55 89 44 84 L 40 52 Q 30 56 24 54 Z', 110, 100);
      m.add(cut(inner, 0.1, 0.175, 0.02, 20, 3), food('#fdeccf', 0.3));
      for (const s of [-1, 1]) m.add(pipe([[s * 0.06, -0.08, 0.175], [s * 0.05, -0.3, 0.175]], 0.012, 6), mat('#d9ba8c', { rough: 0.7 }));
    }),
    make('topping-olive', LIE, (m) => m.add(ring(0.235, 0.125, 44, 18), food('#45414b', 0.9, 0.2), [0, 0, 0.1])),
    make('topping-onion', LIE, (m) => m.add(round([[0.36, 0], [0.47, 0], [0.49, 0.06], [0.47, 0.12], [0.36, 0.12], [0.34, 0.06], [0.36, 0]], 56), food('#a866d6', 0.6)).add(round([[0.38, 0.1], [0.45, 0.1], [0.44, 0.14], [0.39, 0.14], [0.38, 0.1]], 56), food('#f3e4ff', 0.6))),
    make('topping-pepper-green', LIE, (m) => {
      const line: N3[] = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283; const r = 0.36 * (1 + 0.1 * Math.cos(a * 3 + 0.5)); return [Math.cos(a) * r, Math.sin(a) * r * 0.95, 0.09]; });
      m.add(pipe(line, 0.105, 110, true), food('#54b53f', 0.9, 0.25)).add(pipe(line.map(([x, y]): N3 => [x * 0.84, y * 0.84, 0.13]), 0.055, 110, true), food('#a6e07e', 0.7));
    }),
    make('topping-pepperoni', LIE, (m) => {
      m.add(round([[0, 0], [0.47, 0], [0.5, 0.04], [0.49, 0.15], [0.44, 0.17], [0.3, 0.14], [0, 0.13]], 56), food('#e23b30', 0.7, 0.32));
      for (const [x, y, s] of [[-0.18, -0.06, 0.055], [0.12, 0.16, 0.05], [0.16, -0.14, 0.065], [-0.08, 0.2, 0.035], [0.02, -0.02, 0.03], [-0.02, -0.26, 0.04], [0.3, 0.04, 0.035]]) m.add(ball(1, 12), food('#ff9080'), [x, y, 0.14], [0, 0, x * 9], [s, s * 0.8, 0.02]);
    }),
    make('topping-pineapple', LIE, (m) => {
      const s = outline([[-0.42, -0.36], [0.42, -0.36], [0, 0.42]], 0.08);
      m.add(cut(s, 0, 0.22, 0.06, 6, 4), food('#ffd23d', 0.7, 0.3)).add(box(0.84, 0.12, 0.24, 0.05, 3), food('#e0a02a'), [0, -0.36, 0.12]);
      for (const x of [-0.17, 0, 0.17]) m.add(pipe([[x * 1.2, -0.26, 0.22], [x * 0.35, 0.18, 0.22]], 0.02, 6), food('#eeb02c'));
    }),
    make('topping-tomato', LIE, tomato(0.5)),
  ];
}

/** The rooms every kitchen game without its own rooms uses. */
export const rooms = (): T.Group[] => [
  kitchen('bg.kitchen', { wall: '#fff1dd', tile: '#ffe6c6', counter: '#eaa566', edge: '#c97a3e', cabinet: '#ff9159', door: '#ffa06b', sun: '#ffc93a', flags: FLAGS }),
  kitchen('bg.kitchen-oven', { wall: '#ffe3cc', tile: '#ffd3b0', counter: '#eaa566', edge: '#c97a3e', cabinet: '#ff9159', door: '#ffa06b', tools: '#e09a55' }),
  dining('bg.dining', { check: '#ff8578', trim: '#ffd9a0', heart: '#ff6a5c', card: '#ffe0b0', sun: '#ffc93a' }),
];
export const oven = (): T.Group[] => ovenParts('pizza', { body: '#f59566', brick: '#dd7142', base: '#e0884c', inside: '#5c3528', door: '#9c6a58', grip: '#ffe09a', slices: ['#ff8a80', '#ffd06e', '#b2ea84', '#8ccfff', '#c79bff', '#ffb070'] });

/** Little things several oven games use. */
export function cook(): T.Group[] {
  const make = maker('pizza');
  const [hand] = ovenParts('pizza', { body: '#ffffff', brick: '#ffffff', base: '#ffffff', inside: '#ffffff', door: '#ffffff', grip: '#ffffff', slices: ['#ffffff'], hand: '#f04a3e' }).slice(3);
  const smoke = mat('#ffffff', { alpha: 0.5, flat: true, name: 'no-shadow-smoke' });
  return [
    hand,
    servingPlate('pizza', '#ff8f86'),
    make('cutter-wheel', { yaw: 0, pitch: 0, margin: 10, sharp: 1.6 }, (m) => {
      m.add(round([[0, -0.05], [0.5, -0.05], [0.57, 0], [0.5, 0.05], [0, 0.06]], 64), METAL);
      for (let i = 0; i < 4; i++) m.add(box(0.94, 0.04, 0.03, 0.012), mat('#a9bacb', { rough: 0.4 }), [0, 0, 0.055], [0, 0, (i * Math.PI) / 4]);
      m.add(round([[0, 0.05], [0.16, 0.05], [0.16, 0.11], [0.12, 0.14], [0, 0.14]], 32), soft('#f26f58'));
    }),
    make('flour-puff', { yaw: 0, pitch: 0, margin: 8 }, (m) => { for (const [x, y, r] of [[-0.12, -0.03, 0.22], [0.08, 0.1, 0.24], [0.17, -0.1, 0.18], [-0.02, 0.17, 0.14]]) m.add(ball(r, 24), mat('#ffffff', { rough: 1, glow: 0.3, glowColor: '#ffffff' }), [x, y, 0]); }),
    make('steam-wisp', { yaw: 0, pitch: 0, margin: 6 }, (m) => m.add(rope([[-0.02, -0.56, 0], [-0.14, -0.38, 0], [0.12, -0.08, 0], [-0.12, 0.2, 0], [0.08, 0.42, 0], [0.0, 0.6, 0]], (u) => 0.095 * Math.sin(Math.PI * (0.12 + u * 0.8)), 60, 16), smoke)),
    make('cheese-bubble', { ...ABOVE, margin: 5, sharp: 1.8 }, (m) => m.add(ball(1, 24), food('#ffc83a', 1, 0.2), [0, 0, 0], [0, 0, 0], [0.18, 0.18, 0.14])),
  ];
}

const PASTEL = { pink: '#ff9fc8', mint: '#9cecc4', lilac: '#ccb2ff', yellow: '#ffec8a' };
const BOW = ['#ff6d80', '#ff9c4f', '#ffd940', '#6fce7c', '#58aeff', '#a577f2'];
export function rainbow(): T.Group[] {
  const make = maker('rainbow');
  const pink = mat('#ffd6ea', { rough: 0.55, coat: 0.2 });
  const kit = { counter: '#f57bb8', edge: '#4fd6b2', cabinet: '#74f0d2', door: '#8bf7de', rainbow: true };
  const shred = (n: number, color: string) => make(`cheese-shred-${n}`, { ...ABOVE, margin: 6, sharp: 2 }, (m) => m.add(rope([[-0.16, -0.01 * n, 0.05], [0, 0.012, 0.05], [0.16, 0.01 * n, 0.05]], () => 0.055, 20, 14), food(color, 0.6)));
  return [
    kitchen('rainbow.bg-kitchen', { wall: '#f6eaff', tile: '#ecd8ff', ...kit, sun: '#ff7cc0', flags: ['#ff6b5a', '#ff6fb5', ...FLAGS.slice(2)] }),
    kitchen('rainbow.bg-kitchen-oven', { wall: '#eadaff', tile: '#dcc4fb', ...kit, tools: '#f07ab4' }),
    dining('rainbow.bg-dining', { check: '#ff94d2', trim: '#dcbcff', heart: '#ff6fbb', card: '#d9bcff', sun: '#ff7cc0', rainbow: true }),
    ...crate('rainbow', { box: '#7d4cc4', inside: '#5f30a4', front: '#d4b8ff', board: '#bf9df5' }),
    ...pot('rainbow', ['sauce-pot-back', 'sauce-pot-front'], { pot: '#d58aff', dots: '#ffffff', inside: '#ff5fb9' }),
    ladle('rainbow', '#d97fe8', '#ff62bb'),
    bowl('rainbow', 'cheese-bowl', { bowl: '#ff8cca', rim: '#ffc0e2' }, (m) => heap(m, 1.22, 0.62, 170, new T.CapsuleGeometry(0.055, 0.28, 4, 10).rotateZ(Math.PI / 2).deleteAttribute('uv') as T.BufferGeometry, Object.values(PASTEL).map((c) => food(c, 0.4)))),
    cutterHandle('rainbow', '#c98bff'),
    ...ovenParts('rainbow', { body: '#86f0d6', brick: '#55d3b4', base: '#6fe0c4', inside: '#6a3490', door: '#b566c2', grip: '#ffb8ee', slices: ['#ff8cc2', '#ffb8dc', '#ff8cc2', '#ffb8dc', '#ff8cc2', '#ffb8dc'] }),
    make('pizza-board', { ...ABOVE, margin: 26 }, (m) => {
      shade(m, 3.62);
      m.add(round([[3.5, -0.3], [3.62, -0.12], [3.56, 0.0], [3.4, 0.05], [0, 0.05]], 140), soft('#ffa9d6'));
      m.add(ring(3.36, 0.02, 140, 6), soft('#ff86c4'), [0, 0, 0.05]);
      for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; m.add(cut(outline(star(0.1, 0.05), 0.01), 0.03, 0.07, 0.015, 3, 2), WHITE, [Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0], [0, 0, a]); }
    }),
    make('dough-ball', LIE, (m) => { shade(m, 1.32, 1.05, 0, 0, -0.08); const r = oval(1.3, 1.06); m.add(dome(r, 1.0, 2, undefined, 90, 30), pink); stripes(m, 0.8, 1.02, r); }),
    make('dough-medium', LIE, (m) => { shade(m, 2.1, 1.8); const r = oval(2.1, 1.8); m.add(dome(r, 0.7, 2.6, undefined, 120, 30), pink); stripes(m, 1.25, 0.71, r); }),
    make('dough-flat', { ...ABOVE, margin: 18 }, (m) => {
      m.add(dome(2.95, 0.2, 9, undefined, 160, 24), mat('#fff0f8', { rough: 0.6, coat: 0.15 }));
      for (let i = 0; i < 24; i++) { const g = new T.TorusGeometry(2.8, 0.215, 18, 12, Math.PI / 12 + 0.004); g.deleteAttribute('uv'); m.add(dent(g, (p) => { const a = Math.atan2(p.y, p.x) * 24; const k = 0.94 + 0.09 * Math.abs(Math.sin(a / 2)); const r = Math.hypot(p.x, p.y); const q = 2.8 + (r - 2.8) * k; p.x *= q / r; p.y *= q / r; p.z = p.z * k * 1.2; }), food(BOW[(24 - i) % 6], 0.6), [0, 0, 0.13], [0, 0, (i * Math.PI) / 12]); }
    }),
    make('cheese-melted', { ...ABOVE, margin: 14 }, (m) => {
      const bump = (x: number, y: number) => 0.018 * Math.sin(x * 4) * Math.cos(y * 3.4);
      m.add(dome((a) => 2.56 + 0.06 * waves(2)(a), 0.12, 7, bump, 200, 40), food('#fff3fb', 0.6, 0.34));
      const c = Object.values(PASTEL);
      scatter(24, 2.25, 0.4).forEach(([x, y], i) => m.add(dome((a) => (0.36 + (i % 3) * 0.07) * (1 + 0.16 * waves(i)(a)), 0.055, 5, undefined, 40, 10), food(c[i % 4], 0.6, 0.3), [x, y, 0.1], [0, 0, i], [1.2, 0.85, 1]));
      for (const [x, y] of scatter(12, 2.2, 2)) m.add(cut(outline(star(0.085, 0.03, 4), 0.004), 0.14, 0.18, 0.01, 2, 2), mat('#ffffff', { flat: true }), [x, y, 0]);
    }),
    ...Object.values(PASTEL).map((c, i) => shred(i + 1, c)),
    make('topping-cloud', LIE, (m) => {
      const c = WHITE;
      for (const [x, y, r] of [[-0.3, -0.06, 0.19], [0.32, -0.04, 0.2], [-0.12, 0.1, 0.23], [0.16, 0.12, 0.24], [0, -0.06, 0.22]]) m.add(ball(r, 26), c, [x, y, 0.16], [0, 0, 0], [1, 1, 0.8]);
      m.add(box(0.8, 0.26, 0.3, 0.13, 6), c, [0, -0.13, 0.15]);
      smile(m, 0, 0.0, 0.34, 0.08);
    }),
    make('topping-comet', LIE, (m) => {
      const tail = (c: string, off: number, w: number) => m.add(rope([[0.2, 0.14 + off, 0.12], [-0.05, -0.08 + off, 0.1], [-0.28, -0.26 + off, 0.08], [-0.5, -0.34 + off, 0.06]], (u) => w * (1 - 0.35 * u) * Math.min(1, (1 - u) * 12 + 0.05), 40, 16), food(c, 0.6));
      tail('#7cc0ff', 0.06, 0.09); tail('#b79aff', -0.08, 0.075);
      m.add(ball(0.27, 32), food('#62ccff', 1, 0.2), [0.2, 0.15, 0.2]);
      m.add(cut(outline(star(0.15, 0.05, 4), 0.01), 0, 0.06, 0.02, 3, 2), WHITE, [0.2, 0.15, 0.43]);
    }),
    make('topping-drop', LIE, (m) => {
      const half = (y: number) => (y > -0.12 ? 0.37 * Math.max(0, Math.cos(((y + 0.12) / 0.6) * 1.5708)) ** 0.8 * (1 - 0.25 * ((y + 0.12) / 0.6)) : Math.sqrt(Math.max(0, 0.137 - (y + 0.12) ** 2)));
      const [y0, y1] = [-0.488, 0.48];
      BOW.forEach((c, i) => { const a = y1 - ((y1 - y0) * (i + 1)) / 6; const b = a + (y1 - y0) / 6; m.add(turned([[0, a], ...Array.from({ length: 7 }, (_, k): [number, number] => { const y = a + ((b - a) * k) / 6; return [half(y), y]; }), [0, b]], 40), food(c, 0.9, 0.25), [0, 0, 0.2], [0, 0, 0], [1, 1, 0.7]); });
    }),
    make('topping-gem', LIE, (m) => {
      const gem = mat('#a47cf5', { rough: 0.1, coat: 1 });
      const g = turned([[0, -0.44], [0.42, 0.14], [0.27, 0.36], [0, 0.36]], 8).toNonIndexed(); // (sharp facets)
      g.computeVertexNormals();
      m.add(mergeVertices(g), gem, [0, 0, 0.25], [0.12, 0.2, 0], [1, 1, 0.7]);
      m.add(box(0.2, 0.05, 0.01, 0.004), mat('#efe4ff', { flat: true }), [-0.12, 0.26, 0.47], [0, 0, 0.1]);
    }),
    make('topping-heart', LIE, heartFood(0.42, '#ff4f97')),
    make('topping-moon', LIE, (m) => {
      const s = new T.Shape(); s.absarc(0, 0, 0.45, 1.442, 5.871, false); s.absarc(0.23, 0.13, 0.36, 5.244, 2.069, true); s.closePath();
      m.add(cut(s, 0, 0.26, 0.1, 30, 6), food('#fff0a0', 0.8, 0.3));
      for (const [x, y, r] of [[-0.24, -0.06, 0.05], [-0.1, -0.29, 0.04]]) m.add(ball(1, 14), food('#f3cf5a'), [x, y, 0.25], [0, 0, 0], [r, r, 0.02]);
    }),
    make('topping-mushroom', { yaw: 0, pitch: 0.12, margin: 14, sharp: 1.7 }, (m) => {
      m.add(turned([[0, -0.44], [0.13, -0.43], [0.16, -0.34], [0.14, 0], [0, 0]], 32), CREAM);
      m.add(turned([[0, -0.08], [0.42, -0.1], [0.47, -0.04], [0.42, 0.16], [0.24, 0.36], [0, 0.42]], 48), food('#ff62ae', 0.9, 0.25));
      for (const [a, y, r] of [[-0.5, 0.12, 0.085], [0.1, 0.24, 0.075], [0.75, 0.05, 0.07], [-1.2, 0, 0.06]]) { const w = 0.47 - 0.42 * Math.max(0, y - 0.02) - (y > 0.2 ? 0.02 : 0); m.add(ball(r, 16), WHITE, [Math.sin(a) * w * 0.94, y, Math.cos(a) * w * 0.94], [0, 0, 0], [1, 1, 0.8]); }
    }),
    make('topping-star', LIE, starFood(0.52, '#ffd640', true)),
  ];
}
