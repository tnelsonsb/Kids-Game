/**
 * HIDE AND SEEK: what the moles hide behind (a box, a barrel, a pot of flowers, a little tent; the bush is the egg hunt's),
 * and the leaf one of them wears.
 */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { photosOf, star } from './photos.ts';
import { GOLD } from './swing.ts';
import { ball, box, cut, mat, outline, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('hideseek');
const CREAM = soft('#fff3df');

export function hideseek(): T.Group[] {
  const stand = { ...standing(232, -0.2), pitch: 0.2 };
  const b = photo('box', stand);
  const card = mat('#dda566', { rough: 0.85 });
  const pale = mat('#eebd84', { rough: 0.85 });
  b.add(box(2.1, 1.7, 1.3, 0.05), card, [0, 0.85, 0]).add(box(0.95, 0.06, 1.25, 0.02), pale, [-1.32, 1.86, 0], [0, 0, -0.45]).add(box(0.95, 0.06, 1.25, 0.02), pale, [1.32, 1.86, 0], [0, 0, 0.45]);
  b.add(box(2.0, 0.55, 0.06, 0.02), pale, [0, 1.9, 0.72], [0.4, 0, 0]).add(cut(outline(star(0.42, 0.23), 0.08), 0, 0.08, 0.03), GOLD, [0, 0.78, 0.63]);

  const k = photo('barrel', stand);
  const wood = mat('#bd7b43', { rough: 0.6, coat: 0.25 });
  k.add(turned([[0, 0], [0.8, 0], [0.98, 0.6], [1.03, 1.05], [0.98, 1.5], [0.8, 2.1], [0.68, 2.1], [0.68, 1.95], [0, 1.95]], 44), wood);
  const steel = mat('#8fa0c4', { rough: 0.35, coat: 0.6 });
  for (const y of [0.5, 1.6]) k.add(rod(1.02, 0.18, 'y', 50), steel, [0, y, 0]);
  const gap = mat('#8a5228', { rough: 0.9 });
  for (let i = -3; i <= 3; i++) { const a = i * 0.36; k.add(pipe([0.05, 0.6, 1.05, 1.5, 2.05].map((y) => { const r = 0.8 + 0.235 * Math.sin((y / 2.1) * Math.PI); return [Math.sin(a) * r, y, Math.cos(a) * r] as [number, number, number]; }), 0.018, 16), gap); }

  const p = photo('pot', stand);
  const clay = soft('#ff7f6b');
  p.add(turned([[0, 0], [0.68, 0], [0.92, 1.05], [1.06, 1.05], [1.08, 1.38], [0.94, 1.4], [0.92, 1.25], [0, 1.25]], 46), clay);
  const leaf = mat('#58b34c', { rough: 0.8 });
  for (const [x, y, z, r] of [[-0.52, 1.6, 0.1, 0.45], [0.52, 1.6, 0.1, 0.45], [0, 1.78, 0, 0.55], [-0.2, 1.5, 0.45, 0.35], [0.28, 1.5, 0.42, 0.33]]) p.add(ball(r, 24), leaf, [x, y, z]);
  for (const [x, y, z, c] of [[-0.55, 1.78, 0.5, '#ff9fc6'], [0.05, 1.98, 0.52, '#fff3df'], [0.6, 1.76, 0.48, '#ffd64a'], [-0.15, 1.6, 0.8, '#b48ff0']] as const) {
    for (let i = 0; i < 5; i++) p.add(ball(1, 14), soft(c), [x + 0.1 * Math.cos(i * 1.257), y + 0.1 * Math.sin(i * 1.257), z], [0, 0, 0], [0.08, 0.08, 0.05]);
    p.add(ball(0.06, 14), GOLD, [x, y, z + 0.05]);
  }

  const t = photo('tent', stand);
  const stripes = [soft('#4db7ea'), CREAM];
  for (let i = 0; i < 12; i++) {
    const g = new T.ConeGeometry(1.22, 2.05, 5, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6);
    g.deleteAttribute('uv');
    t.add(g, stripes[i % 2], [0, 1.03, 0]);
  }
  const door = new T.Shape();
  door.moveTo(-0.42, 0);
  door.lineTo(0.42, 0);
  door.quadraticCurveTo(0.2, 0.7, 0, 1.25);
  door.quadraticCurveTo(-0.2, 0.7, -0.42, 0);
  t.add(cut(door, 0, 0.03, 0.01, 12), mat('#35406e', { rough: 0.9 }), [0, 0.02, 1.2], [-0.53, 0, 0]).add(ball(0.12, 18), GOLD, [0, 2.1, 0]).add(ring(1.2, 0.05, 50, 10), GOLD, [0, 0.04, 0], [Math.PI / 2, 0, 0]);

  const l = photo('leaf', { yaw: -0.2, pitch: 0.1, margin: 16, sharp: 1.6 });
  const green = mat('#62c650', { rough: 0.5, coat: 0.4 });
  l.add(pipe([[0, -0.72, 0], [0.02, -0.3, 0], [0, 0.1, 0]], 0.045, 16), mat('#8a5a34', { rough: 0.8 }));
  for (const [x, y, a, s] of [[-0.3, 0.14, 0.85, 1], [0.3, 0.14, -0.85, 1], [0, 0.42, 0, 1.05]]) l.add(ball(1, 26), green, [x, y, 0], [0, 0, a], [0.17 * s, 0.36 * s, 0.06]);
  return [b, k, p, t, l].map((m) => m.done());
}
