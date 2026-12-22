/** BAKING things (pancakes and cupcakes): the big bowl, what goes in, the batter, the spoon. Plus the little party props Bear's surprises use. */
import * as T from 'three';
import { soft } from './construction.ts';
import { ABOVE, dent, dome, food, LIE, maker, rope, round, scatter, shade, waves, WHITE, WOOD, WOOD_DARK } from './kitchen.ts';
import { ball, box, cut, mat, type Model, type N3, outline, pipe, ring, rod, turned } from './tools.ts';

const HOLD = { yaw: -0.28, pitch: 0.2, margin: 16, sharp: 1.5 };
/** Batter turns under the spoon, so it has no strong shine. */
const BATTER = mat('#fff0bd', { rough: 0.5, coat: 0.15 });

export function baking(): T.Group[] {
  const make = maker('baking');
  const batter = (n: number, extra: (m: Model) => void) => make(`mix-${n}`, ABOVE, extra);
  const surface = (f: (r: number, a: number) => number) => dome((a) => 2.4 + 0.02 * waves(2)(a), 0.12, 8, (x, y) => f(Math.hypot(x, y), Math.atan2(y, x)), 160, 60);
  const lumps = (m: Model, n: number, size: number, seed: number) => scatter(n, 1.9, seed).forEach(([x, y], i) => m.add(ball(size * (0.7 + ((i * 7) % 5) * 0.12), 18), WHITE, [x, y, 0.12], [0, 0, 0], [1, 1, 0.6]));
  const spiral = (r: number, a: number) => 0.075 * Math.sin(r * 6.2 - a) * Math.min(1, r * 1.4) * Math.max(0, 1 - (r / 2.3) ** 4);
  const heapOf = (key: string, w: number, h: number, look: T.Material, more: (m: Model) => void = () => undefined) =>
    make(key, { ...LIE, margin: 16 }, (m) => {
      m.add(dent(dome(1, 0.7, 2, (x, y) => 0.04 * Math.sin(x * 9) * Math.cos(y * 8), 80, 24), (p) => { p.x *= w; p.y *= h; }), look);
      more(m);
    });
  const white = mat('#ffffff', { rough: 0.85, glow: 0.14, glowColor: '#a8ceff' });
  return [
    make('bowl-top', { ...ABOVE, margin: 24 }, (m) => {
      shade(m, 3.08);
      m.add(round([[2.9, -0.1], [3.0, -0.12], [3.07, 0], [3.03, 0.14], [2.9, 0.2], [2.78, 0.14], [2.72, 0.05], [2.3, -0.6], [1.6, -1.05], [0, -1.1]], 120), soft('#6fbcf7'));
      m.add(round([[2.68, 0.06], [2.26, -0.55], [1.58, -0.99], [0, -1.04]], 120), mat('#d5ebff', { rough: 0.3, coat: 0.5, glow: 0.32, glowColor: '#c4e2ff' }), [0, 0, 0.02]);
    }),
    make('butter', { yaw: -0.5, pitch: 0.42, margin: 14, sharp: 1.5 }, (m) => m.add(box(1.72, 0.62, 0.74, 0.07, 4), food('#ffdc55', 0.6, 0.35)).add(box(1.74, 0.02, 0.76, 0.008), food('#ffe88c'), [0, 0.0, 0])),
    make('egg', { yaw: 0, pitch: 0.1, margin: 14, sharp: 1.5 }, (m) => m.add(turned([[0, -0.76], [0.24, -0.72], [0.48, -0.54], [0.61, -0.24], [0.6, 0.06], [0.48, 0.4], [0.3, 0.64], [0.12, 0.76], [0, 0.78]], 48), mat('#fff0dc', { rough: 0.4, coat: 0.35 }))),
    make('flour', HOLD, (m) => {
      const paper = mat('#f7ead2', { rough: 0.8 });
      m.add(dent(box(1.32, 1.78, 0.8, 0.12, 6), (p) => { const k = 1 - 0.09 * (p.y / 0.9); p.x *= k; p.z *= k * (1 + 0.1 * Math.cos(p.y * 1.6)); p.z += 0.015 * Math.sin(p.x * 9 + p.y * 5); }), paper, [0, -0.24, 0]);
      const teeth: Array<[number, number]> = [[-0.58, 0], [0.58, 0]];
      for (let i = 0; i < 9; i++) teeth.push([0.6 - i * 0.15, i % 2 ? 0.3 : 0.47]);
      m.add(cut(outline(teeth, 0.02), -0.05, 0.05, 0.02, 3, 2), mat('#fff6e6', { rough: 0.8 }), [0, 0.58, 0.12], [0.1, 0, 0]);
      m.add(cut(outline(teeth, 0.02), -0.05, 0.05, 0.02, 3, 2), paper, [0, 0.58, -0.2], [-0.1, 0, 0]);
      m.add(ball(1, 24), white, [0, 0.68, -0.02], [0, 0, 0], [0.5, 0.22, 0.2]);
      m.add(round([[0, 0], [0.38, 0], [0.4, 0.03], [0.36, 0.06], [0, 0.07]], 40), food('#ff9a3d'), [0, -0.16, 0.42]);
      m.add(pipe([[-0.16, -0.08, 0], [-0.08, 0.08, 0], [0, 0.0, 0], [0.08, 0.08, 0], [0.16, -0.08, 0]], 0.035, 24), WHITE, [0, -0.16, 0.5]);
    }),
    make('milk', HOLD, (m) => {
      m.add(box(1.02, 1.68, 0.96, 0.08, 4), WHITE, [0, -0.36, 0]);
      m.add(box(1.04, 0.62, 0.98, 0.08, 4), soft('#5db8ff'), [0, -0.5, 0]);
      m.add(turned([[0.7, 0], [0.7, 0.05], [0.24, 0.42], [0.2, 0.5], [0, 0.5]], 4), WHITE, [0, 0.44, 0], [0, Math.PI / 4, 0]);
      m.add(rod(0.2, 0.26, 'y', 28), soft('#5db8ff'), [0, 1.05, 0]);
      m.add(ball(1, 20), WHITE, [0, -0.5, 0.48], [0, 0, 0], [0.24, 0.15, 0.04]);
    }),
    make('sugar', { yaw: 0, pitch: 0.28, margin: 16, sharp: 1.5 }, (m) => {
      m.add(turned([[0, -0.82], [0.4, -0.8], [0.7, -0.55], [0.88, -0.12], [0.92, 0.12], [0.84, 0.13]], 56), soft('#ff86bd'));
      m.add(ring(0.9, 0.055, 56, 12), soft('#ffa9d0'), [0, 0.13, 0], [Math.PI / 2, 0, 0]);
      m.add(ball(1, 36), white, [0, 0.1, 0], [0, 0, 0], [0.8, 0.5, 0.8]);
      const cubes: Array<[N3, N3, number]> = scatter(26, 0.92).map(([x, z], i) => [[x * 0.8, 0.1 + Math.sqrt(Math.max(0, 1 - x * x - z * z)) * 0.5, z * 0.8], [i, i * 2, i * 3], 1]);
      m.repeat(box(0.08, 0.08, 0.08, 0.02), mat('#eaf4ff', { rough: 0.3, coat: 0.6 }), cubes);
    }),
    make('spoon', { yaw: 0, pitch: 0.12, margin: 12, distance: 40 }, (m) => {
      m.add(rod(0.1, 3.3, 'y', 20, 0.13), WOOD, [0, 0.58, 0]);
      m.add(ball(1, 40), WOOD, [0, -1.5, 0], [0, 0, 0], [0.54, 0.72, 0.2]);
      m.add(ball(1, 36), WOOD_DARK, [0, -1.52, 0.1], [0, 0, 0], [0.38, 0.54, 0.13]);
    }),
    make('in-butter', { yaw: -0.5, pitch: 0.42, margin: 12, sharp: 1.5 }, (m) => m.add(box(1.2, 0.5, 0.56, 0.07, 4), food('#ffdc55', 0.6, 0.35))),
    make('in-egg', LIE, (m) => {
      m.add(dome((a) => 0.72 + 0.07 * waves(1.4)(a), 0.14, 5, undefined, 80, 20), mat('#ffffff', { rough: 0.2, coat: 0.9, glow: 0.14, glowColor: '#a8ceff' }));
      m.add(ball(1, 36), food('#ffb81f', 1, 0.2), [-0.02, 0.02, 0.12], [0, 0, 0], [0.36, 0.36, 0.26]);
    }),
    heapOf('in-flour', 0.94, 0.8, mat('#fbf3e6', { rough: 0.95 })),
    make('in-milk', LIE, (m) => m.add(dent(dome((a) => 1 + 0.06 * waves(3)(a), 0.12, 4, undefined, 80, 18), (p) => (p.y *= 0.66)), mat('#ffffff', { rough: 0.15, coat: 1, glow: 0.16, glowColor: '#a8ceff' }))),
    heapOf('in-sugar', 0.86, 0.68, white, (m) => m.repeat(box(0.06, 0.06, 0.06, 0.015), mat('#e4f1ff', { rough: 0.25, coat: 0.7 }), scatter(60, 0.95).map(([x, y], i) => [[x * 0.84, y * 0.66, 0.7 * Math.sqrt(Math.max(0, 1 - x * x - y * y))], [i, i * 2, i * 3], 1]))),
    batter(1, (m) => {
      m.add(surface((r, a) => 0.05 * Math.sin(r * 5 + a * 2) + 0.03 * Math.sin(r * 9 - a * 3)), BATTER);
      lumps(m, 15, 0.19, 1);
      m.add(ball(1, 30), food('#ffb81f', 0.6, 0.35), [0.5, 0.5, 0.14], [0, 0, 0], [0.42, 0.36, 0.2]);
      for (const [x, y, s] of [[-0.8, -0.4, 0.5], [0.4, -1.2, 0.42]]) m.add(ball(1, 26), white, [x, y, 0.1], [0, 0, 0], [s, s * 0.8, 0.16]);
    }),
    batter(2, (m) => {
      m.add(surface((r, a) => spiral(r, a) * 0.9), BATTER);
      lumps(m, 9, 0.12, 2);
      const streak = mat('#ffc94d', { rough: 0.5 });
      m.add(rope(Array.from({ length: 20 }, (_, i): N3 => { const a = 0.6 + i * 0.16; const r = 1.0 + i * 0.03; return [Math.cos(a) * r, Math.sin(a) * r, 0.12]; }), (u) => 0.09 * Math.sin(u * Math.PI) + 0.004, 50, 10), streak, [0, 0, 0], [0, 0, 0], [1, 1, 0.7]);
    }),
    batter(3, (m) => m.add(surface(spiral), BATTER)),
  ];
}

export function chars(): T.Group[] {
  const make = maker('chars');
  const string = mat('#8a6a58', { rough: 0.7 });
  return [
    make('balloon', { yaw: 0, pitch: 0.05, margin: 10 }, (m) => {
      const skin = mat('#ffffff', { rough: 0.2, coat: 1, glow: 0.12, glowColor: '#a8ceff' });
      m.add(turned([[0, -0.42], [0.1, -0.36], [0.32, -0.08], [0.48, 0.24], [0.52, 0.5], [0.43, 0.8], [0.24, 0.99], [0, 1.05]], 44), skin);
      m.add(rod(0.09, 0.1, 'y', 14, 0.03), skin, [0, -0.44, 0]);
      m.add(pipe([[0, -0.48, 0], [-0.05, -0.68, 0], [0.08, -0.86, 0], [0.03, -1.05, 0]], 0.02, 20), string);
    }),
    make('bubble', { yaw: 0, pitch: 0, margin: 6, sharp: 1.6 }, (m) => {
      m.add(ball(0.3, 32), mat('#bfe6ff', { alpha: 0.35, rough: 0.05, coat: 1, name: 'no-shadow-bubble' }));
      m.add(ring(0.29, 0.022, 40, 10), mat('#8fd2ff', { alpha: 0.8, rough: 0.2, name: 'no-shadow-rim' }));
      m.add(ball(1, 14), mat('#ffffff', { flat: true, name: 'no-shadow-shine' }), [-0.12, 0.13, 0.25], [0, 0, 0.7], [0.08, 0.045, 0.02]);
    }),
    make('butterfly', { yaw: 0, pitch: 0, margin: 10, sharp: 1.6 }, (m) => {
      for (const s of [-1, 1]) {
        m.add(ball(1, 28), soft('#ffa640'), [s * 0.29, 0.14, 0], [0, s * 0.3, s * 0.45], [0.29, 0.21, 0.05]);
        m.add(ball(1, 20), soft('#ffe3a8'), [s * 0.33, 0.17, 0.04], [0, s * 0.3, 0], [0.09, 0.09, 0.03]);
        m.add(ball(1, 24), soft('#ff7fc0'), [s * 0.21, -0.2, 0], [0, s * 0.3, -s * 0.6], [0.2, 0.15, 0.05]);
        m.add(pipe([[s * 0.02, 0.24, 0.05], [s * 0.08, 0.38, 0.05], [s * 0.18, 0.44, 0.05]], 0.016, 10), string);
      }
      m.add(ball(1, 20), mat('#7a4a30', { rough: 0.5 }), [0, 0, 0.05], [0, 0, 0], [0.065, 0.27, 0.07]);
    }),
    make('note', { yaw: -0.2, pitch: 0.1, margin: 8, sharp: 1.6 }, (m) => {
      const purple = soft('#a57bff');
      for (const [x, y] of [[-0.17, -0.27], [0.17, -0.17]]) m.add(ball(1, 22), purple, [x, y, 0], [0, 0, 0.3], [0.16, 0.12, 0.1]).add(rod(0.035, 0.56, 'y', 12), purple, [x + 0.11, y + 0.28, 0]);
      m.add(box(0.4, 0.12, 0.09, 0.03, 3), purple, [0.11, 0.33, 0], [0, 0, 0.29]);
    }),
    make('party-hat', { yaw: 0, pitch: 0.1, margin: 12, sharp: 1.6 }, (m) => {
      m.add(turned([[0, -0.72], [0.5, -0.72], [0.52, -0.68], [0.03, 0.66], [0, 0.67]], 44), soft('#ff6fb5'));
      m.add(ball(0.15, 20), soft('#ffd23d'), [0, 0.7, 0]);
      for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; m.add(ball(0.075, 12), WHITE, [Math.sin(a) * 0.52, -0.71, Math.cos(a) * 0.52]); }
      for (const [y, a, c] of [[0.3, 0, '#ffd23d'], [-0.1, -0.6, '#5db8ff'], [-0.05, 0.6, '#6fdc8c'], [-0.42, 0.05, '#ffd23d'], [-0.4, -1.1, '#6fdc8c'], [-0.42, 1.05, '#5db8ff']] as const) { const r = 0.52 - (y + 0.68) * 0.366; m.add(ball(0.075, 14), soft(c), [Math.sin(a) * r, y, Math.cos(a) * r], [0, 0, 0], [1, 1, 0.6]); }
    }),
  ];
}
