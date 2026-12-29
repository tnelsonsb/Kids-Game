/**
 * SPECIAL DELIVERY: a house full of doors. The doors and the signs on them are pictures of their own, so the game can
 * hang any color with any sign anywhere (the door is white and takes the color); also the parcel and what hops out of it.
 */
import * as T from 'three';
import { C, clay, ell, melt, mix, type Shape, sstep } from './clay.ts';
import { soft } from './construction.ts';
import { photosOf, star } from './photos.ts';
import { FRAME, GOLD, PANE } from './swing.ts';
import { ball, box, cut, mat, type N3, outline, pipe, ring, rod } from './tools.ts';

const photo = photosOf('delivery');
const flatOn = { yaw: 0, pitch: 0.05, margin: 24 };
/** A door's shape around its middle: straight sides, round on top. */
export const arch = (w: number, h: number): T.Shape => {
  const [x, y, r] = [w / 2, h / 2, w * 0.42];
  const s = new T.Shape();
  s.moveTo(-x, -y);
  s.lineTo(x, -y);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  return s;
};

function house(): T.Group[] {
  // 1040 x 1080: its floors are 480 and 960 px from the top.
  const block = photo('block', { ...flatOn, margin: 40, distance: 60 });
  const wall = mat('#cbb8f0', { rough: 0.75 });
  block.add(box(9.8, 11, 1.2, 0.08), wall, [0, -0.45, -0.8]);
  block.add(box(10.3, 0.5, 2, 0.16, 3), soft('#25a7a5'), [0, 5.05, -0.5]);
  for (const y of [0.45, -4.35]) block.add(box(10.24, 0.3, 1.2, 0.1, 3), FRAME, [0, y, 0.1]);
  // (A few paler stones, so the wall isn't empty.)
  const stone = mat('#d9cbf6', { rough: 0.8 });
  for (const [x, y] of [[-1.75, 1.3], [1.6, 2.9], [4.35, 1.6], [-4.35, 2.6], [1.6, -3.6], [-1.6, -2.2], [4.3, -3.1], [-4.35, -3.4]]) block.add(box(0.5, 0.26, 0.1, 0.05), stone, [x, y, -0.2]);

  const frame = photo('door-frame', flatOn);
  const ring = arch(2.12, 2.92);
  ring.holes.push(arch(1.7, 2.62));
  frame.add(cut(ring, -0.1, 0.16, 0.03, 14), FRAME).add(cut(arch(1.86, 2.84), -0.14, -0.1, 0.01, 14), mat('#7a4a52', { rough: 0.95 }), [0, -0.02, 0]);
  const leaf = photo('door-leaf', flatOn);
  const white = mat('#ffffff', { rough: 0.4, coat: 0.6, glow: 0.14, glowColor: '#9cc8ff' });
  leaf.add(cut(arch(1.62, 2.52), -0.06, 0.06, 0.05, 14), white).add(box(1.06, 0.7, 0.08, 0.06, 3), white, [0, -0.68, 0.07]).add(ball(0.1, 18), GOLD, [0.58, -0.12, 0.13]);

  const win = photo('shutter', flatOn);
  win.add(box(1.66, 1.8, 0.16, 0.12, 3), FRAME, [0, 0.09, 0]).add(box(1.3, 1.42, 0.16, 0.06), PANE, [0, 0.09, 0.03]);
  win.add(box(0.1, 1.42, 0.18, 0.03), FRAME, [0, 0.09, 0.04]).add(box(1.3, 0.1, 0.18, 0.03), FRAME, [0, 0.13, 0.04]).add(box(1.76, 0.22, 0.4, 0.08), FRAME, [0, -0.87, 0.1]);
  const card = photo('card', { yaw: 0, pitch: 0, margin: 16 });
  card.add(cut(outline([[-1.16, -1.46], [1.16, -1.46], [1.16, 1.46], [-1.16, 1.46]], 0.34), -0.05, 0.05, 0.05, 12), mat('#ffffff', { rough: 0.6, glow: 0.2, glowColor: '#dff0ff' }));
  return [block, frame, leaf, win, card].map((m) => m.done());
}

function signs(): T.Group[] {
  // (Each on a dark plate with a golden rim, so every sign can be seen on every color.)
  const plate = (key: string) => photo(key, { yaw: 0, pitch: 0.05, margin: 10, sharp: 1.8 }).add(rod(0.52, 0.08, 'z', 50), mat('#35406e', { rough: 0.4, coat: 0.5 }), [0, 0, -0.14]).add(ring(0.52, 0.045, 60, 12), GOLD, [0, 0, -0.1]);
  const small: N3 = [0.86, 0.86, 0.86];
  const yellow = mat('#ffd64a', { rough: 0.25, coat: 0.9, glow: 0.3, glowColor: '#ffb52e' });
  const s = plate('sign-star').add(cut(outline(star(0.44, 0.24), 0.09), -0.08, 0.08, 0.08, 10, 5), yellow, [0, -0.03, 0], [0, 0, 0], small);
  const heart = new T.Shape();
  heart.moveTo(0, -0.38);
  heart.bezierCurveTo(-0.72, 0.08, -0.34, 0.53, 0, 0.17);
  heart.bezierCurveTo(0.34, 0.53, 0.72, 0.08, 0, -0.38);
  const h = plate('sign-heart').add(cut(heart, -0.07, 0.07, 0.08, 20, 5), soft('#ff6f9c'), [0, 0, 0], [0, 0, 0], small);
  const crescent = new T.Shape();
  crescent.absarc(0, 0, 0.42, 0.95, 5.35, false);
  crescent.quadraticCurveTo(-0.16, 0.0, 0.42 * Math.cos(0.95), 0.42 * Math.sin(0.95));
  const m = plate('sign-moon').add(cut(crescent, -0.07, 0.07, 0.06, 26, 5), mat('#fff3b8', { rough: 0.35, coat: 0.6, glow: 0.4, glowColor: '#ffe07a' }), [0.04, 0, 0], [0, 0, 0], small);
  const f = plate('sign-flower');
  for (let i = 0; i < 6; i++) f.add(ball(1, 22), mat('#ffffff', { rough: 0.5, glow: 0.2, glowColor: '#ffd9ec' }), [Math.cos(i * 1.047) * 0.27, Math.sin(i * 1.047) * 0.27, 0], [0, 0, 0], [0.18, 0.18, 0.09]);
  f.add(ball(1, 22), GOLD, [0, 0, 0.06], [0, 0, 0], [0.16, 0.16, 0.1]);
  return [s, h, m, f].map((q) => q.done());
}

function things(): T.Group[] {
  const p = photo('parcel', { yaw: -0.35, pitch: 0.24, margin: 24, sharp: 1.8 });
  const ribbon = soft('#ff6f61');
  p.add(box(1.06, 0.9, 0.9, 0.08, 3), mat('#e0a56c', { rough: 0.75 }), [0, -0.18, 0]);
  p.add(box(0.22, 0.94, 0.94, 0.03), ribbon, [0, -0.18, 0]).add(box(1.1, 0.94, 0.22, 0.03), ribbon, [0, -0.18, 0]);
  for (const s of [-1, 1]) p.add(pipe([[0, 0.3, 0], [s * 0.2, 0.56, 0], [s * 0.42, 0.5, 0], [s * 0.36, 0.32, 0], [0, 0.3, 0]], 0.07, 30), ribbon);
  p.add(ball(0.11, 18), ribbon, [0, 0.32, 0.02]);

  const frog = photo('frog', { yaw: -0.12, pitch: 0.16, margin: 20, sharp: 2 });
  const parts: Shape[] = [
    (x, y, z) => ell(x, y, z, [0, -0.1, 0], [0.46, 0.33, 0.38]),
    ...[-1, 1].flatMap((s): Shape[] => [
      (x, y, z) => ell(x, y, z, [s * 0.22, 0.24, 0.12], [0.17, 0.17, 0.16]),
      (x, y, z) => ell(x, y, z, [s * 0.4, -0.28, 0.06], [0.18, 0.14, 0.26]),
      (x, y, z) => ell(x, y, z, [s * 0.2, -0.38, 0.32], [0.12, 0.06, 0.14]),
    ]),
  ];
  const body: Shape = (x, y, z) => parts.reduce((d, q) => melt(d, q(x, y, z), 0.05), 9);
  const [green, belly] = [C('#63c94f'), C('#e6f8b6')];
  const skin = Object.assign(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.7 }), { name: 'frog-skin' });
  frog.add(clay(body, [-0.7, -0.5, -0.5], [0.7, 0.5, 0.6], 0.035, [0, 0, 0], (q) => mix(green, belly, sstep(0.3, 0.2, Math.hypot(q.x, (q.y + 0.2) * 1.2)) * sstep(0.15, 0.3, q.z))), skin);
  const dark = mat('#2f170d', { rough: 0.15, coat: 1 });
  for (const s of [-1, 1]) frog.add(ball(1, 18), mat('#ffffff', { rough: 0.2, coat: 0.8 }), [s * 0.23, 0.26, 0.22], [0, s * 0.2, 0], [0.12, 0.125, 0.07]).add(ball(1, 18), dark, [s * 0.225, 0.255, 0.275], [0, 0, 0], [0.065, 0.075, 0.03]).add(ball(0.022, 10), mat('#ffffff', { flat: true }), [s * 0.225 - 0.02, 0.285, 0.31]);
  frog.add(pipe([[-0.2, 0.02, 0.36], [0, -0.045, 0.415], [0.2, 0.02, 0.36]] as N3[], 0.018, 20), dark);
  for (const s of [-1, 1]) frog.add(ball(1, 14), mat('#ff9fa8', { rough: 0.5 }), [s * 0.3, -0.02, 0.31], [0, s * 0.6, 0], [0.055, 0.04, 0.02]);
  return [p.done(), frog.done()];
}

export const delivery = (): T.Group[] => [...house(), ...signs(), ...things()];
