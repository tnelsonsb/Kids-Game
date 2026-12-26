/**
 * THE GIGGLE GANG: one round mole in a striped sleeping cap (three colors later: "paint" = the cap's stripes), and the
 * few things the heroes need to show what they can do (hook, bubble, bubble wand, bus).
 * Mole pieces: hero.mole-body (0,0,0 = the ground), -head (0,0,0 = its neck), -arm, -eye, all moved like the heroes'.
 */
import * as T from 'three';
import { C, clay, ell, melt, mix, type Shape, sstep, touch, V } from './clay.ts';
import { flag } from './heroes.ts';
import { MOLE } from '../../src/core/hero/heroRigs.ts';
import { ball, box, mat, Model, type N3, pipe, ring, rod, turned } from './tools.ts';

const FUR = Object.assign(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.4 }), { name: 'mole-fur' });
const PINK = mat('#ff9fa8', { rough: 0.45, coat: 0.3 });
const CREAM = mat('#fff3df', { rough: 0.6, glow: 0.08, glowColor: '#ffe9c8' });
const STRIPE = mat('#ffffff', { name: 'paint', rough: 0.6 });
const [BROWN, DARK, LIGHT] = [C('#8d6a80'), C('#6b4a63'), C('#f3d9cc')];

const DARKLINE = mat('#2f170d', { rough: 0.3 });
function moleBody(body: Model, bodyF: Shape): void {
  body.add(clay(bodyF, [-1.3, -0.2, -1.2], [1.3, 2.0, 1.2], 0.07, [0, 0, 0], (p, n) => {
    const tummy = sstep(1.12, 0.85, Math.hypot(p.x / 0.66, (p.y - 0.75) / 0.68)) * sstep(0, 0.35, n.z);
    return mix(mix(DARK, BROWN, sstep(0, 0.5, p.y)), LIGHT, tummy);
  }), FUR);
  for (const s of [-1, 1]) {
    body.add(ball(1, 20), PINK, [s * 0.52, 0.13, 0.62], [0, s * 0.25, 0], [0.34, 0.15, 0.42]);
    for (const i of [-1, 0, 1]) body.add(ball(0.095, 12), PINK, [s * 0.6 + i * 0.17, 0.12, 0.98 - Math.abs(i) * 0.05]);
  }
}
/** The mole's pieces, into these models. `stripe` = its cap; `face` = with its eyes, open or laughing (for photos: gang.ts). */
export function moleInto(o: { body?: Model; head?: Model; arm?: Model; stripe?: T.Material; face?: 'eyes' | 'laugh' }): void {
  const laugh = o.face === 'laugh';
  const stripe = o.stripe ?? STRIPE;
  const bodyF: Shape = (x, y, z) => melt(ell(x, y, z, [0, 0.72, 0], [1.05, 0.76, 0.92]), ell(x, y, z, [0, 1.2, 0], [0.8, 0.6, 0.72]), 0.4);
  const headF: Shape = (x, y, z) => melt(ell(x, y, z, [0, 0.68, 0], [1.02, 0.86, 0.88]), ell(x, y, z, [0, 0.44, 0.72], [0.5, 0.36, 0.42]), 0.22);
  const on = (x: number, y: number, out = 0): N3 => { const p = touch(headF, V(x, y, 3), V(0, 0, -1)); return [p.x, p.y, p.z + out]; };
  if (o.body) moleBody(o.body, bodyF);
  if (o.arm) moleArm(o.arm);
  const { head } = o;
  if (!head) return;
  head.add(clay(headF, [-1.3, -0.4, -1.1], [1.3, 1.8, 1.4], 0.065, [0, 0, 0], (p) => {
    const snout = sstep(1.15, 0.8, Math.hypot(p.x / 0.6, (p.y - 0.4) / 0.42)) * sstep(0.3, 0.6, p.z);
    return mix(BROWN, LIGHT, snout);
  }), FUR);
  for (const s of [-1, 1]) {
    head.add(ball(0.17, 14), PINK, [s * 0.94, 0.92, 0.1], [0, 0, 0], [0.6, 1, 0.8]);
    const [x, y, z] = on(s * 0.66, 0.5);
    head.add(ball(1, 14), PINK, [x, y, z - 0.03], [0, s * 0.75, 0], [0.16, 0.11, 0.05]);
  }
  head.add(ball(0.19, 20), mat('#ff6f86', { rough: 0.25, coat: 0.8 }), on(0, 0.6, 0.06), [0, 0, 0], [1.15, 0.9, 0.8]);
  if (o.face) for (const s of [-1, 1]) {
    if (laugh) head.add(pipe([-0.17, -0.09, 0, 0.09, 0.17].map((x) => on(s * 0.4 + x, 0.76 + 0.13 - 4.6 * x * x, 0.0)), 0.04, 16), DARKLINE);
    else moleEye(head, [s * MOLE.eye.x, MOLE.eye.y, 0.86], s * 0.35);
  }
  if (laugh) {
    // Laughing out loud.
    const [, my, mz] = on(0, 0.2);
    head.add(ball(1, 26), mat('#7a2438', { rough: 0.5 }), [0, my, mz - 0.04], [0.3, 0, 0], [0.3, 0.22, 0.09]).add(ball(1, 18), mat('#ff8a96', { rough: 0.5 }), [0, my - 0.11, mz + 0.0], [0.3, 0, 0], [0.17, 0.08, 0.06]);
    for (const s of [-1, 1]) head.add(box(0.13, 0.13, 0.07, 0.035), mat('#ffffff', { rough: 0.3, coat: 0.5 }), [s * 0.07, my + 0.14, mz + 0.05]);
  }
  // A big cheeky grin with two teeth.
  else head.add(pipe([-0.36, -0.2, 0, 0.2, 0.36].map((x) => on(x, 0.22 + 0.9 * x * x, 0.0)), 0.036, 24), mat('#5c2633', { rough: 0.5 }));
  if (!laugh) for (const s of [-1, 1]) head.add(box(0.13, 0.17, 0.07, 0.035), mat('#ffffff', { rough: 0.3, coat: 0.5 }), [s * 0.07, 0.14, on(s * 0.07, 0.16)[2] + 0.01]);

  // The sleeping cap: rings of cloth along a line that flops over to one side.
  const line = new T.CatmullRomCurve3([V(0, 1.16, -0.05), V(0.02, 1.54, -0.08), V(0.18, 1.95, -0.1), V(0.62, 2.2, -0.05), V(1.06, 2.0, 0.05), V(1.24, 1.6, 0.12)]);
  const wide = (t: number) => 0.84 * (1 - t) ** 0.8 * (1 - 0.12 * Math.sin(t * 3.14)) + 0.09;
  const bands = 9;
  const frames = line.computeFrenetFrames(90);
  for (let i = 0; i < bands; i++) {
    head.add(flag((u, v) => {
      const t = (i + v) / bands;
      const k = Math.round(t * 90);
      const a = -u * Math.PI * 2;
      const p = line.getPoint(t);
      const r = wide(t) * (1 + 0.035 * Math.sin(v * Math.PI));
      return p.addScaledVector(frames.normals[k], Math.cos(a) * r).addScaledVector(frames.binormals[k], Math.sin(a) * r * 0.9).toArray() as N3;
    }, 28, 4), i % 2 ? CAPWHITE : stripe);
  }
  head.add(pipe(Array.from({ length: 24 }, (_, i): N3 => { const a = (i / 24) * 6.283; return [Math.sin(a) * 0.87, 1.2, Math.cos(a) * 0.78 - 0.03]; }), 0.13, 50, true), CREAM);
  head.add(ball(0.26, 20), CREAM, [1.25, 1.4, 0.13]);

}
function moleEye(m: Model, at: N3 = [0, 0, 0], yaw = 0): void {
  // (Its shine sits on the eye, whichever way the eye looks.)
  const p = (x: number, y: number, z: number): N3 => [at[0] + x * Math.cos(yaw) + z * Math.sin(yaw), at[1] + y, at[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
  const shine = mat('#ffffff', { flat: true });
  m.add(ball(1, 20), mat('#2f170d', { rough: 0.15 }), at, [0, yaw, 0], [0.16, 0.205, 0.08]);
  m.add(ball(0.065, 12), shine, p(-0.05, 0.08, 0.065), [0, yaw, 0], [1, 1, 0.35]).add(ball(0.03, 10), shine, p(0.055, -0.08, 0.07), [0, yaw, 0], [1, 1, 0.35]);
}
/** Short arms, big pink digging paws. */
function moleArm(arm: Model): void {
  const furry = mat('#8d6a80', { rough: 0.55, coat: 0.2 });
  arm.add(turned([[0, -0.5], [0.17, -0.45], [0.2, -0.3], [0.24, 0], [0.17, 0.17], [0, 0.23]], 18), furry);
  arm.add(ball(1, 18), PINK, [0, -0.58, 0.03], [0, 0, 0], [0.29, 0.24, 0.15]);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) arm.add(ball(1, 12), PINK, [i * 0.135, -0.78 + Math.abs(i) * 0.05, 0.04], [0, 0, i * 0.16], [0.075, 0.13, 0.08]);
}
function mole(): T.Group[] {
  const [body, head, arm, eye] = ['body', 'head', 'arm', 'eye'].map((k) => new Model(`hero.mole-${k}`));
  moleInto({ body, head, arm });
  moleEye(eye);
  return [body, head, arm, eye].map((m) => m.done());
}
const CAPWHITE = mat('#fff8ea', { rough: 0.6, glow: 0.1, glowColor: '#ffe9c8' });

function things(): T.Group[] {
  const hook = new Model('hero.hook');
  hook.add(ring(0.42, 0.12, 36, 14), mat('#ffe27a', { glow: 0.75, glowColor: '#ffc83a' })).add(ball(0.17, 16), mat('#ff7f6b', { rough: 0.35, coat: 0.6 }), [0, 0.52, 0]);

  const wand = new Model('hero.wand');
  const mint = mat('#5fe0c0', { rough: 0.32, coat: 0.6 });
  wand.add(rod(0.07, 0.8, 'y', 14), mat('#ffc23c', { rough: 0.32, coat: 0.6 }), [0, 0.2, 0]).add(ring(0.33, 0.07, 30, 10), mint, [0, 0.95, 0]).add(ball(0.12, 14), mint, [0, -0.2, 0]);

  const bus = new Model('hero.bus');
  const paint = mat('#6fc24a', { rough: 0.36, coat: 0.7 });
  const glass = mat('#a9e2fb', { rough: 0.12, coat: 1 });
  const tire = mat('#454653', { rough: 0.85 });
  bus.add(box(5.4, 1.75, 1.9, 0.34, 5), paint, [0, 1.25, 0]).add(box(5.44, 0.17, 1.94, 0.08), CREAM, [0, 0.88, 0]).add(box(4.6, 0.16, 1.5, 0.08), CREAM, [0, 2.14, 0]);
  for (let i = 0; i < 4; i++) bus.add(box(0.86, 0.66, 0.08, 0.1, 3), CREAM, [-1.95 + i * 1.02, 1.52, 0.93]).add(box(0.72, 0.52, 0.1, 0.08, 3), glass, [-1.95 + i * 1.02, 1.52, 0.95]);
  bus.add(box(0.86, 0.66, 0.08, 0.1, 3), CREAM, [2.1, 1.52, 0.93]).add(box(0.72, 0.52, 0.1, 0.08, 3), glass, [2.1, 1.52, 0.95]);
  bus.add(box(0.1, 0.72, 1.5, 0.05), glass, [2.68, 1.5, 0]);
  for (const x of [-2.0, 2.0]) for (const s of [-1, 1]) bus.add(rod(0.46, 0.34, 'z', 28), tire, [x, 0.42, s * 0.8]).add(rod(0.24, 0.1, 'z', 22), CREAM, [x, 0.42, s * 0.98]).add(ball(0.1, 12), mat('#ff7f6b', { rough: 0.35 }), [x, 0.42, s * 1.03]);
  for (const s of [-1, 1]) bus.add(ball(0.17, 14), mat('#ffe27a', { glow: 0.4 }), [2.68, 0.78, s * 0.62], [0, 0, 0], [0.5, 1, 1]);
  return [hook, wand, bus].map((m) => m.done());
}

export const giggle = () => [...mole(), ...things()];
