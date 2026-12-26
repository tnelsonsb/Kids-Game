/**
 * TUG'S SUPER STRONG DAY, photographed while the game loads: the stuck bus, the things on the road, the giant donut and
 * its bakery, half a bridge (the game shows it twice), the jam jar, and two places (the hill, the river).
 * Each one stands where the flat picture stands (scripts/make-hero-art.py).
 */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { tugGear } from './heroes.ts';
import { dome } from './kitchen.ts';
import { photosOf, place } from './photos.ts';
import { clothCape, flat, FRAME, GOLD, PANE, puffs } from './swing.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, type P2, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('strong');
const CREAM = soft('#fff3df');
const DARK = mat('#3a1c10', { rough: 0.2, coat: 1 });
const ORANGE = soft('#ff9a35');
const WOOD = mat('#d99a5c', { rough: 0.6, coat: 0.2 });
const WOOD_DARK = mat('#b9763c', { rough: 0.65, coat: 0.15 });
const GRASS = mat('#8ed165', { rough: 0.95 });
const LEAF = mat('#69bf55', { rough: 0.8 });

function bus(): T.Group {
  const m = photo('bus', { ...standing(330, -0.1), sharp: 1.4 });
  const paint = soft('#6fc24a');
  const tire = mat('#454653', { rough: 0.85 });
  const k = 1.1;
  const at = (x: number, y: number, z: number): N3 => [x * k, y * k, z * k];
  const b = (w: number, h: number, d: number, r: number, look: T.Material, x: number, y: number, z: number) => m.add(box(w, h, d, r, 4), look, at(x, y, z), [0, 0, 0], k);
  b(5.4, 1.85, 1.9, 0.4, paint, 0, 1.3, 0);
  b(5.44, 0.17, 1.94, 0.08, CREAM, 0, 0.88, 0);
  b(4.6, 0.16, 1.5, 0.08, CREAM, 0, 2.24, 0);
  for (let i = 0; i < 5; i++) {
    const x = i < 4 ? -1.95 + i * 1.02 : 2.1;
    b(0.9, 0.78, 0.08, 0.12, CREAM, x, 1.56, 0.93);
    b(0.74, 0.62, 0.1, 0.09, PANE, x, 1.56, 0.94);
    if (i === 4) continue;
    // Ducklings look out.
    m.add(ball(0.24, 24), soft('#ffd84a'), at(x, 1.46, 1.0), [0, 0, 0], [k, k, 0.45]);
    for (const s of [-1, 1]) m.add(ball(0.04, 10), DARK, at(x + 0.05 + s * 0.09, 1.53, 1.1));
    m.add(ball(0.1, 16), ORANGE, at(x + 0.05, 1.43, 1.12), [0, 0, 0], [1.1, 0.42, 0.6]);
  }
  for (const x of [-1.95, 1.95]) for (const s of [-1, 1]) m.add(rod(0.46, 0.34, 'z', 32), tire, at(x, 0.46, s * 0.8), [0, 0, 0], k).add(rod(0.24, 0.1, 'z', 24), CREAM, at(x, 0.46, s * 0.98), [0, 0, 0], k).add(ball(0.1, 14), soft('#ff7f6b'), at(x, 0.46, s * 1.03), [0, 0, 0], k);
  for (const s of [-1, 1]) m.add(ball(0.18, 16), mat('#ffe27a', { glow: 0.4 }), at(2.68, 0.8, s * 0.6), [0, 0, 0], [0.5, 1, 1]);
  return m.done();
}

function onTheRoad(): T.Group[] {
  const log = photo('log', { ...standing(220, -0.15), sharp: 1.3 });
  const bark = mat('#b57c4f', { rough: 0.8 });
  log.add(rod(0.32, 2.9, 'x', 28, 0.27), bark, [-0.65, 0.62, 0]).add(rod(0.27, 0.06, 'x', 28), mat('#eac394', { rough: 0.7 }), [-2.11, 0.62, 0]).add(ring(0.14, 0.02, 24, 6), WOOD_DARK, [-2.15, 0.62, 0], [0, Math.PI / 2, 0]);
  log.add(rod(0.11, 0.6, 'y', 14), bark, [-1.1, 1.0, 0.05], [0, 0, 0.5]);
  for (const [x, y, z, r] of [[1.25, 0.95, 0, 0.86], [0.72, 1.42, -0.1, 0.5], [0.66, 0.52, 0.2, 0.52], [1.8, 0.6, 0.1, 0.52], [1.75, 1.32, 0, 0.5]]) log.add(ball(r, 30), LEAF, [x, y, z]);

  const rock = photo('rock', { ...standing(210, -0.3), sharp: 1.4 });
  const gray = mat('#a3adbf', { rough: 0.75, coat: 0.15 });
  for (const [x, y, z, a, b, c] of [[0, 0.82, 0, 1.08, 0.94, 0.85], [-0.42, 0.6, 0.15, 0.68, 0.6, 0.7], [0.5, 0.55, 0.2, 0.62, 0.55, 0.62]]) rock.add(ball(1, 14), gray, [x, y, z], [0.3, x, 0.2], [a, b, c]);
  for (const [x, y, z] of [[-0.4, 1.35, 0.55], [0.35, 1.0, 0.85], [0.7, 0.5, 0.75]]) rock.add(ball(0.13, 16), mat('#c3cad7', { rough: 0.8 }), [x, y, z], [0, x, 0], [1.3, 0.8, 0.4]);

  const pumpkin = photo('pumpkin', { ...standing(260, -0.2), sharp: 1.4 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; pumpkin.add(ball(1, 28), soft('#ff9230'), [Math.sin(a) * 0.72, 0.98, Math.cos(a) * 0.72], [0, a, 0], [0.5, 0.98, 0.66]); }
  pumpkin.add(pipe([[0, 1.8, 0], [0, 2.1, 0], [0.14, 2.32, 0.04]], 0.12, 14), soft('#5fae4a')).add(ball(1, 18), LEAF, [0.5, 1.95, 0.25], [0.3, 0, -0.3], [0.42, 0.07, 0.28]);

  const feather = photo('feather', { yaw: 0, pitch: 0, margin: 14, sharp: 1.8 });
  const vane: P2[] = [[-0.75, -0.42], [-0.45, 0.05], [0.0, 0.32], [0.45, 0.42], [0.72, 0.4], [0.74, 0.24], [0.5, -0.05], [0.12, -0.3], [-0.35, -0.4]];
  feather.add(cut(outline(vane, 0.12), -0.04, 0.04, 0.035), mat('#8fd8ff', { rough: 0.6, glow: 0.2 })).add(pipe([[-0.82, -0.5, 0.05], [-0.2, -0.12, 0.06], [0.6, 0.32, 0.05]], 0.025, 24), CREAM);
  return [log, rock, pumpkin, feather].map((m) => m.done());
}

function bakery(): T.Group[] {
  const d = photo('donut', { yaw: 0, pitch: 0, margin: 16, sharp: 1.5 });
  d.add(ring(0.94, 0.56, 72, 26), mat('#e0a25c', { rough: 0.55, coat: 0.3 }), [0, 0, 0], [0, 0, 0], [1, 1, 0.8]);
  // The icing lies on the front, with a wavy edge.
  const ice = new T.TorusGeometry(0.94, 0.5, 26, 110);
  const p = ice.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getY(i), p.getX(i));
    const r = Math.hypot(p.getX(i), p.getY(i));
    const out = 1 + 0.045 * Math.sin(a * 9) * Math.max(0, (r - 0.94) * 2);
    p.setXYZ(i, p.getX(i) * out, p.getY(i) * out, p.getZ(i) * 0.8 + 0.12);
  }
  ice.computeVertexNormals();
  ice.deleteAttribute('uv');
  d.add(ice, mat('#ff8fbc', { rough: 0.18, coat: 1 }));
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996;
    const r = 0.94 + 0.3 * Math.sin(i * 5.3);
    d.add(new T.CapsuleGeometry(0.035, 0.13, 4, 10).deleteAttribute('uv') as T.BufferGeometry, soft(['#ffffff', '#ffe27a', '#5fc9f0', '#7ed67a', '#ff5f6d'][i % 5]), [Math.cos(a) * r, Math.sin(a) * r, 0.12 + 0.8 * Math.sqrt(0.25 - (r - 0.94) ** 2) + 0.015], [0, 0, i * 1.7]);
  }

  const m = photo('bakery', { ...standing(440, 0), margin: 40 });
  m.add(box(4.1, 3.8, 2.2, 0.14, 3), mat('#ffd9c2', { rough: 0.7 }), [0, 1.9, 0]).add(box(4.6, 0.46, 2.6, 0.16, 4), soft('#ff8a7a'), [0, 3.86, 0]);
  m.add(box(1.9, 1.5, 0.14, 0.12, 3), FRAME, [-0.76, 1.42, 1.1]).add(box(1.62, 1.22, 0.14, 0.08), PANE, [-0.76, 1.42, 1.14]);
  m.add(cut(outline([[-0.6, 0], [0.6, 0], [0.6, 2.2], [-0.6, 2.2]], 0.3), 0, 0.12, 0.04), FRAME, [1.18, 0, 1.1]).add(cut(outline([[-0.46, 0], [0.46, 0], [0.46, 2.04], [-0.46, 2.04]], 0.24), 0, 0.14, 0.04), soft('#25a7a5'), [1.18, 0, 1.14]).add(ball(0.08, 14), GOLD, [0.88, 1.0, 1.34]);
  ['#ff8fbc', '#fff3df', '#a86a45'].forEach((c, i) => m.add(ring(0.17, 0.1, 30, 12), soft(c), [-1.24 + i * 0.48, 1.05, 1.28]));
  for (let i = 0; i < 7; i++) { const look = i % 2 ? CREAM : soft('#ff8fbc'); m.add(box(0.6, 0.09, 0.95, 0.04), look, [-1.8 + i * 0.6, 2.92, 1.5], [0.5, 0, 0]).add(rod(0.3, 0.09, 'z', 26), look, [-1.8 + i * 0.6, 2.58, 1.95]); }
  return [d.done(), m.done()];
}

function snack(): T.Group[] {
  const jar = photo('jar', { yaw: 0, pitch: 0.12, margin: 16, sharp: 1.7 });
  const jam = mat('#e0344f', { rough: 0.12, coat: 1, glow: 0.12 });
  jar.add(turned([[0, -1.03], [0.7, -1.03], [0.82, -0.92], [0.84, -0.6], [0.84, 0.18], [0.76, 0.42], [0.58, 0.55], [0.58, 0.62], [0, 0.62]], 48), jam);
  jar.add(turned([[0.56, 0.56], [0.62, 0.56], [0.62, 0.9], [0.55, 0.9], [0.55, 0.6]], 44), mat('#dff4ff', { rough: 0.08, coat: 1 })).add(rod(0.55, 0.1, 'y', 40), jam, [0, 0.74, 0]);
  // A cream label with a heart, a shine down the side.
  jar.add(cut(outline([[-0.5, -0.36], [0.5, -0.36], [0.5, 0.36], [-0.5, 0.36]], 0.14), 0, 0.08, 0.03), CREAM, [0, -0.32, 0.8]);
  for (const s of [-1, 1]) jar.add(ball(1, 20), jam, [s * 0.09, -0.25, 0.9], [0, 0, s * -0.65], [0.13, 0.2, 0.05]);
  jar.add(ball(1, 16), mat('#ffffff', { flat: true, alpha: 0.6, name: 'no-shadow-shine' }), [-0.62, -0.1, 0.6], [0, -0.7, 0], [0.05, 0.4, 0.02]);
  const lid = photo('lid', { yaw: 0, pitch: 0.2, margin: 14, sharp: 1.7 });
  lid.add(turned([[0, -0.2], [0.74, -0.2], [0.78, -0.15], [0.78, 0.12], [0.7, 0.2], [0, 0.22]], 48), GOLD);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; lid.add(rod(0.03, 0.26, 'y', 8), mat('#e0a21f', { rough: 0.4 }), [Math.sin(a) * 0.78, -0.02, Math.cos(a) * 0.78]); }
  const stump = photo('stump', { ...standing(170, 0), pitch: 0.24 });
  stump.add(turned([[0, 0], [1.6, 0], [1.42, 0.16], [1.3, 0.5], [1.32, 1.06], [1.26, 1.12], [0, 1.12]], 40), mat('#b57c4f', { rough: 0.8 })).add(rod(1.2, 0.04, 'y', 44), mat('#eac394', { rough: 0.7 }), [0, 1.12, 0]);
  for (const r of [0.35, 0.7, 1.0]) stump.add(ring(r, 0.02, 40, 6), mat('#cf9d68', { rough: 0.8 }), [0, 1.145, 0], [Math.PI / 2, 0, 0]);
  const toast = photo('toast', { yaw: -0.2, pitch: 0.1, margin: 14, sharp: 1.6 });
  const slice: P2[] = [[-0.5, -0.6], [0.5, -0.6], [0.5, 0.05], [0.62, 0.3], [0.45, 0.56], [0, 0.6], [-0.45, 0.56], [-0.62, 0.3], [-0.5, 0.05]];
  toast.add(cut(outline(slice, 0.14), -0.12, 0.1, 0.05), mat('#d99a5c', { rough: 0.8 })).add(cut(outline(slice.map(([x, y]) => [x * 0.86, y * 0.86]), 0.12), 0.06, 0.14, 0.03), mat('#ffdfa8', { rough: 0.8 }));
  toast.add(dome((a) => 0.41 + 0.018 * Math.sin(a * 6), 0.12, 3, undefined, 50, 10), jam, [0, 0, 0.13], [0, 0, 0], [0.95, 1.05, 1]);
  return [jar, lid, stump, toast].map((m) => m.done());
}

function halfBridge(): T.Group {
  const m = photo('bridge', { yaw: 0, pitch: 0.2, margin: 24, sharp: 1.3 });
  // (Its deck lies 90 px below the picture's upper edge.)
  const y = -0.22;
  for (let i = 0; i < 13; i++) m.add(box(0.385, 0.14, 1.5, 0.05), i % 2 ? WOOD : soft('#e6ad70'), [-2.4 + i * 0.4, y, 0]);
  for (const z of [-0.6, 0.6]) m.add(rod(0.08, 5.1, 'x', 12), WOOD_DARK, [0, y - 0.13, z]);
  for (const x of [-2.4, -0.8, 0.8, 2.4]) m.add(rod(0.075, 0.72, 'y', 14), WOOD_DARK, [x, y + 0.36, -0.68]).add(ball(0.1, 14), GOLD, [x, y + 0.75, -0.68]);
  for (const x of [-1.6, 0, 1.6]) m.add(pipe([[x - 0.8, y + 0.62, -0.68], [x, y + 0.46, -0.68], [x + 0.8, y + 0.62, -0.68]], 0.035, 14), CREAM);
  return m.done();
}

function gear(): T.Group[] {
  // The very same mitt and boot, twice.
  const pair = (key: string, i: 0 | 1, at: N3, apart: number, k: number) => {
    const m = photo(key, { yaw: 0, pitch: 0.12, margin: 24, sharp: 1.6 });
    for (const s of [-1, 1]) for (const o of tugGear(new Model('x'), new Model('y'))[i].children as T.Mesh[]) {
      const g = o.geometry.clone();
      if (i === 0) g.rotateX(Math.PI).rotateY(Math.PI);
      g.scale(s * k, k, k);
      if (s < 0) { const x = g.index!; for (let n = 0; n < x.count; n += 3) { const t = x.getX(n); x.setX(n, x.getX(n + 1)); x.setX(n + 1, t); } g.computeVertexNormals(); }
      m.add(g, o.material as T.Material, [at[0] + s * apart, at[1], at[2]], [0, i ? s * 0.35 : 0, 0]);
    }
    return m.done();
  };
  return [pair('mitts', 0, [0, -0.66, 0], 0.62, 0.92), pair('boots', 1, [0, 0.4, 0], 0.62, 1.35), clothCape('strong')];
}

function places(): T.Group[] {
  const sky = (m: Model) => m.add(fading(80, 30, '#58b8f4', '#e6f7ff'), flat, [0, 6, -16]);
  const tuft = (m: Model, [x, y, z]: N3) => { for (const [d, t] of [[-0.09, 0.35], [0, 0], [0.09, -0.35]]) m.add(ball(1, 10), LEAF, [x + d, y + 0.1, z], [0, 0, t], [0.045, 0.2, 0.04]); };
  const bloom = (m: Model, [x, y, z]: N3, color: string) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; m.add(ball(0.08, 10), soft(color), [x + Math.cos(a) * 0.1, y + 0.1, z + Math.sin(a) * 0.1], [0, 0, 0], [1, 0.6, 1]); } m.add(ball(0.065, 10), soft('#ffcf3f'), [x, y + 0.14, z]); };
  // (The far ones throw no shadow: it would lie on the hills behind them like a stain.)
  const tree = (m: Model, x: number, y: number, z: number, k: number, far = false) => { const leaves = far ? mat('#69bf55', { rough: 0.8, name: 'no-shadow-tree' }) : LEAF; m.add(rod(0.16 * k, 1.4 * k, 'y', 14), mat('#b57c4f', { rough: 0.8, name: far ? 'no-shadow-trunk' : undefined }), [x, y + 0.6 * k, z]); for (const [a, b, r] of [[0, 1.9, 0.8], [-0.45, 1.5, 0.52], [0.48, 1.52, 0.54]]) m.add(ball(r * k, 24), leaves, [x + a * k, y + b * k, z]); };
  const land = (m: Model, line: N3[], z0: number, z1: number, look: T.Material, r: number, down = -14, up = 0) => m.add(cut(outline([...line.map(([x, y]): P2 => [x, y + up]), [line[line.length - 1][0], down], [line[0][0], down]], r), z0, z1, 0.12), look);

  // THE HILL: flat on the left, up to the bakery on the right; a sandy path to roll on.
  const hill = place('strong.bg-hill', 900);
  sky(hill.m);
  puffs(hill.m, [[-6, 7.4, 1.05], [-0.6, 8.6, 0.75], [6.6, 9.2, 0.9]], -9);
  for (const [x, r, c] of [[-9, 6, '#b5e39a'], [-1, 7, '#a9dc8c'], [9, 6.5, '#b5e39a']] as Array<[number, number, string]>) hill.m.add(ball(1, 50), mat(c, { rough: 0.95 }), [x, -2.2, -11], [0, 0, 0], [r, 5.6, 2]);
  for (const [x, y, k] of [[-8.6, 1.0, 1.0], [-6.7, 0.5, 0.8], [-1.2, 1.3, 0.85], [0.6, 0.9, 0.7]]) tree(hill.m, x, y, -8.9, k, true);
  const profile: P2[] = [[-400, 1132], [600, 1132], [700, 1108], [1290, 818], [1400, 782], [2400, 782]];
  const line = profile.map(([x, y]) => hill.wall(x, y));
  land(hill.m, line, -4.4, 0, GRASS, 0.7);
  land(hill.m, line, -1.75, -0.35, mat('#f0dcc2', { rough: 0.95 }), 0.7, -14, 0.035);
  for (let i = 0; i < 22; i++) { const p = hill.wall(60 + i * 90, Math.max(870 + (i % 4) * 62, 1190 - i * 14) + 40); (i % 3 ? tuft : bloom)(hill.m, [p[0], p[1], 0.02], ['#ff8fb0', '#fff8ea', '#b48ff0'][i % 3]); }

  // THE RIVER: two high banks, blue water in between.
  const river = place('strong.bg-river', 900);
  sky(river.m);
  puffs(river.m, [[-5.4, 7.2, 1.05], [5.2, 8.0, 0.95], [0.4, 9.2, 0.6]], -9);
  for (const [x, r, c] of [[-8, 6, '#b5e39a'], [0, 7, '#a9dc8c'], [8, 6, '#b5e39a']] as Array<[number, number, string]>) river.m.add(ball(1, 50), mat(c, { rough: 0.95 }), [x, -2.6, -12], [0, 0, 0], [r, 5.2, 2]);
  const low = river.wall(1000, 1250)[1];
  river.m.add(sheet(60, 30), mat('#5cbcf0', { rough: 0.08, coat: 1, glow: 0.12, glowColor: '#8fdcff' }), [0, low, 0], [-Math.PI / 2, 0, 0]);
  for (const [x, z, r] of [[-1.6, 1.2, 0.8], [2.4, 0.4, 1.0], [0.6, -2.6, 0.9], [-2.6, -4, 0.8], [2.6, -5.4, 0.7]]) river.m.add(ring(r, 0.025, 50, 6), mat('#c9f0ff', { flat: true, alpha: 0.6, name: 'no-shadow-ripple' }), [x, low + 0.04, z], [Math.PI / 2, 0, 0], [1.6, 0.7, 1]);
  for (const s of [-1, 1]) {
    const edge = [river.wall(1000 + s * 1500, 862), river.wall(1000 + s * 512, 862)];
    if (s > 0) edge.reverse();
    land(river.m, edge, -5, 0, GRASS, 0.35);
    // (Under the grass: earth, with a few stones.)
    land(river.m, [river.wall(1000 + s * 1500, 925), river.wall(1000 + s * 520, 925)].sort((a, b) => a[0] - b[0]), -4.8, 0.06, mat('#c48f5e', { rough: 0.95 }), 0.3);
    for (let i = 0; i < 6; i++) { const p = river.wall(1000 + s * (590 + ((i * 173) % 400)), 990 + ((i * 97) % 300)); river.m.add(ball(0.2 + 0.05 * (i % 3), 14), mat('#d9b48a', { rough: 0.9 }), [p[0], p[1], 0.06], [0, 0, i], [1.3, 0.8, 0.4]); }
    for (let i = 0; i < 6; i++) { const [x, y] = river.wall(1000 + s * (580 + i * 72), 862); (i % 3 ? tuft : bloom)(river.m, [x, y, -1.2 - (i % 3) * 0.9], ['#ff8fb0', '#fff8ea', '#b48ff0'][i % 3]); }
    tree(river.m, river.wall(1000 + s * 860, 862)[0], river.wall(1000, 862)[1], -3.9, 1.15);
  }
  return [hill.m.done(), river.m.done()];
}

export const strong = (): T.Group[] => [bus(), ...onTheRoad(), ...bakery(), ...snack(), halfBridge(), ...gear(), ...places()];
