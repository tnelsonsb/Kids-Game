/** BEAR'S CHRISTMAS TREE (picture group "tree"): the forest, Bear's cabin, the saw, stump, stand, ornaments, presents. */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { bare, curve, photosOf, place } from './photos.ts';
import { ball, box, cut, mat, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';
import { BARK, BLACK, clouds, drift, GOLD, hills, pine, pines, RIBBON, SNOW, sky, snowfield } from './winter.ts';

const photo = photosOf('tree');
const WHITE = mat('#ffffff', { rough: 0.4, coat: 0.5, glow: 0.14, glowColor: '#8fbcff' });

function tools(): T.Group[] {
  // Picture px (y down) → units from its middle.
  const saw = photo('saw', { yaw: 0, pitch: 0.12, margin: 12, sharp: 1.6 });
  const px = (pts: P2[]): P2[] => pts.map(([x, y]) => [(x - 160) / 100, (60 - y) / 100]);
  const teeth: P2[] = [];
  for (let i = 0; i <= 10; i++) teeth.push([298 - i * 18, 90 - i * 0.2], [289 - i * 18, 105 - i * 0.2]);
  saw.add(cut(outline(px([[108, 30], [302, 40], [302, 88], ...teeth, [108, 92]]), 0.01), -0.03, 0.03, 0.01, 2, 1), mat('#dfe7f2', { rough: 0.28, metal: 0.35 }));
  const grip = outline(px([[10, 8], [126, 8], [126, 114], [10, 114]]), 0.24);
  grip.holes.push(outline(px([[36, 38], [100, 38], [100, 84], [36, 84]]), 0.2));
  saw.add(cut(grip, -0.12, 0.12, 0.08, 10, 4), soft('#ee4148'));
  for (const y of [24, 98]) saw.add(ball(0.05, 12), GOLD, [-0.48, (60 - y) / 100, 0.12]);

  const stump = photo('stump', { yaw: 0, pitch: 0.36, margin: 14, sharp: 1.6, at: [0, -0.16] });
  stump.add(rod(0.5, 0.52, 'y', 32, 0.42), BARK, [0, 0.2, 0]);
  stump.add(rod(0.4, 0.04, 'y', 32), mat('#f2cf9f', { rough: 0.8 }), [0, 0.46, 0]);
  for (const r of [0.13, 0.26]) stump.add(ring(r, 0.014, 32, 6), mat('#d3a066', { rough: 0.8 }), [0, 0.485, 0], [Math.PI / 2, 0, 0]);
  for (const [x, z, w] of [[-0.5, 0.2, 0.3], [0.45, 0.28, 0.36], [0, 0.44, 0.3]]) drift(stump, [x, 0, z], w, 0.13, SNOW, 0.22);

  // The stand is an open pot. Its front is a second picture, so the trunk stands IN it: back, tree, front.
  const pot = (key: string, front: boolean): Model => {
    const m = photo(key, { yaw: 0, pitch: 0.3, margin: 20, at: [0, -0.3], size: [240, 100] });
    const part = (pts: Array<[number, number]>) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 56, front ? -Math.PI / 2 : 0, front ? Math.PI : Math.PI * 2);
    m.add(part([[0.9, 0], [1.02, 0], [1.05, 0.06], [0.98, 0.14], [0.72, 0.5], [0.7, 0.56]]), soft('#ee4148'));
    m.add(part([[0.7, 0.5], [0.8, 0.52], [0.84, 0.6], [0.8, 0.69], [0.7, 0.71], [0.6, 0.69], [0.57, 0.6]]), soft('#cf2f3a'));
    m.add(part([[0.955, 0.2], [0.965, 0.22], [0.9, 0.29], [0.885, 0.28]]), GOLD);
    if (!front) m.add(part([[0.57, 0.62], [0.55, 0.3], [0, 0.25]]), mat('#7a1a22', { rough: 0.9, both: true }));
    return m;
  };
  const stand = pot('stand', false);
  const standFront = pot('stand-front', true);
  return [saw, stump, stand, standFront].map((m) => m.done());
}

function ornaments(): T.Group[] {
  const how = { yaw: -0.22, pitch: 0.1, margin: 10, sharp: 1.8 };
  const bauble = (key: string, color: string, stripe: T.Material): T.Group => {
    const m = photo(key, how);
    m.add(ball(0.45, 40), mat(color, { rough: 0.16, coat: 1 }), [0, -0.08, 0]);
    m.add(turned([[0.44, -0.1], [0.462, -0.08], [0.462, 0.02], [0.44, 0.04]], 48), stripe, [0, -0.1, 0]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; m.add(ball(0.035, 10), stripe, [Math.sin(a) * 0.425, 0.06, Math.cos(a) * 0.425]); }
    m.add(rod(0.11, 0.13, 'y', 20), GOLD, [0, 0.4, 0]);
    m.add(ring(0.065, 0.02, 20, 8), GOLD, [0, 0.5, 0]);
    return m.done();
  };
  const cane = photo('orn-cane', how);
  const hook = new T.CatmullRomCurve3([[0.1, -0.54, 0], [0.1, -0.2, 0], [0.1, 0.2, 0], [0.07, 0.4, 0], [-0.08, 0.52, 0], [-0.23, 0.44, 0], [-0.28, 0.28, 0]].map((p) => new T.Vector3(...(p as N3))));
  const stripes = [WHITE, mat('#ee3340', { rough: 0.25, coat: 0.8 })];
  for (let i = 0; i < 44; i++) { const q = hook.getPointAt(i / 43); const t = hook.getTangentAt(i / 43); cane.add(rod(0.088, 0.05, 'y', 18), stripes[Math.floor(i / 4) % 2], [q.x, q.y, 0], [0, 0, Math.atan2(-t.x, t.y) + 0.25]); }

  const bell = photo('orn-bell', how);
  bell.add(turned([[0, -0.3], [0.42, -0.34], [0.47, -0.31], [0.44, -0.24], [0.35, -0.14], [0.31, 0.1], [0.25, 0.3], [0.12, 0.42], [0, 0.44]], 48), GOLD);
  bell.add(turned([[0.37, -0.17], [0.39, -0.15], [0.35, -0.06], [0.335, -0.07]], 48), RIBBON);
  bell.add(ball(0.12, 20), mat('#e0a016', { rough: 0.3 }), [0, -0.38, 0.05]);
  bell.add(ring(0.06, 0.02, 20, 8), GOLD, [0, 0.47, 0]);

  const man = photo('orn-gingerbread', how);
  const cake = mat('#c67c3f', { rough: 0.75 });
  man.add(ball(0.24, 28), cake, [0, 0.32, 0], [0, 0, 0], [1, 1, 0.42]);
  const limb = (a: P2, b: P2, r: number) => man.add(bare(new T.CapsuleGeometry(r, Math.hypot(b[0] - a[0], b[1] - a[1]), 8, 16)), cake, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [0, 0, Math.atan2(a[0] - b[0], b[1] - a[1])], [1, 1, 0.75]);
  limb([-0.34, 0.0], [0.34, 0.0], 0.11);
  limb([0, 0.06], [0, -0.16], 0.19);
  for (const s of [-1, 1]) limb([s * 0.08, -0.2], [s * 0.2, -0.46], 0.115);
  for (const s of [-1, 1]) man.add(ball(0.032, 10), BLACK, [s * 0.085, 0.36, 0.1]);
  const icing = mat('#fffaf2', { rough: 0.5 });
  man.add(pipe([[-0.09, 0.26, 0.105], [-0.04, 0.225, 0.11], [0.04, 0.225, 0.11], [0.09, 0.26, 0.105]], 0.018, 14), icing);
  for (const s of [-1, 1]) {
    man.add(pipe([[s * 0.36, 0.08, 0.075], [s * 0.33, 0.02, 0.095], [s * 0.36, -0.03, 0.085], [s * 0.33, -0.08, 0.07]], 0.016, 14), icing);
    man.add(pipe([[s * 0.09, -0.4, 0.085], [s * 0.16, -0.42, 0.095], [s * 0.2, -0.38, 0.09], [s * 0.28, -0.4, 0.06]], 0.016, 14), icing);
  }
  for (const y of [0.06, -0.08]) man.add(ball(0.042, 12), RIBBON, [0, y, 0.15], [0, 0, 0], [1, 1, 0.6]);

  const flake = photo('orn-snowflake', how);
  const ice = mat('#cdeaff', { rough: 0.2, coat: 1, glow: 0.12, glowColor: '#6db8ff' });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const at = (r: number, side = 0): N3 => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side, 0];
    flake.add(rod(0.05, 0.48, 'x', 14), ice, at(0.24), [0, 0, a]);
    flake.add(ball(0.065, 14), WHITE, at(0.48));
    for (const s of [-1, 1]) flake.add(rod(0.034, 0.17, 'x', 10), ice, at(0.36, s * 0.055), [0, 0, a + s * 0.85]);
  }
  flake.add(ball(0.12, 20), WHITE, [0, 0, 0], [0, 0, 0], [1, 1, 0.7]);
  return [bauble('orn-red', '#f0353f', GOLD), bauble('orn-blue', '#3a9bf4', WHITE), cane.done(), bell.done(), man.done(), flake.done()];
}

function present(key: string, w: number, h: number, paper: string, ribbon: T.Material): T.Group {
  const m = photo(key, { ...standing(h), sharp: 1.5 });
  const look = mat(paper, { rough: 0.35, coat: 0.4 });
  const [W, H] = [(w - 26) / 100, (h - 40) / 100];
  const D = W * 0.72;
  m.add(box(W, H, D, 0.04), look, [0, H / 2, 0]);
  m.add(box(W + 0.1, 0.24, D + 0.1, 0.05), look, [0, H - 0.08, 0]);
  m.add(box(0.2, H + 0.02, D + 0.03, 0.02), ribbon, [0, H / 2, 0]);
  m.add(box(0.2, 0.26, D + 0.13, 0.03), ribbon, [0, H - 0.08, 0]);
  m.add(box(W + 0.13, 0.26, 0.2, 0.03), ribbon, [0, H - 0.08, 0]);
  for (const s of [-1, 1]) {
    m.add(pipe([[0, 0, 0], [s * 0.2, 0.22, 0.04], [s * 0.38, 0.2, 0], [s * 0.34, 0.04, -0.03], [0, 0, 0]], 0.055, 30), ribbon, [0, H + 0.06, 0]);
    m.add(box(0.12, 0.26, 0.03, 0.01), ribbon, [s * 0.12, H + 0.02, 0.12], [0.9, 0, s * 0.5]);
  }
  m.add(ball(0.09, 16), ribbon, [0, H + 0.09, 0.03]);
  return m.done();
}

// --- places --------------------------------------------------------------------------------------------

function forest(): T.Group {
  const line = 915;
  const { m, wall, floor, far: away } = place('tree.bg-forest', line);
  sky(m, '#7cc4f4', '#eef8ff');
  clouds(m, away, [[640, 260, 0.85], [1330, 200, 0.7]]);
  const far = ['#bfd7f2', '#d2e3f6'].map((c) => mat(c, { rough: 0.95, glow: 0.14, glowColor: '#8fbcff', name: `no-shadow-${c}` }));
  hills(m, [[-6.5, 2.0, 7], [4.5, 2.2, 8], [-1, 1.5, 6], [12, 1.7, 6]], far);
  // Pale trees far away, then the near ones.
  const misty = { green: mat('#7fb59b', { rough: 0.9 }), bark: mat('#a58d78', { rough: 0.9 }) };
  pines(m, wall, line, [[430, 760, 130], [520, 765, 170], [610, 760, 120], [760, 765, 150], [1180, 765, 160], [1260, 760, 120], [1400, 765, 170], [1490, 760, 130], [960, 765, 110]], misty, 2.4);
  pines(m, wall, line, [[60, 880, 480], [230, 890, 330], [375, 880, 230], [1590, 885, 260], [1760, 890, 400], [1930, 880, 560], [677, 860, 150], [1310, 860, 160]], {}, 0.9);
  snowfield(m, SNOW, 2);
  for (const [x, y, w] of [[140, 935, 1.9], [560, 925, 1.3], [1000, 922, 1.8], [1480, 928, 1.5], [1840, 940, 2], [260, 1340, 2], [1760, 1330, 2]]) { const p = floor(x, y); drift(m, [p[0], -0.06, p[2]], w, 0.32, SNOW, 0.7); }
  pine(m, floor(1890, 1060), 1.1);
  pine(m, floor(90, 1130), 0.9);
  // A bunny's tracks.
  const print = mat('#c3d6ee', { rough: 0.95, name: 'no-shadow-print' });
  for (let i = 0; i < 9; i++) { const p = floor(1330 + i * 52, 1290 - Math.sin(i * 0.5) * 60 - i * 16); for (const [dx, dz, s] of [[-0.09, 0, 1], [0.09, 0, 1], [0, 0.2, 0.7]]) m.add(rod(0.06 * s, 0.02, 'y', 12), print, [p[0] + dx, 0.13, p[2] + dz], [0, 0, 0], [1, 1, 1.5]); }
  return m.done();
}

function cabin(): T.Group {
  const line = 1080;
  const { m, wall, floor } = place('tree.bg-cabin', line);
  const up = (y: number) => wall(1000, y)[1];
  const X = (x: number) => wall(x, 1080)[0];
  // Log walls.
  const logs = ['#d79a5b', '#cf9050', '#dda366'].map((c) => mat(c, { rough: 0.75 }));
  const step = up(1080 - 90);
  for (let i = 0; i < 14; i++) m.add(rod(step * 0.53, 34, 'x', 22), logs[(i * 2) % 3], [0, step * (i + 0.45), -step * 0.4]);
  const frame = mat('#a8683a', { rough: 0.6, coat: 0.2 });

  // The window: a snowy night-blue evening outside.
  const [x0, x1, y0, y1] = [X(300), X(640), up(660), up(300)];
  const [wx, wy, ww, wh] = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
  m.add(box(ww, wh, 0.05, 0.02), mat('#a9d8fb', { flat: true, name: 'no-shadow-outside' }), [wx, wy, 0.2]);
  m.add(cut(outline([[-ww / 2, -wh / 2], [-ww / 2, -wh * 0.2], [-ww * 0.2, -wh * 0.1], [ww * 0.15, -wh * 0.22], [ww / 2, -wh * 0.12], [ww / 2, -wh / 2]], 0.4), 0.22, 0.25, 0.01), SNOW, [wx, wy, 0]);
  pine(m, [wx + ww * 0.27, wy - wh * 0.24, 0.24], wh * 0.4);
  for (let i = 0; i < 16; i++) m.add(ball(0.045 + (i % 3) * 0.015, 10), WHITE, [wx + (((i * 37) % 97) / 97 - 0.5) * ww * 0.9, wy + (((i * 53) % 89) / 89 - 0.3) * wh * 0.65, 0.3]);
  for (const s of [-1, 1]) {
    m.add(box(0.22, wh + 0.36, 0.3, 0.06), frame, [wx + s * (ww / 2 + 0.05), wy, 0.3]);
    m.add(box(ww + 0.4, 0.22, 0.3, 0.06), frame, [wx, wy + s * (wh / 2 + 0.05), 0.3]);
  }
  m.add(box(0.11, wh, 0.16, 0.04), frame, [wx, wy, 0.32]);
  m.add(box(ww, 0.11, 0.16, 0.04), frame, [wx, wy, 0.32]);
  m.add(box(ww + 0.8, 0.18, 0.7, 0.07), frame, [wx, y0 - 0.2, 0.45]);
  // Red curtains.
  const red = mat('#e5484d', { rough: 0.8 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.add(rod(0.13, wh * 0.98, 'y', 14, 0.1), red, [wx + s * (ww / 2 + 0.24 - i * 0.17), wy + 0.12, 0.62 + (i % 2) * 0.05], [0, 0, s * (0.03 + i * 0.035)]);
  m.add(rod(0.07, ww + 1.4, 'x', 14), GOLD, [wx, y1 + 0.28, 0.66]);
  for (const s of [-1, 1]) m.add(ball(0.14, 16), GOLD, [wx + s * (ww / 2 + 0.72), y1 + 0.28, 0.66]);

  // The fireplace, its fire, the mantel with stockings.
  const [f0, f1, top] = [X(1440), X(1820), up(650)];
  const [fx, fw] = [(f0 + f1) / 2, f1 - f0];
  const mortar = mat('#8f5a48', { rough: 0.95 });
  m.add(box(fw, top, 0.9, 0.05), mortar, [fx, top / 2, 0.45]);
  const brick = ['#c97a5c', '#bd6d50', '#d48a6c'].map((c) => mat(c, { rough: 0.85 }));
  const rows = 11;
  for (let r = 0; r < rows; r++) for (let i = -1; i < 5; i++) {
    const bw = fw / 4.5;
    const a = Math.max(-fw / 2, -fw / 2 + (i + (r % 2) * 0.5) * bw + 0.03);
    const b = Math.min(fw / 2, -fw / 2 + (i + 1 + (r % 2) * 0.5) * bw - 0.03);
    const y = ((r + 0.5) * top) / rows;
    if (b - a < 0.15 || (Math.abs((a + b) / 2) < fw * 0.3 + 0.1 && y < top * 0.52)) continue;
    m.add(box(b - a, top / rows - 0.06, 0.12, 0.04), brick[(r * 5 + i + 1) % 3], [fx + (a + b) / 2, y, 0.93]);
  }
  const mouth = new T.Shape();
  const [ow, oh] = [fw * 0.3, top * 0.38];
  mouth.moveTo(-ow, 0); mouth.lineTo(-ow, oh); mouth.quadraticCurveTo(0, oh * 1.5, ow, oh); mouth.lineTo(ow, 0);
  m.add(cut(mouth, 0.86, 0.96, 0.01), mat('#2e1d1b', { rough: 1 }), [fx, 0, 0]);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); m.add(box(0.3, 0.3, 0.24, 0.05), brick[i % 3], [fx - Math.cos(a) * (ow + 0.05), oh * 0.88 + Math.sin(a) * oh * 0.42, 1.0], [0, 0, Math.PI / 2 - a]); }
  m.add(rod(0.14, ow * 1.5, 'x', 16), BARK, [fx, 0.16, 1.1], [0, 0.2, 0]);
  m.add(rod(0.13, ow * 1.4, 'x', 16), BARK, [fx, 0.32, 1.0], [0, -0.25, 0]);
  const flame = (h: number, w: number, color: string, z: number, dx = 0) => m.add(turned([[0, 0], [w * 0.8, h * 0.12], [w, h * 0.3], [w * 0.55, h * 0.66], [0, h]], 24), mat(color, { flat: true, name: `no-shadow-fire${color}` }), [fx + dx, 0.32, z], [0, 0, 0], [1, 1, 0.5]);
  flame(1.25, 0.42, '#ff7a24', 1.12); flame(0.85, 0.3, '#ff7a24', 1.12, -0.42); flame(0.8, 0.28, '#ff7a24', 1.12, 0.42);
  flame(0.85, 0.27, '#ffb52e', 1.3); flame(0.5, 0.18, '#ffb52e', 1.3, -0.38); flame(0.48, 0.17, '#ffb52e', 1.3, 0.38); flame(0.45, 0.14, '#fff0a0', 1.45);
  m.add(box(fw + 0.8, 0.32, 1.5, 0.08), frame, [fx, top + 0.1, 0.7]);
  const stocking = curve([[[34, 6], [70, 6], [70, 6], [70, 6]], [[70, 6], [70, 40], [70, 60], [70, 60]], [[70, 60], [72, 74], [104, 74], [106, 94]], [[106, 94], [106, 112], [80, 112], [66, 110]], [[66, 110], [40, 106], [32, 92], [33, 70]], [[33, 70], [34, 40], [34, 6], [34, 6]]]);
  [-0.95, 0, 0.95].forEach((dx, i) => {
    m.add(cut(stocking, -0.1, 0.1, 0.08, 8, 3), i % 2 ? soft('#3faa52') : soft('#ee4148'), [fx + dx * 1.05, top - 0.62, 1.42], [0, 0, 0], 1.15);
    m.add(box(0.52, 0.22, 0.3, 0.1, 3), SNOW, [fx + dx * 1.05 - 0.09, top - 0.1, 1.42]);
  });
  // Greens, berries and candles on the mantel.
  const green = [mat('#3f9d49', { rough: 0.75 }), mat('#2f8a41', { rough: 0.75 })];
  for (let i = 0; i < 26; i++) m.add(ball(0.17, 12), green[i % 2], [fx - fw / 2 - 0.25 + (i / 25) * (fw + 0.5), top + 0.34 + (i % 3) * 0.05, 1.12], [0, i, 0.5], [1.2, 0.75, 1]);
  for (let i = 0; i < 9; i++) m.add(ball(0.075, 12), RIBBON, [fx - fw / 2 + (i / 8) * fw, top + 0.45, 1.27]);
  for (const s of [-1, 1]) { m.add(rod(0.13, 0.75, 'y', 18), WHITE, [fx + s * fw * 0.36, top + 0.7, 0.85]); m.add(ball(0.09, 14), mat('#ffd25a', { flat: true, name: 'no-shadow-candle' }), [fx + s * fw * 0.36, top + 1.22, 0.85], [0, 0, 0], [0.8, 1.7, 0.8]); }

  // Floor boards and the rug.
  const boards = ['#b0713f', '#a86a3a', '#b87a46'].map((c) => mat(c, { rough: 0.6, coat: 0.15 }));
  m.add(sheet(60, 30), mat('#7c4a26', { rough: 0.9 }), [0, -0.05, 14], [-Math.PI / 2, 0, 0]);
  for (let i = -14; i < 14; i++) m.add(box(1.32, 0.1, 26, 0.03), boards[((i % 3) + 3) % 3], [0.68 + i * 1.36, -0.04, 13]);
  m.add(box(34, 0.4, 0.16, 0.05), frame, [0, 0.2, 0.5]);
  const c = floor(960, 1230);
  const deep = floor(960, 1330)[2] - c[2];
  const rug = (r: number, look: T.Material, y: number) => m.add(rod(1, 0.03, 'y', 72), look, [c[0], y, c[2]], [0, 0, 0], [5.3 * r, 1, deep * r]);
  rug(1, mat('#e0454b', { rough: 0.95 }), 0.03); rug(0.86, mat('#ffd35c', { rough: 0.95 }), 0.045); rug(0.78, mat('#e0454b', { rough: 0.95 }), 0.06); rug(0.34, mat('#fff3dc', { rough: 0.95 }), 0.075);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; m.add(rod(1, 0.03, 'y', 16), mat('#fff3dc', { rough: 0.95 }), [c[0] + Math.cos(a) * 5.3 * 0.57, 0.08, c[2] + Math.sin(a) * deep * 0.57], [0, 0, 0], [0.24, 1, 0.16]); }
  return m.done();
}

export const xmas = (): T.Group[] => [
  ...tools(),
  ...ornaments(),
  present('present-1', 150, 130, '#3a9bf4', GOLD),
  present('present-2', 130, 110, '#ff7fc0', WHITE),
  present('present-3', 170, 120, '#3faa52', RIBBON),
  forest(),
  cabin(),
];

