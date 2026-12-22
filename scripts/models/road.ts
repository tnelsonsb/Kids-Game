/** THE ROAD JOB (picture group "road"): the road in layers, gravel, and what stands beside it. */
import * as T from 'three';
import { clod as lump, cone, piles, soft, standing } from './construction.ts';
import { CHROME, DARK, RED, STEEL, WHITE } from './look.ts';
import { bar, bedLoad, ORANGE, roadMachines, slab } from './machines.ts';
import { bare, patch, photosOf } from './photos.ts';
import { ball, box, cut, mat, type Model, outline, pipe, rod, turned } from './tools.ts';

const photo = photosOf('road');
const GRAVEL = mat('#a9a49b', { rough: 0.95 });
const STONES = [mat('#7f7a72', { rough: 0.95 }), mat('#d0cbc2', { rough: 0.95 }), mat('#97928a', { rough: 0.95 })];

/**
 * One long picture per layer (2700 x 220): the road lies flat, seen from above at an angle.
 * Every layer has the same view, so pieces of one sit exactly on the other.
 */
const PITCH = 0.42;
const LONG = 27.6;
const DEEP = 1.62 / Math.sin(PITCH);
const strip = (key: string): Model => photo(key, { yaw: 0, pitch: PITCH, distance: 400, margin: 0, at: [0, -0.05] });

/** A tire mark: a plain little block (there are hundreds). */
const flat = bare(new T.BoxGeometry(0.26, 0.02, 0.2));

function layers(): T.Group[] {
  const bed = strip('road-bed');
  const dirt = mat('#b9773f', { rough: 0.95 });
  const dark = mat('#8f5a2e', { rough: 0.95 });
  bed.add(box(LONG, 0.1, DEEP, 0.03), dirt, [0, -0.05, 0]);
  for (const z of [-1, 1]) {
    bed.add(rod(0.1, LONG, 'x', 10), mat('#c98a52', { rough: 0.95 }), [0, 0.01, z * (DEEP / 2 - 0.1)], [0, 0, 0], [1, 0.8, 1]);
    for (let i = 0; i < 62; i++) for (const s of [-0.17, 0.17]) bed.add(flat, dark, [-13.6 + i * 0.44, 0.005, z * 0.85 + s], [0, s * 2, 0]);
  }
  for (let i = 0; i < 70; i++) bed.add(ball(0.07 + (i % 3) * 0.03, 7), i % 2 ? dark : dirt, [((i * 7.31) % 27) - 13.5, 0.01, (((i * 3.7) % 3.4) - 1.7)], [0, i, 0], [1.3, 0.7, 1]);

  const gravel = strip('road-gravel');
  gravel.add(box(LONG, 0.16, DEEP, 0.05), GRAVEL, [0, -0.02, 0]);
  for (let i = 0; i < 620; i++) {
    const [x, z] = [((i * 0.61803) % 1) * 27.2 - 13.6, (((i * 0.3819 + Math.floor(i / 7) * 0.173) % 1) - 0.5) * (DEEP - 0.3)];
    gravel.add(ball(0.09 + ((i * 5) % 4) * 0.022, 6), STONES[i % 3], [x, 0.06, z], [i, i * 2, 0], [1.25, 0.8, 1]);
  }

  const smooth = strip('road-smooth');
  smooth.add(box(LONG, 0.12, DEEP, 0.03), mat('#646974', { rough: 0.7, coat: 0.25 }), [0, -0.06, 0]);
  const kerb = [mat('#efeae0', { rough: 0.7 }), mat('#ddd6c8', { rough: 0.7 })];
  for (const z of [-1, 1]) for (let i = 0; i < 28; i++) smooth.add(box(0.97, 0.2, 0.3, 0.05), kerb[i % 2], [-13.5 + i, 0.04, z * (DEEP / 2 - 0.15)]);

  const lines = strip('road-lines');
  for (let x = 20; x < 2700; x += 190) lines.add(box(1.1, 0.03, 0.4, 0.014), mat('#ffd93a', { rough: 0.5, glow: 0.15 }), [(x + 55 - 1350) / 100, 0.012, 0]);
  return [bed, gravel, smooth, lines].map((m) => m.done());
}

function decorations(): T.Group[] {
  const out: T.Group[] = [];
  const make = (id: string, h: number, fill: (m: Model) => void, yaw = -0.3) => { const m = photo(`deco-${id}`, standing(h, yaw)); fill(m); out.push(m.done()); };
  make('cone', 120, (m) => {
    m.add(cone, ORANGE, [0, 0.02, 0], [0, 0, 0], [1, 1.2, 1]);
    m.add(turned([[0.235, 0.36], [0.245, 0.36], [0.19, 0.58], [0.18, 0.58]], 28), WHITE, [0, 0.02, 0], [0, 0, 0], [1.1, 1.2, 1.1]);
    m.add(box(0.8, 0.12, 0.8, 0.05), ORANGE, [0, 0.06, 0]);
  });
  make('sign', 220, (m) => {
    m.add(rod(0.06, 1.3, 'y', 16), CHROME, [0, 0.65, 0]);
    m.add(rod(0.16, 0.08, 'y', 20), STEEL, [0, 0.04, 0]);
    m.add(rod(0.46, 0.1, 'z', 40), WHITE, [0, 1.62, 0.05]);
    m.add(rod(0.41, 0.12, 'z', 40), soft('#4fb0f5'), [0, 1.62, 0.06]);
    m.add(cut(outline([[-0.26, 0.07], [0.04, 0.07], [0.04, 0.22], [0.3, 0], [0.04, -0.22], [0.04, -0.07], [-0.26, -0.07]], 0.02), 0, 0.05, 0.015), WHITE, [0, 1.62, 0.11]);
  });
  make('tree', 240, (m) => {
    m.add(rod(0.17, 1, 'y', 18, 0.12), mat('#a06a3c', { rough: 0.85 }), [0, 0.5, 0]);
    const g = [mat('#5fbd4f', { rough: 0.8 }), mat('#74ce60', { rough: 0.8 })];
    [[0, 1.5, 0, 0.62], [-0.4, 1.3, 0.05, 0.42], [0.42, 1.28, 0.05, 0.42], [0, 1.95, 0, 0.42], [-0.28, 1.72, 0.2, 0.4], [0.3, 1.74, 0.18, 0.4], [0.02, 1.2, 0.28, 0.4]].forEach(([x, y, z, r], i) => m.add(ball(r, 28), g[i % 2], [x, y, z]));
    for (const [x, y, z] of [[-0.35, 1.45, 0.5], [0.3, 1.75, 0.57], [0.2, 1.2, 0.66], [-0.1, 1.95, 0.5], [0.6, 1.36, 0.42]]) m.add(ball(0.095, 16), RED, [x, y, z]);
  });
  make('lamp', 300, (m) => {
    const x = -0.25;
    m.add(pipe([[x, 0.05, 0], [x, 1.4, 0], [x, 2.55, 0], [x + 0.12, 2.8, 0], [x + 0.36, 2.86, 0], [x + 0.56, 2.8, 0]], 0.055, 40), STEEL);
    m.add(turned([[0.2, 0], [0.2, 0.08], [0.1, 0.2], [0.07, 0.4], [0, 0.4]], 24), STEEL, [x, 0, 0]);
    m.add(turned([[0.26, -0.14], [0.24, -0.02], [0.1, 0.12], [0, 0.14]], 26), DARK, [x + 0.58, 2.7, 0]);
    m.add(ball(0.17, 22), mat('#fff0a8', { glow: 0.7, rough: 0.2 }), [x + 0.58, 2.55, 0]);
  });
  make('light', 280, (m) => {
    m.add(rod(0.06, 1.4, 'y', 16), CHROME, [0, 0.7, 0]);
    m.add(rod(0.17, 0.08, 'y', 20), STEEL, [0, 0.04, 0]);
    m.add(box(0.62, 1.48, 0.44, 0.12, 4), DARK, [0, 1.96, 0]);
    [['#ff5a4d', 2.41], ['#ffd12e', 1.96], ['#5fd84f', 1.51]].forEach(([c, y]) => {
      m.add(ball(0.17, 24), mat(c as string, { glow: 0.35, rough: 0.15, coat: 1 }), [0, y as number, 0.2], [0, 0, 0], [1, 1, 0.55]);
      m.add(new T.CylinderGeometry(0.21, 0.21, 0.2, 24, 1, true, Math.PI / 2, Math.PI).deleteAttribute('uv'), mat('#3a3f49', { rough: 0.5, both: true }), [0, y as number, 0.3], [Math.PI / 2, 0, 0]);
    });
  });
  make('bench', 120, (m) => {
    const wood = mat('#d99a55', { rough: 0.7 });
    patch(m, 0.95, 0.4);
    for (const z of [-0.12, 0.08, 0.28]) m.add(box(1.6, 0.08, 0.17, 0.03), wood, [0, 0.44, z]);
    for (const y of [0.68, 0.92]) m.add(box(1.6, 0.18, 0.08, 0.03), wood, [0, y, -0.26 - (y - 0.6) * 0.2]);
    for (const x of [-0.62, 0.62]) {
      bar(m, STEEL, [x * 100, 0, 0.3], [x * 100, -42, 0.26], 0.04, 10);
      bar(m, STEEL, [x * 100, 0, -0.22], [x * 100, -104, -0.38], 0.04, 10);
      slab(m, STEEL, x * 100 - 4, -42, x * 100 + 4, -36, -0.24, 0.34, 0.02);
    }
  });
  return out;
}

export function road(): T.Group[] {
  return [...layers(), ...roadMachines(), ...piles('road.gravel', GRAVEL, STONES), lump('road.gravel-clod', GRAVEL, STONES[0]), bedLoad('road.bed-gravel', GRAVEL, 130, STONES), ...decorations()];
}
