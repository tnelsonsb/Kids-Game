/**
 * ZIP LINE: the post a line is tied to, and the little wheel that rolls along it. (Everything else is borrowed from
 * the rooftop swing and Kite's sky.)
 */
import type * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { FRAME, PANE } from './swing.ts';
import { ball, box, mat, pipe, ring, rod, turned } from './tools.ts';

const photo = photosOf('zipline');
const GOLD = mat('#ffc93d', { rough: 0.3, coat: 0.7, glow: 0.2, glowColor: '#ffb52e' });

export function zipline(): T.Group[] {
  // 130 x 490: the ring's middle is 50 px from the top.
  const post = photo('post', { yaw: 0, pitch: 0.08, margin: 20, sharp: 1.6 });
  const [red, cream] = [soft('#ff6f61'), soft('#fff3df')];
  for (let i = 0; i < 8; i++) post.add(rod(0.1, 0.45, 'y', 24), i % 2 ? cream : red, [0, -2.05 + i * 0.45, 0]);
  post.add(rod(0.32, 0.16, 'y', 32, 0.26), soft('#25a7a5'), [0, -2.31, 0]).add(ball(0.15, 22), GOLD, [0, 1.5, 0]);
  post.add(ring(0.36, 0.105, 44, 16), GOLD, [0, 1.95, 0], [0, -0.3, 0]);

  // 80 x 80, seen from the side.
  const pulley = photo('pulley', { yaw: -0.25, pitch: 0.05, margin: 10, sharp: 2 });
  pulley.add(rod(0.31, 0.1, 'z', 40), GOLD, [0, 0, -0.09]).add(rod(0.31, 0.1, 'z', 40), GOLD, [0, 0, 0.09]).add(rod(0.23, 0.2, 'z', 36), soft('#25a7a5'));
  pulley.add(rod(0.1, 0.32, 'z', 24), soft('#ff6f61'));
  for (let i = 0; i < 5; i++) pulley.add(ball(0.045, 12), cream, [Math.cos((i * 6.283) / 5) * 0.2, Math.sin((i * 6.283) / 5) * 0.2, 0.15]);
  return [post.done(), pulley.done(), balloon(), lighthouse()];
}

/** A hot-air balloon, 270 x 410: striped, with a little basket. */
function balloon(): T.Group {
  const m = photo('balloon', { yaw: 0, pitch: 0.06, margin: 20 });
  const [red, cream, blue] = [soft('#ff6f61'), soft('#fff3df'), soft('#4db7ea')];
  // Its outline from the top down; every stripe is one slice of it.
  const side: Array<[number, number]> = [[0.02, 1.34], [0.34, 1.29], [0.68, 1.13], [0.96, 0.84], [1.08, 0.48], [1.02, 0.1], [0.82, -0.28], [0.56, -0.6], [0.34, -0.84]];
  const slices = 12;
  for (let i = 0; i < slices; i++) {
    const a = (i * Math.PI * 2) / slices + Math.PI / slices;
    const look = [red, cream, blue, cream][i % 4];
    // (A slice: a row of fat beads along the outline, melted into each other.)
    m.add(pipe(side.map(([r, y]) => [Math.sin(a) * r * 0.86, 0.56 + y - 0.5, Math.cos(a) * r * 0.86]), 0.2, 40), look);
  }
  m.add(turned(side.map(([r, y]) => [r * 0.93, y + 0.06] as [number, number]).reverse(), 48), cream);
  m.add(ring(0.33, 0.07, 36, 12), GOLD, [0, -0.8, 0], [Math.PI / 2, 0, 0]);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) m.add(pipe([[x * 0.3, -0.82, z * 0.18], [x * 0.28, -1.36, z * 0.18]], 0.022, 4), mat('#8a5a3a', { rough: 0.8 }));
  m.add(box(0.74, 0.5, 0.6, 0.12, 3), mat('#c98455', { rough: 0.8 }), [0, -1.62, 0]).add(box(0.84, 0.13, 0.7, 0.06, 3), GOLD, [0, -1.36, 0]);
  return m.done();
}

/** A lighthouse, 230 x 900, standing somewhere far below. */
function lighthouse(): T.Group {
  const m = photo('lighthouse', { yaw: 0, pitch: 0.05, margin: 20 });
  const [red, cream, teal] = [soft('#ff6f61'), soft('#fff3df'), soft('#25a7a5')];
  for (let i = 0; i < 5; i++) m.add(rod(0.76 + i * 0.02, 1.5, 'y', 48, 0.74 + i * 0.02), i % 2 ? cream : red, [0, 2.05 - i * 1.46, 0]);
  m.add(rod(0.98, 0.3, 'y', 48), teal, [0, 2.86, 0]).add(rod(0.52, 0.86, 'y', 36), mat('#ffe27a', { rough: 0.3, coat: 0.6, glow: 0.7, glowColor: '#ffc93d' }), [0, 3.36, 0]);
  m.add(rod(0.72, 0.62, 'y', 40, 0.08), teal, [0, 4.06, 0]).add(ball(0.13, 20), GOLD, [0, 4.4, 0]);
  for (const y of [0.55, -2.37]) m.add(box(0.52, 0.7, 0.14, 0.12, 3), FRAME, [0, y, 0.76]).add(box(0.34, 0.5, 0.14, 0.1, 3), PANE, [0, y, 0.8]);
  return m.done();
}
