/**
 * SKATE PARK: the pieces that fit into the holes of Scoot's path (their shapes: src/core/hero/parkShapes.ts), and the path itself.
 */
import * as T from 'three';
import { heightAt, PIECE, PIECE_PIC, type PieceKind } from '../../src/core/hero/parkShapes.ts';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { ball, box, cut, mat, type N3, pipe, ring, rod } from './tools.ts';

const photo = photosOf('skatepark');
const CREAM = soft('#fff3df');
const how = { yaw: 0, pitch: 0.1, margin: 24, distance: 40 };
/** The picture's middle is this far above the floor of the hole (units). */
const MID = PIECE_PIC.h / 200;
const [W, D] = [PIECE.w / 200, PIECE.deep / 100];

function piece(kind: PieceKind, color: string): T.Group {
  const m = photo(`piece-${kind}`, how);
  const look = soft(color);
  const at = (i: number, n: number): [number, number] => [-W + (2 * W * i) / n, D + heightAt(kind, i / n) / 100 - MID];
  const s = new T.Shape();
  s.moveTo(-W, -MID);
  if (kind === 'bridge') {
    s.lineTo(-0.77, -MID);
    s.bezierCurveTo(-0.77, 1.05 - MID, 0.77, 1.05 - MID, 0.77, -MID);
  }
  s.lineTo(W, -MID);
  for (let i = 32; i >= 0; i--) s.lineTo(...at(i, 32));
  m.add(cut(s, -0.7, 0.4, 0.05, 20), look);
  // A pale edge along the top, to skate on.
  m.add(pipe(Array.from({ length: 33 }, (_, i): N3 => { const [x, y] = at(i, 32); return [x * 0.97, y - 0.02, 0.4]; }), 0.065, 60), CREAM);
  for (const x of [-1.05, 1.05]) m.add(ball(0.06, 12), CREAM, [x, 0.22 - MID, 0.42], [0, 0, 0], [1, 1, 0.5]);
  return m.done();
}

function trampoline(): T.Group {
  const m = photo('piece-tramp', { ...how, pitch: 0.2 });
  const steel = mat('#c3cde0', { rough: 0.3, coat: 0.6 });
  const y = D - 0.14 - MID;
  m.add(ring(1.1, 0.15, 60, 16), soft('#a97cf0'), [0, y, 0], [Math.PI / 2, 0, 0], [1, 0.55, 1]).add(rod(1.02, 0.04, 'y', 50), mat('#43406e', { rough: 0.6 }), [0, y + 0.05, 0], [0, 0, 0], [1, 1, 0.55]);
  for (const [x, z] of [[-1.0, 0.1], [1.0, 0.1], [-0.5, 0.52], [0.5, 0.52]]) m.add(rod(0.07, D - 0.2, 'y', 14), steel, [x, (D - 0.2) / 2 - MID, z]);
  return m.done();
}

export const skatepark = (): T.Group[] => {
  const slab = photo('slab', { yaw: 0, pitch: 0.1, margin: 0, distance: 40 });
  slab.add(box(4.4, 1.5, 1.1, 0.04), mat('#8fa0c8', { rough: 0.75 }), [0, 0, -0.15]).add(box(4.4, 0.16, 1.2, 0.05), CREAM, [0, 0.68, -0.1]);
  return [piece('ramp', '#ff7564'), piece('hill', '#62c650'), piece('dip', '#3f97ff'), piece('bridge', '#ffbd33'), trampoline(), slab.done()];
};
