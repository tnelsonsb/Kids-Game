/** RAINBOW PAINTER: one white stripe (the game makes all six of it), white clouds and paint that take any color, a purple duckling. */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { duckling, smiley } from './skyrescue.ts';
import { ball, box, cut, mat } from './tools.ts';

const photo = photosOf('painter');

export function painter(): T.Group[] {
  const white = mat('#ffffff', { rough: 0.9, glow: 0.3, glowColor: '#ffffff' });
  const cloud = photo('cloud', { yaw: 0, pitch: 0.05, margin: 14, sharp: 1.1 });
  [[66, 146, 54], [138, 96, 74], [226, 104, 68], [278, 152, 50], [172, 150, 62]].forEach(([x, y, r], i) => cloud.add(ball(r / 100, 34), white, [(x - 170) / 100, (110 - y) / 100, (i % 2) * 0.1], [0, 0, 0], [1, 0.94, 0.72]));
  smiley(cloud, 0.08, -0.08, 0.6, 0.95);

  const blob = photo('blob', { yaw: 0, pitch: 0.06, margin: 10, sharp: 1.2 });
  const s = new T.Shape();
  // (A round splash: soft waves around the edge, some bigger than others.)
  s.setFromPoints(Array.from({ length: 80 }, (_, i) => { const a = (i / 80) * Math.PI * 2; const r = 0.72 + 0.09 * Math.sin(7 * a) + 0.05 * Math.sin(3 * a + 1); return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.95); }));
  blob.add(cut(s, -0.12, 0.14, 0.12, 2, 4), mat('#ffffff', { rough: 0.15, coat: 1, glow: 0.12 }));

  const arc = photo('arc', { yaw: 0, pitch: 0, margin: 0, sharp: 0.9, distance: 80 });
  arc.add(new T.TorusGeometry(4.7, 0.245, 16, 120, Math.PI).deleteAttribute('uv') as T.BufferGeometry, mat('#ffffff', { rough: 0.5, coat: 0.35, glow: 0.2, glowColor: '#ffffff' }), [0, -2.56, 0]);

  const card = photo('card', { yaw: 0, pitch: 0.03, margin: 12, sharp: 0.8 });
  card.add(box(3.8, 3.1, 0.3, 0.14), soft('#c9a26c'), [0, 0, -0.1]).add(box(3.5, 2.8, 0.2, 0.08), mat('#fff8ea', { rough: 0.8 }), [0, 0, 0.1]);
  return [cloud.done(), blob.done(), arc.done(), card.done(), duckling('duck', false, photo, '#b48ff0', '#d6c2fb', '#9a70e0')];
}
