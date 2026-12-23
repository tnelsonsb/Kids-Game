/**
 * THE BUILDING SITE'S MACHINES, one 3D model per picture: the excavator, the dump truck,
 * the cement mixer, the steamroller, the line painter and the little car.
 * All numbers are stage px as in the flat drawings (scripts/make-construction-art.py and
 * make-road-art.py): x to the right, y DOWN, around the machine's own (0, 0); z is in units.
 * Parts with a joint (arm, bucket, bed, chute) have it at their middle.
 */
import * as T from 'three';
import { CHROME, DARK, GLASS, PAINT, RED, STEEL, TIRE, WHITE } from './look.ts';
import { dome, lumps } from './dirt.ts';
import { bare } from './photos.ts';
import { ball, box, cut, mat, Model, type N3, outline, type P2, pipe, ring, rod, turned } from './tools.ts';
import { arched, axles, headlights, rim, seat, windscreen } from './vehicle.ts';

export const YELLOW = mat('#ffc62e', { rough: 0.36, coat: 0.6 });
const AMBER = mat('#eda21f', { rough: 0.4, coat: 0.5 });
export const ORANGE = mat('#ff8f35', { rough: 0.38, coat: 0.5 });
const BLUE = mat('#4fb0f5', { rough: 0.36, coat: 0.6 });
const CREAM = mat('#fff6e6', { rough: 0.36, coat: 0.6, glow: 0.08, glowColor: '#9cc8ff' });
const LAMP = mat('#fff0a8', { glow: 0.55, rough: 0.15, coat: 1 });
export const DIRT = mat('#b9773f', { rough: 0.95 });
const SHINE = mat('#ffffff', { alpha: 0.5, flat: true });
const SEAT = mat('#4f6f96', { rough: 0.7 });

/** Px (y down) as model points. */
export const q = (pts: P2[]): P2[] => pts.map(([x, y]) => [x / 100, -y / 100]);
/** The same spot in the 300 x 200 drawings that vehicle.ts works in. */
const D = (x: number, y: number): P2 => [150 + x / 2.4, 100 + y / 2.4];
const Ds = (pts: P2[]) => pts.map(([x, y]) => D(x, y));
/** A box from corner to corner (px), between two depths. */
export const slab = (m: Model, look: T.Material, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 0.05): Model =>
  m.add(box((x1 - x0) / 100, (y1 - y0) / 100, z1 - z0, r), look, [(x0 + x1) / 200, -(y0 + y1) / 200, (z0 + z1) / 2]);
/** A round bar from one spot to another. */
export function bar(m: Model, look: T.Material, a: N3, b: N3, r: number, seg = 12): Model {
  const [p, e] = [new T.Vector3(a[0] / 100, -a[1] / 100, a[2]), new T.Vector3(b[0] / 100, -b[1] / 100, b[2])];
  const d = e.clone().sub(p);
  const turn = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
  const mid = p.add(e).multiplyScalar(0.5);
  return m.add(rod(r, d.length(), 'y', seg), look, [mid.x, mid.y, mid.z], [turn.x, turn.y, turn.z]);
}
export const piece = (key: string, x = 0, y = 0) => new Model(key, {}, [x / 100, -y / 100, 0]);
export const spot = (x: number, y: number, z: number): N3 => [x / 100, -y / 100, z];

/** A yellow and dark hazard stripe on the near side. */
function hazard(m: Model, x0: number, y0: number, x1: number, y1: number, z: number, step = 30): void {
  slab(m, DARK, x0, y0, x1, y1, z - 0.03, z + 0.02, 0.01);
  for (let x = x0 + 14; x < x1 - 8; x += step) m.add(cut(outline(q([[x, y0 + 2], [x + 14, y0 + 2], [x + 2, y1 - 2], [x - 12, y1 - 2]]), 0.01), z + 0.01, z + 0.04, 0), YELLOW);
}

/** A cab with open side windows, so Bear shows inside: walls, roof, back and a closed lower half. */
function cab(m: Model, look: T.Material, side: T.Shape, window: P2[], z: number, lower: [number, number, number, number], roof: [number, number, number, number]): void {
  side.holes.push(outline(q(window), 0.08));
  for (const s of [-1, 1]) m.add(cut(side, s > 0 ? z - 0.16 : -z, s > 0 ? z : -z + 0.16, 0.06), look);
  slab(m, look, ...lower, -z + 0.1, z - 0.1, 0.04);
  slab(m, look, ...roof, -z + 0.06, z - 0.06, 0.05);
}
function cabGlass(key: string, x: number, y: number, window: P2[], z: number, front: [P2, P2], shine: P2[]): T.Group {
  const g = piece(key, x, y);
  g.add(cut(outline(q(window), 0.08), z - 0.12, z - 0.09, 0), GLASS);
  g.add(cut(outline(q(shine), 0.02), z - 0.08, z - 0.07, 0), SHINE);
  windscreen(g, D(...front[0]), D(...front[1]), 2 * z - 0.35);
  return g.done();
}

// --- the excavator --------------------------------------------------------------------------------

function excavator(): T.Group[] {
  const Z = 0.8;
  const body = piece('construction.exc-body', 10, -200);
  // Two tracks, with their plates (plain blocks: there are 52) and wheels.
  const tread = bare(new T.BoxGeometry(0.13, 0.07, 0.6));
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [0.42, 0.98] : [-0.98, -0.42];
    body.add(cut(outline(q([[-180, -4], [-180, -86], [180, -86], [180, -4]]), 0.4), a, b, 0.06), TIRE);
    for (let i = 0; i < 26; i++) {
      // Round the track: along the top, round the front, back along the bottom, round the back.
      const t = (i / 26) * (4 * 140 + 2 * Math.PI * 44);
      const L = 280;
      const A = Math.PI * 44;
      let p: [number, number, number];
      if (t < L) p = [-140 + t, -89, 0];
      else if (t < L + A) { const k = (t - L) / 44; p = [140 + Math.sin(k) * 44, -45 - Math.cos(k) * 44, -k]; }
      else if (t < 2 * L + A) p = [140 - (t - L - A), -1, 0];
      else { const k = (t - 2 * L - A) / 44; p = [-140 - Math.sin(k) * 44, -45 + Math.cos(k) * 44, -k]; }
      body.add(tread, DARK, spot(p[0], p[1], (a + b) / 2), [0, 0, p[2]]);
    }
    for (const [x, r] of [[-137, 0.22], [-59, 0.22], [19, 0.22], [97, 0.22]]) {
      body.add(rod(r, 0.12, 'z', 22), CHROME, spot(x, -45, s * 0.97));
      body.add(rod(0.08, 0.16, 'z', 14), STEEL, spot(x, -45, s * 0.98));
    }
  }
  slab(body, STEEL, -130, -112, 150, -70, -0.5, 0.5, 0.06);
  body.add(rod(0.72, 0.2, 'y', 32), STEEL, spot(0, -112, 0));
  // The turning top: engine, counterweight, stripes, exhaust.
  slab(body, YELLOW, -145, -244, 177, -118, -Z + 0.02, Z - 0.02, 0.16);
  slab(body, AMBER, -186, -232, -110, -122, -Z + 0.05, Z - 0.05, 0.18);
  hazard(body, 28, -166, 166, -138, Z);
  body.add(rod(0.1, 0.7, 'y', 16), STEEL, spot(64, -276, -0.5));
  body.add(rod(0.13, 0.14, 'y', 16), DARK, spot(64, -312, -0.5));
  // The cab.
  const WINDOW: P2[] = [[-112, -272], [-112, -366], [-15, -366], [-1, -272]];
  const side = outline(q([[-137, -112], [-137, -392], [6, -392], [26, -240], [26, -112]]), 0.14);
  cab(body, YELLOW, side, WINDOW, Z, [-134, -266, 24, -114], [-134, -391, 6, -374]);
  slab(body, YELLOW, -136, -386, -124, -240, -Z + 0.1, Z - 0.1, 0.03);
  slab(body, DARK, -90, -222, -40, -212, Z - 0.03, Z + 0.07, 0.03); // handle
  for (const z of [-0.45, 0.45]) body.add(ball(0.11, 16), LAMP, spot(2, -386, z), [0, 0, 0], [0.8, 1, 1]);
  // Where the arm is fixed on.
  for (const s of [-1, 1]) body.add(cut(outline(q([[96, -190], [124, -272], [170, -272], [178, -190]]), 0.12), s > 0 ? 0.24 : -0.36, s > 0 ? 0.36 : -0.24, 0.04), AMBER);
  body.add(rod(0.16, 0.86, 'z', 20), CHROME, spot(147, -234, 0));

  const inside = piece('construction.exc-interior', -57, -322);
  seat(inside, [...D(-122, -345), ...D(-108, -264)], D(-22, -284));

  const glass = cabGlass('construction.exc-glass', -57, -322, WINDOW, Z, [[6, -372], [22, -262]], [[-96, -290], [-86, -290], [-66, -346], [-76, -346]]);

  // The arm. Boom: joint at (0, 0), elbow at (470, 0).
  const boom = piece('construction.exc-boom');
  const b = new T.Shape();
  const curve = (s: T.Shape, cx: number, cy: number, x: number, y: number) => s.quadraticCurveTo(cx / 100, -cy / 100, x / 100, -y / 100);
  b.moveTo(-0.3, 0.24); curve(b, 230, -112, 470, -26); curve(b, 502, 0, 470, 26); curve(b, 230, -26, -30, 26); curve(b, -52, 0, -30, -24);
  boom.add(cut(b, -0.2, 0.2, 0.06, 18), YELLOW);
  for (const x of [0, 470]) { boom.add(rod(0.17, 0.52, 'z', 20), CHROME, spot(x, 0, 0)); boom.add(rod(0.07, 0.56, 'z', 12), STEEL, spot(x, 0, 0)); }
  for (const z of [-0.3, 0.3]) { bar(boom, STEEL, [60, 34, z], [170, 0, z], 0.1); bar(boom, CHROME, [170, 0, z], [262, -34, z], 0.055); }
  bar(boom, CHROME, [262, -34, -0.36], [262, -34, 0.36], 0.07);
  boom.add(cut(outline(q([[60, -36], [110, -50], [230, -62], [340, -52], [340, -43], [230, -50], [110, -38]]), 0.03), 0.19, 0.215, 0), mat('#fff0b8', { rough: 0.4 }));

  // Stick: elbow at (0, 0), bucket at (400, 0).
  const stick = piece('construction.exc-stick');
  stick.add(cut(outline(q([[-30, 24], [-30, -24], [60, -30], [405, -16], [405, 16]]), 0.14), -0.15, 0.15, 0.05), YELLOW);
  bar(stick, STEEL, [40, -44, 0], [190, -38, 0], 0.09);
  bar(stick, CHROME, [190, -38, 0], [300, -34, 0], 0.05);
  for (const x of [0, 400]) { stick.add(rod(0.15, 0.6, 'z', 20), CHROME, spot(x, 0, 0)); stick.add(rod(0.06, 0.64, 'z', 12), STEEL, spot(x, 0, 0)); }

  // Bucket: hangs from (0, 0), open to the left.
  const bucket = piece('construction.exc-bucket');
  const shell = new T.Shape();
  shell.moveTo(-0.14, 0.16); shell.lineTo(0.4, 0.16); curve(shell, 96, 20, 82, 84); curve(shell, 70, 134, 12, 134); shell.lineTo(-0.7, -1.34); shell.lineTo(-0.7, -1.2);
  shell.lineTo(0.06, -1.18); curve(shell, 56, 112, 66, 78); curve(shell, 74, 30, 32, 2); shell.lineTo(-0.14, 0.02);
  bucket.add(cut(shell, -0.52, 0.52, 0.04, 12), YELLOW);
  const plate = outline(q([[-14, -12], [40, -12], [74, 30], [78, 84], [50, 124], [-64, 130], [-30, 60]]), 0.08);
  for (const s of [-1, 1]) bucket.add(cut(plate, s > 0 ? 0.44 : -0.53, s > 0 ? 0.53 : -0.44, 0.03), YELLOW);
  for (const z of [-0.36, -0.12, 0.12, 0.36]) bucket.add(cut(outline(q([[-96, 136], [-62, 118], [-52, 136]]), 0.02), z - 0.08, z + 0.08, 0.02), CHROME);
  bucket.add(rod(0.13, 0.5, 'z', 18), CHROME);
  const dirt = piece('construction.exc-bucket-dirt');
  lumps(dirt, DIRT, [[-22, 84, 0, 0.36], [8, 66, 0.12, 0.34], [-10, 58, -0.16, 0.32], [-36, 100, 0.14, 0.22], [26, 88, 0, 0.36]]);

  return [...[body, inside, boom, stick, bucket, dirt].map((m) => m.done()), glass];
}

// --- trucks ---------------------------------------------------------------------------------------

const WHEEL_Y = 86;
/** Half as wide as a truck. */
export const W = 1.05;
const TRUCK_WINDOW: P2[] = [[134, -20], [134, -90], [207, -90], [230, -20]];

export function wheel(key = 'construction.wheel', hub: T.Material = YELLOW): T.Group[] {
  const R = 0.6;
  const tire = turned([[0.34, -0.17], [0.5, -0.2], [R - 0.03, -0.15], [R, -0.06], [R, 0.06], [R - 0.03, 0.15], [0.5, 0.2], [0.34, 0.17], [0.32, 0]], 32).rotateX(Math.PI / 2);
  const knob = new T.BoxGeometry(0.13, 0.06, 0.32);
  knob.deleteAttribute('uv');
  const put = (to: Model, z: number, s: number) => {
    to.add(tire, TIRE, [0, 0, z]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; to.add(knob, TIRE, [Math.cos(a) * R, Math.sin(a) * R, z], [0, 0, a + Math.PI / 2]); }
    to.add(rod(0.34, 0.28, 'z', 24), hub, [0, 0, z]);
    to.add(rod(0.13, 0.12, 'z', 18), CHROME, [0, 0, z + s * 0.13]);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; to.add(ball(0.04, 8), STEEL, [Math.cos(a) * 0.23, Math.sin(a) * 0.23, z + s * 0.14]); }
  };
  const m = new Model(key);
  put(m, 0.88, 1);
  const far = new Model('far', { whole: true });
  put(far, -0.88, -1);
  const g = m.done();
  g.add(far.done());
  return [g];
}

/** Chassis and cab: the same for both trucks, in another color. */
export function truckFront(body: Model, look: T.Material, trim: T.Material, back: number, wheels: number[]): void {
  slab(body, STEEL, back, 30, 262, 72, -0.66, 0.66, 0.08);
  axles(body, wheels.map((x) => D(x, 0)[0]), D(0, WHEEL_Y)[1], 1.7, 0.12);
  const side = arched(Ds([[108, 74], [108, -112], [216, -112], [240, -84], [268, 0], [268, 74]]), [D(180, 0)[0]], D(0, WHEEL_Y)[1], 74 / 2.4, 0.16);
  cab(body, look, side, TRUCK_WINDOW, W, [112, -14, 262, 24], [112, -111, 216, -96]);
  slab(body, look, 109, -108, 120, 24, -W + 0.1, W - 0.1, 0.03);
  slab(body, look, 246, 0, 266, 68, -W + 0.1, W - 0.1, 0.05);
  for (const x of wheels) rim(body, D(x, 0)[0], D(0, WHEEL_Y)[1], 74 / 2.4, D(0, 74)[1], trim, W - 0.03, 0.06);
  slab(body, DARK, 146, 4, 186, 13, W - 0.03, W + 0.07, 0.03);
  headlights(body, D(272, 0)[0], D(0, 14)[1], 0.74, 0.85);
  for (let i = 0; i < 3; i++) slab(body, DARK, 260, 4 + i * 12, 272, 10 + i * 12, -0.44, 0.44, 0.02);
  slab(body, CHROME, 252, 46, 292, 76, -W - 0.03, W + 0.03, 0.1);
  for (const z of [-0.5, 0.5]) slab(body, mat('#ff5a4d', { glow: 0.25, rough: 0.3 }), back - 8, 38, back + 4, 60, z - 0.12, z + 0.12, 0.04);
  body.add(rod(0.07, 1, 'y', 14), CHROME, spot(100, -90, -0.8));
}

/** What is inside a truck's cab (seat, steering wheel), and its windows. */
export function truckCab(group: string): T.Group[] {
  const inside = piece(`${group}.truck-interior`, 180, -54);
  seat(inside, [...D(124, -78), ...D(136, -10)], D(214, -26));
  return [inside.done(), cabGlass(`${group}.truck-glass`, 180, -54, TRUCK_WINDOW, W, [[218, -100], [246, -12]], [[150, -34], [160, -34], [176, -76], [166, -76]])];
}

function trucks(): T.Group[] {
  const [inside, glass] = truckCab('construction');

  // The dump truck, and its bed (its hinge at 0, 0).
  const body = piece('construction.truck-body', -1, -15);
  truckFront(body, YELLOW, AMBER, -286, [-150, 180]);
  const bed = piece('construction.truck-bed');
  const tray = outline(q([[-8, 0], [-22, -146], [372, -146], [364, 0]]), 0.08);
  for (const s of [-1, 1]) {
    bed.add(cut(tray, s > 0 ? W - 0.12 : -W, s > 0 ? W : -W + 0.12, 0.04), ORANGE);
    bar(bed, AMBER, [-22, -148, s * (W - 0.05)], [372, -148, s * (W - 0.05)], 0.085, 14);
  }
  slab(bed, ORANGE, -6, -16, 362, -2, -W + 0.06, W - 0.06, 0.03);
  slab(bed, ORANGE, 354, -146, 370, -4, -W + 0.06, W - 0.06, 0.04);
  slab(bed, AMBER, -20, -112, -8, -4, -W + 0.08, W - 0.08, 0.04);
  for (const x of [52, 138, 224, 310]) slab(bed, AMBER, x - 7, -136, x + 7, -10, W - 0.04, W + 0.06, 0.04);
  bed.add(rod(0.13, 1.9, 'z', 18), CHROME, spot(0, -4, 0));

  // The cement mixer.
  const mixer = piece('construction.mixer-body', -8, -15);
  truckFront(mixer, BLUE, BLUE, -300, [-200, -66, 180]);
  mixer.add(cut(outline(q([[36, 34], [58, -40], [94, -40], [106, 34]]), 0.06), -0.5, 0.5, 0.05), STEEL);
  mixer.add(cut(outline(q([[-256, 34], [-244, -66], [-206, -66], [-196, 34]]), 0.06), -0.45, 0.45, 0.05), STEEL);
  slab(mixer, CHROME, -290, 16, 100, 30, -0.9, 0.9, 0.04);
  // The drum turns round its own length: everything on it is inside "spin".
  const [R, L] = [0.96, 2];
  const wide = (u: number) => R * Math.sqrt(Math.max(0, 1 - (Math.abs(u) / (L + 0.12)) ** 2.4));
  const spin = new Model('spin', { turns: true });
  const profile: P2[] = [];
  for (let u = -1.78; u <= 1.9; u += 0.16) profile.push([wide(u), u]);
  spin.add(turned([[0, -1.6], [0.36, -1.7], [0.42, -1.86], [0.5, -1.86], ...profile, [0.2, 2], [0, 2]], 40), CREAM, [0, 0, 0], [0, 0, -Math.PI / 2]);
  spin.add(rod(0.38, 0.06, 'x', 24), DARK, [-1.8, 0, 0]);
  for (const phase of [0, Math.PI]) {
    const line = Array.from({ length: 34 }, (_, i): N3 => { const u = -1.62 + i * 0.1; const a = phase + u * 1.9; const r = wide(u) + 0.005; return [u, Math.cos(a) * r, Math.sin(a) * r]; });
    spin.add(pipe(line, 0.095, 72), ORANGE);
  }
  spin.add(ring(wide(1.35) + 0.02, 0.06, 40), CHROME, [1.35, 0, 0], [0, Math.PI / 2, 0]);
  const drum = piece('construction.drum-1').done();
  const lean = new T.Group();
  lean.rotation.z = (-10 * Math.PI) / 180;
  lean.add(spin.done());
  drum.add(lean);
  // The chute: an open trough, from its joint.
  const chute = piece('construction.chute');
  const trough = new T.CylinderGeometry(0.25, 0.21, 2.05, 18, 1, true, Math.PI / 2, Math.PI);
  trough.deleteAttribute('uv');
  chute.add(trough, mat('#c4ced9', { rough: 0.35, metal: 0.25, both: true }), [1.02, 0.02, 0], [Math.PI / 2, 0, -Math.PI / 2]);
  for (const s of [-1, 1]) bar(chute, CHROME, [0, -2, s * 0.21], [205, -2, s * 0.25], 0.035, 8);
  chute.add(rod(0.13, 0.62, 'z', 18), STEEL);
  return [...[body, bed, mixer, chute].map((m) => m.done()), inside, glass, drum];
}

/** What fills the dump truck's bed, from a little to a big heap (also as gravel). */
export function bedLoad(key: string, look: T.Material, high: number, stones: T.Material[] = [look]): T.Group {
  const m = piece(key, 182, -210);
  m.add(dome(high), look, spot(176, -100, 0), [0, 0, 0], [1.82, high / 100 + 0.32, 0.92]);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const r = Math.sqrt((i + 0.5) / 16) * 0.86;
    m.add(ball(0.09 + (i % 3) * 0.025, 9), stones[i % stones.length], [1.76 + Math.cos(a) * r * 1.82, 1 + (high / 100 + 0.32) * Math.sqrt(1 - r * r) * 0.98, Math.sin(a) * r * 0.92], [i, i, 0], [1.2, 0.8, 1]);
  }
  return m.done();
}

export function machines(): T.Group[] {
  return [...excavator(), ...wheel(), ...trucks()];
}

// --- on the road ------------------------------------------------------------------------------------

export function roadMachines(): T.Group[] {
  // The steamroller: (0, 0) = the ground under its middle.
  const roller = piece('road.roller-body', 5, -190);
  slab(roller, YELLOW, -192, -150, 40, -56, -0.56, 0.56, 0.14);
  slab(roller, AMBER, -196, -132, -176, -70, -0.46, 0.46, 0.06);
  hazard(roller, -186, -112, 36, -88, 0.57);
  slab(roller, SEAT, -150, -164, -52, -144, -0.42, 0.42, 0.07);
  slab(roller, SEAT, -152, -226, -134, -150, -0.42, 0.42, 0.07);
  bar(roller, STEEL, [10, -146, 0], [-10, -204, 0], 0.05);
  roller.add(ring(0.17, 0.035, 24), DARK, spot(-12, -206, 0), [0, 1.2, 0]);
  roller.add(rod(0.08, 0.5, 'y', 14), STEEL, spot(24, -172, -0.36));
  for (const z of [-0.3, 0.3]) roller.add(ball(0.11, 16), LAMP, spot(42, -128, z), [0, 0, 0], [0.6, 1, 1]);
  // The arms holding the drum, and the guard over it.
  for (const s of [-1, 1]) {
    roller.add(pipe([[0.2, 1.0, s * 0.62], [0.42, 1.12, s * 0.88], [0.8, 1.0, s * 0.92], [1.1, 0.8, s * 0.92]], 0.085, 20), YELLOW);
    roller.add(rod(0.17, 0.12, 'z', 20), CHROME, spot(110, -80, s * 0.92));
  }
  const guard = new T.Shape();
  guard.absarc(1.1, 0.8, 0.97, 0.35, 2.75, false);
  guard.absarc(1.1, 0.8, 0.88, 2.75, 0.35, true);
  roller.add(cut(guard, -0.78, 0.78, 0.02, 16), YELLOW);
  // The sunshade.
  for (const x of [-172, -32]) for (const z of [-0.5, 0.5]) bar(roller, CHROME, [x, -140, z], [x, -312, z], 0.045, 10);
  const roof = new T.Shape();
  roof.moveTo(-1.98, 3.0); roof.quadraticCurveTo(-1.02, 3.46, -0.06, 3.0); roof.lineTo(-0.1, 2.92); roof.quadraticCurveTo(-1.02, 3.34, -1.94, 2.92);
  roller.add(cut(roof, -0.74, 0.74, 0.03, 16), RED);

  const drum = piece('road.roller-drum');
  drum.add(turned([[0, -0.72], [0.66, -0.72], [0.68, -0.78], [0.78, -0.78], [0.8, -0.74], [0.8, 0.74], [0.78, 0.78], [0.68, 0.78], [0.66, 0.72], [0, 0.72]], 44).rotateX(Math.PI / 2), CHROME);
  drum.add(rod(0.24, 1.6, 'z', 24), YELLOW);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; drum.add(box(0.44, 0.12, 0.06, 0.02, 1), STEEL, [Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.74], [0, 0, a]); }

  // The line painter.
  const LINE = mat('#ffd52e', { rough: 0.3, coat: 0.8 });
  const p = piece('road.painter-body', 0, -160);
  slab(p, YELLOW, -140, -72, 150, -34, -0.32, 0.32, 0.12);
  axles(p, [D(-90, 0)[0], D(100, 0)[0]], D(0, -31)[1], 0.8, 0.07);
  p.add(turned([[0, -0.6], [0.4, -0.6], [0.43, -0.55], [0.43, 0.5], [0.36, 0.6], [0.14, 0.64], [0.14, 0.72], [0, 0.72]], 32), CHROME, spot(-70, -124, 0));
  p.add(turned([[0.435, -0.12], [0.45, -0.1], [0.45, 0.18], [0.435, 0.2]], 32), LINE, spot(-70, -118, 0));
  p.add(rod(0.16, 0.06, 'y', 20), LINE, spot(-70, -198, 0));
  p.add(pipe([[-1.05, 0.95, 0], [-1.42, 0.95, 0], [-1.5, 0.86, 0], [-1.5, 0.4, 0]], 0.05, 20), STEEL);
  p.add(turned([[0, -0.1], [0.05, -0.1], [0.12, 0.08], [0, 0.08]], 18), LINE, spot(-150, -36, 0));
  p.add(cut(outline(q([[-18, -66], [8, -146], [80, -146], [122, -66]]), 0.1), -0.32, 0.32, 0.07), YELLOW);
  slab(p, SEAT, -16, -162, 58, -144, -0.3, 0.3, 0.06);
  bar(p, CHROME, [104, -90, 0], [134, -238, 0], 0.05);
  bar(p, DARK, [132, -240, -0.34], [132, -240, 0.34], 0.055);
  p.add(ball(0.12, 16), LAMP, spot(150, -54, 0), [0, 0, 0], [0.6, 1, 1]);

  // The little open-top car (white: it takes the paint).
  const back = piece('road.car-seat', -50, -110);
  slab(back, SEAT, -80, -146, -62, -78, -0.34, 0.34, 0.07);
  const car = piece('road.car-body', 5, -95);
  const [dip, y] = [Ds([[-152, -24], [-156, -104], [-86, -108], [-66, -76], [14, -78], [34, -106], [138, -104], [166, -66], [166, -24]]), D(0, -34)[1]];
  car.add(cut(arched(dip, [D(-95, 0)[0], D(100, 0)[0]], y, 41 / 2.4, 0.1), -0.52, 0.52, 0.09, 8, 4), PAINT);
  windscreen(car, D(30, -142), D(52, -102), 0.86, GLASS, 0.04);
  for (const s of [-1, 1]) bar(car, CHROME, [52, -102, s * 0.44], [30, -144, s * 0.44], 0.035, 8);
  bar(car, CHROME, [30, -144, -0.44], [30, -144, 0.44], 0.035, 8);
  bar(car, DARK, [22, -84, 0.1], [4, -106, 0.1], 0.03, 8);
  car.add(ring(0.12, 0.028, 20), DARK, spot(2, -108, 0.1), [0, 1.1, 0]);
  headlights(car, D(162, 0)[0], D(0, -72)[1], 0.36, 0.55);
  slab(car, CHROME, 150, -42, 176, -26, -0.52, 0.52, 0.06);
  slab(car, CHROME, -166, -42, -146, -26, -0.52, 0.52, 0.06);
  for (const z of [-0.36, 0.36]) slab(car, RED, -160, -72, -150, -56, z - 0.08, z + 0.08, 0.03);
  slab(car, WHITE, 60, -110, 150, -106, -0.12, 0.12, 0.01);
  return [roller, drum, p, back, car].map((m) => m.done());
}
