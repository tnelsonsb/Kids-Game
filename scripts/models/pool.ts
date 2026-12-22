/** THE SWIMMING POOL JOB (picture group "pool"). */
import * as T from 'three';
import { hole, lying, slanted, soft, standing } from './construction.ts';
import { CHROME, RED, STEEL, WHITE } from './look.ts';
import { bar, ORANGE, slab, YELLOW } from './machines.ts';
import { patch, photosOf } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('pool');
const STONE = mat('#f3eee4', { rough: 0.7 });
const SEAM = mat('#d8d1c3', { rough: 0.8 });
const TILE = [mat('#a9e4f6', { rough: 0.25, coat: 0.8 }), mat('#86d2ee', { rough: 0.25, coat: 0.8 })];
const WATER = mat('#4bbcf4', { rough: 0.12, coat: 1, glow: 0.12 });
const FOAM = mat('#b5e8ff', { rough: 0.2, coat: 1, glow: 0.2 });
/** Takes the paint: the whole picture is tinted. */
export const PLAIN = mat('#ffffff', { rough: 0.4, coat: 0.5, glow: 0.14, glowColor: '#9cc8ff' });
export const SHADE = mat('#d9dee6', { rough: 0.5 });

/** Part of a ring (for stripes): from angle a, `long` round. */
const arc = (r: number, thick: number, long: number) => { const g = new T.TorusGeometry(r, thick, 14, 12, long); g.deleteAttribute('uv'); return g; };

function water(): T.Group[] {
  const shell = photo('pool-shell', lying(340, 290));
  patch(shell, 2.86, 2.1);
  hole(shell, STONE, TILE[0], (m) => {
    const [rx, rz] = [2.72, 0.58 / Math.sin(0.3)];
    // Tiles round the wall, the lines between the rim's stones.
    for (let i = 0; i < 44; i++) for (let r = 0; r < 4; r++) {
      const a = (i / 44) * Math.PI * 2;
      const k = 0.845 - r * 0.016;
      m.add(box(0.33, 0.19, 0.03, 0.01, 1), TILE[(i + r) % 2], [Math.cos(a) * k * rx, -0.13 - r * 0.21, Math.sin(a) * k * rz], [0, Math.atan2(rx * Math.cos(a), rz * Math.sin(a)), 0]);
    }
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; m.add(box(0.045, 0.02, 0.36, 0.005, 1), SEAM, [Math.cos(a) * 0.92 * rx, 0.125, Math.sin(a) * 0.92 * rz], [0, Math.atan2(rx * Math.cos(a), rz * Math.sin(a)), 0]); }
  }, false);

  const full = photo('pool-water', lying(86, 43));
  const W: N3 = [2.32, 1, 0.47 / Math.sin(0.3)];
  full.add(turned([[1, -0.03], [0.985, 0.02], [0, 0.02]], 64), WATER, [0, 0, 0], [0, 0, 0], W);
  for (const [x, z, s] of [[-1.2, -0.4, 0.42], [0.85, -0.6, 0.5], [0.2, 0.55, 0.46], [-0.75, 0.75, 0.24], [1.55, 0.3, 0.26]]) full.add(ring(1, 0.05, 36, 6), FOAM, [x, 0.02, z], [Math.PI / 2, 0, 0], [s, s * 0.8, 0.5]);

  // Worn by Bear in the water (these stay 3D: they go round him).
  const ripple = new Model('pool.ripple');
  const tip = 0.12;
  ripple.add(turned([[0.82, -0.02], [0.82, 0.01], [0, 0.01]], 44), WATER, [0, 0, 0], [tip, 0, 0]);
  for (const r of [0.8, 0.6]) ripple.add(ring(r, 0.018, 44, 6), FOAM, [0, 0.012, 0], [Math.PI / 2 + tip, 0, 0]);
  const float = new Model('pool.float-ring');
  float.add(ring(0.58, 0.2, 44, 16), RED, [0, 0, 0], [Math.PI / 2 + tip, 0, 0]);
  for (let i = 0; i < 4; i++) float.add(arc(0.58, 0.206, 0.5), WHITE, [0, 0, 0], [Math.PI / 2 + tip, 0, (i * Math.PI) / 2 + 0.55]);
  return [shell, full, ripple, float].map((m) => m.done());
}

function pieces(): T.Group[] {
  // The hose, its tap on a post: the nozzle stays exactly at its old spot (16, 118).
  const hose = photo('hose', slanted(380, 200, 0, 0));
  slab(hose, STEEL, 320, 62, 350, 190, -0.3, 0, 0.07);
  slab(hose, SEAM, 306, 180, 364, 194, -0.45, 0.12, 0.05);
  hose.add(ring(0.19, 0.055, 28), RED, [3.35, -0.5, 0.06]);
  for (const a of [0, Math.PI / 2]) hose.add(rod(0.035, 0.36, 'x', 10), RED, [3.35, -0.5, 0.06], [0, 0, a]);
  hose.add(rod(0.07, 0.2, 'z', 14), CHROME, [3.35, -0.5, -0.03]);
  const green = mat('#4fb553', { rough: 0.4, coat: 0.6 });
  hose.add(pipe([[3.3, -1.2, 0], [2.8, -1.24, 0.02], [2.5, -1.6, 0.05], [2.2, -1.86, 0.1], [1.8, -1.86, 0.12], [1.3, -1.72, 0.1], [1.22, -1.4, 0.05], [1.05, -1.2, 0], [0.7, -1.18, 0], [0.34, -1.18, 0]], 0.1, 90), green);
  hose.add(turned([[0, -0.2], [0.12, -0.2], [0.12, -0.02], [0.08, 0.17], [0.06, 0.17]], 22), YELLOW, [0.27, -1.18, 0], [0, 0, Math.PI / 2]);

  const board = photo('diving-board', slanted(330, 170, 0, 0));
  board.add(cut(outline([[2.36, -1.66], [2.48, -0.84], [3.02, -0.84], [3.14, -1.66]], 0.05), -0.75, 0, 0.05), PLAIN);
  for (const y of [110, 138]) slab(board, SHADE, 250, y - 4, 302, y + 4, -0.02, 0.03, 0.01);
  slab(board, PLAIN, 8, 62, 324, 84, -0.8, 0.05, 0.09);
  slab(board, SHADE, 24, 57, 200, 63, -0.62, -0.13, 0.02);
  for (const x of [262, 292]) board.add(ball(0.05, 12), SHADE, [x / 100, -0.6, -0.1]);

  const ladder = photo('pool-ladder', slanted(130, 180, 0, 0));
  for (const x of [18, 64]) ladder.add(pipe([[x / 100, -1.76, 0], [x / 100, -1.1, 0], [x / 100, -0.45, 0], [x / 100 + 0.12, -0.2, 0], [x / 100 + 0.36, -0.13, 0], [x / 100 + 0.52, -0.16, -0.02]], 0.065, 40), CHROME);
  for (const y of [90, 126, 160]) slab(ladder, STEEL, 18, y, 64, y + 11, -0.13, 0.09, 0.03);

  const umbrella = photo('umbrella', { yaw: -0.2, pitch: 0.1, margin: 40, at: [0, -1.55] });
  patch(umbrella, 0.5, 0.35);
  umbrella.add(rod(0.05, 2.9, 'y', 16), SHADE, [0, 1.4, 0]);
  umbrella.add(turned([[0.3, 0], [0.3, 0.1], [0.12, 0.2], [0, 0.2]], 28), PLAIN);
  for (let i = 0; i < 8; i++) {
    const g = new T.SphereGeometry(1, 8, 10, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI * 0.47);
    g.deleteAttribute('uv');
    umbrella.add(g, i % 2 ? mat('#ffffff', { rough: 0.6, both: true, glow: 0.14, glowColor: '#9cc8ff' }) : mat('#d5dae2', { rough: 0.6, both: true }), [0, 1.95, 0], [0, 0, 0], [1.22, 0.98, 1.22]);
  }
  umbrella.add(ball(0.09, 16), YELLOW, [0, 2.98, 0]);
  return [hose, board, ladder, umbrella].map((m) => m.done());
}

/** A ball in colored slices. */
export function beachBall(m: Model, colors: string[], r = 0.47): Model {
  colors.forEach((c, i) => {
    const g = new T.SphereGeometry(r, 8, 24, (i * Math.PI * 2) / colors.length, (Math.PI * 2) / colors.length);
    g.deleteAttribute('uv');
    m.add(g, soft(c), [0, 0, 0], [0.75, 0.2, 0.35]);
  });
  const up = new T.Vector3(0, r, 0).applyEuler(new T.Euler(0.75, 0.2, 0.35));
  return m.add(ball(0.1, 16), WHITE, [up.x, up.y, up.z], [0.75, 0, 0], [1, 0.4, 1]);
}

function decorations(): T.Group[] {
  const out: T.Group[] = [];
  const make = (id: string, how: Parameters<typeof photo>[1], fill: (m: Model) => void) => { const m = photo(`deco-${id}`, how); fill(m); out.push(m.done()); };
  const facing = { yaw: -0.22, pitch: 0.14, margin: 14 };
  make('duck', standing(100, 0.35), (m) => {
    const y = soft('#ffd23f');
    m.add(ball(0.36, 28), y, [0.06, 0.32, 0], [0, 0, 0.12], [1.22, 0.85, 0.95]);
    m.add(ball(0.16, 20), y, [0.48, 0.5, 0], [0, 0, 0.7], [1.3, 0.7, 0.9]);
    m.add(ball(0.25, 28), y, [-0.18, 0.7, 0]);
    m.add(ball(0.13, 18), ORANGE, [-0.43, 0.66, 0], [0, 0, 0], [1.1, 0.45, 1.1]);
    for (const s of [-1, 1]) {
      m.add(ball(0.045, 14), mat('#2c2230', { rough: 0.15, coat: 1 }), [-0.3, 0.77, s * 0.18]);
      m.add(ball(0.22, 20), soft('#ffc42e'), [0.12, 0.36, s * 0.31], [0, 0, 0.3], [1.15, 0.7, 0.35]);
    }
  });
  make('beachball', facing, (m) => beachBall(m, ['#ffffff', '#5fb8f7', '#ffffff', '#7ed957', '#ffffff', '#ff8fc8']));
  make('palm', standing(260, -0.2), (m) => {
    m.add(turned([[0, 0], [0.3, 0], [0.42, 0.5], [0.45, 0.5], [0.45, 0.6], [0.36, 0.6], [0.34, 0.54], [0, 0.54]], 32), ORANGE);
    const trunk = mat('#b07a48', { rough: 0.85 });
    for (let i = 0; i < 8; i++) m.add(turned([[0.1, 0], [0.13, 0.16], [0, 0.16]], 16), trunk, [0.05 * Math.sin(i * 0.5) - 0.02, 0.52 + i * 0.155, 0]);
    const leaf = [mat('#5fbd4f', { rough: 0.6 }), mat('#74ce60', { rough: 0.6 })];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const up = i % 2 ? 0.5 : 0.2;
      for (let k = 0; k < 4; k++) {
        const t = (k + 0.5) / 4;
        const r = t * 0.86;
        const y = 1.78 + up * t * 1.5 - t * t * 0.95;
        m.add(ball(1, 12), leaf[i % 2], [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, Math.atan2(up * 1.5 - t * 1.9, 0.86)], [0.17, 0.035, 0.15 * (1 - t * 0.55)]);
      }
    }
    for (const [x, z] of [[-0.1, 0.12], [0.1, 0.12], [0, 0.18]]) m.add(ball(0.085, 14), mat('#8a5a3c', { rough: 0.8 }), [x, 1.7, z]);
  });
  make('lifering', facing, (m) => {
    m.add(ring(0.37, 0.14, 44, 18), RED);
    for (let i = 0; i < 4; i++) m.add(arc(0.37, 0.146, 0.5), WHITE, [0, 0, 0], [0, 0, (i * Math.PI) / 2 + 0.53]);
  });
  make('starfish', facing, (m) => {
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 5; m.add(ball(1, 20), ORANGE, [Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0], [0, 0, a], [0.29, 0.13, 0.1]); }
    m.add(ball(0.21, 22), ORANGE, [0, 0, 0], [0, 0, 0], [1, 1, 0.62]);
    for (let i = 0; i < 15; i++) { const a = Math.PI / 2 + ((i % 5) * Math.PI * 2) / 5; const r = 0.12 + Math.floor(i / 5) * 0.13; m.add(ball(0.028, 8), mat('#ffdcae', { rough: 0.6 }), [Math.cos(a) * r, Math.sin(a) * r, 0.14 - r * 0.12]); }
  });
  make('shell', facing, (m) => {
    const pink = [soft('#ff8fc8'), soft('#ffb0d8')];
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; m.add(ball(1, 18), pink[i % 2], [Math.sin(a) * 0.4, -0.38 + Math.cos(a) * 0.4, 0.05 - Math.abs(i - 3) * 0.02], [0, 0, -a], [0.13, 0.42, 0.14]); }
    m.add(ball(0.15, 18), pink[0], [0, -0.38, 0], [0, 0, 0], [1.5, 0.6, 0.8]);
  });
  return out;
}

export function pool(): T.Group[] {
  return [...water(), ...pieces(), ...decorations()];
}
