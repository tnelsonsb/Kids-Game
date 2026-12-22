/** PANCAKES and the SANDWICH: griddle, board, batter, bread, and everything that goes on them. */
import * as T from 'three';
import { soft } from './construction.ts';
import { bananaSlice, blueberry, butterPat, chip, cream, dots, slice, strawberryHalf } from './food.ts';
import { ABOVE, crate, CREAM, dining, dome, food, kitchen, LIE, maker, METAL, pot, round, scatter, servingPlate, shade, traced, waves, WHITE } from './kitchen.ts';
import { ball, box, cut, mat, type N3, outline, type P2, pipe, ring, rod, turned } from './tools.ts';

const TOOL = { yaw: 0, pitch: 0.12, margin: 14, distance: 40 };

export function pancake(): T.Group[] {
  const make = maker('pancake');
  const batter = (n: number, r: number, seed: number) => make(`batter-${n}`, { ...ABOVE, margin: 14 }, (m) => m.add(dome((a) => r + r * 0.035 * waves(seed)(a), 0.16, 8, (x, y) => 0.012 * Math.sin(x * 3 + seed) * Math.cos(y * 2.6), 140, 30), mat('#fff0bd', { rough: 0.3, coat: 0.5 })));
  return [
    kitchen('pancake.bg-kitchen', { wall: '#fff7dc', tile: '#fff0bd', counter: '#f0a27c', edge: '#4cb3d9', cabinet: '#ffbb7a', door: '#ffc78c', sun: '#ff9a4a', flags: ['#ff6b5a', '#ff9a4a', '#55b0ff', '#7dcc4e', '#ae7be8'] }),
    dining('pancake.bg-dining', { check: '#74d6ff', trim: '#ffe9a0', heart: '#5cc6f5', card: '#fdeeb0', sun: '#ff9a4a' }),
    servingPlate('pancake', '#ff8f86'),
    ...crate('pancake', { box: '#c98148', inside: '#a85f28', front: '#fbd0ae', board: '#f3bb92' }),
    make('griddle', { ...ABOVE, margin: 26 }, (m) => {
      shade(m, 3.62);
      m.add(round([[0, -0.1], [3.5, -0.1], [3.6, 0.0], [3.6, 0.22], [3.5, 0.32], [3.3, 0.32], [3.2, 0.22], [3.16, 0.05], [3.1, 0.0], [0, 0]], 140), soft('#ff7a5c'));
      m.add(round([[3.17, 0.1], [3.1, 0.03], [0, 0.02]], 140), mat('#586077', { rough: 0.38, coat: 0.35 }));
      for (const r of [0.8, 1.6, 2.4]) m.add(ring(r, 0.012, 100, 6), mat('#666f88', { rough: 0.5 }), [0, 0, 0.022]);
    }),
    make('plate', { ...ABOVE, margin: 26 }, (m) => {
      shade(m, 3.6);
      m.add(round([[3.4, 0.1], [3.6, 0.28], [3.58, 0.34], [3.45, 0.34], [2.95, 0.22], [2.7, 0.06], [2.3, 0.02], [0, 0.02]], 140), WHITE);
      const blue = mat('#7cc4ff', { rough: 0.35, coat: 0.5 });
      m.add(ring(2.93, 0.028, 140, 8), blue, [0, 0, 0.21]);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; m.add(ball(1, 12), blue, [Math.cos(a) * 3.25, Math.sin(a) * 3.25, 0.3], [0, 0, 0], [i % 2 ? 0.05 : 0.085, i % 2 ? 0.05 : 0.085, 0.03]); }
    }),
    batter(1, 1.16, 1), batter(2, 2.0, 1.3), batter(3, 2.72, 1.6),
    make('bubble', { ...ABOVE, margin: 6, sharp: 1.8 }, (m) => m.add(ring(0.15, 0.03, 28, 10), mat('#edca70', { rough: 0.4 }), [0, 0, 0.02]).add(ball(0.145, 24), mat('#fff6d6', { rough: 0.1, coat: 1 }), [0, 0, 0], [0, 0, 0], [1, 1, 0.6])),
    make('pancake', { ...ABOVE, margin: 14 }, (m) => {
      const w = waves(1.6);
      m.add(dome((a) => 2.72 + 0.095 * w(a), 0.4, 5, undefined, 160, 30), mat('#d98f3f', { rough: 0.65 }));
      m.add(dome((a) => 2.56 + 0.08 * w(a), 0.42, 7, (x, y) => 0.012 * Math.sin(x * 4) * Math.cos(y * 3.4), 160, 30), mat('#efb05a', { rough: 0.6 }));
      m.add(dome((a) => 1.95 + 0.12 * waves(3)(a), 0.434, 8, (x, y) => 0.012 * Math.sin(x * 4) * Math.cos(y * 3.4), 120, 24), mat('#f8c678', { rough: 0.6 }));
      dots(m, ball(0.045, 10).scale(1, 1, 0.3), mat('#cf8a40', { rough: 0.8 }), scatter(46, 2.3, 1).map(([x, y], i) => [x + 0.12 * Math.sin(i * 5), y + 0.12 * Math.cos(i * 7), 0.445]), 1);
      dots(m, ball(0.085, 12).scale(1, 0.8, 0.2), mat('#d99a4c', { rough: 0.8 }), scatter(15, 2.1, 2).map(([x, y]) => [x, y, 0.44]), 1);
    }),
    make('spatula', TOOL, (m) => {
      const red = soft('#f26f58');
      m.add(rod(0.15, 1.9, 'y', 24, 0.12), red, [0, 1.02, 0]).add(ring(0.09, 0.035, 20, 8), METAL, [0, 1.98, 0]);
      m.add(rod(0.06, 0.7, 'y', 14), METAL, [0, -0.2, 0]);
      const blade = outline([[-0.7, -0.68], [0.7, -0.68], [0.58, 0.62], [-0.58, 0.62]], 0.12);
      for (const x of [-0.26, 0, 0.26]) blade.holes.push(outline([[x - 0.055, -0.4], [x + 0.055, -0.4], [x + 0.055, 0.3], [x - 0.055, 0.3]], 0.05));
      m.add(cut(blade, -0.05, 0.05, 0.03, 6, 3), METAL, [0, -1.25, 0]);
    }),
    make('syrup-bottle', { yaw: 0, pitch: 0.12, margin: 14 }, (m) => {
      const [amber, red] = [mat('#b86a1e', { rough: 0.12, coat: 1, glow: 0.12, glowColor: '#ff9a2a' }), soft('#f26f58')];
      m.add(turned([[0, 1.5], [0.46, 1.5], [0.56, 1.42], [0.6, 1.25], [0.6, -0.62], [0.54, -0.78], [0.3, -0.86], [0, -0.86]], 48), amber);
      m.add(turned([[0, -1.55], [0.045, -1.55], [0.07, -1.35], [0.12, -1.3], [0.3, -0.92], [0.34, -0.8], [0, -0.78]], 32), red);
      m.add(turned([[0.585, 0.98], [0.615, 0.97], [0.615, -0.12], [0.585, -0.13]], 48), CREAM);
      const drop = new T.Shape(); drop.moveTo(0, 0.34); drop.bezierCurveTo(-0.08, 0.14, -0.25, 0.02, -0.25, -0.12); drop.absarc(0, -0.12, 0.25, Math.PI, 0, false); drop.bezierCurveTo(0.25, 0.02, 0.08, 0.14, 0, 0.34);
      m.add(cut(drop, 0.56, 0.68, 0.04, 14, 4), food('#d9822b', 1, 0.2), [0, 0.42, 0]);
      m.add(box(0.05, 1.5, 0.02, 0.01), mat('#ffffff', { alpha: 0.45, flat: true, name: 'no-shadow-shine' }), [-0.4, 0.4, 0.5], [0, -0.7, 0]);
    }),
    make('topping-banana', LIE, bananaSlice(0.42)),
    make('topping-blueberry', LIE, blueberry(0.33)),
    make('topping-butter', LIE, butterPat(0.86, 0.64)),
    make('topping-chip', { ...LIE, pitch: 0.2 }, chip(0.92)),
    make('topping-cream', { ...LIE, pitch: 0.2 }, cream(0.46, 0.86)),
    make('topping-peach', LIE, (m) => {
      const s = traced('M 14 72 Q 40 14 100 18 Q 80 52 92 92 Q 44 92 14 72 Z', 110, 100);
      m.add(cut(s, 0, 0.24, 0.1, 18, 6), food('#ffa552', 0.8, 0.25));
      m.add(pipe([[-0.34, -0.14, 0.24], [-0.14, 0.16, 0.25], [0.24, 0.26, 0.24]], 0.03, 16), food('#ffc98a', 0.8, 0.25));
    }),
    make('topping-raspberry', LIE, (m) => {
      const berry = food('#f0447e', 0.7, 0.3);
      m.add(ball(0.32, 24), food('#c42c60'), [0, 0, 0.2]);
      m.repeat(ball(0.105, 18), berry, [...scatter(26, 0.33)].map(([x, y], i): [N3, N3, number] => [[x, y, 0.2 + 0.32 * Math.sqrt(Math.max(0.05, 1 - (x * x + y * y) / 0.125))], [0, 0, i], 1]));
    }),
    make('topping-strawberry', LIE, strawberryHalf(1)),
  ];
}

const BREAD = 'M 80.2 590.0 Q 50.0 590.0 50.0 559.8 L 58.1 168.8 C 10.0 104.0 60.3 50.0 212.0 50.0 Q 320 28.4 428.0 50.0 C 579.7 50.0 630.0 104.0 581.9 168.8 L 590.0 559.8 Q 590.0 590.0 559.8 590.0 Z';
const CRUMB = 'M 106.9 565.0 Q 80.0 565.0 80.0 538.1 L 87.2 192.16 C 44.5 134.8 89.1 87.0 224.0 87.0 Q 320 67.9 416.0 87.0 C 550.9 87.0 595.5 134.8 552.8 192.16 L 560.0 538.1 Q 560.0 565.0 533.1 565.0 Z';

export function sandwich(): T.Group[] {
  const make = maker('sandwich');
  const bread = (key: string, crumb: string, pore: string) => make(key, { ...ABOVE, margin: 18 }, (m) => {
    m.add(cut(traced(BREAD, 640, 640), 0, 0.42, 0.14, 24, 6), mat('#c98544', { rough: 0.7 }));
    m.add(cut(traced(CRUMB, 640, 640), 0.3, 0.47, 0.05, 24, 4), mat(crumb, { rough: 0.9 }));
    // Little air holes.
    const hole = ball(1, 10);
    dots(m, hole, mat(pore, { rough: 0.95 }), scatter(150, 3.1, 4).filter(([x, y]) => Math.abs(x) < 2.2 && y > -2.3 && y < 2.1).map(([x, y], i) => [x + 0.1 * Math.sin(i * 9), y + 0.1 * Math.cos(i * 5), 0.468]), [0.05, 0.032, 0.008]);
    dots(m, hole, mat(pore, { rough: 0.95 }), scatter(60, 3.0, 9).filter(([x, y]) => Math.abs(x) < 2.1 && y > -2.2 && y < 2).map(([x, y]) => [x, y, 0.468]), [0.085, 0.05, 0.009]);
  });
  return [
    kitchen('sandwich.bg-kitchen', { wall: '#f1ffe4', tile: '#e2fbc8', counter: '#ecc873', edge: '#c96a42', cabinet: '#9fee72', door: '#b0f788', sun: '#ffbe3d', flags: FLAGS_GREEN }),
    dining('sandwich.bg-dining', { check: '#ff8578', trim: '#cbfaa8', heart: '#ff6a5c', card: '#d3f9b4', sun: '#ffbe3d' }),
    servingPlate('sandwich', '#7fd67a'),
    ...crate('sandwich', { box: '#68c43c', inside: '#4a9c26', front: '#c4f5a4', board: '#a9e886' }),
    ...pot('sandwich', ['dish-back', 'dish-front'], { pot: '#ffe27a', dots: '#ffffff', inside: '#f3cf4c' }),
    make('board', { ...ABOVE, margin: 26 }, (m) => {
      const s = outline([[-3.62, -3.62], [3.62, -3.62], [3.62, 3.62], [-3.62, 3.62]], 0.6);
      const hole = new T.Path(); hole.absarc(0, 3.12, 0.2, 0, Math.PI * 2, true); s.holes.push(hole);
      m.add(cut(s, -0.3, 0.05, 0.13, 20, 5), mat('#e5b06e', { rough: 0.55, coat: 0.2 }));
      const grain = mat('#d59a56', { rough: 0.7 });
      for (let i = 0; i < 13; i++) { const x = -3.2 + i * 0.53; m.add(pipe(Array.from({ length: 7 }, (_, k): N3 => [x + 0.07 * Math.sin(k * 1.3 + i), -3.1 + k * (i === 6 ? 0.9 : 1.03), 0.045]), 0.014, 40), grain); }
    }),
    bread('bread', '#fff0d0', '#ecd2a0'),
    bread('bread-top', '#f8dfae', '#dcb878'),
    make('fill-avocado', LIE, (m) => {
      const w = (k: number): P2[] => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283; const y = Math.sin(a); return [Math.cos(a) * 0.43 * k * (1 - 0.27 * y), y * 0.57 * k]; });
      m.add(cut(outline(w(1), 0.02), 0, 0.26, 0.1, 3, 5), food('#4d9a40', 0.4));
      m.add(cut(outline(w(0.86), 0.02), 0.2, 0.275, 0.02, 3, 3), food('#d5ef92', 0.5));
      m.add(ball(0.19, 28), food('#9c5f38', 0.8, 0.25), [0, -0.16, 0.25], [0, 0, 0], [1, 1, 0.75]);
    }),
    make('fill-cheese', LIE, (m) => {
      const s = outline([[-0.62, -0.62], [0.62, -0.62], [0.62, 0.62], [-0.62, 0.62]], 0.1);
      for (const [x, y, r] of [[-0.32, 0.28, 0.12], [0.2, 0.32, 0.08], [0, -0.06, 0.14], [0.36, -0.24, 0.09], [-0.34, -0.36, 0.08]]) { const h = new T.Path(); h.absarc(x, y, r, 0, 6.2832, true); s.holes.push(h); }
      m.add(cut(s, 0, 0.13, 0.04, 16, 4), food('#ffd24d', 0.4), [0, 0, 0], [0, 0, -0.1]);
      m.add(box(1.1, 1.1, 0.02, 0.01), food('#eeb42e'), [0, 0, 0.01], [0, 0, -0.1]);
    }),
    make('fill-cucumber', LIE, slice(0.43, 0.15, '#3f9a48', '#d3f3ae', (m) => { for (let i = 0; i < 7; i++) { const a = i * 0.8976; m.add(ball(1, 12), CREAM, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.165], [0, 0, a], [0.07, 0.03, 0.015]); } })),
    make('fill-egg', LIE, (m) => m.add(dome((a) => 0.49 + 0.03 * waves(2)(a), 0.15, 5, undefined, 64, 16), WHITE).add(ball(1, 32), food('#ffb81f', 0.9, 0.25), [0, -0.02, 0.13], [0, 0, 0], [0.25, 0.25, 0.14])),
    make('fill-ham', LIE, (m) => {
      const w = (k: number) => (a: number) => k * (1 + 0.035 * waves(2.6)(a));
      const bend = (x: number, y: number) => 0.035 * Math.sin(x * 6 + y * 3);
      m.add(dome(w(0.62), 0.15, 8, bend, 72, 18), food('#ff93a2', 0.5)).add(dome(w(0.51), 0.165, 8, bend, 72, 18), food('#ffbcc4', 0.5));
      m.add(pipe([[-0.28, 0.1, 0.17], [-0.06, 0.17, 0.2], [0.16, 0.11, 0.2]], 0.024, 14), food('#ff7f92'));
    }),
    make('fill-lettuce', LIE, (m) => {
      m.add(dome((a) => 0.6 + 0.055 * Math.cos(a * 8 + 0.4), 0.12, 6, (x, y, t) => 0.1 * t * t * Math.sin(Math.atan2(y, x) * 14), 160, 24), mat('#7ad156', { rough: 0.45, coat: 0.3 }));
      const vein = mat('#cdf3b0', { rough: 0.5 });
      m.add(pipe([[0, -0.5, 0.13], [0, 0, 0.16], [0, 0.46, 0.13]], 0.032, 14), vein);
      for (const s of [-1, 1]) for (const [y, l] of [[0.1, 0.33], [-0.2, 0.36]]) m.add(pipe([[0, y, 0.15], [s * l * 0.6, y + 0.12, 0.15], [s * l, y + 0.17, 0.14]], 0.022, 10), vein);
    }),
    make('fill-pickle', LIE, (m) => {
      const oval: N3 = [1, 0.66, 1];
      m.add(round([[0, 0], [0.47, 0], [0.5, 0.04], [0.5, 0.12], [0.46, 0.15], [0, 0.15]], 56), food('#6f9e42', 0.7), [0, 0, 0], [0, 0, 0], oval);
      m.add(round([[0, 0.12], [0.42, 0.12], [0.4, 0.165], [0, 0.17]], 56), food('#bfd97c', 0.7), [0, 0, 0], [0, 0, 0], oval);
      for (const [x, y] of [[-0.18, 0.06], [0.02, 0.1], [0.2, 0.03], [0.08, -0.09], [-0.1, -0.08]]) m.add(ball(1, 10), CREAM, [x, y, 0.17], [0, 0, x * 4], [0.04, 0.026, 0.014]);
    }),
    make('fill-tomato', LIE, tomato(0.5)),
    make('knife', TOOL, (m) => {
      m.add(turned([[0, -0.1], [0.15, -0.08], [0.19, 0.1], [0.16, 0.7], [0.2, 1.3], [0.17, 1.55], [0, 1.62]], 28), soft('#ff9a45'), [0, 0.4, 0], [0, 0, 0], [1, 1, 0.7]);
      m.add(box(0.2, 0.22, 0.14, 0.04, 2), METAL, [0, 0.26, 0]);
      m.add(cut(outline([[-0.26, 0.2], [0.26, 0.2], [0.28, -2.0], [0.0, -2.2], [-0.28, -2.0]], 0.16), -0.04, 0.04, 0.03, 10, 3), METAL);
      m.add(box(0.03, 1.8, 0.005, 0.002), mat('#ffffff', { flat: true, name: 'no-shadow-shine' }), [-0.13, -0.9, 0.045]);
    }),
  ];
}
const FLAGS_GREEN = ['#ff6b5a', '#ffbe3d', '#55b0ff', '#7dcc4e', '#ae7be8'];

/** A slice of tomato with its juicy pockets. */
export const tomato = (r: number) => slice(r, 0.15, '#ee3f36', '#ff7d6d', (m) => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.0472 + 0.2;
    const w = new T.Shape(); w.absarc(0, 0, r * 0.74, a, a + 0.72, false); w.absarc(0, 0, r * 0.3, a + 0.72, a, true); w.closePath();
    m.add(cut(w, 0.13, 0.172, 0.018, 10, 3), food('#e8382f', 1, 0.15));
    for (const [d, o] of [[0.55, 0.25], [0.6, 0.5]]) m.add(ball(1, 10), CREAM, [Math.cos(a + o) * r * d, Math.sin(a + o) * r * d, 0.174], [0, 0, a + o], [0.045, 0.026, 0.014]);
  }
});

