/** TUG OF WAR: a long twisted rope with a flag, and lots of mud. */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { ball, cut, mat, type N3, outline, pipe, ring, rod } from './tools.ts';

const photo = photosOf('rope');

export function rope(): T.Group[] {
  const r = photo('rope', { yaw: 0, pitch: 0, margin: 0, sharp: 2, distance: 60 });
  const strand = [mat('#dcaa6c', { rough: 0.9 }), mat('#c48f50', { rough: 0.9 })];
  // (Longer than the picture: it is cut off on both sides, so that pieces of it fit together.)
  for (let s = 0; s < 2; s++) r.add(pipe(Array.from({ length: 61 }, (_, i): N3 => { const a = (i / 60) * 4.8 - 2.4; return [a, 0.055 * Math.cos(a * 15.708 + s * Math.PI), 0.055 * Math.sin(a * 15.708 + s * Math.PI)]; }), 0.09, 180), strand[s]);

  const flag = photo('flag', { yaw: 0, pitch: 0, margin: 12, sharp: 1.8 });
  flag.add(rod(0.2, 0.22, 'x', 24), soft('#ffc23c'), [0, 0.38, 0]).add(cut(outline([[-0.42, 0.24], [0.42, 0.24], [0, -0.54]], 0.08), -0.05, 0.06, 0.04), soft('#ff5d55'));

  const wet = mat('#8f6040', { rough: 0.75, coat: 0.12 });
  const mud = photo('mud', { yaw: 0, pitch: 0.3, margin: 20, sharp: 1.2 });
  for (const [x, z, a, b] of [[-1.25, 0.1, 0.95, 1.5], [-0.3, -0.2, 1.2, 1.9], [0.6, 0.2, 1.15, 1.9], [1.4, 0, 0.8, 1.4]]) mud.add(ball(1, 36), wet, [x, -0.02, z], [0, 0, 0], [a, 0.13, b]);
  for (const [x, z, s] of [[-1.3, 0.6, 0.16], [0.3, 1.1, 0.2], [1.2, 0.4, 0.13], [-0.4, -0.9, 0.15]]) mud.add(ring(s, 0.03, 24, 8), mat('#74492e', { rough: 0.8 }), [x, 0.13, z], [Math.PI / 2, 0, 0]);

  const lip = photo('mud-front', { yaw: 0, pitch: 0.2, margin: 16, sharp: 1.2 });
  for (let i = 0; i < 9; i++) lip.add(ball(1, 22), wet, [-1.85 + i * 0.4625, -0.05 + 0.05 * Math.sin(i * 2.3), 0], [0, 0, 0], [0.4, 0.2 + 0.04 * (i % 3), 0.3]);

  const splat = photo('splat', { yaw: 0, pitch: 0.03, margin: 10, sharp: 1.5 });
  const shape = new T.Shape();
  shape.setFromPoints(Array.from({ length: 80 }, (_, i) => { const a = (i / 80) * Math.PI * 2; const k = 0.36 + 0.09 * Math.sin(7 * a) + 0.05 * Math.sin(4 * a + 1); return new T.Vector2(Math.cos(a) * k, Math.sin(a) * k); }));
  splat.add(cut(shape, -0.03, 0.05, 0.05, 2, 3), wet);
  for (const [x, y, s] of [[0.48, 0.34, 0.07], [-0.46, 0.4, 0.06], [-0.4, -0.45, 0.08]]) splat.add(ball(1, 14), wet, [x, y, 0], [0, 0, 0], [s, s, 0.05]);
  return [r, flag, mud, lip, splat].map((m) => m.done());
}
