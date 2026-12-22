/** THE PLAYGROUND JOB (picture group "playground"). Measured in px of the old pictures (from the top left). */
import * as T from 'three';
import { mound } from './dirt.ts';
import { slanted, soft, standing } from './construction.ts';
import { RED, WHITE } from './look.ts';
import { bar, slab, YELLOW } from './machines.ts';
import { photosOf } from './photos.ts';
import { beachBall, PLAIN, SHADE } from './pool.ts';
import { ball, box, cut, mat, type Model, outline, pipe, rod, turned } from './tools.ts';

const photo = photosOf('playground');
const SAND = mat('#f5d58c', { rough: 0.95 });

function pieces(): T.Group[] {
  // The swing set: A-legs at both ends, a second pair of legs behind.
  const frame = photo('swing-frame', slanted(360, 330, 0, 0));
  for (const x of [56, 304]) {
    for (const s of [-40, 40]) { bar(frame, PLAIN, [x, 36, 0], [x + s, 318, 0], 0.1, 18); frame.add(ball(0.13, 16), SHADE, [(x + s) / 100, -3.2, 0]); }
    bar(frame, SHADE, [x - 24, 205, 0], [x + 24, 205, 0], 0.06, 12);
    frame.add(ball(0.17, 22), PLAIN, [x / 100, -0.36, 0]);
  }
  bar(frame, PLAIN, [38, 36, 0], [322, 36, 0], 0.13, 22);
  for (const x of [155, 205]) frame.add(rod(0.16, 0.09, 'x', 20), SHADE, [x / 100, -0.36, 0]);

  // Its seat, on two ropes: it hangs from the middle of its top edge.
  const seat = photo('swing-seat', slanted(90, 230, 0, 0));
  const rope = mat('#b07a48', { rough: 0.9 });
  for (const x of [20, 70]) { bar(seat, rope, [x, 0, 0], [x, 204, 0], 0.036, 10); for (let i = 0; i < 16; i++) seat.add(ball(0.045, 8), rope, [x / 100, -0.08 - i * 0.128, 0], [0, 0, 0.5], [1, 0.7, 1]); }
  slab(seat, RED, 4, 198, 86, 220, -0.3, 0.12, 0.08);

  const slide = photo('slide', slanted(380, 320, 0, 0));
  const D = 0.72;
  for (const x of [40, 108]) for (const z of [0, -D]) { bar(slide, PLAIN, [x, 316, z], [x, 34, z], 0.075, 14); slide.add(ball(0.1, 14), SHADE, [x / 100, -0.34, z]); }
  for (let y = 110; y < 300; y += 46) bar(slide, SHADE, [40, y, 0], [108, y, 0], 0.055, 12);
  slab(slide, SHADE, 30, 68, 142, 84, -D - 0.04, 0.06, 0.05);
  bar(slide, PLAIN, [40, 38, -D], [108, 38, -D], 0.06, 12);
  bar(slide, SHADE, [247, 180, -D / 2], [247, 316, -D / 2], 0.09, 14);
  // The slide: a smooth bed between two rounded sides.
  const path = new T.CubicBezierCurve(new T.Vector2(1.24, -0.76), new T.Vector2(2.22, -0.82), new T.Vector2(2.62, -1.94), new T.Vector2(3.4, -2.9)).getPoints(26);
  path.push(new T.Vector2(3.58, -3.0));
  const side = (up: number, down: number) => { const at = (d: number) => path.map((p, i) => { const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]]; const n = new T.Vector2(a.y - b.y, b.x - a.x).normalize(); return new T.Vector2(p.x + n.x * d, p.y + n.y * d); }); return new T.Shape([...at(up), ...at(-down).reverse()]); };
  slide.add(cut(side(0.03, 0.1), -D, 0, 0.01), mat('#e3e8ef', { rough: 0.2, coat: 1 }));
  for (const z of [0, -D]) slide.add(cut(side(0.2, 0.14), z - 0.06, z + 0.06, 0.03), PLAIN);

  const sandbox = photo('sandbox', { yaw: 0, pitch: 0.42, margin: 30, at: [0, -0.24] });
  const wood = [mat('#dda463', { rough: 0.7 }), mat('#cf9352', { rough: 0.7 })];
  for (let r = 0; r < 2; r++) {
    for (const z of [-0.72, 0.72]) sandbox.add(box(2.56, 0.29, 0.14, 0.04), wood[r], [0, 0.15 + r * 0.3, z]);
    for (const x of [-1.22, 1.22]) sandbox.add(box(0.14, 0.29, 1.36, 0.04), wood[1 - r], [x, 0.15 + r * 0.3, 0]);
  }
  for (const x of [-1.22, 1.22]) for (const z of [-0.72, 0.72]) sandbox.add(box(0.24, 0.7, 0.24, 0.06), wood[0], [x, 0.35, z]);
  sandbox.add(box(2.4, 0.3, 1.36, 0.02), SAND, [0, 0.32, 0]);
  for (const [x, z, w, h] of [[-0.45, -0.1, 0.75, 0.3], [0.5, 0.1, 0.62, 0.2]]) sandbox.add(mound([[0, 1], [0.4, 0.8], [0.75, 0.25], [1, 0]], 2, 0.03), SAND, [x, 0.46, z], [0, 0, 0], [w, h, 0.5]);
  bar(sandbox, RED, [80, -62, 0.1], [66, -112, 0.02], 0.045, 12);
  sandbox.add(rod(0.045, 0.24, 'x', 10), RED, [0.65, 1.13, 0.02]);
  sandbox.add(cut(outline([[-0.13, 0.14], [0.13, 0.14], [0.12, -0.16], [0, -0.24], [-0.12, -0.16]], 0.05), -0.03, 0.03, 0.02), soft('#5fb8f7'), [0.83, 0.56, 0.1], [0, 0, 0.27]);
  return [frame, seat, slide, sandbox].map((m) => m.done());
}

function decorations(): T.Group[] {
  const out: T.Group[] = [];
  const make = (id: string, how: Parameters<typeof photo>[1], fill: (m: Model) => void) => { const m = photo(`deco-${id}`, how); fill(m); out.push(m.done()); };
  make('flag', standing(160, -0.15), (m) => {
    m.add(rod(0.045, 1.44, 'y', 14), mat('#d9a066', { rough: 0.7 }), [-0.25, 0.72, 0]);
    m.add(ball(0.09, 16), YELLOW, [-0.25, 1.46, 0]);
    // It waves: strips, each a little further forward or back.
    for (let i = 0; i < 9; i++) { const h = 0.44 * (1 - i / 9.5); m.add(box(0.075, h, 0.05, 0.015), RED, [-0.18 + i * 0.066, 1.2 - i * 0.004, Math.sin(i * 0.75) * 0.06], [0, -Math.cos(i * 0.75) * 0.55, 0]); }
  });
  make('balloon', { yaw: 0, pitch: 0.1, margin: 14 }, (m) => {
    const blue = soft('#5fb8f7');
    m.add(turned([[0, -0.5], [0.12, -0.45], [0.33, -0.2], [0.42, 0.1], [0.36, 0.34], [0.2, 0.47], [0, 0.5]], 36), blue, [0, 0.38, 0]);
    m.add(rod(0.09, 0.1, 'y', 16, 0.03), blue, [0, -0.14, 0]);
    m.add(pipe([[0, -0.18, 0], [-0.08, -0.4, 0], [0.06, -0.62, 0], [0, -0.92, 0]], 0.014, 24), WHITE);
    m.add(ball(1, 16), mat('#ffffff', { alpha: 0.6, flat: true }), [-0.17, 0.6, 0.31], [0.3, -0.4, 0.4], [0.05, 0.13, 0.02]);
  });
  make('ball', { yaw: -0.22, pitch: 0.14, margin: 14 }, (m) => beachBall(m, ['#ffffff', '#ff6b5a', '#ffffff', '#ffd23f', '#ffffff', '#5fb8f7']));
  make('bucket', { ...standing(120, 0), pitch: 0.36, at: [0, -0.5] }, (m) => {
    const pink = soft('#ff7fbf');
    m.add(turned([[0, 0], [0.29, 0], [0.41, 0.78], [0.45, 0.8], [0.45, 0.88], [0.37, 0.88], [0.36, 0.76], [0, 0.76]], 36), pink);
    m.add(mound([[0, 1], [0.5, 0.7], [1, 0]], 5, 0.04), SAND, [0, 0.76, 0], [0, 0, 0], [0.37, 0.18, 0.37]);
    m.add(pipe([[-0.42, 0.82, 0], [-0.34, 1.12, -0.06], [0, 1.26, -0.1], [0.34, 1.12, -0.06], [0.42, 0.82, 0]], 0.028, 30), WHITE);
    for (const s of [-1, 1]) m.add(ball(0.06, 12), YELLOW, [s * 0.43, 0.82, 0]);
    m.add(cut(outline([[0, 0.13], [0.04, 0.04], [0.13, 0.04], [0.06, -0.03], [0.09, -0.13], [0, -0.07], [-0.09, -0.13], [-0.06, -0.03], [-0.13, 0.04], [-0.04, 0.04]], 0.02), 0, 0.04, 0.015), YELLOW, [0, 0.42, 0.34], [-0.15, 0, 0]);
  });
  return out;
}

export function playground(): T.Group[] {
  return [...pieces(), ...decorations()];
}
