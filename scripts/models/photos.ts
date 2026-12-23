/**
 * MODELS THE GAME TAKES ONE PICTURE OF while loading (`photo`), and the ones several games
 * share: paint cans, bins, the floor and wall of a room or a garden.
 */
import * as T from 'three';
import { CHROME, STEEL } from './look.ts';
import { ball, box, mat, Model, type N3, type P2, pipe, rod, turned } from './tools.ts';

/** How a model is photographed: turned how, and how far things may stick out of the old picture (stage px). */
export interface Photo {
  yaw?: number;
  pitch?: number;
  margin?: number;
  /** How far away the camera is (units). */
  distance?: number;
  /** Where the model's middle is in the picture (units from the picture's middle). */
  at?: [number, number];
  /** The picture's size (px), for a model that has no picture of its own in the game. */
  size?: [number, number];
  /** Photo pixels per stage px (normally 1.3), for a small thing the game shows bigger. */
  sharp?: number;
  /** Slanted instead of turned: the front (z = 0) stays exactly the old picture; what is behind it shows to the right and on top. */
  slant?: [number, number];
  /** Only a menu shows it: the games take no photo of it. */
  menu?: boolean;
}
/** Makes `photo('tree')` for one picture group. */
export const photosOf = (group: string) => (key: string, p: Photo = {}) => new Model(`${group}.${key}`, { photo: { yaw: -0.3, pitch: 0.26, margin: 30, distance: 26, at: [0, 0], ...p } });
/** A star's points. */
export const star = (r: number, r2: number, n = 5): P2[] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n; const k = i % 2 ? r2 : r; return [Math.cos(a) * k, Math.sin(a) * k]; });
/** Points of a 120 x 120 drawing (y down) as units around its middle. */
export const pic = (pts: P2[], w = 120, h = w): P2[] => pts.map(([x, y]) => [(x - w / 2) / 100, (h / 2 - y) / 100]);
export const curve = (d: Array<[P2, P2, P2, P2]>, w = 120, h = w): T.Shape => {
  const s = new T.Shape();
  d.forEach((c, i) => {
    const [a, b, e, f] = pic(c, w, h);
    if (!i) s.moveTo(...a);
    s.bezierCurveTo(...b, ...e, ...f);
  });
  return s;
};

/** A paint can: the can itself, and its paint (white: it takes the color). */
export function cans(group: string): T.Group[] {
  const photo = photosOf(group);
  const how = { yaw: 0, pitch: 0.42, margin: 24, at: [0, -0.1] as [number, number] };
  const body = photo('can-body', how);
  const paint = photo('can-paint', how);
  const R = 0.58;
  body.add(turned([[0, -0.6], [R - 0.05, -0.6], [R, -0.55], [R, 0.48], [R + 0.04, 0.5], [R + 0.04, 0.56], [R - 0.04, 0.56], [R - 0.06, 0.4], [0, 0.4]], 40), CHROME);
  body.add(pipe([[-R - 0.03, 0.42, 0], [-0.45, 0.95, -0.12], [0, 1.12, -0.16], [0.45, 0.95, -0.12], [R + 0.03, 0.42, 0]], 0.035), STEEL);
  for (const s of [-1, 1]) body.add(ball(0.08, 14), STEEL, [s * (R + 0.02), 0.42, 0]);
  const p = mat('#ffffff', { rough: 0.22, coat: 1, glow: 0.14, glowColor: '#9cc8ff' });
  // The paint itself, a fat drip over the rim, and a label in its color.
  paint.add(turned([[R - 0.04, 0.46], [R - 0.1, 0.49], [0, 0.49]], 40), p);
  for (const [a, len, r] of [[-0.8, 0.22, 0.085], [-0.5, 0.52, 0.1], [0.05, 0.2, 0.09], [0.6, 0.36, 0.085]]) {
    const x = Math.sin(a) * (R + 0.02);
    const z = Math.cos(a) * (R + 0.02);
    paint.add(bare(new T.CapsuleGeometry(r, len, 6, 14)), p, [x, 0.5 - len / 2, z]);
    paint.add(ball(r * 1.15, 16), p, [x, 0.52, z - 0.03]);
  }
  paint.add(turned([[R - 0.02, -0.42], [R + 0.02, -0.4], [R + 0.02, -0.1], [R - 0.02, -0.08]], 40), p);
  return [body.done(), paint.done()];
}
export const bare = (g: T.BufferGeometry) => (g.deleteAttribute('uv'), g);

/** A bin of things to drag: its back and its front. */
export function bins(group: string, color: { box: string; inside: string; front: string; panel: string }): T.Group[] {
  const photo = photosOf(group);
  const blue = mat(color.box, { rough: 0.42, coat: 0.4 });
  const deep = mat(color.inside, { rough: 0.6 });
  const back = photo('bin-back', { yaw: 0, pitch: 0.2, margin: 16 });
  back.add(box(2.44, 1.5, 0.14, 0.07), blue, [0, 0.02, -0.5]);
  back.add(box(2.1, 1.2, 0.1, 0.05), deep, [0, 0, -0.41]);
  for (const s of [-1, 1]) back.add(box(0.14, 1.42, 1, 0.07), blue, [s * 1.15, -0.04, -0.05]);
  back.add(box(2.3, 0.14, 1, 0.06), deep, [0, -0.7, -0.05]);
  const front = photo('bin-front', { yaw: 0, pitch: 0.2, margin: 16 });
  const light = mat(color.front, { rough: 0.38, coat: 0.6 });
  front.add(box(2.48, 1.14, 0.2, 0.1, 5), light);
  front.add(box(2.02, 0.7, 0.1, 0.05, 4), mat(color.panel, { rough: 0.38, coat: 0.6 }), [0, -0.02, 0.09]);
  for (const x of [-1.12, 1.12]) for (const y of [-0.42, 0.42]) front.add(ball(0.055, 12), CHROME, [x, y, 0.09], [0, 0, 0], [1, 1, 0.6]);
  return [back.done(), front.done()];
}

/** A soft dark patch on the ground, so things stand on it instead of floating. */
export const patch = (m: Model, w: number, d: number, x = 0) => m.add(rod(1, 0.01, 'y', 40), mat('#28203a', { alpha: 0.2, flat: true, name: 'no-shadow-patch' }), [x, 0.01, 0], [0, 0, 0], [w, 1, d]);

/**
 * A place is a floor (y = 0) and a back wall (z = 0) seen a little from above. `wall` and
 * `floor` turn a spot in the old 2000 x 1400 picture into a spot on them.
 */
export const PLACE = { pitch: 0.38, distance: 60 };
export function place(key: string, lineY: number, w = 2000, h = 1400) {
  const { pitch, distance: D } = PLACE;
  const up = (y: number) => (h / 2 - y) / 100;
  const m = new Model(key, { photo: { yaw: 0, pitch, margin: 0, distance: D, at: [0, up(lineY)] } });
  const [s, c, Yp] = [Math.sin(pitch), Math.cos(pitch), up(lineY)];
  const wall = (x: number, y: number, z = 0): N3 => {
    const q = up(y);
    const h = ((q - Yp) * D) / (c * D + q * s);
    return [((x - w / 2) / 100) * ((D - h * s) / D), h, z];
  };
  const floor = (x: number, y: number, h = 0): N3 => {
    const q = up(y);
    const z = ((Yp - q) * D) / (s * D - q * c);
    return [((x - w / 2) / 100) * ((D - z * c) / D), h, z];
  };
  /** A spot in the sky or on the far hills: `z` = how far behind the wall (minus). */
  const far = (x: number, y: number, z: number): N3 => {
    const q = up(y);
    const h = (q * (D - z * c) - D * Yp + D * z * s) / (D * c + q * s);
    return [((x - w / 2) / 100) * ((D - h * s - z * c) / D), h, z];
  };
  return { m, wall, floor, far };
}
