/**
 * THE TRAIN YARD GAME's 3D models. LIVE (they roll, turn, carry riders): the engine in two parts
 * (its cab's inside, everything else), the wheel, a train car in two parts (Bear and the animals sit
 * between them), the box of apples. PHOTOS: rails, bridge, river, tunnel, bush, the three places.
 * Vehicles are built around (0, 0) = the top of the near rail under their middle, 1 unit = 100 px, and
 * sit where the flat drawings have them (scripts/make-train-art.py). The passengers are the farm's.
 */
import * as T from 'three';
import { houses, sky } from './city.ts';
import { soft, standing } from './construction.ts';
import { CHROME, DARK, GLASS, PAINT, STEEL } from './look.ts';
import { patch, photosOf, place } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('train');
const BLUE = mat('#3f96f2', { rough: 0.35, coat: 0.6 });
const BLUE_DEEP = mat('#2f6fc4', { rough: 0.5, coat: 0.3 });
const RED = mat('#ff5a4d', { rough: 0.35, coat: 0.6 });
const GOLD = mat('#ffc62e', { rough: 0.25, coat: 1, metal: 0.15 });
const CREAM = mat('#fff0d2', { rough: 0.5, coat: 0.3 });
const WOOD = mat('#c08a56', { rough: 0.8 });
const WOOD_DARK = mat('#9a6a3e', { rough: 0.85 });
const LEAF = mat('#5fb844', { rough: 0.75 });
const LEAF_LIGHT = mat('#74c955', { rough: 0.75 });
const STONE = mat('#c9beb2', { rough: 0.85 });
const STONE_DARK = mat('#a99c8f', { rough: 0.85 });
const GRASS = mat('#7cc956', { rough: 0.95 });
const SAND = mat('#dcc48e', { rough: 0.95 });
const GRAVEL = mat('#c9b18b', { rough: 0.95 });
const WATER = mat('#4fb4f5', { rough: 0.12, coat: 1 });

/** Half as wide as the train. */
const W = 0.68;

/** A spoked wheel (r = 0.5) on this side, and its twin on the far side. */
function wheel(): T.Group {
  // (There are ten on the train: few materials, and the far one, hardly seen, is only a disk.)
  const m = new Model('train.wheel');
  m.add(ring(0.41, 0.075, 28, 8), RED, [0, 0, 0.6], [0, 0, 0], [1, 1, 1.1]);
  m.add(rod(0.5, 0.06, 'z', 30), CREAM, [0, 0, 0.52]); // (the rim that keeps it on the rail)
  m.add(rod(0.36, 0.06, 'z', 24), CREAM, [0, 0, 0.58]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; m.add(box(0.36, 0.085, 0.08, 0.02, 1), RED, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.62], [0, 0, a]); }
  m.add(rod(0.12, 0.16, 'z', 16), GOLD, [0, 0, 0.64]);
  const far = new Model('far', { whole: true });
  far.add(rod(0.48, 0.14, 'z', 26), RED, [0, 0, -0.58]);
  const g = m.done();
  g.add(far.done());
  return g;
}

function engine(): T.Group[] {
  const mid: N3 = [0, 1.55, 0]; // (the picture's middle)
  // The cab's inside: far wall, front wall, seat, a lever.
  const back = new Model('train.engine-back', {}, mid);
  const side = (hole = true) => {
    const s = outline([[-2.02, 0.7], [-2.02, 2.56], [-0.54, 2.56], [-0.54, 0.7]], 0.06);
    if (hole) s.holes.push(outline([[-1.84, 1.36], [-1.84, 2.4], [-0.72, 2.4], [-0.72, 1.36]], 0.1));
    return s;
  };
  back.add(cut(side(), -W, -W + 0.08, 0.02), BLUE_DEEP);
  back.add(box(0.08, 0.9, W * 1.9, 0.03), BLUE_DEEP, [-0.6, 1.1, 0]);
  back.add(box(1.4, 0.1, W * 1.9, 0.03), WOOD, [-1.28, 0.74, 0]);
  back.add(box(0.7, 0.3, 0.8, 0.08), WOOD_DARK, [-1.45, 0.95, 0]);
  back.add(rod(0.035, 0.6, 'y', 10), CHROME, [-0.78, 1.5, -0.3], [0, 0, -0.25]);
  back.add(ball(0.08, 14), RED, [-0.7, 1.82, -0.3]);

  const m = new Model('train.engine', {}, mid);
  m.add(box(3.8, 0.24, 1.16, 0.06), DARK, [-0.1, 0.62, 0]);
  m.add(box(3.86, 0.09, 1.34, 0.04), RED, [-0.1, 0.75, 0]);
  // The boiler: bands of gold, a grey front with a lamp, a small smoke box ring.
  const Y = 1.38;
  m.add(rod(0.6, 2.2, 'x', 44), BLUE, [0.54, Y, 0]);
  for (const x of [-0.34, 0.42, 1.18]) m.add(rod(0.625, 0.11, 'x', 44), GOLD, [x, Y, 0]);
  m.add(rod(0.63, 0.22, 'x', 44), STEEL, [1.72, Y, 0]);
  m.add(rod(0.46, 0.1, 'x', 40), CHROME, [1.86, Y, 0]);
  m.add(ball(0.08, 14), GOLD, [1.93, Y, 0]);
  m.add(rod(0.19, 0.26, 'x', 26), GOLD, [1.8, Y + 0.68, 0]);
  m.add(ball(0.155, 22), mat('#fff3b0', { rough: 0.15, coat: 1, glow: 0.4 }), [1.92, Y + 0.68, 0], [0, 0, 0], [0.5, 1, 1]);
  // The funnel, the gold dome, the whistle.
  m.add(turned([[0, 1.85], [0.2, 1.85], [0.17, 2.05], [0.18, 2.35], [0.33, 2.68], [0.36, 2.72], [0.36, 2.82], [0.29, 2.84], [0.26, 2.7], [0, 2.6]], 34), RED, [1.23, 0, 0]);
  m.add(ring(0.31, 0.05, 34, 10), GOLD, [1.23, 2.8, 0], [Math.PI / 2, 0, 0]);
  m.add(turned([[0.36, 1.86], [0.31, 1.96], [0.29, 2.1], [0.2, 2.24], [0, 2.29]], 32), GOLD, [0.38, 0, 0]);
  m.add(rod(0.05, 0.42, 'y', 12), CHROME, [-0.2, 2.1, 0]);
  m.add(ball(0.09, 14), GOLD, [-0.2, 2.34, 0]);
  // The cab: near side with a window, back, corner posts, a round-edged roof.
  m.add(cut(side(), W - 0.08, W, 0.03), BLUE);
  m.add(cut((() => { const s = outline([[-1.9, 1.3], [-1.9, 2.46], [-0.66, 2.46], [-0.66, 1.3]], 0.12); s.holes.push(outline([[-1.82, 1.38], [-1.82, 2.38], [-0.74, 2.38], [-0.74, 1.38]], 0.1)); return s; })(), W - 0.02, W + 0.04, 0.02), GOLD);
  m.add(box(1.1, 1.0, 0.02, 0.005, 1), GLASS, [-1.28, 1.88, W - 0.03]);
  m.add(box(1.0, 0.08, 0.05, 0.02), GOLD, [-1.28, 1.08, W + 0.01]);
  m.add(box(0.08, 0.86, W * 1.9, 0.03), BLUE, [-1.98, 1.12, 0]);
  m.add(box(0.08, 0.3, W * 1.9, 0.03), BLUE, [-0.58, 2.42, 0]);
  m.add(box(1.86, 0.16, W * 2 + 0.36, 0.08, 4), RED, [-1.28, 2.62, 0]);
  m.add(box(1.4, 0.12, W * 1.5, 0.06, 3), RED, [-1.28, 2.74, 0]);
  // The cow catcher in front, buffers, the hook behind.
  for (let i = 0; i < 6; i++) { const z = -0.5 + i * 0.2; m.add(rod(0.055, 0.72, 'y', 10), RED, [2.0 + 0.02 * i * 0, 0.38, z], [0, 0, 0.75]); }
  m.add(box(0.1, 0.1, 1.24, 0.04), RED, [2.2, 0.14, 0]);
  m.add(box(0.14, 0.34, 1.24, 0.05), RED, [1.82, 0.58, 0]);
  m.add(rod(0.07, 0.3, 'x', 12), STEEL, [-2.12, 0.56, 0]);
  m.add(ball(0.1, 14), STEEL, [-2.26, 0.56, 0]);
  return [back.done(), m.done()];
}

function car(): T.Group[] {
  const mid: N3 = [0, 0.9, 0];
  const back = new Model('train.car-back', {}, mid);
  back.add(box(2.8, 0.1, W * 1.9, 0.03), WOOD, [0, 0.7, 0]);
  back.add(box(2.8, 0.78, 0.09, 0.04), WOOD, [0, 1.06, -W + 0.05]);
  const m = new Model('train.car', {}, mid);
  m.add(box(2.7, 0.2, 1.1, 0.06), DARK, [0, 0.54, 0]);
  m.add(box(2.9, 0.86, 0.12, 0.06), PAINT, [0, 1.03, W - 0.06]);
  m.add(box(2.9, 0.86, 0.06, 0.03), PAINT, [0, 1.03, -W - 0.02]);
  for (const s of [-1, 1]) m.add(box(0.12, 0.86, W * 2, 0.05), PAINT, [s * 1.4, 1.03, 0]);
  // A cream rail all round the top, boards on the side, a big round dot.
  for (const z of [W - 0.05, -W + 0.02]) m.add(box(3.08, 0.17, 0.24, 0.07, 3), CREAM, [0, 1.47, z]);
  for (const s of [-1, 1]) m.add(box(0.24, 0.17, W * 2 + 0.16, 0.07, 3), CREAM, [s * 1.42, 1.47, 0]);
  for (const x of [-1.02, 1.02]) m.add(box(0.1, 0.72, 0.05, 0.02), CREAM, [x, 1.0, W + 0.02]);
  m.add(rod(0.27, 0.06, 'z', 34), CREAM, [0, 1.02, W + 0.01]);
  m.add(rod(0.17, 0.08, 'z', 30), PAINT, [0, 1.02, W + 0.02]);
  // The hook that reaches to whatever is in front.
  m.add(rod(0.07, 0.42, 'x', 12), STEEL, [1.6, 0.56, 0]);
  m.add(ring(0.1, 0.04, 18, 8), STEEL, [1.84, 0.56, 0], [Math.PI / 2, 0, 0]);
  return [back.done(), m.done()];
}

function apples(): T.Group {
  const m = new Model('train.apples', {}, [0, 0.78, 0]);
  const fruit = (color: string, at: N3, turn: number) => {
    m.add(turned([[0, -0.4], [0.12, -0.47], [0.26, -0.44], [0.4, -0.26], [0.49, 0.04], [0.45, 0.27], [0.29, 0.38], [0.12, 0.33], [0, 0.24]], 26), mat(color, { rough: 0.22, coat: 1 }), at, [0.15, 0, turn], 0.56);
    m.add(rod(0.025, 0.18, 'y', 8), WOOD_DARK, [at[0] - turn * 0.2, at[1] + 0.24, at[2]], [0, 0, turn]);
    m.add(ball(0.1, 10), LEAF, [at[0] + 0.09 - turn * 0.2, at[1] + 0.27, at[2]], [0, 0, 0.5], [1, 0.3, 0.5]);
  };
  for (const [x, y, z, t] of [[-0.42, 0.96, 0.22, 0.2], [0.02, 1.0, 0.28, -0.1], [0.44, 0.96, 0.2, -0.25], [-0.24, 1.02, -0.2, 0.1], [0.26, 1.02, -0.2, -0.1], [0, 1.28, 0.02, 0.15]]) fruit(x === 0.02 ? '#7fcf45' : '#f0443c', [x, y, z], t);
  m.add(box(1.3, 0.1, 0.96, 0.03), WOOD_DARK, [0, 0.1, 0]);
  for (const y of [0.16, 0.44, 0.72]) {
    for (const z of [-0.48, 0.48]) m.add(box(1.4, 0.23, 0.08, 0.03), WOOD, [0, y, z]);
    for (const x of [-0.66, 0.66]) m.add(box(0.08, 0.23, 0.96, 0.03), WOOD, [x, y, 0]);
  }
  for (const x of [-0.6, 0.6]) m.add(box(0.13, 0.86, 0.1, 0.03), WOOD_DARK, [x, 0.44, 0.52]);
  return m.done();
}

/** One piece of railway (240 repeats). Near rail at z = 0, just under the wheels. */
function track(): T.Group {
  const m = photo('track', { yaw: 0, pitch: 0.245, margin: 0, distance: 60, at: [0, -0.17], sharp: 1.5 });
  for (let i = -3; i <= 3; i++) m.add(box(0.36, 0.12, 1.9, 0.04), WOOD_DARK, [i * 0.8 + 0.1, -0.18, -0.6]);
  for (const z of [-0.08, -1.24]) {
    m.add(box(6, 0.05, 0.16, 0.02, 1), CHROME, [0, -0.025, z]);
    m.add(box(6, 0.09, 0.07, 0.02, 1), STEEL, [0, -0.09, z]);
    m.add(box(6, 0.03, 0.2, 0.01, 1), STEEL, [0, -0.13, z]);
  }
  return m.done();
}

function bush(): T.Group {
  const m = photo('bush', { ...standing(140, 0), margin: 30 });
  patch(m, 1.2, 0.6);
  for (const [x, y, z, r] of [[-0.62, 0.42, 0, 0.46], [0.64, 0.42, 0, 0.46], [0, 0.6, -0.05, 0.64], [-0.3, 0.36, 0.3, 0.4], [0.34, 0.36, 0.3, 0.4]]) m.add(ball(r, 26), r > 0.5 ? LEAF_LIGHT : LEAF, [x, y, z], [0, 0, 0], [1, 0.92, 0.9]);
  for (const [x, y, z, c] of [[-0.6, 0.72, 0.36, '#ff6b8f'], [-0.12, 0.92, 0.5, '#ffffff'], [0.36, 0.62, 0.64, '#ffd84d'], [0.74, 0.7, 0.34, '#ff6b8f']] as Array<[number, number, number, string]>) m.add(ball(0.09, 12), soft(c), [x, y, z]);
  return m.done();
}

/** The river crossing the meadow (its banks fade into the grass with soft tufts). */
function river(): T.Group {
  const { m, floor } = place('train.river', 14, 1500, 560);
  const flat = (pts: P2[], r: number, look: T.Material, high: number) => {
    const s = new T.Shape(pts.map(([x, y]) => { const p = floor(x, y); return new T.Vector2(p[0], -p[2]); }));
    void r;
    const g = new T.ShapeGeometry(s, 4);
    g.deleteAttribute('uv');
    m.add(g, look, [0, high, 0], [-Math.PI / 2, 0, 0]);
  };
  // Its edges, from far to near, a little wavy.
  const edge = (x: (y: number) => number): P2[] => Array.from({ length: 29 }, (_, i): P2 => { const y = 8 + i * 19.6; return [x(y), y]; });
  const left = (o: number) => edge((y) => 330 - 270 * (y / 560) ** 0.8 + 12 * Math.sin(y / 38) + o);
  const right = (o: number) => edge((y) => 1170 + 270 * (y / 560) ** 0.8 + 12 * Math.sin(y / 45 + 1) - o).reverse();
  flat([...left(0), ...right(0)], 0, SAND, 0.01);
  flat([...left(44), ...right(44)], 0, WATER, 0.03);
  const foam = mat('#d9f2ff', { rough: 0.3, glow: 0.2 });
  for (const [x, y, w] of [[430, 330, 0.8], [780, 420, 1.0], [1050, 330, 0.7], [330, 490, 0.9], [1010, 500, 1.0], [640, 245, 0.6], [870, 180, 0.5]]) {
    const p = floor(x, y);
    m.add(pipe([[p[0] - w / 2, 0.05, p[2]], [p[0] - w / 4, 0.05, p[2] - 0.12], [p[0], 0.05, p[2]], [p[0] + w / 4, 0.05, p[2] + 0.12], [p[0] + w / 2, 0.05, p[2]]], 0.035, 24), foam);
  }
  // Round stones and reeds on the banks, two yellow ducks far enough from the bridge.
  for (const [x, y, r] of [[92, 440, 0.3], [150, 500, 0.2], [1420, 470, 0.32], [1360, 400, 0.2], [240, 250, 0.18], [1270, 200, 0.18]]) { const p = floor(x, y); m.add(ball(r, 18), STONE, [p[0], r * 0.4, p[2]], [0, 0, 0], [1.3, 0.75, 1]); }
  for (const [x, y] of [[560, 440], [690, 480]]) {
    const p = floor(x, y);
    const y0 = 0.16;
    const duck = soft('#ffd23f');
    m.add(ball(0.26, 20), duck, [p[0], y0, p[2]], [0, 0, 0], [1.3, 0.8, 0.9]);
    m.add(ball(0.18, 18), duck, [p[0] + 0.24, y0 + 0.3, p[2]]);
    m.add(ball(0.08, 12), soft('#ff9a35'), [p[0] + 0.43, y0 + 0.27, p[2] + 0.03], [0, 0, 0], [1.2, 0.5, 0.9]);
    m.add(ball(0.03, 8), DARK, [p[0] + 0.3, y0 + 0.36, p[2] + 0.15]);
  }
  return m.done();
}

/** The near side of the bridge: red arches on a beam, on stone feet in the water. */
function bridge(): T.Group {
  const m = photo('bridge', { yaw: 0, pitch: 0.2, margin: 24, at: [0, 0], distance: 60 });
  const X = (px: number) => (px - 700) / 100;
  const Y = (py: number) => (125 - py) / 100;
  for (const px of [285, 700, 1115]) {
    m.add(box(0.72, 1.7, 0.7, 0.1), STONE, [X(px), Y(155), -0.35]);
    for (const [i, y] of [100, 142, 184].entries()) m.add(box(0.76, 0.05, 0.72, 0.02, 1), STONE_DARK, [X(px), Y(y + 6), -0.35 + i * 0]);
    m.add(box(0.9, 0.2, 0.86, 0.06), STONE, [X(px), Y(92), -0.35]);
  }
  m.add(box(13.9, 0.32, 0.26, 0.07), RED, [0, Y(70), 0]);
  for (let x = -6.6; x <= 6.6; x += 0.6) m.add(ball(0.05, 10), GOLD, [x, Y(70), 0.13]);
  for (const [a, b] of [[24, 458], [462, 938], [942, 1376]]) {
    const at = (t: number): N3 => [X(a + (b - a) * t), Y(62 - Math.sin(t * Math.PI) * 48), 0];
    m.add(pipe(Array.from({ length: 13 }, (_, i) => at(i / 12)), 0.085, 44), RED);
    for (let i = 1; i < 6; i++) { const p = at(i / 6); const low = Y(62); m.add(rod(0.045, p[1] - low, 'y', 10), RED, [p[0], (p[1] + low) / 2, 0]); }
  }
  return m.done();
}

const HOLES = [430, 850, 1270];
/** The hill the train goes through, with three round openings to see it by. */
function tunnel(): T.Group[] {
  const m = photo('tunnel', { yaw: 0, pitch: 0.12, margin: 30, distance: 60, at: [0, 0] });
  const at = (px: number, py: number): P2 => [(px - 850) / 100, (350 - py) / 100];
  const s = new T.Shape();
  s.moveTo(...at(30, 676));
  s.lineTo(...at(34, 430));
  s.bezierCurveTo(...at(60, 200), ...at(230, 130), ...at(420, 120));
  s.bezierCurveTo(...at(560, 20), ...at(800, 10), ...at(960, 60));
  s.bezierCurveTo(...at(1200, 40), ...at(1370, 80), ...at(1440, 180));
  s.bezierCurveTo(...at(1600, 230), ...at(1660, 380), ...at(1670, 676));
  s.closePath();
  const arch = (px: number, r: number, low: number): P2[] => [at(px - r, low), ...Array.from({ length: 13 }, (_, i): P2 => { const a = Math.PI - (i / 12) * Math.PI; const [x, y] = at(px, 446); return [x + (Math.cos(a) * r) / 100, y + (Math.sin(a) * r) / 100]; }), at(px + r, low)];
  for (const px of HOLES) s.holes.push(new T.Path(arch(px, 122, 566).map(([x, y]) => new T.Vector2(x, y))));
  m.add(cut(s, -1.2, 0, 0.42, 14, 5), GRASS);
  // Soft bumps and bushes along the top, flowers on its side.
  for (const [px, py, r, z] of [[190, 250, 0.7, -0.5], [420, 170, 0.85, -0.6], [660, 90, 0.9, -0.7], [930, 105, 0.95, -0.6], [1190, 110, 0.85, -0.7], [1420, 230, 0.8, -0.5], [1560, 350, 0.55, -0.4]]) { const [x, y] = at(px, py); m.add(ball(r, 30), GRASS, [x, y, z], [0, 0, 0], [1.5, 0.8, 0.9]); }
  for (const [px, py, r] of [[330, 135, 0.3], [390, 118, 0.38], [1080, 62, 0.36], [1140, 74, 0.28], [780, 38, 0.3]]) { const [x, y] = at(px, py); m.add(ball(r, 22), LEAF, [x, y, -0.4]); }
  let n = 0;
  for (const [px, py] of [[210, 360], [270, 250], [590, 230], [660, 330], [640, 590], [1060, 220], [1070, 380], [1060, 590], [1440, 330], [1500, 460], [860, 210], [200, 560]]) {
    const [x, y] = at(px, py);
    const petal = soft(['#ffffff', '#ffd84d', '#ff9fc6'][n++ % 3]);
    for (let k = 0; k < 5; k++) m.add(ball(0.075, 8), petal, [x + Math.cos(k * 1.257) * 0.1, y + Math.sin(k * 1.257) * 0.1, 0.05], [0, 0, 0], [1, 1, 0.6]);
    m.add(ball(0.065, 8), GOLD, [x, y, 0.09]);
  }
  // Stones around the openings, and the gates at both ends.
  for (const px of HOLES) {
    const pts = arch(px, 140, 566);
    pts.forEach(([x, y], i) => { const q = pts[Math.min(i + 1, pts.length - 1)]; const p = pts[Math.max(i - 1, 0)]; m.add(box(0.36, 0.4, 0.42, 0.09), i % 2 ? STONE : STONE_DARK, [x, i === 0 || i === pts.length - 1 ? y + 0.2 : y, 0.02], [0, 0, i === 0 || i === pts.length - 1 ? 0 : Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2]); });
    for (const d of [-1, 1]) m.add(box(0.36, 0.42, 0.42, 0.09), d > 0 ? STONE : STONE_DARK, [at(px + d * 140, 0)[0], at(0, 496)[1], 0.02]);
    m.add(box(3.1, 0.2, 0.5, 0.07), STONE, [at(px, 0)[0], at(0, 574)[1], 0.02]);
  }
  for (const px of [45, 1655]) for (let i = 0; i < 9; i++) m.add(box(0.78, 0.4, 0.8, 0.1), i % 2 ? STONE : STONE_DARK, [at(px, 0)[0], at(0, 660 - i * 42)[1], -0.3]);
  // The dark inside, behind the train.
  const dark = photo('tunnel-dark', { yaw: 0, pitch: 0, margin: 0, sharp: 0.5 });
  dark.add(sheet(12.6, 2.9), mat('#3a2e50', { flat: true }));
  return [m.done(), dark.done()];
}

// --- places --------------------------------------------------------------------------------------------
type Floor = (x: number, y: number, h?: number) => N3;
/** Grass, the bed of gravel under the rails, flowers and trees far behind. */
function meadow(m: Model, floor: Floor, trees: number[], flowers = true): void {
  m.add(sheet(60, 34), GRASS, [0, 0, 13.4], [-Math.PI / 2, 0, 0]);
  const [a, b] = [floor(1000, 914)[2], floor(1000, 986)[2]];
  m.add(box(60, 0.12, b - a, 0.05), GRAVEL, [0, 0, (a + b) / 2]);
  for (const px of trees) { const p = floor(px, 860); m.add(rod(0.11, 1.3, 'y', 14), WOOD_DARK, [p[0], 0.65, -0.7]); m.add(ball(0.68, 24), LEAF, [p[0], 1.7, -0.7]); m.add(ball(0.44, 22), LEAF_LIGHT, [p[0] + 0.22, 2.2, -0.6]); }
  if (!flowers) return;
  let n = 0;
  for (const [px, py] of [[120, 1120], [330, 1230], [560, 1090], [790, 1260], [1010, 1130], [1260, 1240], [1480, 1100], [1690, 1210], [1880, 1130]]) {
    const p = floor(px, py);
    const petal = soft(['#ffffff', '#ffd84d', '#ff9fc6'][n++ % 3]);
    for (let k = 0; k < 5; k++) m.add(ball(0.08, 8), petal, [p[0] + Math.cos(k * 1.257) * 0.1, 0.12, p[2] + Math.sin(k * 1.257) * 0.1], [0, 0, 0], [1, 0.6, 1]);
    m.add(ball(0.07, 8), GOLD, [p[0], 0.16, p[2]]);
  }
}

function ride(): T.Group {
  const { m, floor } = place('train.bg-ride', 850);
  sky(m, [[-4.6, 4.9, 1], [4, 5.4, 0.8]]);
  meadow(m, floor, [], false);
  return m.done();
}

/** The yard's paved ground in front, with a siding's bed for the cars that wait. */
function yard(): T.Group {
  const { m, wall, floor } = place('train.bg-yard', 860);
  sky(m, [[-7, 5.5, 0.9], [6.6, 5.6, 0.8]]);
  meadow(m, floor, [120, 1180, 1800], false);
  m.add(sheet(60, 20), mat('#d3c19e', { rough: 0.95 }), [0, 0.02, floor(1000, 994)[2] + 10], [-Math.PI / 2, 0, 0]);
  // The engine shed: two big round doors under a curved red roof.
  const brick = mat('#e8925c', { rough: 0.8 });
  const [l, r] = [wall(300, 520), wall(980, 520)];
  const mid = (l[0] + r[0]) / 2;
  const w = r[0] - l[0];
  const curve = Array.from({ length: 17 }, (_, i): P2 => { const t = i / 16; return [l[0] + w * t, l[1] + Math.sin(t * Math.PI) * 1.15]; });
  const front = new T.Shape([[l[0], 0], ...curve, [r[0], 0]].map(([x, y]) => new T.Vector2(x, y)));
  m.add(cut(front, -2, 0, 0.05), brick);
  m.add(pipe(curve.map(([x, y]): N3 => [x + (x - mid) * 0.05, y + 0.08, 0.05]), 0.2, 40), RED);
  for (const px of [475, 805]) {
    const [x, y] = wall(px, 700);
    const arch = (d: number): T.Shape => new T.Shape([[x - 1.22 - d, 0], ...Array.from({ length: 13 }, (_, i): P2 => { const a = Math.PI - (i / 12) * Math.PI; return [x + Math.cos(a) * (1.22 + d), y + Math.sin(a) * (1.0 + d)]; }), [x + 1.22 + d, 0]].map(([p, q]) => new T.Vector2(p, q)));
    m.add(cut(arch(0.16), -0.1, 0.1, 0.04), CREAM);
    m.add(cut(arch(0), -0.1, 0.13, 0.02), mat('#55646f', { rough: 0.9 }));
  }
  const clock = wall(640, 480);
  m.add(rod(0.34, 0.14, 'z', 34), CREAM, [clock[0], clock[1], 0.04]);
  m.add(rod(0.26, 0.16, 'z', 34), soft('#ffffff'), [clock[0], clock[1], 0.05]);
  m.add(box(0.05, 0.2, 0.04, 0.01), DARK, [clock[0], clock[1] + 0.07, 0.15]);
  m.add(box(0.14, 0.05, 0.04, 0.01), DARK, [clock[0] + 0.05, clock[1], 0.15]);
  // The water tower.
  const t = wall(1465, 650);
  for (const dx of [-0.62, 0.62]) for (const z of [-0.9, 0.1]) m.add(rod(0.09, t[1], 'y', 14), STEEL, [t[0] + dx, t[1] / 2, z]);
  for (const s of [-1, 1]) m.add(rod(0.05, 1.9, 'y', 10), STEEL, [t[0], t[1] / 2, 0.1], [0, 0, s * 0.7]);
  m.add(rod(1.0, 1.75, 'y', 44), BLUE, [t[0], t[1] + 0.85, -0.4]);
  for (const y of [0.25, 1.45]) m.add(rod(1.03, 0.12, 'y', 44), CREAM, [t[0], t[1] + y, -0.4]);
  m.add(turned([[1.2, 0], [1.2, 0.08], [0.1, 0.85], [0, 0.88]], 44), RED, [t[0], t[1] + 1.72, -0.4]);
  // A signal.
  const g = floor(1720, 905);
  m.add(rod(0.07, 2.6, 'y', 14), STEEL, [g[0], 1.3, g[2]]);
  m.add(box(0.44, 0.95, 0.3, 0.1), DARK, [g[0], 2.8, g[2]]);
  m.add(ball(0.14, 18), mat('#ff5a4d', { rough: 0.2, coat: 1 }), [g[0], 3.03, g[2] + 0.14]);
  m.add(ball(0.14, 18), mat('#6be04f', { rough: 0.2, coat: 1, glow: 0.6 }), [g[0], 2.6, g[2] + 0.14]);
  return m.done();
}

function station(): T.Group {
  const { m, wall, floor } = place('train.bg-station', 860);
  sky(m, [[-7, 5.7, 0.9], [7.2, 5.6, 0.9]]);
  meadow(m, floor, [170, 380, 1640, 1860], false);
  // The platform in front: pale stone, a yellow line along the rails.
  const z0 = floor(1000, 996)[2];
  m.add(sheet(60, 20), mat('#cdd3dc', { rough: 0.9 }), [0, 0.03, z0 + 10], [-Math.PI / 2, 0, 0]);
  m.add(sheet(60, 0.6), GOLD, [0, 0.05, z0 + 0.7], [-Math.PI / 2, 0, 0]);
  const seam = mat('#b2bac6', { rough: 0.9 });
  for (let x = -15; x <= 15; x += 1.8) m.add(box(0.05, 0.02, 12, 0.005, 1), seam, [x, 0.035, z0 + 7.2]);
  // The station: cream walls, a red roof, a clock tower, a striped awning.
  const [l, r] = [wall(560, 585), wall(1440, 585)];
  const w = r[0] - l[0];
  const h = l[1];
  m.add(box(w, h, 2.4, 0.06), CREAM, [0, h / 2, -1.3]);
  m.add(cut(outline([[-w / 2 - 0.6, h - 0.05], [w / 2 + 0.6, h - 0.05], [w / 2 - 0.9, h + 1.2], [-w / 2 + 0.9, h + 1.2]], 0.12), -2.4, 0.3, 0.1), RED);
  for (let i = 1; i < 5; i++) m.add(box(w + 1.0 - i * 0.62, 0.05, 0.04, 0.015, 1), mat('#d94a40', { rough: 0.5 }), [0, h + i * 0.24, 0.31]);
  const th = h + 0.95;
  m.add(box(2, 1.7, 2, 0.06), CREAM, [0, th + 0.6, -0.6]);
  m.add(cut(outline([[-1.35, th + 1.4], [1.35, th + 1.4], [0, th + 2.15]], 0.1), -1.7, 0.6, 0.08), RED);
  m.add(rod(0.56, 0.16, 'z', 40), GOLD, [0, th + 0.62, 0.42]);
  m.add(rod(0.46, 0.18, 'z', 40), soft('#ffffff'), [0, th + 0.62, 0.43]);
  m.add(box(0.06, 0.34, 0.04, 0.015), DARK, [0, th + 0.76, 0.54]);
  m.add(box(0.24, 0.06, 0.04, 0.015), DARK, [0.1, th + 0.62, 0.54]);
  m.add(box(1.8, 2.25, 0.12, 0.08), RED, [0, 1.12, -0.08]);
  m.add(box(1.5, 2.1, 0.14, 0.08), BLUE, [0, 1.05, -0.06]);
  m.add(box(0.05, 2.1, 0.16, 0.01, 1), BLUE_DEEP, [0, 1.05, -0.06]);
  for (const s of [-1, 1]) {
    m.add(ball(0.07, 12), GOLD, [s * 0.16, 1.0, 0.04]);
    const x = s * 2.85;
    m.add(box(1.7, 1.45, 0.12, 0.06), soft('#ffffff'), [x, 1.6, -0.08]);
    m.add(box(1.48, 1.24, 0.14, 0.04), mat('#a8dcff', { rough: 0.1, coat: 1 }), [x, 1.6, -0.07]);
    m.add(box(0.06, 1.24, 0.16, 0.01, 1), soft('#ffffff'), [x, 1.6, -0.06]);
    m.add(box(1.9, 0.24, 0.34, 0.06), WOOD, [x, 0.82, 0.08]);
    for (let k = 0; k < 7; k++) { m.add(ball(0.14, 12), LEAF, [x - 0.78 + k * 0.26, 0.98, 0.1]); m.add(ball(0.09, 10), soft(['#ff6b8f', '#ffd84d', '#ffffff'][k % 3]), [x - 0.78 + k * 0.26, 1.09, 0.18]); }
  }
  for (let k = 0; k < 28; k++) m.add(box((w + 0.5) / 28, 0.08, 1.0, 0.03), k % 2 ? soft('#ffffff') : RED, [-(w + 0.5) / 2 + ((w + 0.5) * (k + 0.5)) / 28, h - 0.3, 0.42], [0.42, 0, 0]);
  return m.done();
}

/** Something from the city, under this game's name. */
const borrow = (g: T.Group, name: string) => {
  g.name = `train.${name}`;
  g.userData = { ...g.userData, key: g.name };
  return g;
};

function tree(): T.Group {
  const m = photo('tree', { ...standing(320), margin: 40 });
  patch(m, 0.75, 0.5);
  m.add(rod(0.17, 1.3, 'y', 18, 0.12), WOOD_DARK, [0, 0.65, 0]);
  for (const [x, y, z, r] of [[0, 1.95, 0, 0.86], [-0.42, 1.65, 0.2, 0.56], [0.45, 1.7, 0.15, 0.55], [0.1, 2.45, 0.05, 0.52]]) m.add(ball(r, 32), r > 0.8 ? LEAF : LEAF_LIGHT, [x, y, z]);
  return m.done();
}

export function train(): T.Group[] {
  return [...engine(), wheel(), ...car(), apples(), track(), bush(), tree(), borrow(houses()[0], 'house'), river(), bridge(), ...tunnel(), ride(), yard(), station()];
}
