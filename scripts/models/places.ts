/**
 * THE BIG PICTURES OF THE MENUS AND THE ART STUDIO (scripts/pictures/places.glb: only used to take
 * finished pictures with `npm run make-pictures`, never shipped with the game): the hills of the home
 * screen, the sleepy night of the break screen, Bear's studio, the meadow, the town at night, what
 * hides under the scratch pictures, the sheet of paper and the golden frame.
 */
import * as T from 'three';
import { outdoors } from './construction.ts';
import { chance, tuft } from './farm.ts';
import { FLAGS, WHITE, window3d, WOOD, WOOD_DARK } from './kitchen.ts';
import { place, star } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, rod, sheet, turned } from './tools.ts';
import { clouds, hills, sky } from './winter.ts';

const GRASS = mat('#86cf55', { rough: 0.95 });

/** Soft grassy ground from the back to the front, with gentle dips. */
function lawn(m: Model, look: T.Material, high = 0.12): void {
  const g = new T.PlaneGeometry(60, 34, 120, 80);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, 13.6);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, high * (Math.sin(p.getX(i) * 0.6 + 1) * Math.sin(p.getZ(i) * 0.8 + 2) + 0.4 * Math.sin(p.getX(i) * 1.5 - p.getZ(i))));
  g.computeVertexNormals();
  m.add(g, look);
}
function tree(m: Model, at: N3, size: number, look = ['#66c24a', '#7ad15b'], trunk = '#a8713f'): void {
  const p = (x: number, y: number, z = 0): N3 => [at[0] + x * size, at[1] + y * size, at[2] + z * size];
  m.add(turned([[0.26, 0], [0.19, 0.15], [0.15, 0.6], [0.17, 1.3], [0, 1.4]], 20), mat(trunk, { rough: 0.8 }), at, [0, 0, 0], size);
  const puffs: Array<[number, number, number, number]> = [[0, 1.75, 0, 0.8], [-0.5, 1.5, 0.1, 0.52], [0.52, 1.55, 0.05, 0.55], [0.08, 2.3, -0.05, 0.6], [-0.35, 2.05, 0.15, 0.5], [0.42, 2.05, 0.1, 0.48]];
  puffs.forEach(([x, y, z, r], i) => m.add(ball(r * size, 24), mat(look[i % 2], { rough: 0.75 }), p(x, y, z)));
}
function flower(m: Model, at: N3, color: string, size = 1): void {
  const petal = mat(color, { rough: 0.5, coat: 0.2, glow: 0.08 });
  const [x, y, z] = at;
  m.add(rod(0.03 * size, 0.3 * size, 'y', 8), mat('#4fa540', { rough: 0.7 }), [x, y + 0.12 * size, z]);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; m.add(ball(0.085 * size, 14), petal, [x + Math.cos(a) * 0.115 * size, y + 0.3 * size + Math.sin(a) * 0.1 * size, z + 0.02], [0, 0, 0], [1, 1, 0.5]); }
  m.add(ball(0.07 * size, 14), mat('#ffd23f', { rough: 0.4, coat: 0.4 }), [x, y + 0.3 * size, z + 0.06], [0, 0, 0], [1, 1, 0.6]);
}
const PETALS = ['#ff8fc0', '#ffffff', '#c79bff', '#ff9a6b', '#8fd0ff'];

// --- the home screen ----------------------------------------------------------------------------------------

function home(): T.Group {
  const r = place('bg.home', 880);
  const { m, floor } = r;
  outdoors(m);
  lawn(m, GRASS);
  // A sandy path that winds toward us.
  const line: P2[] = [[1175, 905], [1120, 940], [1060, 985], [930, 1070], [860, 1180], [890, 1330], [960, 1480]];
  const mid = line.map(([x, y]) => floor(x, y));
  const c = new T.CatmullRomCurve3(mid.map((p) => new T.Vector3(...p)));
  const [a, b]: [P2[], P2[]] = [[], []];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const [p, t] = [c.getPoint(u), c.getTangent(u).setY(0).normalize()];
    const w = 0.3 + 0.4 * u; // (narrow far away)
    a.push([p.x - t.z * w, -(p.z + t.x * w)]);
    b.push([p.x + t.z * w, -(p.z - t.x * w)]);
  }
  const way = new T.Shape([...a, ...b.reverse()].map((q) => new T.Vector2(...q)));
  m.add(cut(way, 0, 0.12, 0.07, 3, 3), mat('#f2d6a0', { rough: 0.95 }), [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
  for (const [x, y, k] of [[190, 905, 1.25], [330, 890, 0.95], [1700, 895, 1.05], [1850, 915, 1.35]]) { const q = floor(x, y); tree(m, [q[0], 0, q[2]], k); }
  // Flowers and grass, always in the same "random" spots, away from the path.
  const rnd = chance(11);
  for (let i = 0; i < 46; i++) {
    const [x, y] = [40 + rnd() * 1920, 960 + rnd() * 420];
    if (Math.abs(x - 940) < 210 + (y - 960) * 0.1) continue;
    if (i % 2) flower(m, floor(x, y), PETALS[i % PETALS.length], 1 + rnd() * 0.35);
    else tuft(m, floor(x, y), 1.1);
  }
  return m.done();
}

// --- the break screen ---------------------------------------------------------------------------------------

function night(): T.Group {
  const r = place('bg.night', 1000);
  const { m, far, floor } = r;
  sky(m, '#1a2658', '#6a5a9e');
  const moon = far(1480, 360, -10);
  m.add(ball(1.35, 48), mat('#ffe9a8', { rough: 0.8, glow: 0.45, glowColor: '#ffe08a' }), moon);
  for (const [x, y, k] of [[-0.45, 0.35, 0.26], [0.4, -0.3, 0.19], [-0.1, -0.65, 0.14], [0.5, 0.5, 0.12]]) m.add(ball(k, 20), mat('#e8c878', { rough: 0.9, glow: 0.3 }), [moon[0] + x, moon[1] + y, moon[2] + Math.sqrt(1.82 - x * x - y * y) - 0.03], [0, 0, 0], [1, 1, 0.3]);
  clouds(m, far, [[430, 420, 0.75], [900, 260, 0.55]], '#7d78b8', '#5a58a0');
  hills(m, [[6, 0.9, 9], [-9, 0.7, 9], [0, 0.35, 11]], ['#35527a', '#3c5c80'].map((c) => mat(c, { rough: 0.95, name: `no-shadow-${c}` })));
  lawn(m, mat('#3f7a62', { rough: 0.95 }), 0.16);
  for (const [x, y, k] of [[240, 1020, 1.2], [420, 1010, 0.9], [1760, 1020, 1.25]]) { const q = floor(x, y); tree(m, [q[0], 0, q[2]], k, ['#356b58', '#3f7a62'], '#5a4a52'); }
  const rnd = chance(5);
  for (let i = 0; i < 14; i++) flower(m, floor(60 + rnd() * 1880, 1130 + rnd() * 230), ['#a79be0', '#8fa8e0', '#d6a8d8'][i % 3], 1.1);
  return m.done();
}

// --- the studio ---------------------------------------------------------------------------------------------

function studio(): T.Group {
  const r = place('studio.bg-studio', 1130);
  const { m, wall, floor, far } = r;
  const top = wall(1000, 0)[1] + 1;
  m.add(sheet(44, top), mat('#fff0d6', { rough: 0.9, glow: 0.2 }), [0, top / 2, 0]);
  for (let i = -14; i <= 14; i++) m.add(box(0.42, top, 0.04, 0.02), mat('#ffdcb4', { rough: 0.85, glow: 0.18 }), [i * 1.62, top / 2, 0.0]);
  // The skirting board and the wooden floor.
  m.add(box(44, 0.5, 0.18, 0.07, 3), WHITE, [0, 0.25, 0.08]);
  const planks = ['#dfa467', '#d6995b', '#e6ad72'].map((c) => mat(c, { rough: 0.6, coat: 0.25 }));
  for (let i = -16; i <= 16; i++) m.add(box(1.36, 0.2, 14, 0.04, 2), planks[(i + 33) % 3], [i * 1.4, -0.1, 7.1]);
  // Flags on a string.
  const spot = (x: number): N3 => wall(x, 138 + Math.sin((x / 2000) * Math.PI) * 48, 0.5);
  m.add(pipe(Array.from({ length: 24 }, (_, i) => spot(-250 + i * 109)), 0.03, 140), WOOD_DARK);
  const flag = outline([[-0.36, 0], [0.36, 0], [0, -0.72]], 0.05);
  for (let i = 0; i < 20; i++) m.add(cut(flag, -0.03, 0.03, 0.025, 3, 2), mat(FLAGS[i % FLAGS.length], { rough: 0.55, coat: 0.2 }), spot(-40 + i * 110), [0.1, 0, Math.sin(i) * 0.1]);
  window3d(r, 240, 310, 480, 580, '#ffe066', '#ff9fb8');
  // The easel (the paper is a picture of its own: the child draws on it).
  const z = floor(970, 1300)[2];
  const q = (x: number, y: number): N3 => far(x, y, z);
  for (const s of [-1, 1]) {
    const [hi, lo] = [q(970 + s * 330, 270), q(970 + s * 470, 1290)];
    m.add(rod(0.17, Math.hypot(hi[0] - lo[0], hi[1] - lo[1]), 'y', 20), WOOD, [(hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, z - 0.1], [0, 0, -Math.atan2(hi[0] - lo[0], hi[1] - lo[1])]);
  }
  const ledge = q(970, 1096);
  m.add(box(9.4, 0.36, 0.7, 0.12, 4), WOOD, [ledge[0], ledge[1], z + 0.35]);
  m.add(box(9.4, 0.14, 0.12, 0.05, 3), WOOD_DARK, [ledge[0], ledge[1] + 0.2, z + 0.66]);
  // Puddles of paint, and a jar of brushes.
  for (const [x, y, c, k] of [[330, 1262, '#4fb3ff', 1], [470, 1338, '#7bd148', 0.7], [1640, 1285, '#ff8fcb', 1.05], [1775, 1200, '#ffd23f', 0.75]] as const) {
    const p = floor(x, y);
    const s = new T.Shape(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const w = 0.62 * k * (1 + 0.13 * Math.sin(a * 7 + x)); return new T.Vector2(Math.cos(a) * w, Math.sin(a) * w); }));
    m.add(cut(s, 0, 0.05, 0.05, 3, 4), mat(c, { rough: 0.14, coat: 1 }), [p[0], 0.02, p[2]], [-Math.PI / 2, 0, 0]);
  }
  return m.done();
}

// --- magic drawings: a meadow, and a town at night ------------------------------------------------------------

function meadow(): T.Group {
  const r = place('magic.bg-meadow', 815);
  const { m, floor } = r;
  outdoors(m);
  lawn(m, mat('#93d763', { rough: 0.95 }), 0.08);
  for (const [x, y, k] of [[130, 835, 1.15], [300, 822, 0.8], [1870, 835, 1.1]]) { const q = floor(x, y); tree(m, [q[0], 0, q[2]], k); }
  const rnd = chance(23);
  for (let i = 0; i < 26; i++) tuft(m, floor(40 + rnd() * 1920, 900 + rnd() * 480), 1);
  return m.done();
}

function town(): T.Group {
  const r = place('magic.bg-night', 1025);
  const { m, far, wall } = r;
  sky(m, '#141a40', '#4a4c92');
  const rnd = chance(9);
  const gold = mat('#fff0b8', { flat: true, name: 'no-shadow-star' });
  const shape = cut(outline(star(0.13, 0.04, 4), 0.004), -0.01, 0.01, 0.008, 2, 1);
  for (let i = 0; i < 34; i++) m.add(shape, gold, far(30 + rnd() * 1940, 50 + rnd() * 640, -12), [0, 0, 0], 0.5 + rnd() * 0.8);
  // The moon: a sickle.
  const s = new T.Shape();
  // (Two circles; they cross where x = 0.33.)
  const [x, y] = [0.33, Math.sqrt(0.64 - 0.33 ** 2)];
  const [a, b] = [Math.atan2(y, x), Math.atan2(y, x - 0.42)];
  s.absarc(0, 0, 0.8, a, Math.PI * 2 - a, false);
  s.absarc(0.42, 0, Math.hypot(x - 0.42, y), Math.PI * 2 - b, b, true);
  m.add(cut(s, -0.1, 0.1, 0.06, 40, 5), mat('#ffe9a0', { rough: 0.6, glow: 0.5, glowColor: '#ffdf80' }), far(1600, 190, -9), [0, 0, 0.45]);
  hills(m, [[8, 0.8, 10], [-8, 0.6, 10]], [mat('#2c3568', { rough: 0.95, name: 'no-shadow-dark' })]);
  lawn(m, mat('#34476e', { rough: 0.95 }), 0.1);
  const pane = mat('#ffd96b', { rough: 0.4, glow: 0.75, glowColor: '#ffc94a' });
  const walls = ['#4d4a8a', '#57508f', '#454a86'].map((c) => mat(c, { rough: 0.8 }));
  const roofs = ['#6a4f8c', '#5a4a8c', '#74508a'].map((c) => mat(c, { rough: 0.7 }));
  const tall = wall(1000, 925)[1];
  [[255, 1.5, 1.7], [480, 1.2, 2.2], [735, 1.7, 1.5], [1330, 1.4, 2.0], [1570, 1.8, 1.6], [1785, 1.3, 2.3]].forEach(([x, w, h], i) => {
    const X = wall(x, 1025, -0.9)[0];
    const H = h * tall;
    m.add(box(w, H, 1.3, 0.05), walls[i % 3], [X, H / 2, -0.9]);
    m.add(cut(outline([[-w / 2 - 0.14, 0], [w / 2 + 0.14, 0], [0, 0.72 * tall]], 0.05), -1.65, -0.12, 0.05), roofs[i % 3], [X, H - 0.02, 0]);
    m.add(box(0.46, 0.46, 0.08, 0.05, 3), pane, [X, H * 0.68, -0.24]);
    m.add(box(0.36, 0.62, 0.08, 0.05, 3), mat('#2f2c5c', { rough: 0.7 }), [X, 0.31, -0.24]);
  });
  return m.done();
}

// --- under the scratch pictures (1000 x 720) ------------------------------------------------------------------

/** A flat stage: px of the old drawing to 3D. */
const px = (x: number, y: number, z = 0): N3 => [(x - 500) / 100, (360 - y) / 100, z];
const scene = (key: string, sky: [string, string], fill: (m: Model) => void): T.Group => {
  const m = new Model(`scratch.${key}`, { photo: { yaw: 0, pitch: 0, margin: 0, distance: 40, at: [0, 0] } });
  m.add(fading(11, 8, ...sky), mat('#ffffff', { flat: true, fade: true, name: 'no-shadow-sky' }), [0, 0, -1.6]);
  fill(m);
  return m.done();
};
/** A soft band of ground along the bottom: its top edge in px, left to right. */
function band(m: Model, tops: number[], look: T.Material, z: number): void {
  const edge = new T.SplineCurve(tops.map((y, i) => new T.Vector2(-5.4 + (i / (tops.length - 1)) * 10.8, (360 - y) / 100)));
  m.add(cut(new T.Shape([new T.Vector2(-5.4, -4), ...edge.getPoints(50), new T.Vector2(5.4, -4)].reverse()), z - 0.3, z, 0.16, 4, 6), look);
}

const space = scene('bg-space', ['#1b1f4e', '#4d3b88'], (m) => {
  const rnd = chance(17);
  const gold = mat('#fff0b8', { flat: true, name: 'no-shadow-star' });
  const s = cut(outline(star(0.13, 0.04, 4), 0.004), -0.01, 0.01, 0.008, 2, 1);
  for (let i = 0; i < 26; i++) m.add(s, gold, px(20 + rnd() * 960, 20 + rnd() * 600, -1.4), [0, 0, 0], 0.5 + rnd() * 0.8);
  m.add(ball(0.95, 48), mat('#ff9a6b', { rough: 0.6, coat: 0.2 }), px(160, 590, -0.9));
  for (const [x, y, k] of [[-0.3, 0.25, 0.24], [0.35, -0.2, 0.17], [0.15, 0.5, 0.12]]) m.add(ball(k, 20), mat('#e57a50', { rough: 0.8 }), [px(160, 590)[0] + x, px(160, 590)[1] + y, -0.9 + Math.sqrt(0.9 - x * x - y * y) - 0.03], [0, 0, 0], [1, 1, 0.3]);
  const moon = mat('#a9b1d6', { rough: 0.9 });
  band(m, [690, 668, 655, 668, 690], moon, -0.1);
  for (const [x, k] of [[330, 0.2], [560, 0.28], [780, 0.18]]) m.add(ball(k, 24), mat('#8d96c0', { rough: 0.95 }), px(x, 698, 0), [0, 0, 0], [1.4, 0.5, 0.4]);
});
const sea = scene('bg-sea', ['#8adcff', '#2f8fd6'], (m) => {
  for (const x of [160, 480, 790]) m.add(cut(outline([[-0.7, 0], [0.7, 0], [-0.1, -5.4]], 0.02), 0, 0.01, 0.002, 2, 1), mat('#ffffff', { flat: true, alpha: 0.13, name: 'no-shadow-ray' }), px(x, -10, -1.5));
  const bubble = mat('#e8f8ff', { rough: 0.08, coat: 1, alpha: 0.6, name: 'no-shadow-bubble' });
  for (const [x, y, r] of [[200, 160, 0.14], [222, 118, 0.09], [760, 200, 0.16], [782, 148, 0.1], [520, 90, 0.12], [390, 330, 0.09]]) m.add(ball(r, 20), bubble, px(x, y, -0.8));
  const weed = ['#3fb36b', '#56c47c'].map((c) => mat(c, { rough: 0.5, coat: 0.3 }));
  [[70, 1.7], [110, 2.2], [175, 1.4], [860, 1.6], [905, 2.3], [955, 1.5]].forEach(([x, h], i) => { const [X, Y] = px(x, 700); m.add(pipe([0, 0.25, 0.5, 0.75, 1].map((t) => [X + Math.sin(t * 5 + i) * 0.16 * t, Y + h * t, -0.5] as N3), 0.085, 40), weed[i % 2]); m.add(ball(0.085, 14), weed[i % 2], [X + Math.sin(5 + i) * 0.16, Y + h, -0.5]); });
  band(m, [640, 618, 628, 612, 632, 640], mat('#ffe0a0', { rough: 0.95 }), 0);
  for (const [x, y, c] of [[300, 690, '#ff9fb0'], [620, 680, '#ffffff']] as const) m.add(cut(outline(star(0.2, 0.1, 5), 0.03), 0, 0.06, 0.05, 4, 4), mat(c, { rough: 0.6 }), px(x, y, 0.16), [0, 0, 0.3]);
});
const air = scene('bg-sky', ['#86d2ff', '#fff1d6'], (m) => {
  const white = mat('#ffffff', { rough: 0.95, glow: 0.4, glowColor: '#bfe0ff', name: 'no-shadow-cloud' });
  for (const [x, y, s] of [[140, 145, 1], [715, 235, 0.9], [420, 70, 0.6]]) for (const [dx, dy, r] of [[-0.62, 0, 0.3], [-0.2, 0.2, 0.42], [0.28, 0.12, 0.36], [0.65, -0.03, 0.25], [0, -0.05, 0.34]]) { const p = px(x, y, -1.1); m.add(ball(r * s, 24), white, [p[0] + dx * s, p[1] + dy * s, p[2]], [0, 0, 0], [1, 0.85, 0.7]); }
  band(m, [580, 530, 545, 510, 530, 560], mat('#a2dc78', { rough: 0.95 }), -0.5);
  band(m, [650, 625, 640, 632, 645], mat('#7ecb52', { rough: 0.95 }), 0);
  [[90, 690], [250, 665], [640, 690], [820, 672], [930, 700]].forEach(([x, y], i) => flower(m, px(x, y + 20, 0.25), PETALS[i % PETALS.length], 1.1));
});

// --- paper and frame (with some room around them for their shadow) -----------------------------------------------

const paper = (() => {
  const m = new Model('studio.paper', { photo: { yaw: 0, pitch: 0, margin: 0, distance: 60, at: [0, 0] } });
  m.add(box(10, 7.2, 0.1, 0.05, 3), mat('#ffffff', { rough: 0.85, glow: 0.24, glowColor: '#a8ceff' }));
  return m.done();
})();
const frame = (() => {
  const m = new Model('studio.frame', { photo: { yaw: 0, pitch: 0, margin: 0, distance: 60, at: [0, 0] } });
  const gold = mat('#ffc62e', { rough: 0.24, coat: 1, metal: 0.15 });
  const deep = mat('#eda51e', { rough: 0.3, coat: 0.8 });
  const [w, h] = [5.12, 3.72];
  for (const s of [-1, 1]) {
    m.add(rod(0.27, h * 2, 'y', 32), gold, [s * w, 0, 0]).add(rod(0.27, w * 2, 'x', 32), gold, [0, s * h, 0]);
    m.add(rod(0.075, h * 2 - 0.5, 'y', 16), deep, [s * (w - 0.27), 0, 0.1]).add(rod(0.075, w * 2 - 0.5, 'x', 16), deep, [0, s * (h - 0.27), 0.1]);
    for (const t of [-1, 1]) {
      m.add(ball(0.42, 32), gold, [s * w, t * h, 0.06]);
      m.add(cut(outline(star(0.26, 0.13, 5), 0.03), 0, 0.08, 0.05, 4, 4), mat('#fff0a8', { rough: 0.3, coat: 0.8 }), [s * w, t * h, 0.42]);
    }
    for (let i = -4; i <= 4; i++) m.add(ball(0.1, 16), deep, [i * 1.05, s * h, 0.24]);
    for (let i = -2; i <= 2; i++) m.add(ball(0.1, 16), deep, [s * w, i * 1.15, 0.24]);
  }
  return m.done();
})();

export const places = (): T.Group[] => [home(), night(), studio(), meadow(), town(), space, sea, air, paper, frame];
