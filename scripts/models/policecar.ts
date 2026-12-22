/** THE POLICE CAR in pieces, one 3D model per picture of art/flat/policecar. */
import type * as T from 'three';
import { POLICE_CAR_LAYOUT as L } from '../../src/activities/police-car/layout.ts';
import { CHROME, DARK, PAINT, STEEL, YELLOW } from './look.ts';
import { box, cut, mat, outline, type P2, rod } from './tools.ts';
import { arched, as, at, axles, block, headlights, paint, pieces, seat, sideWindow, tailLights, W, windscreen, X, Y } from './vehicle.ts';

const piece = pieces('policecar', L);
const WHEEL_Y = 150;
const ARCH = 39;

export function policeCar(): T.Group[] {
  const frame = piece('frame');
  frame.add(...as(block(26, 128, 288, 142, -0.72, 0.72, 0.08), STEEL));
  axles(frame, [80, 240], WHEEL_Y);

  // The body: trunk, doors and hood in one piece, and a slimmer cabin with open windows on top.
  const body = piece('body');
  const low: P2[] = [[18, 150], [18, 98], [34, 91], [100, 88], [262, 88], [288, 95], [295, 108], [295, 150]];
  body.add(cut(arched(low, [80, 240], WHEEL_Y, ARCH, 0.18), -W, W, 0.13, 8, 4), PAINT);
  const back: P2[] = [[112, 87], [139, 54], [177, 54], [177, 87]];
  const front: P2[] = [[189, 87], [189, 54], [223, 54], [247, 87]];
  const C = W - 0.12;
  const cabin = outline(at([[95, 94], [131, 43], [229, 43], [265, 94]]), 0.2);
  cabin.holes.push(outline(at(back), 0.09), outline(at(front), 0.09));
  for (const s of [-1, 1]) body.add(cut(cabin, s > 0 ? C - 0.18 : -C, s > 0 ? C : -C + 0.18, 0.06), PAINT);
  body.add(...paint(block(132, 43.5, 228, 51, -C + 0.1, C - 0.1, 0.08)));

  const inside = piece('interior');
  seat(inside, [183, 56, 190, 90], [240, 84]);
  inside.add(...as(block(122, 66, 130, 90, -0.7, 0.7, 0.08), mat('#4f6f96', { rough: 0.7 })));

  const glass = piece('glass');
  sideWindow(glass, back, C, [[126, 80], [130, 80], [146, 60], [142, 60]]);
  sideWindow(glass, front, C, [[199, 80], [203, 80], [213, 60], [209, 60]]);
  windscreen(glass, [228, 50], [258, 89], 1.55);
  windscreen(glass, [132, 50], [102, 89], 1.55);

  const d = piece('details');
  // A blue band between the wheels, door lines and handles, and a golden star.
  const blue = mat('#3f6fe0', { rough: 0.35, coat: 0.6 });
  for (const [x0, x1] of [[17, 40], [120, 200], [280, 296]]) d.add(...as(block(x0, 124, x1, 140, -W - 0.02, W + 0.02, 0.02), blue));
  for (const x of [122, 184]) d.add(...as(block(x - 0.7, 93, x + 0.7, x === 122 ? 116 : 146, W - 0.03, W + 0.012, 0.01), mat('#8d99a8', { rough: 0.6 })));
  for (const x of [133, 194]) d.add(...as(block(x, 98, x + 14, 101.5, W - 0.02, W + 0.09, 0.04), CHROME));
  const star: P2[] = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.2 : 0.42; return [X(156) + Math.cos(a) * r, Y(118) + Math.sin(a) * r]; });
  d.add(cut(outline(star, 0.07), W - 0.02, W + 0.09, 0.04), YELLOW);
  d.add(rod(0.11, 0.04, 'z', 24), CHROME, [X(156), Y(118), W + 0.1]);
  // Bumpers, grille and lights.
  headlights(d, 296, 110, 0.76, 0.95);
  for (let i = 0; i < 3; i++) d.add(...as(block(290, 105 + i * 5, 297, 108 + i * 5, -0.44, 0.44, 0.03), DARK));
  d.add(...as(block(284, 138, 304, 150, -W - 0.04, W + 0.04, 0.12), CHROME));
  d.add(...as(block(10, 138, 28, 150, -W - 0.04, W + 0.04, 0.12), CHROME));
  tailLights(d, 17, 110, 0.8);

  // The light bar on the roof: red and blue.
  const bar = piece('lightbar');
  bar.add(...as(block(144, 35, 204, 44, -0.66, 0.66, 0.06), CHROME));
  const light = (name: 'light-red' | 'light-blue', color: string, x: number) => {
    const m = piece(name);
    m.add(box(0.6, 0.44, 1.16, 0.17, 5), mat(color, { name: 'flash', rough: 0.18, coat: 1, glow: 0.3 }), [X(x), Y(27), 0]);
    return m;
  };
  return [frame, body, inside, glass, d, bar, light('light-red', '#ff4d4d', 160), light('light-blue', '#3d8bff', 188)].map((m) => m.done());
}
