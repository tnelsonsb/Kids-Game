/** THE FIRE TRUCK in pieces, one 3D model per picture of art/flat/firetruck. */
import * as T from 'three';
import { FIRE_TRUCK_LAYOUT as L } from '../../src/activities/fire-truck/layout.ts';
import { CHROME, DARK, GLASS, PAINT, RED, STEEL, WHITE, YELLOW } from './look.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, ring, rod } from './tools.ts';

// The drawing (scripts/garage_art/fire_truck.py) is made in a 300 x 200 box, 2.4 stage px each.
const X = (x: number) => (x - 150) * 0.024;
const Y = (y: number) => (100 - y) * 0.024;
const at = (pts: P2[]) => pts.map(([x, y]): P2 => [X(x), Y(y)]);
/** A box from corner to corner in drawing units, between two depths. */
const block = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 0.05): [T.BufferGeometry, N3] => [
  box(X(x1) - X(x0), Y(y0) - Y(y1), z1 - z0, r),
  [(X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, (z0 + z1) / 2],
];
const piece = (name: keyof typeof L) => new Model(`firetruck.${name}`, {}, [L[name].x / 100, -L[name].y / 100, 0]);

/** Half as wide as the truck. */
const W = 1.05;
const WHEEL_Y = 155;
const ARCH = 37;
/** An outline (clockwise from the bottom left) whose bottom edge has a round wheel arch. */
function arched(pts: P2[], wheelX: number, r: number): T.Shape {
  const s = outline(at(pts), r);
  // The bottom edge is the last one: replace it by edge, arch, edge.
  const [bx, by] = at([pts[pts.length - 1]])[0];
  const [ax] = at([pts[0]])[0];
  const half = Math.sqrt(ARCH ** 2 - (WHEEL_Y - pts[0][1]) ** 2) * 0.024;
  const out = new T.Shape();
  out.moveTo(ax, by + r);
  const rest = s.getPoints(8).filter((p) => p.y > by + r + 0.001);
  for (const p of rest) out.lineTo(p.x, p.y);
  out.lineTo(bx, by + r);
  out.quadraticCurveTo(bx, by, bx - Math.min(r, 0.1), by);
  const a = Math.asin((WHEEL_Y - pts[0][1]) / ARCH);
  out.lineTo(X(wheelX) + half, by);
  out.absarc(X(wheelX), Y(WHEEL_Y), ARCH * 0.024, a, Math.PI - a, false);
  out.lineTo(ax + Math.min(r, 0.1), by);
  out.quadraticCurveTo(ax, by, ax, by + r);
  return out;
}

export function fireTruck(): T.Group[] {
  const CAB: P2[] = [[200, 150], [200, 36], [268, 36], [290, 100], [290, 150]];
  const WINDOW: P2[] = [[218, 100], [218, 52], [254, 52], [271, 100]];

  // The chassis, with an axle at each wheel.
  const frame = piece('frame');
  frame.add(...as(block(22, 126, 288, 143, -0.72, 0.72, 0.1), STEEL));
  for (const x of [75, 240]) {
    frame.add(rod(0.13, 1.7, 'z'), CHROME, [X(x), Y(WHEEL_Y), 0]);
    for (const z of [-0.6, 0.6]) frame.add(box(0.2, 0.55, 0.16, 0.06), STEEL, [X(x), Y(146), z]);
  }

  // The body: a big box behind, and a hollow cab with open windows so Bear shows inside.
  const body = piece('body');
  body.add(cut(arched([[20, 150], [20, 60], [206, 60], [206, 150]], 75, 0.16), -W, W, 0.11), PAINT);
  const side = arched(CAB, 240, 0.2);
  side.holes.push(outline(at(WINDOW), 0.09));
  for (const z of [-1, 1]) body.add(cut(side, z > 0 ? W - 0.2 : -W, z > 0 ? W : -W + 0.2, 0.07), PAINT);
  const IN = W - 0.15;
  body.add(cut(arched([[203, 150], [203, 101], [287, 101], [287, 150]], 240, 0.08), -IN, IN, 0.02), PAINT);
  // (Closed in the middle, so Bear's feet don't show in the wheel arch.)
  body.add(...paint(block(204, 102, 286, 149, -0.6, 0.6, 0.05)));
  body.add(...paint(block(202, 38, 267, 47, -IN, IN, 0.08)));
  body.add(...paint(block(201, 40, 208, 104, -IN, IN, 0.04)));

  // Inside the cab: a seat and the steering wheel.
  const inside = piece('interior');
  const seat = mat('#4f6f96', { rough: 0.7 });
  inside.add(...as(block(210, 70, 217, 102, -0.75, 0.75, 0.08), seat));
  inside.add(ring(0.2, 0.035, 24), DARK, [X(263), Y(97), 0.3], [0, 1.25, 0]);

  // Glass: side window and windscreen.
  const glass = piece('glass');
  glass.add(cut(outline(at(WINDOW), 0.09), W - 0.13, W - 0.1, 0), GLASS);
  const lean = Math.atan2(X(287) - X(270), Y(48) - Y(100));
  const long = Math.hypot(X(287) - X(270), Y(48) - Y(100));
  glass.add(box(0.03, long, 1.72, 0.01), GLASS, [X(279), Y(74), 0], [0, 0, lean]);
  const shine = mat('#ffffff', { alpha: 0.5, flat: true });
  glass.add(cut(outline(at([[227, 90], [231, 90], [243, 62], [239, 62]]), 0.03), W - 0.09, W - 0.08, 0), shine);

  // Everything that dresses the body up: stripe, lockers, hose, lights, bumper.
  const d = piece('details');
  const stripe = WHITE;
  d.add(...as(block(22, 110, 288, 122, W - 0.06, W + 0.03, 0.03), stripe));
  d.add(...as(block(286, 110, 293, 122, -W + 0.05, W, 0.03), stripe));
  for (const [x0, x1] of [[34, 86], [150, 194]]) {
    d.add(...as(block(x0, 70, x1, 106, W - 0.06, W + 0.05, 0.05), CHROME));
    for (let i = 0; i < 5; i++) d.add(...as(block(x0 + 4, 74 + i * 6, x1 - 4, 78.6 + i * 6, W, W + 0.09, 0.04), STEEL_LIGHT));
    d.add(...as(block((x0 + x1) / 2 - 7, 102, (x0 + x1) / 2 + 7, 104.6, W, W + 0.12, 0.03), DARK));
  }
  // The hose, rolled up.
  const hose: N3 = [X(118), Y(89), W];
  d.add(rod(0.5, 0.1, 'z', 36), CHROME, [hose[0], hose[1], W + 0.02]);
  for (const [i, r] of [0.39, 0.27].entries()) d.add(ring(r, 0.075, 36), i ? YELLOW : mat('#ffb52e', { rough: 0.45 }), [hose[0], hose[1], W + 0.12]);
  d.add(rod(0.15, 0.24, 'z', 24), RED, [hose[0], hose[1], W + 0.1]);
  // Door handle.
  d.add(...as(block(226, 105, 242, 109, W - 0.02, W + 0.1, 0.04), CHROME));
  // The front: headlights, grille, bumper.
  const lamp = mat('#fff0a8', { glow: 0.55, rough: 0.15, coat: 1 });
  for (const z of [-0.74, 0.74]) {
    d.add(rod(0.23, 0.14, 'x', 28), CHROME, [X(291), Y(131), z]);
    d.add(ball(0.17, 22), lamp, [X(294), Y(131), z], [0, 0, 0], [0.55, 1, 1]);
  }
  for (let i = 0; i < 3; i++) d.add(...as(block(288, 126 + i * 5, 293, 129 + i * 5, -0.42, 0.42, 0.03), DARK));
  d.add(...as(block(284, 141, 302, 152, -W - 0.04, W + 0.04, 0.12), CHROME));
  // The back: red lights and a step.
  for (const z of [-0.8, 0.8]) d.add(box(0.1, 0.24, 0.24, 0.04), mat('#ff5a4d', { glow: 0.25, rough: 0.3 }), [X(19), Y(128), z]);
  d.add(...as(block(10, 143, 26, 150, -0.9, 0.9, 0.05), CHROME));

  // The ladder: tipped toward us, so its rungs show.
  const ladder = piece('ladder');
  const HALF = 0.36;
  const lean2 = 0.62;
  const tip = (x: number, across: number, up = 0): N3 => [x, Y(41) + Math.sin(-lean2) * across + up, Math.cos(lean2) * across];
  const rail = mat('#f3f6fa', { rough: 0.3, coat: 0.6 });
  for (const s of [-1, 1]) {
    ladder.add(box(X(198) - X(28), 0.16, 0.14, 0.06), rail, tip(X(113), s * HALF), [lean2, 0, 0]);
    for (const x of [44, 176]) ladder.add(rod(0.06, 0.62, 'y', 12), CHROME, [X(x), Y(54), s * 0.28]);
  }
  for (let x = 40; x < 192; x += 18) ladder.add(rod(0.055, HALF * 2, 'z', 12), CHROME, tip(X(x), 0), [lean2, 0, 0]);

  // The siren: a light bar over the whole roof.
  const siren = piece('siren');
  siren.add(...as(block(228, 31, 258, 38, -0.72, 0.72, 0.06), CHROME));
  const light = mat('#ff4d4d', { name: 'flash', rough: 0.18, coat: 1, glow: 0.3 });
  for (const z of [-0.42, 0.42]) siren.add(box(0.62, 0.42, 0.62, 0.17, 5), light, [X(243), Y(25), z]);
  siren.add(box(0.4, 0.26, 0.24, 0.08), WHITE, [X(243), Y(27), 0]);

  return [frame, body, inside, glass, d, ladder, siren].map((m) => m.done());
}

const STEEL_LIGHT = mat('#c4ced9', { rough: 0.35, metal: 0.25 });
const as = ([g, p]: [T.BufferGeometry, N3], m: T.Material): [T.BufferGeometry, T.Material, N3] => [g, m, p];
const paint = (b: [T.BufferGeometry, N3]) => as(b, PAINT);
