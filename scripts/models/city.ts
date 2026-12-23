/**
 * BEAR CITY'S SHARED 3D THINGS: the town (the mini-hub's place), the street, the houses, the tree and
 * the lamp that roll past. Every city game uses these. All of them are photographed while loading.
 */
import * as T from 'three';
import { cone, soft, standing } from './construction.ts';
import { STEEL } from './look.ts';
import { patch, photosOf, place } from './photos.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, rod, sheet } from './tools.ts';

const photo = photosOf('city');
const GLASS_BLUE = mat('#a8dcff', { rough: 0.1, coat: 1 });
const FRAME = mat('#ffffff', { rough: 0.5, glow: 0.12, glowColor: '#a8ceff' });
const LEAF = mat('#5fb844', { rough: 0.75 });

/** Sky, clouds and soft hills behind a place. */
export function sky(m: Model, clouds: N3[], hills = true): void {
  m.add(fading(64, 18, '#4fb4f2', '#dff5ff'), mat('#ffffff', { flat: true, fade: true }), [0, 5, -15]);
  const white = mat('#ffffff', { rough: 0.95, glow: 0.4, glowColor: '#bfe0ff', name: 'no-shadow-cloud' });
  for (const [x, y, s] of clouds) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45], [0, -0.1, 0.6]]) m.add(ball(r * s, 26), white, [x + dx * s, y + dy * s, -7], [0, 0, 0], [1, 0.85, 0.7]);
  if (!hills) return;
  const far = mat('#64ab55', { rough: 0.95, name: 'no-shadow-far' });
  const near = mat('#79b85c', { rough: 0.95, name: 'no-shadow-near' });
  for (const [x, top, wide] of [[4, 1.7, 8], [-11, 1.5, 7]]) m.add(ball(1, 60), far, [x, -2, -7], [0, 0, 0], [wide, 2 + top, 2.5]);
  for (const [x, top, wide] of [[-5, 1.0, 8], [10, 1.2, 7], [2.5, 0.5, 7]]) m.add(ball(1, 60), near, [x, -2, -4.2], [0, 0, 0], [wide, 2 + top, 2.5]);
}

/** The ground in stripes from back to front: grass, sidewalk, curb, road, grass. */
function street(m: Model, floor: (x: number, y: number) => N3, walk: [number, number], road: [number, number]): void {
  m.add(sheet(60, 30), mat('#5b9c48', { rough: 0.95 }), [0, -0.02, 10.6], [-Math.PI / 2, 0, 0]);
  const strip = (from: number, to: number, look: T.Material, high: number) => { const [a, b] = [floor(1000, from)[2], floor(1000, to)[2]]; m.add(sheet(44, b - a), look, [0, high, (a + b) / 2], [-Math.PI / 2, 0, 0]); };
  strip(walk[0], walk[1], mat('#ccd3dc', { rough: 0.9 }), 0.01);
  strip(road[0], road[1], mat('#8590a0', { rough: 0.9 }), 0);
  const seam = mat('#aeb7c2', { rough: 0.9 });
  const [w0, w1] = [floor(1000, walk[0])[2], floor(1000, walk[1])[2]];
  for (let x = -14; x <= 14; x += 1.4) m.add(box(0.04, 0.02, w1 - w0, 0.005, 1), seam, [x, 0.015, (w0 + w1) / 2]);
  for (const y of [road[0], road[1]]) m.add(box(44, 0.18, 0.3, 0.07), mat('#e9edf2', { rough: 0.7 }), [0, 0.04, floor(1000, y)[2]]);
}

function town(): T.Group {
  const { m, wall, floor } = place('city.bg-city', 900);
  m.group.userData.photo.menu = true; // (only the mini-hub shows the town)
  sky(m, [[-4.6, 5.6, 1], [3.8, 6.1, 0.85]]);
  // [left, right, top (all as in the flat picture), color, windows across, floors]
  const list: Array<[number, number, number, string, number, number]> = [
    [40, 270, 470, '#ffab80', 2, 4], [300, 560, 580, '#ffdc78', 2, 3], [590, 810, 380, '#96bcff', 2, 5], [840, 1160, 540, '#ff9188', 3, 3],
    [1190, 1420, 420, '#bda2f2', 2, 5], [1450, 1700, 570, '#8fdca0', 2, 3], [1730, 1960, 480, '#ffb2d2', 2, 4]];
  list.forEach(([x0, x1, y, color, cols, rows], i) => {
    const [a, b] = [wall(x0, y), wall(x1, y)];
    const [w, h, x] = [b[0] - a[0], a[1], (a[0] + b[0]) / 2];
    m.add(box(w, h, 2, 0.08), mat(color, { rough: 0.7 }), [x, h / 2, -1 - (i % 2) * 0.35]);
    const z = -(i % 2) * 0.35;
    m.add(box(w + 0.22, 0.24, 2.2, 0.08), FRAME, [x, h + 0.02, z - 1]);
    const [gx, gy] = [w / cols, (h - 1.15) / rows];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const p: N3 = [x - w / 2 + gx * (c + 0.5), h - 0.24 - gy * (r + 0.5), z];
      m.add(box(0.56, gy * 0.72, 0.12, 0.05), FRAME, p);
      m.add(box(0.42, gy * 0.72 - 0.14, 0.14, 0.04), GLASS_BLUE, [p[0], p[1], p[2] + 0.02]);
    }
    // The door, or a shop with a striped awning.
    if (cols === 3 || i === 1 || i === 5) {
      m.add(box(w * 0.78, 0.72, 0.12, 0.05), GLASS_BLUE, [x, 0.42, z + 0.02]);
      const n = 8;
      for (let k = 0; k < n; k++) m.add(box((w * 0.86) / n, 0.08, 0.7, 0.03), soft(k % 2 ? '#ffffff' : ['', '#5cc46a', '', '#ff6b5a', '', '#4da3ff'][i] || '#ff6b5a'), [x - w * 0.43 + (w * 0.86 * (k + 0.5)) / n, 0.93, z + 0.3], [0.5, 0, 0]);
    } else {
      m.add(box(0.56, 0.86, 0.14, 0.08), soft(['#ff6b5a', '', '#ffcf4a', '', '#ffb03d', '', '#7bd148'][i] || '#ff6b5a'), [x, 0.43, z + 0.02]);
      m.add(ball(0.045, 12), STEEL, [x + 0.17, 0.43, z + 0.12]);
    }
  });
  street(m, floor, [902, 966], [972, 1170]);
  const mid = floor(1000, 1070)[2];
  for (let x = -14; x < 14; x += 2.2) m.add(box(1.15, 0.02, 0.3, 0.005, 1), FRAME, [x, 0.015, mid]);
  // Little round trees along the sidewalk.
  for (const px of [286, 824, 1176, 1716]) { const p = floor(px, 940); m.add(rod(0.07, 0.6, 'y', 12), mat('#a8703f', { rough: 0.8 }), [p[0], 0.3, p[2]]); m.add(ball(0.42, 24), LEAF, [p[0], 0.85, p[2]]); m.add(ball(0.28, 20), LEAF, [p[0] + 0.12, 1.16, p[2]]); }
  return m.done();
}

function road(): T.Group {
  const { m, floor } = place('city.bg-street', 850);
  sky(m, [[-4.6, 4.9, 1], [4, 5.4, 0.8]]);
  street(m, floor, [856, 922], [930, 1176]);
  return m.done();
}

/** The toy houses along the street (360 x 420, standing on the picture's bottom edge). */
export function houses(): T.Group[] {
  return (['#fff1d6|#ff6b5a|#5fbcf5', '#a9d6ff|#5a7fd6|#ffcf4a', '#ffcfe0|#a77bf0|#7bd148']).map((colors, i) => {
    const [wall, roof, door] = colors.split('|');
    const m = photo(`house-${i + 1}`, { ...standing(420, -0.24), margin: 60 });
    const w = mat(wall, { rough: 0.7 });
    const r = mat(roof, { rough: 0.45, coat: 0.4 });
    patch(m, 1.9, 1.2);
    m.add(box(2.7, 2.3, 1.8, 0.06), w, [0, 1.15, 0]);
    m.add(cut(outline([[-1.3, 2.2], [1.3, 2.2], [0, 3.42]], 0.04), -0.88, 0.88, 0.03), w);
    // (The roof lies on two slopes, in rows of tiles.)
    const slope = Math.atan2(1.3, 1.62);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const u = (k + 0.5) / 5; m.add(box(0.5, 0.13, 2.16, 0.05), r, [s * 1.62 * u, 3.62 - 1.3 * u, 0], [0, 0, -s * (slope + 0.08)]); }
    m.add(rod(0.1, 2.2, 'z', 16), r, [0, 3.7, 0]);
    m.add(box(0.36, 0.95, 0.36, 0.04), mat('#cf8a63', { rough: 0.8 }), [0.95, 3.2, -0.3]);
    m.add(box(0.46, 0.14, 0.46, 0.05), FRAME, [0.95, 3.7, -0.3]);
    m.add(rod(0.25, 0.1, 'z', 30), FRAME, [0, 2.62, 0.88]);
    m.add(rod(0.18, 0.13, 'z', 30), GLASS_BLUE, [0, 2.62, 0.88]);
    m.add(box(0.72, 1.32, 0.12, 0.1), FRAME, [0, 0.66, 0.9]);
    m.add(box(0.58, 1.22, 0.16, 0.1), soft(door), [0, 0.61, 0.91]);
    m.add(ball(0.06, 14), mat('#ffc62e', { rough: 0.3, coat: 0.8 }), [0.19, 0.6, 1.0]);
    m.add(box(0.95, 0.12, 0.5, 0.04), mat('#d5dbe3', { rough: 0.8 }), [0, 0.05, 1.05]);
    for (const x of [-0.86, 0.86]) {
      m.add(box(0.66, 0.74, 0.12, 0.05), FRAME, [x, 1.42, 0.9]);
      m.add(box(0.52, 0.6, 0.14, 0.03), GLASS_BLUE, [x, 1.42, 0.91]);
      m.add(box(0.05, 0.6, 0.16, 0.01, 1), FRAME, [x, 1.42, 0.92]);
      m.add(box(0.78, 0.18, 0.26, 0.05), mat('#ff9a3d', { rough: 0.6 }), [x, 0.98, 1.0]);
      for (let k = 0; k < 4; k++) { m.add(ball(0.11, 14), LEAF, [x - 0.27 + k * 0.18, 1.08, 1.0]); m.add(ball(0.07, 12), soft(['#ff6b8f', '#ffd84d'][k % 2]), [x - 0.27 + k * 0.18, 1.17, 1.06]); }
    }
    return m.done();
  });
}

export function city(): T.Group[] {
  const tree = photo('tree', { ...standing(320), margin: 40 });
  patch(tree, 0.75, 0.5);
  tree.add(rod(0.17, 1.3, 'y', 18, 0.12), mat('#a8703f', { rough: 0.8 }), [0, 0.65, 0]);
  for (const [x, y, z, r] of [[0, 1.95, 0, 0.86], [-0.42, 1.65, 0.2, 0.56], [0.45, 1.7, 0.15, 0.55], [0.1, 2.45, 0.05, 0.52]]) tree.add(ball(r, 36), LEAF, [x, y, z]);
  const lamp = photo('lamp', { ...standing(340), margin: 30 });
  const post = mat('#5f6f86', { rough: 0.45, metal: 0.2 });
  patch(lamp, 0.4, 0.3);
  lamp.add(rod(0.24, 0.16, 'y', 24, 0.2), post, [0, 0.08, 0]);
  lamp.add(rod(0.07, 2.6, 'y', 16), post, [0, 1.35, 0]);
  lamp.add(rod(0.14, 0.12, 'y', 20), post, [0, 2.62, 0]);
  lamp.add(ball(0.33, 32), mat('#fff0a8', { rough: 0.2, coat: 1, glow: 0.35 }), [0, 2.95, 0]);
  lamp.add(cone, post, [0, 3.22, 0], [0, 0, 0], [0.7, 0.24, 0.7]);
  return [town(), road(), ...houses(), tree.done(), lamp.done()];
}
