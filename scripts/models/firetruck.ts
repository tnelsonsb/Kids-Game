/** THE FIRE TRUCK in pieces, one 3D model per picture of art/flat/firetruck. */
import * as T from 'three';
import { FIRE_TRUCK_LAYOUT as L } from '../../src/activities/fire-truck/layout.ts';
import { CHROME, DARK, PAINT, RED, STEEL, WHITE, YELLOW } from './look.ts';
import { ball, box, cut, mat, type Model, type N3, outline, type P2, ring, rod } from './tools.ts';
import { arched, as, at, block, paint, pieces, W, X, Y } from './vehicle.ts';

const piece = pieces('firetruck', L);
const WHEEL_Y = 155;
const ARCH = 37;

export function fireTruck(): T.Group[] {
  const CAB: P2[] = [[194, 150], [200, 106], [200, 36], [273, 36], [290, 100], [290, 150]];
  const WINDOW: P2[] = [[212, 101], [212, 48], [265, 48], [281, 101]];

  // The chassis, with an axle at each wheel.
  const frame = piece('frame');
  frame.add(...as(block(22, 126, 288, 143, -0.72, 0.72, 0.18), STEEL));
  frame.add(...as(block(31, 128, 280, 134, 0.69, 0.76, 0.03), CHROME));
  for (const x of [75, 240]) {
    frame.add(rod(0.19, 0.09, 'z', 16), YELLOW, [X(x), Y(WHEEL_Y), 0.84]);
    frame.add(rod(0.13, 1.7, 'z', 12), CHROME, [X(x), Y(WHEEL_Y), 0]);
    for (const z of [-0.6, 0.6]) frame.add(box(0.2, 0.55, 0.16, 0.06), STEEL, [X(x), Y(146), z]);
  }

  // The body: a big box behind, and a hollow cab with open windows so Bear shows inside.
  const body = piece('body');
  body.add(cut(arched([[20, 150], [20, 60], [206, 60], [201, 150]], [75], WHEEL_Y, ARCH, 0.32), -W, W, 0.18), PAINT);
  const side = arched(CAB, [240], WHEEL_Y, ARCH, 0.34);
  side.holes.push(outline(at(WINDOW), 0.19));
  for (const z of [-1, 1]) body.add(cut(side, z > 0 ? W - 0.2 : -W, z > 0 ? W : -W + 0.2, 0.07), PAINT);
  const IN = W - 0.15;
  body.add(cut(arched([[196, 150], [196, 101], [287, 101], [287, 150]], [240], WHEEL_Y, ARCH, 0.08), -IN, IN, 0.02), PAINT);
  // (Closed in the middle, so Bear's feet don't show in the wheel arch.)
  body.add(...paint(block(204, 102, 286, 149, -0.6, 0.6, 0.05)));
  body.add(...paint(block(202, 36, 272, 47, -IN, IN, 0.12)));
  body.add(...paint(block(201, 40, 208, 104, -IN, IN, 0.04)));

  // Inside the cab: a seat and the steering wheel.
  const inside = piece('interior');
  const seat = mat('#4f6f96', { rough: 0.7 });
  inside.add(...as(block(208, 70, 216, 102, -0.75, 0.75, 0.08), seat));
  const hub: N3 = [X(264), Y(94), 0.3];
  inside.add(ring(0.225, 0.05, 20), DARK, hub, [0, 1.25, 0]);
  inside.add(rod(0.035, 0.44, 'x', 10), DARK, hub, [0, 1.25, 0]);
  inside.add(rod(0.075, 0.32, 'y', 12), DARK, [hub[0] + 0.05, Y(100), hub[2]], [0, 0, 0.35]);

  // Glass: side window and windscreen.
  const glass = piece('glass');
  const pane = mat('#bfe9ff', { alpha: 0.1, rough: 0.12 });
  glass.add(cut(outline(at(WINDOW), 0.19), W - 0.13, W - 0.1, 0), pane);
  const lean = Math.atan2(X(287) - X(275), Y(48) - Y(100));
  const long = Math.hypot(X(287) - X(275), Y(48) - Y(100));
  glass.add(box(0.03, long, 1.72, 0.01), pane, [X(281), Y(74), 0], [0, 0, lean]);
  const shine = mat('#ffffff', { alpha: 0.32, flat: true });
  glass.add(cut(outline(at([[215, 76], [218, 76], [227, 54], [224, 54]]), 0.03), W - 0.09, W - 0.08, 0), shine);

  const d = trim(piece('details'), true);

  // The ladder: tipped toward us, so its rungs show.
  const ladder = piece('ladder');
  const HALF = 0.36;
  const lean2 = 0.62;
  const tip = (x: number, across: number, up = 0): N3 => [x, Y(41) + Math.sin(-lean2) * across + up, Math.cos(lean2) * across];
  const mount = mat('#4878a9', { rough: 0.4 });
  const rail = mat('#fff4dc', { rough: 0.3, coat: 0.6 });
  for (const s of [-1, 1]) {
    ladder.add(box(X(198) - X(28), 0.2, 0.19, 0.09), rail, tip(X(113), s * HALF), [lean2, 0, 0]);
    for (const x of [44, 176]) {
      const top = tip(X(x), s * HALF);
      const height = top[1] - Y(62);
      ladder.add(rod(0.145, height, 'y', 12, 0.1), mount, [top[0], Y(62) + height / 2, top[2]]);
    }
  }
  for (let x = 43; x <= 183; x += 20) ladder.add(rod(0.072, HALF * 2, 'z', 10), rail, tip(X(x), 0), [lean2, 0, 0]);

  // The siren: a light bar over the whole roof.
  const siren = piece('siren');
  siren.add(...as(block(228, 31, 258, 38, -0.72, 0.72, 0.06), CHROME));
  const light = mat('#ff4d4d', { name: 'flash', rough: 0.18, coat: 1, glow: 0.3 });
  for (const z of [-0.42, 0.42]) siren.add(box(0.62, 0.42, 0.62, 0.19, 3), light, [X(243), Y(25), z]);
  siren.add(box(0.4, 0.26, 0.24, 0.08), WHITE, [X(243), Y(27), 0]);

  return [frame, body, inside, glass, d, ladder, siren].map((m) => m.done());
}

const STEEL_LIGHT = mat('#c4ced9', { rough: 0.35, metal: 0.25 });

/** Everything that dresses the body up: stripe, lockers, hose, lights, bumper. (Without the hose = an empty reel.) */
export function trim(d: Model, hoseOn: boolean): Model {
  const stripe = WHITE;
  const inset = hoseOn ? mat('#8399af', { rough: 0.45, metal: 0.15 }) : CHROME;
  d.add(...as(block(22, 110, 288, 122, W - 0.06, W + 0.03, 0.03), stripe));
  d.add(...as(block(286, 110, 293, 122, -W + 0.05, W, 0.03), stripe));
  for (const [x0, x1] of [[34, 86], [150, 194]]) {
    d.add(...as(block(x0, 70, x1, 106, W - 0.06, W + 0.05, hoseOn ? 0.09 : 0.05), inset));
    for (let i = 0; i < 5; i++) d.add(...as(block(x0 + 4, 74 + i * 6, x1 - 4, 78.6 + i * 6, W, W + 0.09, 0.04), hoseOn ? CHROME : STEEL_LIGHT));
    d.add(...as(block((x0 + x1) / 2 - 7, 102, (x0 + x1) / 2 + 7, 104.6, W, W + 0.12, 0.03), DARK));
  }
  // The hose, rolled up.
  const hose: N3 = [X(118), Y(89), W];
  d.add(rod(0.5, 0.1, 'z', 36), CHROME, [hose[0], hose[1], W + 0.02]);
  if (hoseOn) {
    const rubber = mat('#ffb727', { rough: 0.42, coat: 0.35 });
    for (const r of [0.414, 0.298, 0.182]) d.add(ring(r, 0.061, 32, 8), rubber, [hose[0], hose[1], W + 0.115]);
    d.add(ball(0.136, 16), RED, [hose[0], hose[1], W + 0.12], [0, 0, 0], [1, 1, 0.72]);
  } else {
    d.add(rod(0.15, 0.24, 'z', 24), RED, [hose[0], hose[1], W + 0.1]);
  }
  // Door handle.
  d.add(...as(block(226, 105, 242, 109, W - 0.02, W + 0.1, 0.04), CHROME));
  // The front: headlights, grille, bumper.
  const lamp = mat('#fff0a8', { glow: 0.55, rough: 0.15, coat: 1 });
  for (const z of [-0.74, 0.74]) {
    d.add(rod(0.23, 0.14, 'x', 28), CHROME, [X(291), Y(131), z]);
    d.add(ball(0.17, hoseOn ? 16 : 22), lamp, [X(294), Y(131), z], [0, 0, 0], [0.55, 1, 1]);
  }
  for (let i = 0; i < 3; i++) d.add(...as(block(288, 126 + i * 5, 293, 129 + i * 5, -0.42, 0.42, 0.03), DARK));
  d.add(...as(block(284, 141, 302, 152, -W - 0.04, W + 0.04, 0.12), CHROME));
  // The back: red lights and a step.
  for (const z of [-0.8, 0.8]) d.add(box(0.1, 0.24, 0.24, 0.04), mat('#ff5a4d', { glow: 0.25, rough: 0.3 }), [X(19), Y(128), z]);
  d.add(...as(block(10, 143, 26, 150, -0.9, 0.9, 0.05), CHROME));
  return d;
}
