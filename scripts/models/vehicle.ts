/** SHAPES EVERY VEHICLE IS MADE OF (fire truck, monster truck, race car, police car). */
import * as T from 'three';
import { CHROME, DARK, GLASS, PAINT } from './look.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod } from './tools.ts';

// The flat drawings (scripts/garage_art/) are made in a 300 x 200 box, 2.4 stage px each.
export const X = (x: number) => (x - 150) * 0.024;
export const Y = (y: number) => (100 - y) * 0.024;
/** Drawing points as points of a model. */
export const at = (pts: P2[]) => pts.map(([x, y]): P2 => [X(x), Y(y)]);
/** Half as wide as a vehicle (stickers are stuck on at this depth). */
export const W = 1.05;

export type Placed = [T.BufferGeometry, N3];
/** A box from corner to corner in drawing units, between two depths. */
export const block = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 0.05): Placed => [
  box(X(x1) - X(x0), Y(y0) - Y(y1), z1 - z0, r),
  [(X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, (z0 + z1) / 2],
];
export const as = ([g, p]: Placed, m: T.Material): [T.BufferGeometry, T.Material, N3] => [g, m, p];
export const paint = (b: Placed) => as(b, PAINT);

/** Makes `piece('body')` for one vehicle: its middle is where the flat picture's middle is. */
export const pieces =
  <L extends Record<string, { x: number; y: number }>>(group: string, layout: L) =>
  (name: keyof L & string) =>
    new Model(`${group}.${name}`, {}, [layout[name].x / 100, -layout[name].y / 100, 0]);

/** An outline (clockwise from the bottom left) whose bottom edge has round wheel arches. */
export function arched(pts: P2[], wheels: number[], wheelY: number, arch: number, r: number): T.Shape {
  const s = outline(at(pts), r);
  // The bottom edge is the last one: replace it by edge, arch, edge.
  const [bx, by] = at([pts[pts.length - 1]])[0];
  const [ax] = at([pts[0]])[0];
  const half = Math.sqrt(arch ** 2 - (wheelY - pts[0][1]) ** 2) * 0.024;
  const out = new T.Shape();
  out.moveTo(ax, by + r);
  const rest = s.getPoints(8).filter((p) => p.y > by + r + 0.001);
  for (const p of rest) out.lineTo(p.x, p.y);
  out.lineTo(bx, by + r);
  out.quadraticCurveTo(bx, by, bx - Math.min(r, 0.1), by);
  const a = Math.asin((wheelY - pts[0][1]) / arch);
  for (const x of [...wheels].sort((p, q) => q - p)) {
    out.lineTo(X(x) + half, by);
    out.absarc(X(x), Y(wheelY), arch * 0.024, a, Math.PI - a, false);
  }
  out.lineTo(ax + Math.min(r, 0.1), by);
  out.quadraticCurveTo(ax, by, ax, by + r);
  return out;
}

/** A rounded rim around a wheel arch, on both sides. */
export function rim(m: Model, x: number, wheelY: number, arch: number, bottomY: number, look: T.Material, z = W, thick = 0.06): void {
  const a = Math.asin((wheelY - bottomY) / arch);
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 13 }, (_, i): N3 => {
      const t = a + ((Math.PI - 2 * a) * i) / 12;
      return [X(x) + Math.cos(t) * arch * 0.024, Y(wheelY) + Math.sin(t) * arch * 0.024, s * z];
    });
    m.add(pipe(pts, thick, 24), look);
  }
}

/** A side window with a shine on it. */
export function sideWindow(m: Model, pts: P2[], z: number, shine: P2[]): void {
  m.add(cut(outline(at(pts), 0.09), z - 0.13, z - 0.1, 0), GLASS);
  m.add(cut(outline(at(shine), 0.03), z - 0.09, z - 0.08, 0), mat('#ffffff', { alpha: 0.5, flat: true }));
}
/** A leaning pane across the vehicle (windscreen), from its top to its bottom edge. */
export function windscreen(m: Model, top: P2, bottom: P2, wide: number, look = GLASS, thick = 0.03): void {
  const [[x0, y0], [x1, y1]] = at([top, bottom]);
  m.add(box(thick, Math.hypot(x1 - x0, y0 - y1), wide, thick / 3), look, [(x0 + x1) / 2, (y0 + y1) / 2, 0], [0, 0, Math.atan2(x1 - x0, y0 - y1)]);
}

const LAMP = mat('#fff0a8', { glow: 0.55, rough: 0.15, coat: 1 });
const BRAKE = mat('#ff5a4d', { glow: 0.25, rough: 0.3 });
/** Two headlights at the front. */
export function headlights(m: Model, x: number, y: number, z = 0.74, size = 1): void {
  for (const s of [-z, z]) {
    m.add(rod(0.23 * size, 0.14, 'x', 28), CHROME, [X(x - 3), Y(y), s]);
    m.add(ball(0.17 * size, 22), LAMP, [X(x), Y(y), s], [0, 0, 0], [0.55, 1, 1]);
  }
}
/** Two red lights at the back. */
export function tailLights(m: Model, x: number, y: number, z = 0.8): void {
  for (const s of [-z, z]) m.add(box(0.1, 0.24, 0.24, 0.04), BRAKE, [X(x), Y(y), s]);
}
/** An axle at each wheel. */
export function axles(m: Model, wheels: number[], y: number, long = 1.7, thick = 0.13): void {
  for (const x of wheels) m.add(rod(thick, long, 'z'), CHROME, [X(x), Y(y), 0]);
}
/** A driver's seat back and a steering wheel. */
export function seat(m: Model, back: [number, number, number, number], wheel: P2, color = '#4f6f96'): void {
  m.add(...as(block(...back, -0.7, 0.7, 0.08), mat(color, { rough: 0.7 })));
  m.add(ring(0.2, 0.035, 24), DARK, [X(wheel[0]), Y(wheel[1]), 0.3], [0, 1.25, 0]);
}
