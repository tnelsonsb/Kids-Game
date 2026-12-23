/**
 * THINGS ONLY THE MENU TILES NEED (scripts/pictures/menu.glb: used to take the tile pictures, never
 * shipped with the game): the cooking pot with a face, the garage building, the barn, whole
 * dishes seen from the side. Each stands on y = 0 and faces us.
 */
import * as T from 'three';
import { soft } from './construction.ts';
import { strawberry } from './food.ts';
import { food, heart, INK, METAL, swirl, waves, WHITE, WOOD, WOOD_DARK } from './kitchen.ts';
import { star } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, turned } from './tools.ts';

const make = (key: string, fill: (m: Model) => void): T.Group => { const m = new Model(`menu.${key}`); fill(m); return m.done(); };
const RAINBOW = ['#ff5a5f', '#ff9a3d', '#ffd84d', '#6fcf5a', '#4fb3ff', '#a874ee'];
const GOLD = mat('#ffc62e', { rough: 0.3, coat: 0.8 });
/** A plate from the side. */
const plate = (m: Model, r: number, look = WHITE) => m.add(turned([[0, 0], [r * 0.5, 0], [r * 0.62, 0.04], [r, 0.2], [r * 1.02, 0.24], [r * 0.97, 0.26], [r * 0.6, 0.1], [0, 0.09]], 72), look);

const pot = make('pot', (m) => {
  const red = mat('#f0443c', { rough: 0.22, coat: 1 });
  m.add(turned([[0, 0], [0.86, 0], [1.0, 0.08], [1.1, 0.6], [1.12, 1.2], [1.18, 1.26], [1.18, 1.34], [1.1, 1.38], [0, 1.38]], 72), red);
  m.add(turned([[0, 1.36], [1.2, 1.36], [1.24, 1.42], [1.2, 1.5], [0.98, 1.72], [0.5, 1.92], [0, 1.98]], 72), mat('#ff6a58', { rough: 0.22, coat: 1 }));
  m.add(rod(0.08, 0.14, 'y', 20), METAL, [0, 2.02, 0]);
  m.add(ball(0.17, 28), GOLD, [0, 2.2, 0]);
  for (const s of [-1, 1]) m.add(ring(0.19, 0.075, 28, 14), mat('#d2342f', { rough: 0.3, coat: 0.8 }), [s * 1.24, 1.12, 0], [1.2, 0, 0], [1, 1, 1]);
  const z = (x: number) => Math.sqrt(1.115 ** 2 - x * x);
  for (const s of [-1, 1]) { m.add(ball(0.1, 20), INK, [s * 0.32, 0.8, z(0.32) - 0.03], [0, 0, 0], [1, 1.2, 0.6]); m.add(ball(0.03, 10), WHITE, [s * 0.32 - 0.03, 0.85, z(0.32) + 0.035]); m.add(ball(0.12, 16), mat('#ff9a8f', { rough: 0.6 }), [s * 0.58, 0.6, z(0.58) - 0.04], [0, s * 0.5, 0], [1, 0.7, 0.3]); }
  m.add(pipe([[-0.18, 0.6, z(0.18)], [-0.09, 0.5, z(0.09)], [0.09, 0.5, z(0.09)], [0.18, 0.6, z(0.18)]], 0.035, 20), INK);
  const steam = mat('#ffffff', { rough: 0.9, glow: 0.35, glowColor: '#ffffff', alpha: 0.8 });
  for (const [x, k] of [[-0.42, 1], [0.42, 0.85]]) m.add(pipe([[x, 2.1, 0], [x + 0.13, 2.28, 0], [x - 0.1, 2.5, 0], [x + 0.08, 2.5 + 0.28 * k, 0]], 0.06, 30), steam);
});

const garage = make('garage', (m) => {
  const wall = mat('#fff0d6', { rough: 0.7 });
  const red = mat('#ff6a5c', { rough: 0.5, coat: 0.3 });
  for (const s of [-1, 1]) m.add(box(0.36, 1.7, 1.3, 0.05), wall, [s * 1.12, 0.85, -0.5]);
  m.add(box(2.6, 0.36, 1.3, 0.05), wall, [0, 1.6, -0.5]);
  m.add(box(2.3, 1.7, 0.1), mat('#5a5f78', { rough: 0.9 }), [0, 0.85, -1.1]);
  m.add(box(2.5, 0.06, 1.8, 0.02), mat('#b9bfcc', { rough: 0.9 }), [0, 0.02, -0.3]);
  m.add(cut(outline([[-1.55, 0], [1.55, 0], [0, 0.95]], 0.12), -1.2, 0.3, 0.06), red, [0, 1.76, 0]);
  m.add(cut(outline([[-1.1, 0.08], [1.1, 0.08], [0, 0.72]], 0.08), 0.3, 0.33, 0.02), wall, [0, 1.79, 0]);
  m.add(ball(0.19, 24), GOLD, [0, 2.1, 0.32], [0, 0, 0], [1, 1, 0.4]);
  for (let i = 0; i < 4; i++) m.add(rod(0.09, 1.86, 'x', 14), mat('#cdd6e2', { rough: 0.35, metal: 0.2 }), [0, 1.36 - i * 0.13, 0.02]);
});

const barn = make('barn', (m) => {
  const red = mat('#dd4a42', { rough: 0.65 });
  const deep = mat('#c23b37', { rough: 0.65 });
  const white = mat('#fff6ea', { rough: 0.6 });
  const side: P2[] = [[-1.05, 0], [1.05, 0], [1.05, 1.1], [0.72, 1.72], [0, 2.05], [-0.72, 1.72], [-1.05, 1.1]];
  m.add(cut(outline(side, 0.03), -1.5, 0, 0.02), deep);
  for (let i = 0; i < 9; i++) { const x = -0.94 + i * 0.235; const top = Math.abs(x) < 0.72 ? 2.0 - Math.abs(x) * 0.46 : 1.72 - (Math.abs(x) - 0.72) * 1.88; m.add(box(0.215, top - 0.05, 0.08, 0.03), red, [x, top / 2, 0.02]); }
  const roof = mat('#8d5a5a', { rough: 0.7 });
  for (const s of [-1, 1]) for (const [a, b] of [[[1.18, 0.98], [0.78, 1.78]], [[0.8, 1.76], [0, 2.14]]] as Array<[P2, P2]>) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    m.add(box(Math.hypot(dx, dy) + 0.06, 0.11, 1.75, 0.05), roof, [(s * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2, -0.68], [0, 0, s * Math.atan2(dy, dx)]);
    m.add(box(Math.hypot(dx, dy) + 0.02, 0.1, 0.08, 0.03), white, [(s * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2 - 0.02, 0.2], [0, 0, s * Math.atan2(dy, dx)]);
  }
  m.add(box(1.0, 1.06, 0.06, 0.02), mat('#a93430', { rough: 0.7 }), [0, 0.53, 0.07]);
  for (const s of [-1, 1]) {
    for (const [x, y, w, h] of [[0.25, 1.02, 0.5, 0.08], [0.25, 0.05, 0.5, 0.08], [0.04, 0.53, 0.07, 1.04], [0.47, 0.53, 0.07, 1.04]]) m.add(box(w, h, 0.06, 0.02), white, [s * x, y, 0.13]);
    for (const a of [1, -1]) m.add(box(1.02, 0.06, 0.05, 0.02), white, [s * 0.25, 0.53, 0.12], [0, 0, a * 1.15]);
  }
  m.add(box(0.46, 0.36, 0.06, 0.02), white, [0, 1.42, 0.08]).add(box(0.34, 0.25, 0.07, 0.02), mat('#6a4336', { rough: 0.8 }), [0, 1.42, 0.09]);
});

const easel = make('easel', (m) => {
  for (const s of [-1, 1]) m.add(rod(0.07, 2.6, 'y', 16), WOOD, [s * 0.52, 1.18, 0], [0, 0, s * 0.18]);
  m.add(rod(0.07, 2.5, 'y', 16), WOOD_DARK, [0, 1.1, -0.5], [0.3, 0, 0]);
  m.add(box(1.9, 0.12, 0.3, 0.05), WOOD, [0, 0.93, 0.12]);
  m.add(box(1.9, 1.42, 0.09, 0.03), WHITE, [0, 1.71, 0.08], [-0.06, 0, 0]);
  const on = (x: number, y: number, z = 0.02): N3 => [x, 1.71 + y, 0.13 + z - y * 0.06];
  m.add(ball(0.17, 20), mat('#ffc83d', { rough: 0.4, coat: 0.5 }), on(0.6, 0.38), [0, 0, 0], [1, 1, 0.35]);
  const s = new T.Shape(); s.moveTo(-0.88, -0.64); s.lineTo(-0.88, -0.42); s.bezierCurveTo(-0.6, -0.1, -0.2, -0.1, 0.05, -0.36); s.bezierCurveTo(0.3, -0.18, 0.6, -0.16, 0.88, -0.4); s.lineTo(0.88, -0.64); s.closePath();
  m.add(cut(s, 0, 0.06, 0.03, 16), mat('#7ccf4d', { rough: 0.5, coat: 0.3 }), [0, 1.71, 0.15], [-0.06, 0, 0]);
  RAINBOW.slice(0, 5).forEach((c, i) => m.add(new T.TorusGeometry(0.46 - i * 0.07, 0.038, 10, 40, Math.PI).deleteAttribute('uv') as T.BufferGeometry, mat(c, { rough: 0.4, coat: 0.5 }), on(-0.3, -0.18, -0.01)));
});
const palette = make('palette', (m) => {
  const s = new T.Shape(); s.moveTo(-0.95, 0.05); s.bezierCurveTo(-0.95, 0.65, 0.95, 0.75, 0.98, 0.1); s.bezierCurveTo(1.0, -0.35, 0.6, -0.25, 0.42, -0.3); s.bezierCurveTo(0.2, -0.36, 0.3, -0.62, 0, -0.62); s.bezierCurveTo(-0.55, -0.62, -0.95, -0.4, -0.95, 0.05);
  const hole = new T.Path(); hole.absellipse(-0.1, -0.33, 0.15, 0.12, 0, 7, true, 0); s.holes.push(hole);
  m.add(cut(s, 0, 0.16, 0.07, 24, 5), mat('#d99a5c', { rough: 0.45, coat: 0.5 }), [0, 0.62, 0]);
  RAINBOW.slice(0, 5).forEach((c, i) => { const a = 2.75 - i * 0.62; m.add(ball(0.17, 24), mat(c, { rough: 0.2, coat: 1 }), [Math.cos(a) * 0.68, 0.68 + Math.sin(a) * 0.33, 0.16], [0, 0, 0], [1, 1, 0.5]); });
});
/** A pencil-like stick from the bottom left to the top right, 2 units long. */
const crayon = (key: string, color: string) => make(key, (m) => {
  const wax = mat(color, { rough: 0.45, coat: 0.3 });
  m.add(rod(0.15, 1.5, 'y', 28), wax, [0, 0.75, 0]);
  m.add(rod(0.156, 1.1, 'y', 28), mat(color, { rough: 0.8 }), [0, 0.72, 0]);
  for (const y of [0.28, 1.16]) m.add(rod(0.16, 0.05, 'y', 28), INK, [0, y, 0]);
  m.add(turned([[0.15, 1.48], [0.13, 1.52], [0.06, 1.8], [0.03, 1.84], [0, 1.84]], 28), wax);
});
const brush = make('brush', (m) => {
  m.add(turned([[0, 0], [0.05, 0.02], [0.1, 0.7], [0.08, 1.2], [0, 1.2]], 24), WOOD);
  m.add(rod(0.1, 0.3, 'y', 24), METAL, [0, 1.3, 0]);
  m.add(turned([[0.09, 1.42], [0.15, 1.6], [0.1, 1.86], [0, 2.02]], 24), mat('#ff7fc0', { rough: 0.3, coat: 0.8 }));
});
/** A sheet of paper with something on it; `wide` x `high`. */
const paper = (key: string, w: number, h: number, frame: string, fill: (m: Model) => void) => make(key, (m) => {
  for (const s of [-1, 1]) { m.add(box(0.17, h + 0.3, 0.2, 0.07, 4), mat(frame, { rough: 0.4, coat: 0.6 }), [s * (w / 2 + 0.05), h / 2 + 0.15, 0.03]); m.add(box(w + 0.28, 0.17, 0.2, 0.07, 4), mat(frame, { rough: 0.4, coat: 0.6 }), [0, h / 2 + 0.15 + s * (h / 2 + 0.05), 0.03]); }
  m.add(box(w, h, 0.06, 0.02), WHITE, [0, h / 2 + 0.15, 0]);
  fill(m);
});
const bead = (m: Model, color: string, pts: P2[], r = 0.07) => m.add(pipe(pts.map(([x, y]) => [x, y, 0.06] as N3), r, 60), mat(color, { rough: 0.6, coat: 0.2 }));
const doodle = paper('doodle', 2.3, 1.75, '#e8a850', (m) => {
  bead(m, '#ff5a5f', [[-0.85, 1.35], [-0.6, 1.58], [-0.3, 1.55], [-0.1, 1.38]]);
  bead(m, '#4fb3ff', [[-0.9, 0.55], [-0.62, 1.1], [-0.3, 1.05], [0.02, 0.62], [0.35, 0.85], [0.6, 1.45], [0.9, 1.42]]);
  bead(m, '#ffc02e', [[0.2, 1.62], [0.42, 1.72], [0.4, 1.5], [0.2, 1.62]], 0.045);
});
const coloring = paper('coloring', 2.3, 2.0, '#6cc6e8', (m) => {
  const bear = mat('#ffcf45', { rough: 0.45, coat: 0.4 });
  const white = mat('#f3efe9', { rough: 0.6 });
  m.add(ball(0.7, 40), bear, [0, 1.0, 0.04], [0, 0, 0], [1, 0.95, 0.35]);
  m.add(ball(0.25, 28), bear, [-0.58, 1.56, 0.04], [0, 0, 0], [1, 1, 0.45]).add(ball(0.25, 28), white, [0.58, 1.56, 0.04], [0, 0, 0], [1, 1, 0.45]);
  m.add(ball(0.27, 28), white, [0, 0.78, 0.22], [0, 0, 0], [1.1, 0.8, 0.4]);
  m.add(ball(0.09, 16), INK, [0, 0.88, 0.33], [0, 0, 0], [1.2, 0.8, 0.6]);
  for (const s of [-1, 1]) m.add(ball(0.075, 16), INK, [s * 0.27, 1.14, 0.26], [0, 0, 0], [1, 1.2, 0.5]);
  m.add(pipe([[-0.1, 0.75, 0.33], [0, 0.68, 0.33], [0.1, 0.75, 0.33]], 0.022, 14), INK);
});
const blob = make('blob', (m) => {
  const pink = mat('#ff7fc0', { rough: 0.2, coat: 1 });
  m.add(ball(0.42, 36), pink, [0, 0.45, 0], [0, 0, 0], [1, 1, 0.5]);
  for (let i = 0; i < 9; i++) { const a = i * 0.698; m.add(ball(0.17 + (i % 3) * 0.03, 20), pink, [Math.cos(a) * 0.38, 0.45 + Math.sin(a) * 0.38, 0], [0, 0, 0], [1, 1, 0.6]); }
});
const scratch = paper('scratch', 2.3, 1.75, '#ff9cc8', (m) => {
  m.add(box(2.26, 1.72, 0.04, 0.01), mat('#a8dcf8', { rough: 0.7 }), [0, 1.02, 0.03]);
  const g = new T.Shape(); g.moveTo(-1.1, 0.2); g.lineTo(-1.1, 0.55); g.bezierCurveTo(-0.7, 0.85, -0.2, 0.8, 0.4, 0.5); g.lineTo(0.4, 0.2); g.closePath();
  m.add(cut(g, 0, 0.09, 0.04, 16), mat('#7ccf4d', { rough: 0.5 }), [0, 0, 0.05]);
  m.add(turned([[0, -0.3], [0.17, -0.28], [0.2, 0], [0.13, 0.28], [0, 0.45]], 32), WHITE, [-0.62, 1.24, 0.12], [0, 0, -0.2], [1, 1, 0.5]);
  m.add(ball(0.085, 16), mat('#4fb3ff', { coat: 1, rough: 0.2 }), [-0.61, 1.3, 0.21], [0, 0, 0], [1, 1, 0.4]);
  for (const s of [-1, 1]) m.add(ball(0.12, 14), mat('#ff5a5f', { rough: 0.4 }), [-0.7 + s * 0.2, 0.98 - s * 0.04, 0.1], [0, 0, 0], [0.6, 1.2, 0.5]);
  // The starry cover, half scratched off.
  const c = new T.Shape(); c.moveTo(1.13, 1.88); c.lineTo(-0.2, 1.88); c.bezierCurveTo(-0.4, 1.55, 0.1, 1.5, 0.02, 1.25); c.bezierCurveTo(-0.05, 1.05, 0.35, 1.1, 0.3, 0.8); c.bezierCurveTo(0.25, 0.55, 0.6, 0.6, 0.55, 0.17); c.lineTo(1.13, 0.17); c.closePath();
  m.add(cut(c, 0, 0.12, 0.05, 20), mat('#463a80', { rough: 0.35, coat: 0.7 }), [0, 0, 0.06]);
  for (const [x, y, r] of [[0.3, 1.6, 0.13], [0.78, 1.3, 0.16], [0.75, 0.6, 0.12], [0.95, 1.7, 0.08], [0.5, 1.12, 0.07]]) m.add(cut(outline(star(r, r * 0.45), 0.01), 0, 0.05, 0.02, 3), GOLD, [x, y, 0.18]);
});
const stick = make('stick', (m) => { m.add(box(0.22, 1.1, 0.12, 0.06, 4), mat('#e2a466', { rough: 0.7 }), [0, 0.55, 0]); });

const cupcake = make('cupcake', (m) => {
  // The paper cup: little folds all the way round.
  const n = 36; const pts: P2[] = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? 0.94 : 1; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const g = new T.ExtrudeGeometry(new T.Shape(pts.map((p) => new T.Vector2(...p))), { depth: 1, bevelEnabled: false, steps: 1 }).rotateX(-Math.PI / 2);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.7 + 0.26 * p.getY(i); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.1, p.getZ(i) * k); }
  g.computeVertexNormals();
  g.setIndex(Array.from({ length: p.count }, (_, i) => i));
  m.add(g, mat('#5fc0f5', { rough: 0.5, coat: 0.2, both: true }));
  m.add(turned([[0, 1.0], [0.96, 1.0], [1.06, 1.12], [1.0, 1.26], [0, 1.4]], 56), mat('#e8a860', { rough: 0.7 }));
  m.add(swirl(1.12, 1.35, 3, 0.4), mat('#ff9dcd', { rough: 0.3, coat: 0.6 }), [0, 1.1, 0]);
  RAINBOW.forEach((c, j) => { for (let i = 0; i < 5; i++) { const a = -1.4 + (i * 0.62 + j * 0.13) % 2.8; const h = 1.42 + ((i * 3 + j * 2) % 7) * 0.115; const r = 1.13 - (h - 1.35) * 0.78; m.add(rod(0.035, 0.15, 'y', 10), mat(c, { rough: 0.3, coat: 0.6 }), [Math.sin(a) * r, h, Math.cos(a) * r], [0.5, a, i * 1.3 + j]); } });
  m.add(ball(0.24, 28), mat('#ee2f4a', { rough: 0.15, coat: 1 }), [0, 2.5, 0]);
  m.add(pipe([[0, 2.68, 0], [0.04, 2.85, 0], [0.2, 3.05, 0]], 0.028, 14), mat('#5b9a34', { rough: 0.6 }));
});

const pancakes = make('pancakes', (m) => {
  plate(m, 1.75);
  const side = mat('#f6cf8c', { rough: 0.7 });
  const top = mat('#d9934a', { rough: 0.6, coat: 0.15 });
  for (let i = 0; i < 4; i++) {
    const r = 1.3 - i * 0.03; const y = 0.12 + i * 0.34; const x = [0.03, -0.05, 0.05, 0][i];
    m.add(turned([[0, 0], [r - 0.14, 0], [r - 0.02, 0.07], [r, 0.17], [r - 0.02, 0.26], [r - 0.12, 0.33], [0, 0.33]], 64), side, [x, y, 0]);
    m.add(turned([[0, 0.31], [r - 0.13, 0.31], [r - 0.07, 0.3], [r - 0.12, 0.355], [0, 0.37]], 64), top, [x, y, 0]);
  }
  const syrup = mat('#8e4613', { rough: 0.08, coat: 1 });
  const y = 1.48;
  m.add(turned([[0, 0], [0.95, 0], [1.02, 0.03], [0.95, 0.07], [0, 0.09]], 64), syrup, [0, y, 0]);
  for (const [a, long] of [[-0.95, 0.35], [-0.45, 0.75], [0.12, 0.45], [0.6, 0.9], [1.15, 0.4], [-1.5, 0.6], [1.7, 0.5]]) { const [sx, cz] = [Math.sin(a), Math.cos(a)]; m.add(pipe([[sx * 0.8, y + 0.03, cz * 0.8], [sx * 1.18, y + 0.02, cz * 1.18], [sx * 1.3, y - 0.1, cz * 1.3], [sx * 1.31, y - long, cz * 1.31]], 0.11, 24), syrup); m.add(ball(0.14, 16), syrup, [sx * 1.31, y - long, cz * 1.31]); }
  m.add(box(0.62, 0.2, 0.5, 0.07, 4), food('#ffe066', 0.6), [-0.15, y + 0.17, 0.1], [0.05, 0.4, 0]);
  m.add(ball(0.21, 24), mat('#5a78e6', { rough: 0.3, coat: 0.6 }), [0.5, y + 0.24, 0.25]).add(ball(0.18, 24), mat('#4b63cc', { rough: 0.3, coat: 0.6 }), [0.72, y + 0.2, -0.15]);
});

const pizza = (key: string, magic: boolean) => make(key, (m) => {
  // (Lying toward us: x to the right, y up the picture.)
  const lump = waves(2);
  const disc = (r: number, z: number, high: number, look: T.Material, wob = 0.02) => { const s = new T.Shape(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * 6.2832; const k = r * (1 + wob * lump(a)); if (i) s.lineTo(Math.cos(a) * k, Math.sin(a) * k); else s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } m.add(cut(s, z, z + high, high * 0.45, 4, 4), look); };
  const crust = magic ? mat('#ffd9ef', { rough: 0.5, coat: 0.3 }) : mat('#dc9546', { rough: 0.6, coat: 0.2 });
  disc(1.42, 0, 0.18, crust);
  if (magic) RAINBOW.forEach((c, i) => m.add(ring(1.38 - i * 0.055, 0.05, 80, 12), mat(c, { rough: 0.3, coat: 0.7 }), [0, 0, 0.2 - i * 0.012]));
  else m.add(ring(1.3, 0.16, 90, 18), crust, [0, 0, 0.16]);
  disc(magic ? 1.08 : 1.17, 0.1, 0.12, magic ? mat('#ffc4e6', { rough: 0.35, coat: 0.6 }) : mat('#d8402e', { rough: 0.3, coat: 0.6 }));
  if (!magic) disc(1.05, 0.14, 0.13, mat('#ffcf4f', { rough: 0.35, coat: 0.5 }), 0.06);
  const z = magic ? 0.2 : 0.25;
  if (magic) {
    m.add(cut(outline(star(0.34, 0.18), 0.05), 0, 0.16, 0.07, 6, 4), GOLD, [-0.45, 0.4, z]);
    const moon = new T.Shape(); moon.absarc(0, 0, 0.32, 0.9, 5.4, false); moon.quadraticCurveTo(-0.12, 0, Math.cos(0.9) * 0.32, Math.sin(0.9) * 0.32);
    m.add(cut(moon, 0, 0.16, 0.06, 24, 4), mat('#fff0a0', { rough: 0.3, coat: 0.7 }), [0.48, 0.42, z]);
    m.add(cut(heart(0.27), 0, 0.18, 0.08, 14, 4), mat('#ff5f9e', { rough: 0.25, coat: 0.9 }), [-0.38, -0.42, z]);
    m.add(cut(outline([[-0.28, 0.1], [-0.15, 0.25], [0.15, 0.25], [0.28, 0.1], [0, -0.28]], 0.02), 0, 0.2, 0.08, 3, 2), mat('#8d6bf2', { rough: 0.15, coat: 1 }), [0.42, -0.38, z]);
  } else {
    for (const [x, y] of [[-0.42, 0.42], [0.42, 0.5], [0.05, -0.05], [-0.5, -0.35], [0.45, -0.45]]) { m.add(turned([[0, 0], [0.27, 0], [0.29, 0.05], [0.25, 0.09], [0, 0.06]], 36).rotateX(Math.PI / 2), mat('#d5372c', { rough: 0.4, coat: 0.5 }), [x, y, z]); }
    for (const [x, y, a] of [[0, 0.72, 0.4], [-0.75, 0.05, 2], [0.78, 0.05, 1.1], [-0.05, -0.75, 2.6]]) m.add(ring(0.1, 0.045, 22, 10), mat('#3c3a44', { rough: 0.3, coat: 0.8 }), [x, y, z + 0.05], [0, 0, a]);
    for (const [x, y, a] of [[0.05, 0.36, 0.5], [-0.12, -0.45, 2.4], [0.72, -0.2, 4]]) m.add(ball(0.17, 20), mat('#4fae42', { rough: 0.5, coat: 0.3 }), [x, y, z + 0.03], [0, 0, a], [1, 0.55, 0.3]);
  }
});

const sandwich = make('sandwich', (m) => {
  plate(m, 1.7);
  // Half a sandwich: its cut side faces us, standing on its crust.
  const tri = (k: number) => outline([[-1.35 * k, 0], [1.35 * k, 0], [0, 1.4 * k]], 0.1);
  const layer = (z: number, thick: number, look: T.Material, k = 1) => m.add(cut(tri(k), z, z + thick, Math.min(0.07, thick / 2.1), 5, 3), look, [0, 0.2, 0]);
  const bread = mat('#ffe2ae', { rough: 0.85 });
  const crust = mat('#c98442', { rough: 0.7 });
  let z = -0.62;
  for (const [t, look, k] of [[0.3, bread, 1], [0.1, mat('#ff9fa6', { rough: 0.4, coat: 0.4 }), 1.05], [0.09, mat('#ffcf3f', { rough: 0.4, coat: 0.4 }), 1.08], [0.13, mat('#ee4a3c', { rough: 0.25, coat: 0.8 }), 1.0], [0.1, mat('#76c94a', { rough: 0.5, coat: 0.3 }), 1.1], [0.3, bread, 1]] as Array<[number, T.Material, number]>) { layer(z, t, look, k); z += t + 0.01; }
  for (const zz of [-0.63, z - 0.31]) m.add(cut(outline([[-1.42, -0.06], [1.42, -0.06], [1.3, 0.1], [-1.3, 0.1]], 0.06), zz, zz + 0.32, 0.06), crust, [0, 0.2, 0]);
  m.add(rod(0.025, 0.9, 'y', 10), WOOD, [0, 1.75, 0]);
  m.add(ball(0.13, 18), mat('#4fae42', { rough: 0.3, coat: 0.7 }), [0, 2.2, 0]).add(ball(0.05, 10), mat('#ee4a3c'), [0, 2.2, 0.11]);
});

const smoothie = make('smoothie', (m) => {
  m.add(turned([[0, 0.05], [0.68, 0.05], [0.74, 0.12], [0.96, 1.95], [0.9, 2.0], [0, 2.02]], 64), mat('#ff86c4', { rough: 0.25, coat: 0.8 }));
  m.add(turned([[0.7, 0], [0.8, 0.06], [1.05, 2.14], [1.09, 2.18], [1.05, 2.22], [1.0, 2.16]], 64), mat('#e8f6ff', { rough: 0.05, coat: 1, alpha: 0.32 }));
  m.add(turned([[0, 0], [0.74, 0], [0.8, 0.05], [0.76, 0.1], [0, 0.1]], 64), mat('#dff1ff', { rough: 0.1, coat: 1 }));
  m.add(swirl(0.72, 0.62, 2.3, 0.3), WHITE, [-0.08, 1.95, 0]);
  m.add(ball(0.23, 28), mat('#ee2f4a', { rough: 0.15, coat: 1 }), [-0.1, 2.68, 0.05]);
  m.add(pipe([[0.4, 1.9, -0.1], [0.62, 2.85, -0.1], [0.66, 2.98, -0.1], [0.8, 3.05, -0.1], [1.2, 3.12, -0.1]], 0.085, 40), mat('#4fb3ff', { rough: 0.3, coat: 0.7 }));
  strawberry(0.55)(sub(m, [0.72, 2.1, 0.45], [0, 0, -0.5], 0.95));
  const z = (x: number, y: number) => Math.sqrt((0.8 + (y / 2.2) * 0.25) ** 2 - x * x) + 0.02;
  for (const s of [-1, 1]) m.add(ball(0.085, 18), INK, [s * 0.26, 1.15, z(0.26, 1.15)], [0, 0, 0], [1, 1.2, 0.4]);
  m.add(pipe([[-0.14, 0.98, z(0.14, 0.98)], [0, 0.88, z(0, 0.88)], [0.14, 0.98, z(0.14, 0.98)]], 0.03, 14), INK);
});
/** The same Model, but everything added goes somewhere else on it. */
function sub(m: Model, at: N3, turn: N3, size: number): Model {
  const to = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn)), new T.Vector3(size, size, size));
  const fake = { add(g: T.BufferGeometry, look: T.Material, a: N3 = [0, 0, 0], r: N3 = [0, 0, 0], s: number | N3 = 1) { const v: N3 = typeof s === 'number' ? [s, s, s] : s; m.add(g.clone().applyMatrix4(to.clone().multiply(new T.Matrix4().compose(new T.Vector3(...a), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...v)))), look); return fake; } };
  return fake as unknown as Model;
}

/** A road that winds away, with a dashed line. */
const road = make('road', (m) => {
  const line = new T.CatmullRomCurve3([[-1.6, 0.25, 0], [-0.8, 0.6, 0], [0, 0.95, 0], [0.7, 0.85, 0], [1.6, 1.4, 0]].map((p) => new T.Vector3(...(p as N3))));
  const side = (u: number, d: number): P2 => { const p = line.getPointAt(u); const t = line.getTangentAt(u); return [p.x - t.y * d, p.y + t.x * d]; };
  const pts: P2[] = [...Array.from({ length: 40 }, (_, i) => side(i / 39, 0.27)), ...Array.from({ length: 40 }, (_, i) => side(1 - i / 39, -0.27))];
  m.add(cut(new T.Shape(pts.map((p) => new T.Vector2(...p))), 0, 0.16, 0.06, 2, 3), mat('#6a7085', { rough: 0.8 }));
  for (let i = 0; i < 9; i++) { const u = 0.07 + i * 0.108; const p = line.getPointAt(u); const t = line.getTangentAt(u); m.add(box(0.2, 0.06, 0.04, 0.02), GOLD, [p.x, p.y, 0.17], [0, 0, Math.atan2(t.y, t.x)]); }
});
/** Fireworks: beads flying out from a bright middle. */
const firework = (key: string, colors: string[]) => make(key, (m) => {
  for (const [n, r, s] of [[12, 0.62, 0.085], [12, 0.4, 0.06]]) for (let i = 0; i < n; i++) { const a = ((i + (r < 0.5 ? 0.5 : 0)) / n) * 6.2832; const look = mat(colors[i % colors.length], { rough: 0.3, coat: 0.6, glow: 0.45 }); m.add(ball(s, 16), look, [Math.cos(a) * r, Math.sin(a) * r, 0]); if (r > 0.5) m.add(rod(0.022, 0.2, 'x', 8), look, [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], [0, 0, a]); }
  m.add(cut(outline(star(0.24, 0.08, 4), 0.01), -0.03, 0.05, 0.03, 3), mat('#fffbe8', { glow: 0.6 }));
});
/** A steering-wheel sized gold star, a sun, for corners. */
const sparkle = make('sparkle', (m) => { m.add(cut(outline(star(0.3, 0.1, 4), 0.02), -0.05, 0.05, 0.04, 3, 3), mat('#ffd84d', { rough: 0.3, coat: 0.8, glow: 0.2 })); });
const sun = make('sun', (m) => { const y = mat('#ffc83d', { rough: 0.35, coat: 0.6, glow: 0.15 }); m.add(ball(0.38, 36), y, [0, 0, 0], [0, 0, 0], [1, 1, 0.5]); for (let i = 0; i < 10; i++) { const a = i * 0.628; m.add(new T.CapsuleGeometry(0.05, 0.14, 6, 12).deleteAttribute('uv') as T.BufferGeometry, y, [Math.cos(a) * 0.57, Math.sin(a) * 0.57, 0], [0, 0, a + Math.PI / 2]); } });

// --- Bear City's tiles: a tower, a little train, a plane ---
const tower = (key: string, color: string, floors: number) => make(key, (m) => {
  const white = mat('#ffffff', { rough: 0.5, glow: 0.12, glowColor: '#a8ceff' });
  const pane = mat('#a8dcff', { rough: 0.1, coat: 1 });
  const h = 0.55 + floors * 0.52;
  m.add(box(1.3, h, 0.9, 0.07), mat(color, { rough: 0.6 }), [0, h / 2, 0]);
  m.add(box(1.46, 0.16, 1.06, 0.06), white, [0, h + 0.03, 0]);
  for (let r = 0; r < floors; r++) for (const x of [-0.32, 0.32]) { m.add(box(0.36, 0.36, 0.08, 0.04), white, [x, 0.8 + r * 0.52, 0.45]); m.add(box(0.27, 0.27, 0.1, 0.03), pane, [x, 0.8 + r * 0.52, 0.46]); }
  m.add(box(0.34, 0.46, 0.1, 0.06), soft('#ff8a4a'), [0, 0.23, 0.45]);
});
const train = make('train', (m) => {
  const [blue, red, dark, gold] = [soft('#3f96f2'), soft('#ff5f57'), mat('#454653', { rough: 0.6 }), GOLD];
  m.add(box(3.1, 0.22, 1.0, 0.08), dark, [0, 0.55, 0]);
  m.add(rod(0.52, 1.7, 'x', 44), blue, [0.55, 1.14, 0]);
  for (const x of [-0.1, 0.55, 1.2]) m.add(rod(0.535, 0.09, 'x', 44), gold, [x, 1.14, 0]);
  m.add(rod(0.42, 0.14, 'x', 40), METAL, [1.42, 1.14, 0]);
  for (const z of [-0.17, 0.17]) m.add(ball(0.065, 14), INK, [1.5, 1.24, z]);
  m.add(turned([[0, 1.5], [0.17, 1.5], [0.17, 1.95], [0.3, 2.2], [0.3, 2.28], [0, 2.28]], 32), red, [1.05, 0, 0]);
  m.add(ball(0.2, 24), gold, [0.3, 1.66, 0]);
  const side = outline([[-1.5, 0.62], [-1.5, 2.1], [-0.38, 2.1], [-0.38, 0.62]], 0.08);
  side.holes.push(outline([[-1.28, 1.25], [-1.28, 1.9], [-0.6, 1.9], [-0.6, 1.25]], 0.08));
  for (const z of [-0.5, 0.42]) m.add(cut(side, z, z + 0.08, 0.03), blue);
  m.add(box(1.1, 0.6, 0.86, 0.04), blue, [-0.94, 0.92, 0]);
  m.add(box(0.1, 1.45, 0.9, 0.04), blue, [-1.46, 1.36, 0]);
  m.add(box(1.42, 0.16, 1.24, 0.08), red, [-0.94, 2.16, 0]);
  for (const x of [-0.95, 0, 0.95]) for (const z of [-0.5, 0.5]) { m.add(rod(0.36, 0.14, 'z', 36), red, [x, 0.36, z]); m.add(rod(0.13, 0.2, 'z', 20), gold, [x, 0.36, z]); }
  m.add(rod(0.06, 1.95, 'x', 12), METAL, [0, 0.36, 0.62]);
  m.add(cut(outline([[1.5, 0.16], [2.0, 0.16], [1.5, 0.62]], 0.05), -0.42, 0.42, 0.06), red);
});
const plane = make('plane', (m) => {
  const [white, red, pane] = [mat('#ffffff', { rough: 0.3, coat: 0.7, glow: 0.14, glowColor: '#a8ceff' }), soft('#ff5f57'), mat('#8fd0ff', { rough: 0.1, coat: 1 })];
  m.add(turned([[0, -1.75], [0.16, -1.66], [0.34, -1.1], [0.5, -0.4], [0.54, 0.5], [0.46, 1.05], [0.26, 1.4], [0, 1.52]], 48).rotateZ(-Math.PI / 2), white);
  m.add(cut(outline([[-1.72, 0.1], [-1.06, 0.2], [-1.42, 1.12], [-1.86, 1.12]], 0.1), -0.07, 0.07, 0.05), red);
  for (const s of [-1, 1]) {
    m.add(cut(outline([[0.45, 0], [-0.35, 0], [-0.72, 1.75], [-0.28, 1.75]], 0.14), -0.06, 0.06, 0.05), red, [0, -0.12, 0], [(s * Math.PI) / 2, 0, 0]);
    m.add(cut(outline([[-1.2, 0], [-1.66, 0], [-1.86, 0.72], [-1.56, 0.72]], 0.08), -0.05, 0.05, 0.04), red, [0, 0.16, 0], [(s * Math.PI) / 2, 0, 0]);
    m.add(rod(0.17, 0.56, 'x', 26), mat('#ffc62e', { rough: 0.3, coat: 0.8 }), [0.1, -0.32, s * 0.78]);
    for (const x of [-0.75, -0.35, 0.05, 0.45]) m.add(ball(0.11, 18), pane, [x, 0.18, s * 0.46], [0, 0, 0], [1, 1.15, 0.55]);
  }
  m.add(ball(0.3, 28), pane, [1.06, 0.24, 0], [0, 0, -0.5], [0.9, 0.5, 0.95]);
});

export const menu = (): T.Group[] => [tower('tower-1', '#96bcff', 4), tower('tower-2', '#ffdc78', 3), train, plane, pot, garage, barn, easel, palette, brush, crayon('crayon-red', '#ff5a5f'), crayon('crayon-green', '#5cc93f'), crayon('crayon-orange', '#ff9a2e'), doodle, coloring, blob, scratch, stick, cupcake, pancakes, pizza('pizza', false), pizza('rainbow', true), sandwich, smoothie, road, firework('firework-1', RAINBOW), firework('firework-2', ['#ff8fc7', '#ffd84d']), sparkle, sun];
