/** THE RACE CAR in pieces, one 3D model per picture of art/flat/racecar. */
import type * as T from 'three';
import { RACE_CAR_LAYOUT as L } from '../../src/activities/race-car/layout.ts';
import { CHROME, DARK, GLASS, PAINT, RED, STEEL, WHITE } from './look.ts';
import { cut, mat, outline, type P2, pipe, ring, rod } from './tools.ts';
import { arched, as, at, axles, block, headlights, paint, pieces, tailLights, W, windscreen, X, Y } from './vehicle.ts';

const piece = pieces('racecar', L);
const WHEEL_Y = 140;
const ARCH = 38;

export function raceCar(): T.Group[] {
  const frame = piece('frame');
  frame.add(...as(block(24, 128, 284, 140, -0.72, 0.72, 0.08), STEEL));
  axles(frame, [72, 242], WHEEL_Y);

  // Low and sleek: a tail, a long nose, and walls around an open cockpit.
  const body = piece('body');
  const tail: P2[] = [[14, 142], [14, 112], [40, 97], [128, 95], [137, 100], [137, 142]];
  const nose: P2[] = [[200, 142], [200, 98], [262, 101], [288, 113], [299, 130], [299, 142]];
  body.add(cut(arched(tail, [72], WHEEL_Y, ARCH, 0.2), -W, W, 0.14, 8, 4), PAINT);
  body.add(cut(arched(nose, [242], WHEEL_Y, ARCH, 0.2), -W, W, 0.14, 8, 4), PAINT);
  const wall = outline(at([[126, 142], [126, 100], [150, 105], [190, 105], [212, 100], [212, 142]]), 0.15);
  for (const s of [-1, 1]) body.add(cut(wall, s > 0 ? W - 0.36 : -W, s > 0 ? W : -W + 0.36, 0.13, 8, 4), PAINT);
  body.add(...paint(block(130, 126, 208, 141, -0.8, 0.8, 0.03)));
  // A smooth hump behind Bear's head.
  body.add(cut(outline(at([[60, 100], [96, 86], [128, 78], [136, 84], [136, 100]]), 0.16), -0.34, 0.34, 0.16, 8, 4), PAINT);

  const seat = piece('seat');
  const dark = mat('#4a4c5a', { rough: 0.7 });
  seat.add(...as(block(135, 84, 142, 128, -0.56, 0.56, 0.08), dark));
  seat.add(...as(block(136, 120, 204, 128, -0.68, 0.68, 0.04), dark));
  seat.add(ring(0.19, 0.035, 24), DARK, [X(203), Y(98), 0.1], [0, 1.25, 0]);

  // A low windscreen with a chrome edge.
  const glass = piece('glass');
  windscreen(glass, [207, 80], [221, 100], 1.4, GLASS, 0.04);
  glass.add(pipe([[X(221), Y(99), -0.74], [X(208), Y(81), -0.72], [X(206), Y(79), -0.6], [X(206), Y(79), 0.6], [X(208), Y(81), 0.72], [X(221), Y(99), 0.74]], 0.035, 50), CHROME);

  const d = piece('details');
  // Two racing stripes over the nose and the tail.
  const over = (top: P2[]): P2[] => [...top.map(([x, y]): P2 => [x, y - 0.9]), ...[...top].reverse().map(([x, y]): P2 => [x, y + 3])];
  for (const top of [[[203, 98], [262, 101], [286, 111.5]], [[20, 108], [41, 96.5], [62, 96.2]]] as P2[][]) for (const z of [-0.26, 0.26]) d.add(cut(outline(at(over(top)), 0.03), z - 0.13, z + 0.13, 0.008), WHITE);
  // The white side stripe, between the wheels, with a star badge.
  for (const [x0, x1] of [[16, 33], [112, 202], [282, 298]]) d.add(...as(block(x0, 121, x1, 130, -W - 0.02, W + 0.02, 0.02), WHITE));
  const star: P2[] = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.13 : 0.28; return [X(157) + Math.cos(a) * r, Y(121) + Math.sin(a) * r]; });
  d.add(rod(0.42, 0.1, 'z', 40), WHITE, [X(157), Y(121), W + 0.02]);
  d.add(cut(outline(star, 0.04), W + 0.05, W + 0.11, 0.02), RED);
  // The front: a wide lip, a grille and headlights. The back: lights and two exhausts.
  d.add(...as(block(276, 138, 308, 143, -W - 0.05, W + 0.05, 0.05), DARK));
  d.add(...as(block(290, 122, 300, 133, -0.42, 0.42, 0.06), DARK));
  headlights(d, 293, 117, 0.72, 0.8);
  tailLights(d, 13, 118, 0.78);
  for (const z of [-0.36, 0.36]) d.add(rod(0.11, 0.42, 'x', 20), CHROME, [X(11), Y(134), z]);

  // The wing.
  const wing = piece('spoiler');
  for (const z of [-0.6, 0.6]) wing.add(cut(outline(at([[28, 100], [24, 70], [38, 70], [46, 100]]), 0.04), z - 0.06, z + 0.06, 0.03), PAINT);
  wing.add(cut(outline(at([[10, 60], [54, 67], [66, 74], [54, 75], [12, 69]]), 0.06), -W, W, 0.05), PAINT);
  for (const s of [-1, 1]) wing.add(cut(outline(at([[6, 80], [6, 53], [60, 60], [70, 80]]), 0.1), s * W - 0.05, s * W + 0.05, 0.035), PAINT);

  return [frame, seat, body, glass, d, wing].map((m) => m.done());
}
