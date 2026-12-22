/** CUPCAKES: the pan with its cups, the icing bag, the frosting swirl, sprinkles and treats. */
import * as T from 'three';
import { arc } from './chef.ts';
import { soft } from './construction.ts';
import { blueberry, cherry, chip, dots, heap, heartFood, smile, starFood, strawberry } from './food.ts';
import { ABOVE, bowl, crate, dent, dining, dome, FLAGS, food, kitchen, LIE, maker, METAL, round, scatter, WHITE } from './kitchen.ts';
import { ball, cut, mat, outline, pipe, ring, turned } from './tools.ts';

const SPRINKLES = ['#ff5fa8', '#ff9a3d', '#ffe03b', '#5fdc86'];
export function cupcake(): T.Group[] {
  const make = maker('cupcake');
  const kit = { counter: '#f27a9e', edge: '#3f92d0', cabinet: '#6fbdfb', door: '#86cbff' };
  const BAG = { yaw: 0, pitch: 0.12, margin: 12 };
  const blue = soft('#5cb8ff');
  const stick = new T.CapsuleGeometry(0.045, 0.17, 6, 12).rotateZ(Math.PI / 2).deleteAttribute('uv') as T.BufferGeometry;
  return [
    kitchen('cupcake.bg-kitchen', { wall: '#e9fff5', tile: '#d2fae8', ...kit, sun: '#ff5f92', flags: ['#ff6b5a', '#ff5f9e', ...FLAGS.slice(2)] }),
    kitchen('cupcake.bg-kitchen-oven', { wall: '#d6fff0', tile: '#bdf5e0', ...kit, tools: '#e0608c' }),
    dining('cupcake.bg-dining', { check: '#86c8ff', trim: '#b2ffde', heart: '#5cb8ff', card: '#b6f7dc', sun: '#ff5f92' }),
    ...crate('cupcake', { box: '#5b9fd6', inside: '#2f78b8', front: '#b5dcfb', board: '#93c8f2' }),
    make('pan', { ...ABOVE, margin: 26 }, (m) => {
      const s = outline([[-3.7, -3.1], [3.7, -3.1], [3.7, 3.2], [-3.7, 3.2]], 0.95);
      const holes = [[-1.6, 1.5], [1.6, 1.5], [-1.6, -1.5], [1.6, -1.5]];
      for (const [x, y] of holes) { const h = new T.Path(); h.absarc(x, y, 1.27, 0, Math.PI * 2, true); s.holes.push(h); }
      m.add(cut(s, -0.12, 0.08, 0.09, 40, 5), mat('#b4c2d4', { rough: 0.3, metal: 0.3, coat: 0.3 }));
      for (const [x, y] of holes) {
        m.add(round([[1.3, 0.05], [1.22, 0.02], [1.0, -1.0], [0.92, -1.06], [0, -1.06]], 72), mat('#9fb0c4', { rough: 0.35, metal: 0.2 }), [x, y, 0]);
        m.add(ring(1.28, 0.045, 72, 10), METAL, [x, y, 0.07]);
      }
      m.add(cut(outline([[-3.45, -2.85], [3.45, -2.85], [3.45, 2.95], [-3.45, 2.95]], 0.9), -0.4, -0.3, 0.02, 20), mat('#2a1a30', { alpha: 0.25, flat: true, name: 'no-shadow-shade' }), [0.12, -0.36, 0], [0, 0, 0], 1.02);
    }),
    make('cup', { ...ABOVE, margin: 12, sharp: 1.5 }, (m) => {
      // Pleated paper, seen from above.
      const pleat = (a: number) => 1 + 0.028 * Math.cos(a * 30);
      const paper = dent(round([[0.86, 0.02], [0.9, -0.34], [1.0, 0], [1.13, 0.3], [1.16, 0.3], [1.02, -0.06]], 240), (p) => { const k = pleat(Math.atan2(p.y, p.x)); p.x *= k; p.y *= k; });
      m.add(paper, mat('#ff86c2', { rough: 0.7, both: true }));
      m.add(round([[0.93, -0.2], [0.9, -0.36], [0, -0.36]], 80), mat('#ffdcef', { rough: 0.7 }));
    }),
    make('cup-batter', { ...ABOVE, margin: 8, sharp: 1.5 }, (m) => m.add(dome(0.92, 0.12, 6, (x, y) => 0.02 * Math.sin(Math.hypot(x, y) * 9 - Math.atan2(y, x)), 80, 24), mat('#fff0bd', { rough: 0.3, coat: 0.5 }))),
    make('cup-baked', { ...ABOVE, margin: 10, sharp: 1.5 }, (m) => {
      m.add(dome(0.96, 0.52, 2.2, (x, y) => 0.012 * Math.sin(x * 11) * Math.cos(y * 9), 90, 30), mat('#eeae5c', { rough: 0.65 }));
      m.add(dome(0.6, 0.06, 2, undefined, 50, 10), mat('#f9cd84', { rough: 0.65 }), [-0.06, 0.08, 0.46]);
      dots(m, ball(1, 10), mat('#d08e42', { rough: 0.8 }), scatter(26, 0.84, 1).map(([x, y]) => [x, y, 0.52 * Math.sqrt(Math.max(0, 1 - (Math.hypot(x, y) / 0.96) ** 2.2)) ]), [0.035, 0.03, 0.014]);
    }),
    // The frosting: one real piped swirl (white: it takes the color). It has no picture of its own in 2D.
    make('frosting', { yaw: 0, pitch: 0, margin: 26, sharp: 1.6, size: [200, 200] } as Parameters<ReturnType<typeof maker>>[1], (m) => {
      // A star nozzle's swirl: ridges that wind up to a little peak.
      const ridge = (r: number, a: number) => Math.cos(9 * a + r * 11);
      const g = dome((a) => 0.95 + 0.035 * ridge(0.95, a), 0.62, 2.2, (x, y, t) => { const r = Math.hypot(x, y); return 0.075 * ridge(r, Math.atan2(y, x)) * Math.min(1, t * 3) + 0.2 * Math.max(0, 1 - r / 0.3) ** 1.5; }, 260, 70);
      m.add(g, WHITE);
    }),
    make('frosting-blob', { ...ABOVE, margin: 6, sharp: 1.6 }, (m) => m.add(ball(1, 28), WHITE, [0, 0, 0], [0, 0, 0], [0.3, 0.3, 0.22])),
    make('bowl-side', { yaw: 0, pitch: 0.2, margin: 16, distance: 60, at: [0.06, 0.72] }, (m) => {
      m.add(turned([[0, -1.82], [0.7, -1.8], [0.74, -1.72], [1.25, -1.3], [1.58, -0.6], [1.66, 0], [1.58, 0.02]], 80), soft('#66bbf7'));
      m.add(ring(1.66, 0.07, 80, 14), soft('#9ad4ff'), [0, 0, 0], [Math.PI / 2, 0, 0]);
      m.add(ball(1, 24), soft('#9ad4ff'), [-1.74, -0.02, 0], [0, 0, 0.1], [0.2, 0.1, 0.2]);
      m.add(turned([[1.58, -0.16], [1.4, -0.1], [0.7, -0.12], [0, -0.1]], 72), mat('#fff0bd', { rough: 0.25, coat: 0.7, both: true }));
    }),
    bowl('cupcake', 'sprinkle-jar', { bowl: '#66b8f5', rim: '#a6d9ff' }, (m) => heap(m, 1.22, 0.62, 210, stick, [...SPRINKLES, '#5db8ff'].map((c) => food(c, 0.5)))),
    make('bag-fill', BAG, (m) => {
      m.add(turned([[0, 0.88], [0.5, 0.88], [0.52, 0.84], [0.22, -0.52], [0, -0.52]], 48), WHITE);
      m.add(turned([[0, -0.86], [0.085, -0.86], [0.03, -1.24], [0, -1.26]].reverse() as Array<[number, number]>, 24), WHITE);
    }),
    make('bag-body', BAG, (m) => {
      const clear = mat('#e3f4ff', { alpha: 0.1, rough: 0.05, coat: 1, both: true, name: 'no-shadow-bag' });
      m.add(arc([[0.13, -0.84], [0.6, 1.18]], -Math.PI / 2, Math.PI, 32), clear);
      for (const s of [-1, 1]) m.add(pipe([[s * 0.13, -0.84, 0], [s * 0.6, 1.18, 0]], 0.026, 4), mat('#c4e2f7', { alpha: 0.9, rough: 0.2, name: 'no-shadow-edge' }));
      m.add(arc([[0.2, -0.45], [0.53, 0.95]], -0.95, 0.2, 6), mat('#ffffff', { alpha: 0.7, flat: true, name: 'no-shadow-shine' }));
      m.add(turned([[0, 1.36], [0.6, 1.36], [0.69, 1.28], [0.69, 1.12], [0.6, 1.04], [0.5, 1.04]], 40), blue);
      m.add(turned([[0.07, -1.12], [0.1, -1.12], [0.16, -0.82], [0.13, -0.82], [0.07, -1.12]], 24), METAL);
    }),
    ...SPRINKLES.map((c, i) => make(`sprinkle-${i + 1}`, { ...ABOVE, margin: 8, sharp: 2.4 }, (m) => m.add(stick, food(c, 0.6, 0.3), [0, 0, 0.04], [0, 0, [0.35, -0.65, -1.2, 1.0][i]]))),
    make('topping-blueberry', LIE, blueberry(0.33)),
    make('topping-cherry', { yaw: 0, pitch: 0.12, margin: 12, sharp: 1.8 }, cherry(0.34, -0.17)),
    make('topping-chip', { ...LIE, pitch: 0.2 }, chip(0.95)),
    make('topping-gummy', LIE, (m) => {
      const jelly = mat('#5fdd80', { rough: 0.12, coat: 1, glow: 0.12, glowColor: '#9cff9c' });
      const part = (x: number, y: number, rx: number, ry: number, z = 0.18, rz = 0.2) => m.add(ball(1, 26), jelly, [x, y, z], [0, 0, 0], [rx, ry, rz]);
      part(0, -0.2, 0.28, 0.28); part(0, 0.18, 0.24, 0.22, 0.24);
      for (const s of [-1, 1]) { part(s * 0.19, 0.4, 0.09, 0.09, 0.2, 0.08); part(s * 0.25, -0.1, 0.1, 0.09, 0.3, 0.09); part(s * 0.18, -0.43, 0.12, 0.1, 0.26, 0.12); }
      smile(m, 0, 0.18, 0.44, 0.085);
    }),
    make('topping-heart', LIE, heartFood(0.38, '#ff8fcf')),
    make('topping-marshmallow', { ...LIE, pitch: 0.35 }, (m) => m.add(turned([[0, -0.28], [0.32, -0.28], [0.39, -0.21], [0.4, 0.18], [0.32, 0.27], [0, 0.28]], 48), mat('#fff4fa', { rough: 0.8, glow: 0.12, glowColor: '#ffd0e8' })).add(ring(0.395, 0.03, 48, 10), mat('#ffb4d8', { rough: 0.7 }), [0, 0.02, 0], [Math.PI / 2, 0, 0])),
    make('topping-star', LIE, starFood(0.46, '#ffab33')),
    make('topping-strawberry', { yaw: 0, pitch: 0.1, margin: 12, sharp: 1.7 }, strawberry(0.95)),
  ];
}
