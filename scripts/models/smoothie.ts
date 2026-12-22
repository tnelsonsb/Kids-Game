/** SMOOTHIES: the blender, the glass, eight fruits, the decorations. */
import * as T from 'three';
import { arc } from './chef.ts';
import { soft } from './construction.ts';
import { cherry, leaf, strawberry, strawberryHalf } from './food.ts';
import { crate, dent, dining, FLAGS, FLESH_GREEN, food, INK, kitchen, LIE, maker, METAL, rope, round, swirl, WHITE, WOOD } from './kitchen.ts';
import { ball, box, cut, mat, type Model, type N3, outline, type P2, pipe, ring, rod, turned } from './tools.ts';

/** Seen this much from above; the drink in it too (PITCH in src/core/three/Liquid3D.ts). */
const PITCH = 0.2;
const LOOK = { yaw: 0, pitch: PITCH, distance: 60, margin: 16 };
const FRUIT = { yaw: -0.25, pitch: 0.18, margin: 12, sharp: 1.6 };

const glass = (alpha: number) => mat('#e3f4ff', { alpha, rough: 0.05, coat: 1, both: true, name: `no-shadow-glass${alpha}` });
const shine = mat('#ffffff', { alpha: 0.65, flat: true, name: 'no-shadow-shine' });
/** Jar or glass: [half width, y in stage px] of its inside at the top and the bottom. */
function vessel(name: string, w: { top: number; bottom: number; topHalf: number; bottomHalf: number; rim: number }, front: (m: Model, at: (y: number) => number, r: (y: number) => number) => void, back: (m: Model, at: (y: number) => number) => void): T.Group[] {
  const make = maker('smoothie');
  const at = (y: number) => -y / 100 / Math.cos(PITCH);
  const r = (y: number) => (w.bottomHalf + ((w.bottom - y) / (w.bottom - w.top)) * (w.topHalf - w.bottomHalf)) / 100;
  const wall: P2[] = [w.bottom + 4, w.bottom, w.rim].map((y): P2 => [r(y) + 0.045, at(y)]);
  return [
    make(`${name}-back`, LOOK, (m) => {
      m.add(arc(wall, Math.PI / 2, Math.PI, 40), glass(0.42));
      m.add(turned([[0, at(w.bottom + 6)], [r(w.bottom) + 0.04, at(w.bottom + 6)], [r(w.bottom) + 0.05, at(w.bottom)], [0, at(w.bottom)]], 48), glass(0.4));
      back(m, at);
    }),
    make(`${name}-front`, LOOK, (m) => {
      m.add(arc(wall, -Math.PI / 2, Math.PI, 40), glass(0.13));
      m.add(turned([[0, at(w.bottom + 18)], [r(w.bottom) + 0.02, at(w.bottom + 18)], [r(w.bottom) + 0.07, at(w.bottom + 12)], [r(w.bottom) + 0.06, at(w.bottom + 2)], [0, at(w.bottom + 4)]], 56), glass(0.5));
      // The edges of the glass, and light along its left side.
      for (const s of [-1, 1]) m.add(pipe([[s * (r(w.bottom) + 0.045), at(w.bottom + 8), 0], [s * (r(w.rim) + 0.045), at(w.rim), 0]], 0.028, 4), glass(0.75));
      const strip = (a: number, wide: number, y0: number, y1: number) => m.add(arc([[r(y1) + 0.06, at(y1)], [r(y0) + 0.06, at(y0)]], a, wide, 6), shine);
      strip(-1.0, 0.13, w.top + 26, w.bottom - 26);
      strip(-0.78, 0.05, w.top + 26, w.top + 100);
      strip(1.02, 0.05, w.top + 40, w.bottom - 60);
      front(m, at, r);
    }),
  ];
}

export function smoothie(): T.Group[] {
  const make = maker('smoothie');
  const blue = soft('#5cb8ff');
  const rimHalf = (m: Model, at: (y: number) => number, a: number) => m.add(arc([[1.24, at(-172)], [1.34, at(-176)], [1.38, at(-188)], [1.34, at(-202)], [1.24, at(-204)], [1.21, at(-188)], [1.24, at(-172)]], a, Math.PI, 40), blue);
  const jar = vessel('jar', { top: -160, bottom: 176, topHalf: 114, bottomHalf: 88, rim: -176 }, (m, at) => {
    rimHalf(m, at, -Math.PI / 2);
    m.add(pipe([[1.14, at(-128), 0.1], [1.42, at(-116), 0.1], [1.46, at(-50), 0.1], [1.4, at(22), 0.1], [1.04, at(42), 0.1]], 0.085, 40), blue);
    for (const y of [-80, 0, 80]) m.add(box(0.2, 0.035, 0.02, 0.008), mat('#6f93b5', { alpha: 0.7, flat: true, name: 'no-shadow-mark' }), [0.72, at(y), 0.76 - (y + 80) * 0.0006], [0, 0.75, 0]);
  }, (m, at) => {
    rimHalf(m, at, Math.PI / 2);
    m.add(rod(0.14, 0.16, 'y', 20), METAL, [0, at(166), 0]);
    for (const s of [-1, 1]) m.add(box(0.5, 0.03, 0.14, 0.012), METAL, [s * 0.3, at(156), 0], [s * 0.4, 0, s * 0.25]);
  });
  const cup = vessel('glass', { top: -130, bottom: 140, topHalf: 84, bottomHalf: 64, rim: -146 }, (m, at) => { m.add(ring(0.9, 0.032, 56, 10), glass(0.85), [0, at(-146), 0], [Math.PI / 2, 0, 0]); }, () => undefined);

  const orange = (m: Model, half: boolean) => {
    const s = new T.Shape();
    const w = (r: number, a0 = 0, a1 = Math.PI) => { const o = new T.Shape(); o.moveTo(0, 0); o.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); o.absarc(0, 0, r, a0, a1, false); return o; };
    s.absarc(0, 0, 0.55, 0, Math.PI, false);
    if (half) m.add(cut(s, 0, 0.16, 0.04, 40, 4), food('#ff9524', 0.7, 0.3)).add(cut(w(0.49), 0.1, 0.17, 0.01, 40), food('#fff6e4'));
    for (let i = 0; i < 5; i++) { const a = 0.05 + i * 0.608; m.add(cut(w(0.43, a + 0.05, a + 0.5), 0.12, 0.21, 0.03, 12, 3), food('#ffb03f', 0.8, 0.25), [Math.cos(a + 0.28) * 0.03, Math.sin(a + 0.28) * 0.03, 0]); }
  };
  return [
    kitchen('smoothie.bg-kitchen', { wall: '#fffce0', tile: '#fff6bd', counter: '#6be6dc', edge: '#cc8a4e', cabinet: '#ffb37c', door: '#ffc08e', sun: '#3fe0d0', flags: ['#ff6b5a', '#4fe0d0', ...FLAGS.slice(2)] }),
    dining('smoothie.bg-dining', { check: '#6ff0e4', trim: '#fff2a8', heart: '#4fe6d8', card: '#fff6b8', sun: '#3fe0d0' }),
    ...crate('smoothie', { box: '#cfa04a', inside: '#a97c2c', front: '#f8dda4', board: '#f0cf8c' }),
    ...jar,
    ...cup,
    make('blender-base', { ...LOOK, at: [0, 0.06] }, (m) => {
      const body = soft('#ff7a6b');
      m.add(turned([[0, -0.96], [1.5, -0.96], [1.58, -0.9], [1.56, -0.78], [1.3, 0.62], [1.2, 0.7], [0, 0.7]], 72), body);
      m.add(turned([[0, 0.66], [1.08, 0.66], [1.12, 0.7], [1.12, 0.84], [1.06, 0.9], [0, 0.9]], 64), METAL);
      m.add(turned([[1.5, -0.98], [1.62, -0.96], [1.62, -0.86], [1.54, -0.84]], 72), soft('#e85f52'));
    }),
    make('blend-button', { yaw: 0, pitch: 0.08, margin: 10, sharp: 1.8 }, (m) => {
      m.add(round([[0, -0.1], [0.52, -0.1], [0.55, -0.04], [0.54, 0.04], [0.48, 0.06], [0, 0.06]], 64), WHITE);
      m.add(round([[0.46, 0], [0.47, 0.09], [0.42, 0.17], [0.2, 0.2], [0, 0.2]], 64), soft('#5fd67a'));
      m.add(cut(outline([[-0.13, -0.22], [0.24, 0], [-0.13, 0.22]], 0.06), 0.18, 0.27, 0.035, 6, 3), WHITE);
    }),
    make('coaster', { ...LOOK, margin: 12 }, (m) => m.add(turned([[0, -0.06], [1.38, -0.06], [1.42, -0.02], [1.42, 0.03], [1.36, 0.07], [0, 0.07]], 72), WOOD).add(ring(1.2, 0.025, 72, 8), mat('#b9763c', { rough: 0.6 }), [0, 0.07, 0], [Math.PI / 2, 0, 0])),
    make('milk', { yaw: -0.22, pitch: 0.16, margin: 16 }, (m) => {
      m.add(box(1.36, 2.0, 1.1, 0.07, 4), WHITE, [0, -0.42, 0]);
      const roof = outline([[-0.55, 0], [0.55, 0], [0.04, 0.6], [-0.04, 0.6]], 0.03);
      m.add(cut(roof, -0.67, 0.67, 0.04, 4, 2), WHITE, [0, 0.55, 0], [0, Math.PI / 2, 0]);
      m.add(box(1.3, 0.22, 0.08, 0.03, 2), WHITE, [0, 1.18, 0]);
      m.add(rod(0.16, 0.22, 'z', 28), blue, [0, 0.92, 0.36], [-0.75, 0, 0]);
      m.add(turned([[0, -0.06], [0.2, -0.06], [0.2, 0.12], [0.16, 0.15], [0, 0.15]], 28), blue, [0, 1.3, 0]);
      m.add(box(1.38, 0.2, 1.12, 0.05, 3), blue, [0, -1.24, 0]);
      m.add(box(1.04, 1.0, 0.08, 0.04, 3), soft('#7cc8ff'), [0, -0.36, 0.55]);
      for (const s of [-1, 1]) m.add(ball(0.065, 16), WHITE, [s * 0.17, -0.24, 0.6], [0, 0, 0], [1, 1, 0.5]);
      m.add(pipe([[-0.24, -0.42, 0.6], [-0.1, -0.54, 0.6], [0.1, -0.54, 0.6], [0.24, -0.42, 0.6]], 0.04, 20), WHITE);
    }),
    // Fruit.
    make('fruit-banana', FRUIT, (m) => {
      const r = (u: number, a: number) => 0.155 * Math.min(1, (Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.94 + 0.05))) * 1.25) ** 0.6) * (1 + 0.05 * Math.cos(a * 5));
      m.add(rope([[-0.42, 0.3, 0], [-0.33, 0.05, 0], [-0.14, -0.14, 0], [0.12, -0.24, 0], [0.38, -0.23, 0], [0.55, -0.16, 0]], r, 60, 30), food('#ffdf3f', 0.4));
      m.add(rod(0.05, 0.16, 'y', 12, 0.06), mat('#8f7a2a', { rough: 0.7 }), [-0.45, 0.38, 0], [0, 0, 0.25]);
      m.add(ball(0.05, 12), mat('#6b5228', { rough: 0.7 }), [0.56, -0.15, 0]);
    }),
    make('fruit-blueberry', FRUIT, (m) => {
      for (const [x, y, z] of [[-0.13, -0.05, 0], [0.15, 0.08, 0.16]]) {
        m.add(ball(0.27, 32), food('#5a78e6', 0.25, 0.5), [x, y, z]);
        for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.add(ball(1, 10), mat('#3a4fae', { rough: 0.6 }), [x + Math.cos(a) * 0.07, y + 0.2 + Math.sin(a) * 0.025, z + 0.17 + Math.sin(a) * -0.05], [0.8, 0, a], [0.05, 0.03, 0.03]); }
      }
    }),
    make('fruit-kiwi', { ...LIE, sharp: 1.6 }, (m) => {
      m.add(round([[0, -0.2], [0.3, -0.18], [0.44, -0.02], [0.45, 0.12], [0.4, 0.16], [0, 0.16]], 56), mat('#8a6238', { rough: 0.95 }));
      m.add(round([[0, 0.14], [0.395, 0.14], [0.38, 0.18], [0, 0.185]], 56), food('#8bd343', 0.7, 0.3));
      m.add(round([[0, 0.17], [0.14, 0.17], [0.1, 0.2], [0, 0.205]], 40), food('#f4f8c8'));
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; m.add(ball(1, 10), INK, [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.187], [0, 0, a], [0.045, 0.022, 0.014]); }
    }),
    make('fruit-mango', FRUIT, (m) => {
      m.add(dent(ball(1, 44), (p) => p.set(p.x * 0.48 + 0.04 * p.y, p.y * 0.38, p.z * 0.38)), food('#ffab33', 0.5, 0.35), [0, -0.05, 0]);
      m.add(dent(ball(1, 30), (p) => p.set(p.x * 0.3, p.y * 0.24, p.z * 0.2)), food('#ff8347', 0.5, 0.35), [0.16, 0.02, 0.196]);
      m.add(rod(0.03, 0.1, 'y', 10), FLESH_GREEN, [0.02, 0.35, 0]);
      leaf(m, 0.03, 0.36, 0.02, 0.35, 0.3, 0.09);
    }),
    make('fruit-peach', FRUIT, (m) => {
      m.add(dent(ball(1, 60), (p) => { const c = Math.exp(-((p.x / 0.13) ** 2)) * (p.z > 0 ? 0.09 : 0); p.multiplyScalar(0.42 * (1 - c)); if (p.y > 0.3) p.y -= 0.06 * Math.exp(-((p.x * p.x + p.z * p.z) / 0.02)); }), mat('#ffa780', { rough: 0.7 }), [0, -0.06, 0]);
      m.add(ball(0.3, 30), mat('#ff8a75', { rough: 0.7 }), [0.16, 0.03, 0.1]);
      m.add(rod(0.025, 0.12, 'y', 10), mat('#8a5a34', { rough: 0.8 }), [0, 0.38, 0]);
      leaf(m, 0.0, 0.38, 0.03, 0.25, 0.32, 0.1);
    }),
    make('fruit-pineapple', { ...FRUIT, yaw: 0 }, (m) => {
      const skin = food('#ffc93a', 0.3, 0.45);
      m.add(ball(1, 32), food('#d99a22'), [0, -0.12, 0], [0, 0, 0], [0.35, 0.43, 0.35]);
      const bumps: Array<[N3, N3, number]> = [];
      for (let j = 0; j < 7; j++) { const v = -1.2 + j * 0.4; const n = Math.max(4, Math.round(12 * Math.cos(v))); for (let i = 0; i < n; i++) { const a = ((i + (j % 2) / 2) / n) * 6.283; bumps.push([[Math.sin(a) * Math.cos(v) * 0.35, -0.12 + Math.sin(v) * 0.43, Math.cos(a) * Math.cos(v) * 0.35], [-v, a, 0], 1]); } }
      m.repeat(ball(0.092, 14).scale(1, 1, 0.6), skin, bumps);
      for (const [a, l] of [[0, 0.36], [-0.5, 0.28], [0.5, 0.28], [-0.9, 0.2], [0.9, 0.2]]) m.add(ball(1, 14), FLESH_GREEN, [Math.sin(a) * l * 0.5, 0.26 + Math.cos(a) * l * 0.45, 0.03 * Math.cos(a * 3)], [0.1, 0, -a], [0.05, l * 0.56, 0.035]);
    }),
    make('fruit-strawberry', { ...FRUIT, at: [0, 0] }, strawberry(0.98)),
    make('fruit-watermelon', { ...FRUIT, yaw: -0.15 }, (m) => {
      const half = (r: number) => { const s = new T.Shape(); s.moveTo(r, 0.26); s.absarc(0, 0.26, r, 0, -Math.PI, true); s.closePath(); return s; };
      m.add(cut(half(0.54), -0.15, 0.15, 0.04, 40, 4), food('#4fb648', 0.5));
      m.add(cut(half(0.485), -0.17, 0.17, 0.02, 40, 2), food('#eafbd0'), [0, 0.01, 0]);
      m.add(cut(half(0.445), -0.19, 0.19, 0.03, 40, 3), food('#ff5468', 0.7, 0.3), [0, 0.02, 0]);
      for (const [x, y] of [[-0.24, 0.12], [0, 0.06], [0.24, 0.12], [-0.12, -0.05], [0.12, -0.05]]) m.add(ball(1, 12), INK, [x, y, 0.19], [0, 0, 0], [0.026, 0.042, 0.015]);
    }),
    // Decorations.
    make('cherry', { yaw: 0, pitch: 0.12, margin: 12, sharp: 2 }, cherry(0.29, -0.2)),
    make('cream', { yaw: 0, pitch: 0.22, margin: 16, sharp: 1.8 }, (m) => m.add(swirl(0.84, 1.12, 2.7, 0.33), WHITE, [0, -0.58, 0])),
    make('mint', { ...LIE, sharp: 2 }, (m) => {
      const [a, b] = [mat('#4fb548', { rough: 0.5, coat: 0.3, both: true }), mat('#7bd35c', { rough: 0.5, coat: 0.3, both: true })];
      const vein = mat('#b8eb9a', { rough: 0.5 });
      leaf(m, -0.38, -0.2, 0, 0.62, 0.66, 0.17, a, vein);
      leaf(m, 0.4, -0.12, 0.08, Math.PI - 0.12, 0.48, 0.15, b, vein);
    }),
    make('orange-slice', { yaw: -0.15, pitch: 0.12, margin: 12, sharp: 2, at: [0, -0.26] }, (m) => orange(m, true)),
    make('sprinkle-dots', { ...LIE, margin: 8, sharp: 2 }, (m) => { [[-0.42, -0.03, 0.3, '#ff5fa8'], [-0.17, 0.13, -0.5, '#ff9a3d'], [0.05, -0.04, -1, '#ffd93b'], [0.27, 0.11, 0.6, '#5fdc86'], [0.43, -0.09, -0.15, '#55b4ff'], [-0.08, -0.13, -1.2, '#a97bff']].forEach(([x, y, a, c]) => m.add(new T.CapsuleGeometry(0.035, 0.1, 6, 12).deleteAttribute('uv') as T.BufferGeometry, food(c as string, 0.7), [x as number, y as number, 0.04], [0, 0, (a as number) + Math.PI / 2])); }),
    make('straw', { yaw: 0, pitch: 0.05, margin: 10, sharp: 1.9 }, (m) => {
      const line: N3[] = [[-0.06, -1.5, 0], [-0.06, 0, 0], [-0.06, 0.95, 0], [-0.04, 1.2, 0], [0.06, 1.36, 0], [0.24, 1.42, 0]];
      m.add(rope(line, () => 0.085, 80, 24), soft('#ff5fa8'));
      for (let i = 0; i < 10; i++) m.add(ring(0.086, 0.022, 24, 8), WHITE, [-0.06, -1.36 + i * 0.25, 0], [Math.PI / 2 + 0.5, 0.45, 0]);
      m.add(ring(0.07, 0.02, 20, 8), soft('#ff8cc2'), [0.25, 1.42, 0], [0, Math.PI / 2 - 0.1, 0]);
    }),
    make('strawberry-slice', { ...LIE, sharp: 2 }, strawberryHalf(0.8, false)),
    make('umbrella', { yaw: 0, pitch: -0.12, margin: 12, sharp: 1.9 }, (m) => {
      m.add(rod(0.032, 1.75, 'y', 14), WOOD, [0.02, -0.12, 0], [0, 0, 0.02]);
      const [a, b] = [mat('#4aa8f5', { rough: 0.45, coat: 0.4, both: true }), mat('#ffffff', { rough: 0.45, coat: 0.4, both: true, glow: 0.12, glowColor: '#a8ceff' })];
      for (let i = 0; i < 8; i++) m.add(arc([[0.02, 0.84], [0.3, 0.68], [0.5, 0.46], [0.66, 0.2]], (i / 8) * 6.283 + 0.39, 0.787, 4), i % 2 ? b : a);
      m.add(ball(0.05, 14), soft('#ffd23d'), [0.0, 0.87, 0]);
    }),
  ];
}
