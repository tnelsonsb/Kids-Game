/**
 * TRACTOR DAY (picture group "tractor"): Bear's tractor, what it pulls, and the field in
 * layers. Numbers are px as in scripts/make-tractor-art.py: x to the right, y DOWN, (0, 0) =
 * the ground under the middle (see machines.ts).
 */
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { soft } from './construction.ts';
import { blade, chance, STRAW, STRAW_DARK, STRAW_LIGHT } from './farm.ts';
import { CHROME, DARK, STEEL } from './look.ts';
import { bar, piece, q, slab, spot } from './machines.ts';
import { bare, photosOf } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, pipe, ring, rod, turned } from './tools.ts';

const RED = mat('#f2463d', { rough: 0.34, coat: 0.7 });
const RED_DARK = mat('#c4302a', { rough: 0.45, coat: 0.4 });
const HUB = mat('#ffcf38', { rough: 0.36, coat: 0.6 });
/** Wheels throw no shadow on the tractor (nobody sees it, and it saves the iPad work). */
const TIRE = mat('#3b3c49', { rough: 0.75, name: 'no-shadow-tire' });
const RIM = mat('#ffcf38', { rough: 0.36, coat: 0.6, name: 'no-shadow-rim' });
const NUT = mat('#5f6878', { rough: 0.4, name: 'no-shadow-nut' });
const GREEN = mat('#6cc94c', { rough: 0.36, coat: 0.6 });
const GREEN_DARK = mat('#4faa36', { rough: 0.45, coat: 0.4 });
const YELLOW = mat('#ffc62e', { rough: 0.36, coat: 0.6 });
const LAMP = mat('#fff0a8', { glow: 0.55, rough: 0.15, coat: 1 });
const SEAT = mat('#4d4e5c', { rough: 0.7 });
const WOOD = [mat('#dda468', { rough: 0.7 }), mat('#cb8f50', { rough: 0.7 })];

/** A tire with big slanted treads, seen at `z` (the outside is `s`). */
function tire(to: Model, x: number, y: number, r: number, wide: number, z: number, s: number, treads: number): void {
  const w = wide / 2;
  to.add(turned([[r * 0.58, -w * 0.9], [r * 0.8, -w], [r * 0.95, -w * 0.75], [r * 0.97, 0], [r * 0.95, w * 0.75], [r * 0.8, w], [r * 0.58, w * 0.9]], 30).rotateX(Math.PI / 2), TIRE, [x, y, z]);
  const knob = bare(new T.BoxGeometry(r * 0.17, r * 0.1, wide * 0.56));
  for (let i = 0; i < treads; i++) for (const h of [-1, 1]) {
    const a = ((i + (h > 0 ? 0.5 : 0)) / treads) * Math.PI * 2;
    to.add(knob, TIRE, [x + Math.cos(a) * r * 0.96, y + Math.sin(a) * r * 0.96, z + h * w * 0.46], [0, 0, a + Math.PI / 2]);
  }
  to.add(rod(r * 0.6, wide * 0.8, 'z', 26), RIM, [x, y, z]);
  to.add(ring(r * 0.52, r * 0.05, 26, 6), RIM, [x, y, z + s * w * 0.8]);
  to.add(rod(r * 0.2, 0.1, 'z', 18), mat('#f2463d', { rough: 0.34, coat: 0.7, name: 'no-shadow-cap' }), [x, y, z + s * w * 0.86]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; to.add(ball(r * 0.06 + 0.01, 7), NUT, [x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, z + s * w * 0.8]); }
}
function wheel(key: string, r: number, wide: number, z: number, treads: number): T.Group {
  const m = new Model(key);
  tire(m, 0, 0, r, wide, z, 1, treads);
  const far = new Model('far', { whole: true });
  tire(far, 0, 0, r, wide, -z, -1, treads);
  const g = m.done();
  g.add(far.done());
  return g;
}

function tractor(): T.Group[] {
  const b = piece('tractor.tractor-body', -27, -175);
  // Frame, hitch, axles.
  slab(b, STEEL, -150, -118, 170, -78, -0.3, 0.3, 0.08);
  bar(b, STEEL, [-150, -76, 0], [-234, -62, 0], 0.055);
  b.add(ring(0.11, 0.04, 22), CHROME, spot(-245, -62, 0), [Math.PI / 2, 0, 0]);
  b.add(rod(0.12, 1.4, 'z', 16), STEEL, spot(-70, -95, 0));
  b.add(rod(0.085, 1.4, 'z', 16), STEEL, spot(130, -52, 0));
  bar(b, STEEL, [130, -56, 0], [130, -90, 0], 0.09);
  // The hood: rounded on top, a grille and lamps in front, vents on the sides.
  b.add(cut(outline(q([[-20, -104], [-20, -178], [168, -172], [198, -150], [198, -104]]), 0.14), -0.38, 0.38, 0.13, 8, 5), RED);
  slab(b, DARK, 188, -152, 203, -108, -0.22, 0.22, 0.03);
  for (const y of [-144, -133, -122, -112]) slab(b, CHROME, 196, y - 3, 207, y + 2, -0.21, 0.21, 0.01);
  for (const z of [-0.29, 0.29]) b.add(rod(0.095, 0.08, 'x', 22), CHROME, spot(198, -146, z)).add(ball(0.08, 18), LAMP, spot(202, -146, z), [0, 0, 0], [0.5, 1, 1]);
  for (const s of [-1, 1]) for (const x of [44, 68, 92, 116]) slab(b, RED_DARK, x - 5, -158, x + 5, -118, s * 0.38 - 0.02, s * 0.38 + 0.02, 0.015);
  slab(b, HUB, -14, -113, 192, -105, -0.392, 0.392, 0.02);
  // Exhaust pipe.
  b.add(rod(0.075, 0.92, 'y', 18), CHROME, spot(120, -214, -0.14));
  b.add(turned([[0.075, 0], [0.11, 0.02], [0.11, 0.3], [0.075, 0.33]], 20), STEEL, spot(120, -222, -0.14));
  b.add(pipe([[1.2, 2.56, -0.14], [1.19, 2.66, -0.14], [1.1, 2.73, -0.14]], 0.08, 10), CHROME);
  // Dashboard, steering wheel, step.
  slab(b, RED_DARK, -34, -182, -12, -104, -0.34, 0.34, 0.05);
  bar(b, STEEL, [-22, -178, 0], [-42, -222, 0], 0.04);
  b.add(ring(0.2, 0.035, 26), DARK, spot(-43, -224, 0), [Math.PI / 2, -0.42, 0]);
  slab(b, STEEL, -30, -76, 26, -68, -0.6, 0.6, 0.03);
  // Big fenders over the back wheels.
  for (const s of [-1, 1]) {
    const arc = new T.Shape();
    arc.absarc(-0.7, 0.95, 1.16, 0.12, Math.PI - 0.12, false);
    arc.absarc(-0.7, 0.95, 1.05, Math.PI - 0.12, 0.12, true);
    b.add(cut(arc, s > 0 ? 0.42 : -0.94, s > 0 ? 0.94 : -0.42, 0.045, 14, 2), RED);
    const side = new T.Shape();
    side.absarc(-0.7, 0.95, 1.1, 0.12, Math.PI - 0.12, false);
    b.add(cut(side, s > 0 ? 0.38 : -0.46, s > 0 ? 0.46 : -0.38, 0.03, 14, 1), RED_DARK);
    b.add(ball(0.07, 14), mat('#ff5a4d', { glow: 0.3, rough: 0.3 }), spot(-184, -130, s * 0.7));
  }

  const seat = piece('tractor.tractor-seat', -91, -211);
  seat.add(cut(outline(q([[-146, -150], [-152, -262], [-128, -262], [-116, -170], [-34, -170], [-34, -146]]), 0.08), -0.36, 0.36, 0.07), SEAT);
  bar(seat, STEEL, [-90, -148, 0], [-90, -112, 0], 0.09);
  return [b.done(), seat.done(), wheel('tractor.wheel-back', 0.95, 0.42, 0.69, 13), wheel('tractor.wheel-front', 0.52, 0.28, 0.74, 10)];
}

function pulled(): T.Group[] {
  const plow = piece('tractor.plow', 0, -60);
  for (const z of [-0.42, 0.42]) bar(plow, RED, [-110, -100, z], [92, -100, z], 0.075, 16);
  bar(plow, RED, [92, -100, -0.42], [126, -70, 0], 0.07, 14);
  bar(plow, RED, [92, -100, 0.42], [126, -70, 0], 0.07, 14);
  for (const [i, x] of [-100, -30, 40].entries()) {
    bar(plow, RED, [x + 6, -100, -0.5], [x + 6, -100, 0.5], 0.06, 12);
    for (const z of [-0.36, 0, 0.36]) {
      const k = x + 6 + z * 26 * (i % 2 ? 1 : -1);
      const share = outline(q([[k - 8, -98], [k + 8, -98], [k + 10, -42], [k - 4, -10], [k - 36, 2], [k - 16, -28], [k - 8, -52]]), 0.03);
      plow.add(cut(share, z - 0.05, z + 0.05, 0.025, 3, 1), CHROME);
    }
  }
  const seeder = piece('tractor.seeder', 0, -90);
  bar(seeder, STEEL, [90, -72, 0], [128, -60, 0], 0.055);
  for (const x of [-70, -20, 30]) for (const z of [-0.4, 0, 0.4]) seeder.add(rod(0.045, 0.74, 'y', 12), CHROME, spot(x, -44, z)).add(rod(0.08, 0.1, 'y', 12, 0.05), DARK, spot(x, -10, z));
  seeder.add(cut(outline(q([[-110, -178], [110, -178], [92, -78], [-92, -78]]), 0.08), -0.62, 0.62, 0.08), GREEN);
  slab(seeder, GREEN_DARK, -108, -156, 108, -146, -0.64, 0.64, 0.03);
  slab(seeder, STRAW_DARK, -98, -184, 98, -174, -0.52, 0.52, 0.03);
  const r = chance(31);
  const grain = ball(0.055, 7);
  for (let i = 0; i < 60; i++) seeder.add(grain, i % 2 ? STRAW : STRAW_LIGHT, [(r() - 0.5) * 1.86, 1.85, (r() - 0.5) * 0.96], [r(), r(), 0], [1.4, 0.8, 1]);
  for (const s of [-1, 1]) tire(seeder, 0.8, 0.36, 0.36, 0.2, s * 0.74, s, 9);

  const baler = piece('tractor.baler', 0, -100);
  bar(baler, STEEL, [50, -72, 0], [138, -60, 0], 0.055);
  slab(baler, YELLOW, -120, -196, 60, -48, -0.6, 0.6, 0.22);
  slab(baler, mat('#eda21f', { rough: 0.4, coat: 0.5 }), -124, -104, 64, -92, -0.62, 0.62, 0.03);
  // A window to see the hay go round, a wheel with a handle, and the pick-up in front.
  slab(baler, DARK, -106, -174, -30, -112, 0.56, 0.62, 0.02);
  slab(baler, STRAW, -100, -168, -36, -118, 0.58, 0.645, 0.03);
  for (const y of [-156, -143, -130]) slab(baler, STRAW_DARK, -100, y - 2, -36, y + 2, 0.6, 0.655, 0.01);
  baler.add(rod(0.24, 0.08, 'z', 28), CHROME, spot(12, -146, 0.62));
  for (let i = 0; i < 3; i++) slab(baler, STEEL, 12 - 17, -149, 12 + 17, -143, 0.65, 0.68, 0.01);
  baler.add(ball(0.05, 12), RED, spot(12, -146, 0.69));
  baler.add(cut(outline(q([[36, -56], [118, -24], [124, -8], [30, -28]]), 0.03), -0.58, 0.58, 0.03), CHROME);
  for (let x = 48; x < 124; x += 18) for (const z of [-0.45, -0.15, 0.15, 0.45]) bar(baler, STEEL, [x, -22 + (x - 48) * 0.12, z], [x - 8, -1, z], 0.02, 6);
  slab(baler, STRAW, -132, -150, -116, -66, -0.44, 0.44, 0.06);
  for (const s of [-1, 1]) tire(baler, -0.4, 0.37, 0.37, 0.22, s * 0.72, s, 9);

  const trailer = piece('tractor.trailer', 0, -70);
  bar(trailer, STEEL, [120, -84, 0], [176, -64, 0], 0.055);
  slab(trailer, STEEL, -150, -90, 126, -74, -0.42, 0.42, 0.04);
  for (let i = 0; i < 9; i++) slab(trailer, WOOD[i % 2], -166 + i * 34, -112, -133 + i * 34, -92, -0.62, 0.62, 0.03);
  for (const s of [-1, 1]) slab(trailer, WOOD[1], -168, -110, 142, -88, s * 0.63 - 0.04, s * 0.63 + 0.04, 0.03);
  for (const x of [-162, 136]) {
    for (const z of [-0.5, 0.5]) slab(trailer, WOOD[0], x - 7, -152, x + 7, -90, z - 0.07, z + 0.07, 0.03);
    slab(trailer, WOOD[0], x - 5, -148, x + 5, -132, -0.6, 0.6, 0.03);
  }
  trailer.add(rod(0.07, 1.4, 'z', 12), STEEL, spot(-10, -46, 0));
  for (const s of [-1, 1]) tire(trailer, -0.1, 0.44, 0.44, 0.22, s * 0.74, s, 10);
  return [plow, seeder, baler, trailer].map((m) => m.done());
}

// --- the field: long layers seen from above, all from the same spot, so pieces fit on each other -------------

const PITCH = 0.42;
const LONG = 27.6;
const DEEP = 1.9 / Math.sin(PITCH);
const photo = photosOf('tractor');
const layer = (key: string): Model => photo(key, { yaw: 0, pitch: PITCH, distance: 400, margin: 0, at: [0, -0.55] });
/** The rows run along the field. */
const ROWS = [-0.4, -0.2, 0, 0.2, 0.4].map((k) => k * DEEP);
const lay = (m: Model, look: T.Material, h: number, deep = DEEP) => m.add(box(LONG, h, deep, 0.03), look, [0, -h / 2, (DEEP - deep) / 2]);

function field(): T.Group[] {
  const r = chance(77);
  const some = (n: number, make: (i: number) => [N3, N3, number | N3]) => Array.from({ length: n }, (_, i) => make(i));
  const x = () => (r() - 0.5) * 27;
  const z = () => (r() - 0.5) * (DEEP - 0.3);

  const grass = layer('field-grass');
  lay(grass, mat('#83cd5e', { rough: 0.95 }), 0.1);
  const g1 = mat('#5cba4a', { rough: 0.8 });
  const g2 = mat('#a0e077', { rough: 0.8 });
  const bladeUp = rod(0.03, 0.3, 'y', 5, 0.006);
  const clump = mergeGeometries([-0.3, 0, 0.3].map((a) => bladeUp.clone().rotateZ(-a).translate(a * 0.35, 0.13, 0)));
  grass.repeat(clump, g1, some(130, () => [[x(), 0, z()], [0, 0, 0], 0.8 + r() * 0.5]));
  grass.repeat(clump, g2, some(110, () => [[x(), 0, z()], [0, 0, 0], 0.7 + r() * 0.5]));
  for (let i = 0; i < 42; i++) {
    const [fx, fz] = [x(), z()];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; grass.add(ball(0.055, 7), soft(['#ffffff', '#ffd23f', '#ff7aa8'][i % 3]), [fx + Math.cos(a) * 0.065, 0.13 + Math.sin(a) * 0.05, fz + 0.03], [0, 0, 0], [1, 1, 0.6]); }
    grass.add(ball(0.045, 7), soft(i % 3 === 1 ? '#ff9a35' : '#ffc92e'), [fx, 0.13, fz + 0.06]);
  }

  const dirt = mat('#a56c3e', { rough: 0.95 });
  const dark = mat('#7d4c29', { rough: 0.95 });
  const light = mat('#c08a56', { rough: 0.95 });
  const plowed = layer('field-plowed');
  lay(plowed, dark, 0.1);
  for (const row of ROWS) plowed.add(rod(0.33, LONG, 'x', 14), dirt, [0, -0.03, row], [0, 0, 0], [1, 0.72, 1]);
  const lump = ball(0.1, 7);
  const onRow = (i: number): N3 => { const d = i % 5 ? (r() - 0.5) * 0.5 : r() * 0.25; return [x(), 0.2 - d * d * 1.2, ROWS[i % 5] + d]; };
  plowed.repeat(lump, dirt, some(200, (i) => [onRow(i), [r() * 3, r() * 3, 0], [1.3, 0.8, 1]]));
  plowed.repeat(lump, light, some(130, (i) => [onRow(i), [r() * 3, r() * 3, 0], [1, 0.6, 0.8]]));
  plowed.repeat(lump, dark, some(90, (i) => [onRow(i), [r() * 3, r() * 3, 0], [0.9, 0.6, 0.8]]));

  // Only the little sprouts (the plowed field shows between them).
  const sown = layer('field-sown');
  const sprout = mergeGeometries([bare(new T.SphereGeometry(1, 8, 6)).scale(0.13, 0.05, 0.05).rotateZ(-0.6).translate(-0.1, 0.14, 0), bare(new T.SphereGeometry(1, 8, 6)).scale(0.13, 0.05, 0.05).rotateZ(0.6).translate(0.1, 0.14, 0), rod(0.025, 0.16, 'y', 5).translate(0, 0.06, 0)].map((g) => { for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); return g; }));
  sown.repeat(sprout, mat('#6fd650', { rough: 0.6 }), ROWS.flatMap((row, k) => Array.from({ length: 39 }, (_, i): [N3, N3, number] => [[-13.3 + i * 0.7 + (k % 2) * 0.35, -0.03, row], [0, (r() - 0.5) * 0.8, 0], 0.95 + r() * 0.3])));

  // Tall wheat, packed tight: little bunches of stalks with heavy heads.
  const wheat = layer('field-wheat');
  lay(wheat, mat('#d3a33a', { rough: 0.95 }), 0.1, DEEP * 0.8);
  const stalks: T.BufferGeometry[] = [];
  const heads: T.BufferGeometry[] = [];
  for (const [bx, bz, h, lean] of [[-0.2, 0, 1.4, -0.08], [-0.05, 0.12, 1.55, 0.03], [0.1, -0.08, 1.48, 0.07], [0.23, 0.06, 1.36, 0.14]]) {
    stalks.push(rod(0.024, h, 'y', 5).rotateZ(-lean).translate(bx + (lean * h) / 2, h / 2, bz));
    for (let i = 0; i < 9; i++) heads.push(bare(new T.SphereGeometry(1, 7, 5)).scale(0.052, 0.085, 0.05).rotateZ(i % 2 ? -0.45 : 0.45).translate(bx + lean * (h + i * 0.045) + (i === 8 ? 0 : i % 2 ? 0.045 : -0.045), h - 0.16 + i * 0.048, bz + (i % 3) * 0.02));
  }
  const at = [4, 3, 2, 1, 0].flatMap((row) => Array.from({ length: 58 }, (_, i): [N3, N3, number] => [[-13.7 + i * 0.48 + (row % 2) * 0.24 + (r() - 0.5) * 0.14, 0, DEEP / 2 - 0.15 - row * 0.62], [0, r() * 6.3, (r() - 0.5) * 0.12], 0.93 + r() * 0.14 - row * 0.03]));
  wheat.repeat(mergeGeometries(stalks), mat('#d8a838', { rough: 0.8 }), at);
  wheat.repeat(mergeGeometries(heads), mat('#f5c64a', { rough: 0.65 }), at);

  // Cut: short stubble in rows, bits of straw.
  const stubble = layer('field-stubble');
  lay(stubble, mat('#c79a55', { rough: 0.95 }), 0.1);
  const stub = mergeGeometries([[-0.09, 0.1], [0, -0.05], [0.09, 0.08]].map(([sx, a]) => rod(0.026, 0.24, 'y', 5).rotateZ(a).translate(sx, 0.1, 0)));
  for (const [k, look] of [STRAW, STRAW_DARK].entries()) stubble.repeat(stub, look, ROWS.flatMap((row) => Array.from({ length: 46 }, (_, i): [N3, N3, number] => [[-13.6 + i * 0.6 + k * 0.3 + (r() - 0.5) * 0.1, 0, row + (r() - 0.5) * 0.14], [0, r(), 0], 0.9 + r() * 0.3])));
  stubble.repeat(blade(0.36, 0.035), STRAW_LIGHT, some(170, () => [[x(), 0.02, z()], [0, r() * 3, 0], 1]));
  return [grass, plowed, sown, wheat, stubble].map((m) => m.done());
}

export function tractorDay(): T.Group[] {
  return [...tractor(), ...pulled(), ...field()];
}
