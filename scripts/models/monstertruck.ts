/** THE MONSTER TRUCK in pieces, one 3D model per picture of art/flat/monstertruck. */
import type * as T from 'three';
import { MONSTER_TRUCK_LAYOUT as L } from '../../src/activities/monster-truck/layout.ts';
import { CHROME, DARK, PAINT, STEEL, YELLOW } from './look.ts';
import { ball, box, cut, mat, type N3, outline, type P2, pipe, ring, rod } from './tools.ts';
import { arched, as, at, axles, block, headlights, paint, pieces, rim, seat, sideWindow, tailLights, W, windscreen, X, Y } from './vehicle.ts';

const piece = pieces('monstertruck', L);
const WHEELS = [80, 232];
const WHEEL_Y = 146;
const ARCH = 62;

export function monsterTruck(): T.Group[] {
  // The chassis high up, on fat axles with bouncy springs.
  const frame = piece('frame');
  frame.add(...as(block(40, 97, 264, 110, -0.62, 0.62, 0.1), STEEL));
  axles(frame, WHEELS, WHEEL_Y, 2.3, 0.17);
  for (const x of WHEELS) {
    frame.add(ball(0.32, 22), STEEL, [X(x), Y(WHEEL_Y), 0]);
    for (const z of [-0.55, 0.55]) {
      frame.add(rod(0.07, 0.95, 'y', 12), CHROME, [X(x), Y(127), z]);
      for (let i = 0; i < 6; i++) frame.add(ring(0.15, 0.045, 12, 6), YELLOW, [X(x), Y(113 + i * 5.2), z], [Math.PI / 2 + 0.12, 0, 0]);
    }
  }

  // The body: an open bed behind, a cab with a hood in front.
  const body = piece('body');
  const bed: P2[] = [[20, 98], [20, 48], [144, 48], [144, 98]];
  const nose: P2[] = [[140, 98], [140, 58], [250, 58], [284, 62], [295, 68], [295, 98]];
  for (const s of [-1, 1]) {
    const [z0, z1] = s > 0 ? [W - 0.2, W] : [-W, -W + 0.2];
    body.add(cut(arched(bed, [80], WHEEL_Y, ARCH, 0.12), z0, z1, 0.07), PAINT);
  }
  body.add(...paint(block(20, 48, 28, 97, -W + 0.1, W - 0.1, 0.06)));
  body.add(...as(block(24, 76, 142, 84, -W + 0.12, W - 0.12, 0.02), DARK));
  body.add(cut(arched(nose, [232], WHEEL_Y, ARCH, 0.12), -W, W, 0.1), PAINT);
  const cab: P2[] = [[142, 64], [142, 17], [221, 17], [251, 64]];
  const hole: P2[] = [[158, 58], [158, 29], [213, 29], [234, 58]];
  const C = W - 0.08;
  const side = outline(at(cab), 0.18);
  side.holes.push(outline(at(hole), 0.09));
  for (const s of [-1, 1]) body.add(cut(side, s > 0 ? C - 0.18 : -C, s > 0 ? C : -C + 0.18, 0.06), PAINT);
  body.add(...paint(block(143, 18, 220, 27, -C + 0.12, C - 0.12, 0.08)));
  body.add(...paint(block(143, 19, 151, 62, -C + 0.12, C - 0.12, 0.05)));
  // An air scoop on the hood.
  body.add(...paint(block(256, 50, 280, 64, -0.34, 0.34, 0.12)));

  const inside = piece('interior');
  seat(inside, [153, 30, 160, 60], [226, 56]);

  const glass = piece('glass');
  sideWindow(glass, hole, C, [[168, 52], [172, 52], [184, 35], [180, 35]]);
  windscreen(glass, [219, 25], [244, 60], 1.6);

  const d = piece('details');
  for (const x of WHEELS) rim(d, x, WHEEL_Y, ARCH, 98, DARK, W - 0.01, 0.075);
  // Orange flames painted along the side, from the hood backwards.
  const flames: P2[] = [[286, 76], [262, 68], [206, 66], [150, 60], [86, 53], [108, 63], [62, 61], [94, 71], [40, 73], [92, 80], [150, 79], [206, 80], [262, 79]];
  const hot = mat('#ff8a3d', { rough: 0.35, coat: 0.6 });
  for (const s of [-1, 1]) d.add(cut(outline(at(flames), 0.05), s > 0 ? W - 0.04 : -W - 0.03, s > 0 ? W + 0.03 : -W + 0.04, 0.015), hot);
  d.add(...as(block(150, 86, 166, 90, W - 0.02, W + 0.1, 0.04), CHROME));
  headlights(d, 297, 76, 0.7, 1.15);
  for (let i = 0; i < 3; i++) d.add(...as(block(292, 70 + i * 6, 298, 73.5 + i * 6, -0.4, 0.4, 0.03), DARK));
  d.add(...as(block(255, 53, 283, 60, -0.24, 0.24, 0.05), DARK));
  // A big bumper.
  d.add(...as(block(288, 90, 306, 102, -W - 0.05, W + 0.05, 0.12), CHROME));
  tailLights(d, 19, 66, 0.86);
  d.add(...as(block(12, 90, 24, 100, -W, W, 0.08), CHROME));

  // The roll bar: two hoops over the bed, joined along the top, and two exhaust pipes.
  const bar = piece('rollbar');
  const hoop = (x: number): N3[] => [[X(x), Y(78), -0.78], [X(x), Y(30), -0.78], [X(x), Y(16), -0.7], [X(x), Y(13), -0.5], [X(x), Y(13), 0.5], [X(x), Y(16), 0.7], [X(x), Y(30), 0.78], [X(x), Y(78), 0.78]];
  for (const x of [46, 122]) bar.add(pipe(hoop(x), 0.085, 60), CHROME);
  for (const z of [-0.5, 0.5]) bar.add(rod(0.075, X(122) - X(46), 'x', 14), CHROME, [X(84), Y(13), z]);
  for (const z of [-0.74, 0.74]) {
    bar.add(rod(0.085, 1.5, 'y', 18), STEEL, [X(134), Y(38), z]);
    bar.add(rod(0.1, 0.24, 'y', 18, 0.13), CHROME, [X(134), Y(5), z]);
  }

  // Four round lamps on top.
  const lights = piece('lights');
  const lamp = mat('#ffe066', { name: 'flash', rough: 0.15, coat: 1, glow: 0.45 });
  for (const x of [62, 104]) {
    for (const z of [-0.42, 0.42]) {
      lights.add(rod(0.22, 0.22, 'x', 26), DARK, [X(x), Y(5), z]);
      lights.add(ball(0.19, 22), lamp, [X(x) + 0.12, Y(5), z], [0, 0, 0], [0.5, 1, 1]);
    }
    lights.add(box(0.12, 0.14, 1.1, 0.04), STEEL, [X(x), Y(12), 0]);
  }

  return [frame, body, inside, glass, d, bar, lights].map((m) => m.done());
}
