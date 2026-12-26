/**
 * THE WHOOSH SQUAD in 3D: Zip, Scoot, Kite and Tug. One body builder makes all four; each hero is that body with
 * its own numbers (src/core/hero/heroRigs.ts), colors, hair and gear. Every piece's 0,0,0 is its joint, like the Chef's, so one
 * set of moves works for everybody:
 *   hero.<name>-torso, -head, -arm-upper, -arm-lower, -thigh, -shin, and what flutters (-cape, -wing, -ribbon...)
 *   hero.eye, hero.mouth-...   the face, shared by all four
 * Right pieces are the left ones mirrored. "paint" = the color Theo picks (cape, or Kite's wings).
 * On purpose NOT here: webs, bats, a sign or letter on the chest, a famous color pair.
 */
import * as T from 'three';
import { capeShape } from '../../src/core/hero/cape.ts';
import { carve, clay, ell, limb, melt, type Shape } from './clay.ts';
import { FACE, faceZ, type HeroBody, type HeroName, HEROES } from '../../src/core/hero/heroRigs.ts';
import { dent, dome } from './kitchen.ts';
import { ball, mat, Model, type N3, type P2, pipe, ring, rod, turned } from './tools.ts';

const cloth = (color: string) => mat(color, { rough: 0.55, coat: 0.25 });
const toy = (color: string) => mat(color, { rough: 0.32, coat: 0.6 });
const CREAM = mat('#fff3df', { rough: 0.55, coat: 0.2, glow: 0.08, glowColor: '#ffe9c8' });
const LINE = mat('#3a1c10', { rough: 0.45 });
const FREE = mat('#ffffff', { name: 'paint', rough: 0.6, both: true });

interface Outfit {
  suit: string;
  /** Shorts, and the band at the wrists. */
  dark: string;
  boots: string;
  gloves: T.Material;
  belt: string;
  skin: string;
  blush: string;
  hair: string;
  chest?: (m: Model, b: Body) => void;
  /** On the head: hair and gear. */
  top: (m: Model, hair: T.Material, skin: T.Material) => void;
  /** Mitten size (1 = usual). */
  hand?: number;
  skates?: boolean;
}

// --- helpers ------------------------------------------------------------------------------------------------

/** An arm or a leg: from its joint down, round at both ends. */
function tube(long: number, a: number, b: number, seg = 18): T.BufferGeometry {
  const pts: P2[] = [];
  for (let i = 0; i <= 6; i++) { const t = -Math.PI / 2 + (i / 6) * (Math.PI / 2); pts.push([Math.cos(t) * b, -long + Math.sin(t) * b]); }
  for (let i = 0; i <= 6; i++) { const t = (i / 6) * (Math.PI / 2); pts.push([Math.cos(t) * a, Math.sin(t) * a]); }
  return turned(pts, seg);
}
/** A flat thing in the wind: `at(u, v)` = where it is, u and v from 0 to 1. */
export function flag(at: (u: number, v: number) => N3, nu: number, nv: number): T.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    pos.push(...at(i / nu, j / nv));
    const p = j * (nu + 1) + i;
    if (i < nu && j < nv) idx.push(p, p + nu + 1, p + 1, p + 1, p + nu + 1, p + nu + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const edge = (at: (u: number, v: number) => N3, along: Array<[number, number]>, r: number, seg = 40) => pipe(along.map(([u, v]) => at(u, v)), r, seg);
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** The tummy's outline, so belts and collars lie on it exactly. */
class Body {
  private line: P2[];
  private b: HeroBody;
  constructor(b: HeroBody) {
    this.b = b;
    const k = b.tall / 1.36;
    const pts = [[0, -0.3], [0.5, -0.27], [0.86, -0.12], [0.99, 0.12], [1, 0.4], [0.93, 0.74], [0.79, 1.03], [0.56, 1.24], [0.34, 1.35], [0.3, 1.42]].map(([r, y]) => new T.Vector2(r * b.wide, y * k));
    this.line = new T.SplineCurve(pts).getPoints(36).map((p): P2 => [Math.max(0, p.x), p.y]);
  }
  r(y: number): number {
    const i = this.line.findIndex((p) => p[1] >= y);
    if (i < 1) return this.line[i < 0 ? this.line.length - 1 : 0][0];
    const [[r0, y0], [r1, y1]] = [this.line[i - 1], this.line[i]];
    return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1);
  }
  /** Heights here go from 0 (hips) to 1 (neck). */
  y = (t: number) => t * this.b.tall;
  whole = () => this.lay(this.line);
  /** A layer of cloth from one height to another, `out` thick. */
  band(from: number, to: number, out: number): T.BufferGeometry {
    const [a, z] = [this.y(from), this.y(to)];
    const e = Math.min(0.03, (z - a) / 3);
    const mid = steps(8).map((t): P2 => { const y = a + e + (z - a - 2 * e) * t; return [this.r(y) + out, y]; });
    return this.lay([[Math.max(0, this.r(a) - 0.02), a], [this.r(a) + out * 0.7, a + e * 0.3], ...mid, [this.r(z) + out * 0.7, z - e * 0.3], [Math.max(0, this.r(z) - 0.02), z]]);
  }
  /** On its front (angle 0) or side, `out` in front of the cloth. */
  on(angle: number, t: number, out = 0): N3 {
    const y = this.y(t);
    return [Math.sin(angle) * (this.r(y) + out), y, Math.cos(angle) * (this.r(y) * this.b.deep + out)];
  }
  private lay = (pts: P2[]) => turned(pts, 34).scale(1, 1, this.b.deep);
}

/** Around the head at a height (strap, headband); `slope` = higher at the front. */
const around = (y: number, out: number, slope = 0, from = 0, to = Math.PI * 2): N3[] =>
  steps(30).slice(0, to - from > 6.2 ? -1 : undefined).map((t) => {
    const a = from + (to - from) * t;
    const h = y + slope * Math.cos(a);
    const o = out * (0.6 + 0.4 * Math.min(1, (1 - Math.cos(a)) * 1.6));
    const k = Math.sqrt(Math.max(0, 1 - ((h - FACE.at) / FACE.size[1]) ** 2));
    return [Math.sin(a) * (FACE.size[0] * k + o), h, Math.cos(a) * (FACE.size[2] * k + o)];
  });
const onFace = (g: T.BufferGeometry, x: number, y: number) => dent(g, (p) => (p.z += faceZ(x + p.x, y + p.y)));

// --- hair and gear --------------------------------------------------------------------------------------------

/** Hair as one soft lump: a cap over the head, open at the face, with locks melted on. */
function hairdo(m: Model, look: T.Material, o: { line?: number; nape?: number; thick?: number; locks?: Shape; box?: [N3, N3]; blend?: number }): void {
  const { line = 1.36, nape = 0.35, thick = 0.13, blend = 0.08 } = o;
  const cap: Shape = (x, y, z) => {
    let d = ell(x, y, z, [0, FACE.at + 0.05, -0.06], [FACE.size[0] + thick, FACE.size[1] + thick, FACE.size[2] + thick]);
    // The face stays free: everything in front of the ears and below the hairline.
    d = carve(d, melt(ell(x, y, z, [0, line - 0.95, 1.05], [1.38, 0.95, 1.12]), y - nape, 0.1), 0.1);
    return o.locks ? melt(d, o.locks(x, y, z), blend) : d;
  };
  const [lo, hi] = o.box ?? [[-1.6, -0.1, -1.5], [1.6, 2.7, 1.6]];
  const g = clay(cap, lo, hi, 0.06, [0, 0, 0], () => new T.Color('#ffffff'));
  g.deleteAttribute('color');
  m.add(g, look);
}
const many = (list: Shape[], k: number): Shape => (x, y, z) => list.reduce((d, f) => melt(d, f(x, y, z), k), 9);
const lock = (a: N3, b: N3, ra: number, rb: number): Shape => (x, y, z) => limb(x, y, z, a, b, ra, rb);
/** A lock that bends, thinner toward its tip. */
function swoop(a: N3, b: N3, c: N3, r: number): Shape {
  const line = new T.QuadraticBezierCurve3(new T.Vector3(...a), new T.Vector3(...b), new T.Vector3(...c)).getPoints(14).map((p) => p.toArray());
  const thick = (i: number) => r * (1 - i / 14) ** 0.6 + 0.09;
  const bits = line.slice(1).map((p, i) => [line[i], p, thick(i), thick(i + 1)] as const);
  return (x, y, z) => bits.reduce((d, [p, q, ra, rb]) => melt(d, limb(x, y, z, p, q, ra, rb), 0.02), 9);
}
const curl = (c: N3, r: number): Shape => (x, y, z) => ell(x, y, z, c, [r, r, r]);

const RIM = toy('#ffc23c');
/** Big round goggles; `up` = pushed up onto the forehead. */
export function goggles(m: Model, up: boolean): void {
  const y = up ? 1.74 : FACE.eye.y;
  const [x, r] = [up ? 0.42 : 0.485, up ? 0.35 : 0.39];
  const z = up ? faceZ(x, y) + 0.24 : faceZ(x, y) + 0.1;
  const [ax, ay] = up ? [-0.62, 0.3] : [0.02, 0.34];
  for (const s of [-1, 1]) {
    const turn: N3 = [ax, s * ay, 0];
    m.add(turned([[r - 0.08, -0.16], [r + 0.02, -0.16], [r + 0.07, -0.04], [r + 0.07, 0.06], [r + 0.02, 0.11], [r - 0.05, 0.1], [r - 0.07, 0.03]], 30).rotateX(Math.PI / 2), RIM, [s * x, y, z], turn);
    m.add(dome(r - 0.05, 0.05, 2, undefined, 28, 6), up ? mat('#8fe6f2', { rough: 0.08, coat: 1 }) : mat('#c8f6ff', { alpha: 0.2, rough: 0.05, coat: 1 }), [s * x, y, z], turn);
  }
  m.add(rod(0.07, 0.2, 'x', 12), RIM, [0, y + (up ? 0.03 : 0), z + 0.08]);
  m.add(pipe(around(up ? 1.46 : 1.0, up ? 0.2 : 0.17, up ? 0.16 : 0, 0.72, Math.PI * 2 - 0.72), 0.1, 50), cloth('#2b6d73'));
}

const TOPS: Record<HeroName, Outfit['top']> = {
  // Hair blown back, as if he's always swinging.
  'zip-a': (m, hair) => {
    hairdo(m, hair, {
      line: 1.5,
      blend: 0.09,
      locks: many([
        swoop([-0.55, 1.68, 0.8], [-0.15, 2.28, 1.1], [0.72, 2.2, 0.72], 0.33),
        swoop([0.3, 1.7, 0.85], [0.75, 2.02, 1.0], [1.3, 1.86, 0.5], 0.28),
        swoop([-0.8, 1.7, 0.4], [-0.55, 2.5, 0.5], [0.35, 2.52, 0.3], 0.36),
        swoop([-0.2, 1.95, -0.1], [0.2, 2.62, 0], [1.05, 2.4, -0.1], 0.36),
        swoop([0, 1.85, -0.7], [0.3, 2.35, -0.95], [0.95, 2.2, -0.9], 0.34),
      ], 0.05),
      box: [[-1.6, -0.1, -1.6], [1.8, 3.1, 1.6]],
    });
    goggles(m, false);
  },
  // A soft flying cap with ear flaps, goggles pushed up.
  zip: (m, hair) => {
    hairdo(m, cloth('#25a7a5'), { line: 1.5, nape: 0.3, thick: 0.17 });
    for (const s of [-1, 1]) {
      m.add(dent(ball(1, 22), (p) => p.set(p.x * 0.16, p.y * 0.62, p.z * (0.42 - 0.1 * p.y * -1))), cloth('#25a7a5'), [s * 1.3, 0.92, -0.08], [0, 0, s * 0.06]);
      m.add(ball(1, 16), CREAM, [s * 1.42, 0.92, -0.08], [0, 0, s * 0.06], [0.07, 0.36, 0.24]);
    }
    const tuft = many([lock([-0.28, 1.62, 1.0], [0.2, 1.3, 1.12], 0.17, 0.08), lock([0.05, 1.62, 1.02], [0.5, 1.36, 1.0], 0.16, 0.07), lock([-0.5, 1.6, 0.9], [-0.12, 1.34, 1.12], 0.15, 0.07)], 0.04);
    const g = clay(tuft, [-0.8, 1.1, 0.6], [0.8, 1.9, 1.4], 0.045, [0, 0, 0], () => new T.Color('#ffffff'));
    g.deleteAttribute('color');
    m.add(g, hair);
    m.add(ball(0.13, 14), RIM, [0, 2.33, 0], [0, 0, 0], [1, 0.6, 1]);
    // (His goggles are a piece of their own: the child puts them on.)
  },
  // A round helmet, two fluffy puffs of hair below it.
  scoot: (m, hair) => {
    // (Her own hair, short and smooth; the helmet is a piece of its own: the child puts it on.)
    hairdo(m, hair, { line: 1.52, nape: 0.42, thick: 0.07 });
    for (const s of [-1, 1]) {
      const puff = many([curl([s * 1.42, 0.5, -0.38], 0.4), curl([s * 1.7, 0.36, -0.42], 0.3), curl([s * 1.5, 0.14, -0.34], 0.32), curl([s * 1.36, 0.4, -0.72], 0.33), curl([s * 1.66, 0.62, -0.5], 0.27)], 0.06);
      const g = clay(puff, s < 0 ? [-2.2, -0.4, -1.3] : [0.7, -0.4, -1.3], s < 0 ? [-0.7, 1.1, 0.3] : [2.2, 1.1, 0.3], 0.07, [0, 0, 0], () => new T.Color('#ffffff'));
      g.deleteAttribute('color');
      m.add(g, hair);
      m.add(ring(0.2, 0.07, 18, 8), toy('#5fe0c0'), [s * 1.2, 0.5, -0.3], [0, s * 1.3, 0]);
    }
  },
  // A smooth bob with a straight fringe, a knot on top, and a small soft mask.
  kite: (m, hair) => {
    hairdo(m, hair, {
      line: 1.5,
      nape: 0.12,
      thick: 0.15,
      blend: 0.07,
      locks: many([
        // The fringe: soft locks side by side, parted in the middle.
        ...[-0.86, -0.52, -0.18, 0.18, 0.52, 0.86].map((x) => swoop([x * 0.45, 1.98, faceZ(x * 0.45, 1.9) + 0.06], [x * 0.95, 1.8, faceZ(x, 1.75) + 0.14], [x * 1.08, 1.5 - 0.1 * x * x, faceZ(x, 1.45) + 0.05], 0.16)),
        // Its sides, curling in at the chin.
        lock([-1.24, 1.3, 0.1], [-1.2, 0.35, 0.22], 0.24, 0.2),
        lock([1.24, 1.3, 0.1], [1.2, 0.35, 0.22], 0.24, 0.2),
        curl([0, 2.5, -0.2], 0.36),
      ], 0.07),
      box: [[-1.7, -0.2, -1.5], [1.7, 3.0, 1.5]],
    });
    m.add(ring(0.3, 0.09, 24, 10), toy('#ff7f6b'), [0, 2.36, -0.18], [Math.PI / 2 - 0.1, 0, 0]);
    // (Her mask is a piece of its own: the child puts it on.)
  },
  // A mop of curls.
  tug: (m, hair) => {
    const spots: Array<[N3, number]> = [];
    for (let i = 0; i < 7; i++) { const a = -1.15 + (i / 6) * 2.3; spots.push([[Math.sin(a) * 1.08, 1.83 - 0.16 * Math.abs(Math.sin(a)), Math.cos(a) * 0.9], 0.31]); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.3; spots.push([[Math.sin(a) * 0.62, 2.22, Math.cos(a) * 0.55], 0.36]); }
    for (let i = 0; i < 5; i++) { const a = 1.7 + (i / 4) * 2.88; spots.push([[Math.sin(a) * 1.12, 1.5, Math.cos(a) * 1.0], 0.38]); }
    spots.push([[0.08, 2.42, 0.05], 0.34]);
    hairdo(m, hair, { line: 1.52, thick: 0.1, blend: 0.05, box: [[-1.7, -0.1, -1.6], [1.7, 3.0, 1.6]], locks: many(spots.map(([c, r]) => curl(c, r)), 0.045) });
    for (const s of [-1, 1]) for (const [x, y] of [[0.62, 0.74], [0.76, 0.64], [0.88, 0.76]]) m.add(ball(0.035, 8), mat('#d98a5e', { rough: 0.7 }), [s * x, y, faceZ(x, y) + 0.012], [0, 0, 0], [1, 1, 0.5]);
  },
};

/** The rope reel on Zip's belt: a drum of rope between two round sides, and a handle. */
function reel(m: Model, b: Body): void {
  const [x, y, z] = b.on(0.62, 0.2, 0.14);
  const turn: N3 = [Math.PI / 2, 0, -0.62];
  const at = (d: number): N3 => [x + Math.sin(0.62) * d, y, z + Math.cos(0.62) * d];
  m.add(rod(0.3, 0.09, 'y', 26), RIM, at(-0.05), turn, 1).add(rod(0.3, 0.07, 'y', 26), RIM, at(0.17), turn);
  for (let i = 0; i < 3; i++) m.add(ring(0.225, 0.045, 24, 8), toy('#ff8a4c'), at(0.02 + i * 0.05), [0, 0.62, 0]);
  m.add(ball(0.12, 16), toy('#ff8a4c'), at(0.22), [0, 0.62, 0], [1, 1, 0.5]);
}
/** A light yoke over the shoulders, like a sailor's: no sign on the chest. */
const zipChest = (m: Model, b: Body) => { m.add(b.band(0.72, 1.0, 0.016), CREAM); };
/** Zip's goggles (from his neck) and rope reel (from his hips). */
export function zipGear(goggleModel = new Model('hero.zip-goggles'), reelModel = new Model('hero.zip-reel')): T.Group[] {
  goggles(goggleModel, true);
  reel(reelModel, new Body(HEROES.zip));
  return [goggleModel.done(), reelModel.done()];
}

/** Scoot's helmet (from her neck) and bubble blower (held in the middle of its grip). */
export function scootGear(helmet = new Model('hero.scoot-helmet'), wand = new Model('hero.scoot-wand')): T.Group[] {
  const m = helmet;
  const shell = toy('#f0407f');
  hairdo(m, shell, { line: 1.58, nape: 0.72, thick: 0.24 });
  // A cream stripe over the top, and little holes for air.
  m.add(pipe(steps(20).map((t): N3 => { const a = 0.5 + t * 2.5; return [0, FACE.at + Math.sin(a) * 1.32, Math.cos(a) * 1.35]; }), 0.13, 44), CREAM);
  for (const s of [-1, 1]) for (const a of [0.95, 1.5]) m.add(ball(1, 16), mat('#b8245c', { rough: 0.5 }), [s * 0.62, FACE.at + Math.sin(a) * 1.23, Math.cos(a) * 1.26], [-a + Math.PI / 2 - 0.1, 0, -s * 0.45], [0.09, 0.05, 0.24]);
  // (The chin strap lies on her cheeks.)
  m.add(pipe(steps(24).map((t): N3 => { const a = -0.1 + t * (Math.PI + 0.2); return [Math.cos(a) * 1.265, FACE.at - Math.sin(a) * 1.135, 0.27]; }), 0.055, 50), cloth('#b8245c'));
  const mint = toy('#5fe0c0');
  wand.add(rod(0.07, 0.8, 'y', 14), toy('#ffc23c'), [0, 0.2, 0]).add(ring(0.33, 0.07, 30, 10), mint, [0, 0.95, 0]).add(ball(0.12, 14), mint, [0, -0.2, 0]);
  return [helmet.done(), wand.done()];
}

/** Kite's mask (from her neck): one soft shape, the skin shows through its two round windows. */
export function kiteMask(m = new Model('hero.kite-mask'), window: T.Material = mat(OUTFITS.kite.skin, { rough: 0.6, glow: 0.06, glowColor: '#ff9a70' })): T.Group {
  const shape = (a: number) => { const [c, s] = [Math.cos(a), Math.sin(a)]; const r = 1 / ((Math.abs(c) / 0.98) ** 2.6 + (Math.abs(s) / 0.4) ** 2.6) ** (1 / 2.6); return r * (1 - 0.3 * Math.exp(-((Math.abs(c) / 0.3) ** 2))); };
  m.add(onFace(dome(shape, 0.05, 6, undefined, 64, 14), 0, 1), cloth('#f29a1f'), [0, 1, 0.012]);
  for (const s of [-1, 1]) m.add(onFace(dome(0.31, 0.055, 6, undefined, 28, 8), s * FACE.eye.x, FACE.eye.y), window, [s * FACE.eye.x, FACE.eye.y, 0.02]);
  return m.done();
}
/** The three little bows on Kite's ribbon (the ribbon itself moves: it's made in the game). */
const bows = (): T.Group[] => ['#4db7ea', '#fff3df', '#ffcb2e'].map((color, i) => {
  const m = new Model(`hero.kite-bow-${i + 1}`);
  for (const s of [-1, 1]) m.add(ball(1, 14), toy(color), [s * 0.17, 0, 0.03], [0, 0, 0], [0.17, 0.12, 0.06]);
  return m.add(ball(0.075, 12), toy(color), [0, 0, 0.06]).done();
});

const OUTFITS: Record<HeroName, Outfit> = {
  'zip-a': { suit: '#1fb5b0', dark: '#14807f', boots: '#ffc23c', gloves: CREAM, belt: '#ffc23c', skin: '#e9ac7c', blush: '#f08468', hair: '#5a321f', chest: (m, b) => { zipChest(m, b); reel(m, b); }, top: TOPS['zip-a'] },
  zip: { suit: '#1fb5b0', dark: '#14807f', boots: '#a8602f', gloves: mat('#b86c38', { rough: 0.5, coat: 0.2 }), belt: '#a8602f', skin: '#e9ac7c', blush: '#f08468', hair: '#5a321f', chest: zipChest, top: TOPS.zip },
  scoot: {
    suit: '#f0407f', dark: '#b8245c', boots: '#fff3df', gloves: CREAM, belt: '#5fe0c0', skin: '#a3653f', blush: '#e0604f', hair: '#38201a', skates: true, top: TOPS.scoot,
    // Two racing stripes around her.
    chest: (m, b) => { m.add(b.band(0.52, 0.61, 0.016), CREAM).add(b.band(0.67, 0.76, 0.016), CREAM); },
  },
  kite: {
    suit: '#ffcb2e', dark: '#f29a1f', boots: '#fff3df', gloves: CREAM, belt: '#ff7f6b', skin: '#ffd3ae', blush: '#ff9f8c', hair: '#43364f', top: TOPS.kite,
    // A petal collar.
    chest: (m, b) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; const [x, y, z] = b.on(a, 0.86, 0.01); m.add(ball(1, 14), CREAM, [x, y, z], [0, a, 0], [0.2, 0.17, 0.05]); } },
  },
  tug: {
    suit: '#ff8a2a', dark: '#c95a14', boots: '#6a4a8c', gloves: CREAM, belt: '#6a4a8c', skin: '#ffcfa8', blush: '#ff9580', hair: '#c4562a', hand: 2.15, top: TOPS.tug,
    // A round buckle, a big pocket on each side.
    chest: (m, b) => {
      m.add(ball(1, 20), toy('#ffd45a'), b.on(0, 0.22, 0.06), [0, 0, 0], [0.26, 0.24, 0.08]);
      for (const y of [0.62, 0.8]) m.add(ball(1, 14), toy('#ffd45a'), b.on(0, y, 0.01), [-0.25, 0, 0], [0.085, 0.085, 0.05]);
    },
  },
};

/** What goes over a hand: the cuff and the mitten (from the elbow). */
function mitt(m: Model, name: HeroName): void {
  const o = OUTFITS[name];
  const [, low, ra] = HEROES[name].arm;
  const h = o.hand ?? 1;
  const wrist = -low * 0.9;
  const w = h > 1.5 ? 1.12 : 1;
  m.add(turned([[ra * 0.8, wrist - 0.11], [ra * 1.22 * w, wrist - 0.1], [ra * 1.32 * w, wrist], [ra * 1.22 * w, wrist + 0.09], [ra * 0.8, wrist + 0.1]], 22), h > 1.5 ? toy(o.belt) : o.gloves);
  const y = -low - 0.15 * h;
  m.add(ball(1, 22), o.gloves, [0, y, 0], [0, 0, 0], [0.225 * h, 0.25 * h, 0.2 * h]);
  m.add(ball(1, 16), o.gloves, [0.19 * h, y + 0.07 * h, 0.07 * h], [0, 0, 0.45], [0.09 * h, 0.15 * h, 0.095 * h]);
}
/** A boot (from the knee). */
function boot(m: Model, name: HeroName): void {
  const { leg: [, shin, rl], sole } = HEROES[name];
  const boots = toy(OUTFITS[name].boots);
  m.add(turned([[rl * 0.8, -shin - 0.06], [rl * 1.1, -shin - 0.05], [rl * 1.13, -shin * 0.7], [rl * 1.28, -shin * 0.55], [rl * 1.2, -shin * 0.4], [rl * 0.9, -shin * 0.38]], 22), boots);
  // (Round on top, flat below.)
  m.add(dent(ball(1, 24), (p) => (p.y = Math.max(p.y, -0.42))), boots, [0, -shin - sole + 0.12, 0.14], [0, 0, 0], [rl * 1.12, 0.28, rl * 1.12 + 0.16]);
}
/** Tug's mitt and boot, the left ones (the game mirrors them). */
export function tugGear(mitts = new Model('hero.tug-mitts'), boots = new Model('hero.tug-boots')): T.Group[] {
  mitt(mitts, 'tug');
  boot(boots, 'tug');
  return [mitts.done(), boots.done()];
}

// --- the body --------------------------------------------------------------------------------------------------

/** `bare` = without mitts and boots (Tug, in his game: the child puts them on). */
function hero(name: HeroName, bare = false): T.Group[] {
  const b = HEROES[name];
  const o = OUTFITS[name];
  const body = new Body(b);
  const [suit, dark, boots] = [cloth(o.suit), cloth(o.dark), toy(o.boots)];
  const skin = mat(o.skin, { rough: 0.6, glow: 0.06, glowColor: '#ff9a70' });
  const piece = (part: string, fill: (m: Model) => void) => { const m = new Model(`hero.${name}-${part}`); fill(m); return m.done(); };
  const [up, low, ra] = b.arm;
  const [thigh, shin, rl] = b.leg;
  const h = bare ? 1.05 : (o.hand ?? 1);
  return [
    piece('torso', (m) => {
      m.add(body.whole(), suit).add(body.band(-0.21, 0.13, 0.03), dark).add(body.band(0.14, 0.27, 0.055), toy(o.belt));
      m.add(body.band(0.93, 1.0, 0.05), dark);
      o.chest?.(m, body);
    }),
    piece('arm-upper', (m) => { m.add(tube(up, ra * 1.08, ra), suit); }),
    // (Made as the arm on OUR left: its thumb points to the middle.)
    piece('arm-lower', (m) => {
      m.add(tube(low, ra * 0.97, ra * 0.9), suit);
      if (bare) { m.add(ball(1, 22), skin, [0, -low - 0.16, 0], [0, 0, 0], [0.27, 0.29, 0.24]).add(ball(1, 16), skin, [0.21, -low - 0.08, 0.08], [0, 0, 0.45], [0.1, 0.16, 0.1]); return; }
      mitt(m, name);
    }),
    piece('thigh', (m) => { m.add(tube(thigh, rl * 1.06, rl), suit); }),
    piece('shin', (m) => {
      // (It ends inside the shoe, above the sole.)
      m.add(tube(shin - Math.max(0, rl * 0.92 - b.sole + 0.04), rl * 0.98, rl * 0.92), suit);
      if (o.skates) {
        m.add(turned([[rl * 0.8, -shin - 0.06], [rl * 1.12, -shin - 0.05], [rl * 1.15, -shin * 0.62], [rl * 1.27, -shin * 0.5], [rl * 1.2, -shin * 0.36], [rl * 0.9, -shin * 0.34]], 22), boots);
        m.add(ball(1, 22), boots, [0, -shin - 0.02, 0.13], [0, 0, 0], [0.27, 0.2, 0.43]);
        m.add(ball(1, 14), toy('#5fe0c0'), [0, -shin * 0.02, rl * 0.86], [0, 0, 0], [0.19, 0.2, 0.1]);
        m.add(new T.BoxGeometry(0.2, 0.09, 0.62).deleteAttribute('uv'), dark, [0, -shin - 0.2, 0.12]);
        for (const x of [-0.17, 0.17]) for (const z of [-0.14, 0.38]) m.add(rod(0.155, 0.13, 'x', 20), toy('#5fe0c0'), [x, -shin - 0.285, z]).add(ball(0.06, 10), CREAM, [x * 1.38, -shin - 0.285, z], [0, 0, 0], [0.5, 1, 1]);
        m.add(ball(0.09, 12), toy('#ffc23c'), [0, -shin - 0.18, 0.55]);
        return;
      }
      if (bare) { m.add(dent(ball(1, 24), (p) => (p.y = Math.max(p.y, -0.42))), CREAM, [0, -shin - b.sole + 0.1, 0.1], [0, 0, 0], [rl * 0.92, 0.24, rl * 0.95 + 0.12]); return; }
      boot(m, name);
    }),
    piece('head', (m) => {
      m.add(ball(1, 52), skin, [0, FACE.at, 0], [0, 0, 0], FACE.size);
      for (const s of [-1, 1]) {
        if (name !== 'zip' && name !== 'scoot') m.add(ball(0.24, 16), skin, [s * 1.27, 0.94, 0.06], [0, 0, 0], [0.7, 1.05, 0.65]);
        m.add(onFace(dome(0.22, 0.012, 2, undefined, 24, 6), s * 0.74, 0.6), mat(o.blush, { rough: 0.8, glow: 0.1, glowColor: '#ff8f80' }), [s * 0.74, 0.6, 0.018], [0, 0, 0], [1, 0.75, 1]);
      }
      m.add(ball(0.125, 14), skin, [0, 0.75, FACE.size[2] - 0.02], [0, 0, 0], [1, 0.85, 0.85]);
      o.top(m, mat(o.hair, { rough: 0.5 }), skin);
    }),
  ];
}

/** A cape from the shoulders. `lift` = how far the wind carries it back (0 = hanging, 1.4 = straight out). */
function cape(key: string, b: HeroBody, long: number, lift: number, wave: number): T.Group {
  const m = new Model(key);
  const at = capeShape(b, long, { lift, wave, phase: 0 });
  m.add(flag(at, 36, 26), FREE);
  // A soft round hem.
  m.add(edge(at, [...steps(12).map((t): [number, number] => [0, t]), ...steps(24).slice(1).map((t): [number, number] => [t, 1]), ...steps(12).slice(1).map((t): [number, number] => [1, 1 - t])], 0.028, 90), FREE);
  for (const u of [0, 1]) m.add(ball(0.11, 14), toy('#ffd45a'), at(u, 0), [0, 0, 0], [1, 1, 0.7]);
  return m.done();
}

/** Kite's left wing, striped like a kite; 0,0,0 = where it sits on her back. Theo picks the color of the stripes. */
export function wing(m = new Model('hero.kite-wing'), look: T.Material = FREE, white = mat('#fff6e6', { rough: 0.6, both: true, glow: 0.08, glowColor: '#ffe9c8' })): T.Group {
  const [a, bb, c, d]: N3[] = [[0.05, 0.42, 0], [-1.55, 1.2, -0.1], [-2.25, 0.2, -0.28], [-0.1, -0.85, -0.06]];
  const at = (u: number, v: number): N3 => {
    const p = [0, 1, 2].map((i) => (a[i] * (1 - u) + bb[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v);
    // The wind fills it a little; its lower edge is scalloped, stripe by stripe.
    const full = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.22;
    return [p[0], p[1] + 0.1 * Math.sin(u * Math.PI) * (1 - v) + 0.13 * v * (1 - Math.abs(Math.sin(u * 5 * Math.PI))), p[2] - full];
  };
  for (let i = 0; i < 5; i++) m.add(flag((u, v) => at((i + u) / 5, v), 6, 12), i % 2 ? white : look);
  const rim = steps(10);
  m.add(edge(at, rim.map((t): [number, number] => [t, 0]), 0.055), toy('#f29a1f'));
  m.add(edge(at, rim.map((t): [number, number] => [1, t]), 0.045), toy('#f29a1f'));
  m.add(edge(at, steps(40).map((t): [number, number] => [t, 1]), 0.022, 80), white);
  m.add(pipe([at(0, 0.3), at(0.5, 0.42), at(1, 0.55)].map(([x, y, z]): N3 => [x, y, z + 0.02]), 0.04, 20), toy('#f29a1f'));
  for (const [u, v] of [[1, 0], [1, 1]]) m.add(ball(0.09, 14), toy('#ff7f6b'), at(u, v));
  return m.done();
}

/** Kite's ribbon tail with its little bows, along a line. */
export function ribbon(key: string, line: N3[], m = new Model(key)): T.Group {
  const c = new T.CatmullRomCurve3(line.map((p) => new T.Vector3(...p)));
  const look = mat('#ff7f6b', { rough: 0.55, both: true });
  m.add(flag((u, v) => {
    const p = c.getPointAt(v);
    const t = c.getTangentAt(v);
    // (Its flat side turns slowly, like a real ribbon.)
    const side = new T.Vector3(0, 0, 1).cross(t).normalize().applyAxisAngle(t, 0.35 + Math.sin(v * 9) * 0.5);
    return p.addScaledVector(side, (u - 0.5) * 0.2).toArray() as N3;
  }, 3, 90), look);
  for (const [i, v] of [0.36, 0.62, 0.88].entries()) {
    const p = c.getPointAt(v);
    const t = c.getTangentAt(v);
    const a = Math.atan2(t.y, t.x) + Math.PI / 2;
    const color = toy(['#4db7ea', '#fff3df', '#ffcb2e'][i]);
    for (const s of [-1, 1]) m.add(ball(1, 14), color, [p.x + Math.cos(a) * s * 0.17, p.y + Math.sin(a) * s * 0.17, p.z + 0.03], [0, 0, a], [0.17, 0.12, 0.06]);
    m.add(ball(0.075, 12), color, [p.x, p.y, p.z + 0.06]);
  }
  return m.done();
}

function face(): T.Group[] {
  const piece = (key: string, fill: (m: Model) => void) => { const m = new Model(`hero.${key}`); fill(m); return m.done(); };
  // (Pieces of the face sit at their spot in FACE; 0,0,0 = that spot, on the skin.)
  const line = (pts: P2[], at: { x: number; y: number }, r: number) => pipe(pts.map(([x, y]): N3 => [x, y, faceZ(at.x + x, at.y + y) - faceZ(at.x, at.y) + 0.02]), r, 14);
  const lips = (k: number) => (a: number) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return k / ((Math.abs(c) / 0.31) ** 3 + (Math.abs(s) / (s > 0 ? 0.12 : 0.25)) ** 3) ** (1 / 3); };
  const { mouth, eye, brow } = FACE;
  const put = (m: Model, g: T.BufferGeometry, look: T.Material, x: number, y: number, z: number) => m.add(dent(g, (p) => (p.z += faceZ(p.x + x, mouth.y + p.y + y) - faceZ(0, mouth.y))), look, [x, y, z]);
  return [
    piece('eye', (m) => {
      m.add(ball(1, 22), mat('#2f170d', { rough: 0.15 }), [0, 0, 0], [0, 0, 0], [0.225, 0.29, 0.09]);
      m.add(ball(1, 14), mat('#8a4c28', { rough: 0.3 }), [0, -0.12, 0.05], [0, 0, 0], [0.125, 0.105, 0.045]);
      m.add(ball(0.09, 12), mat('#ffffff', { flat: true }), [-0.07, 0.11, 0.075], [0, 0, 0], [1, 1, 0.35]);
      m.add(ball(0.04, 10), mat('#ffffff', { flat: true }), [0.08, -0.11, 0.085], [0, 0, 0], [1, 1, 0.35]);
    }),
    piece('eye-happy', (m) => { m.add(line([[-0.2, -0.08], [-0.1, 0.05], [0, 0.09], [0.1, 0.05], [0.2, -0.08]], eye, 0.048), LINE); }),
    piece('brow', (m) => { m.add(line([[-0.17, -0.04], [0, 0.03], [0.17, -0.04]], brow, 0.045), LINE, [0, 0, 0.03]); }),
    piece('mouth-smile', (m) => { m.add(line([[-0.25, 0.06], [-0.13, -0.04], [0, -0.07], [0.13, -0.04], [0.25, 0.06]], mouth, 0.042), mat('#7a2c1e', { rough: 0.5 })); }),
    piece('mouth-open', (m) => {
      put(m, dome(lips(1.1), 0.02, 6, undefined, 32, 8), mat('#5c1d14', { rough: 0.5 }), 0, 0, 0.02);
      put(m, dome(lips(0.95), 0.02, 6, undefined, 32, 8), mat('#8f2a22', { rough: 0.6 }), 0, 0, 0.034);
      put(m, dome(0.2, 0.025, 3, undefined, 20, 6).scale(1.05, 0.3, 1), mat('#ffffff', { rough: 0.4 }), 0, 0.055, 0.045);
      put(m, dome(0.17, 0.03, 2, undefined, 20, 6).scale(1, 0.5, 1), mat('#ff8a86', { rough: 0.5 }), 0, -0.14, 0.045);
    }),
  ];
}

/** What the game loads for one hero: the body and the shared face. (The cape is made in the game: it moves.) */
export const forGame = (name: HeroName): T.Group[] => [...face(), ...hero(name, name === 'tug'), ...(name === 'zip' ? zipGear() : name === 'scoot' ? scootGear() : name === 'kite' ? [kiteMask(), wing(), ...bows()] : name === 'tug' ? tugGear() : [])];

export function heroes(): T.Group[] {
  const b = HEROES;
  return [
    ...face(),
    ...(Object.keys(HEROES) as HeroName[]).flatMap((n) => hero(n)),
    ...zipGear(),
    ...scootGear(),
    kiteMask(),
    cape('hero.zip-cape', b.zip, 1.5, 0, 0),
    cape('hero.zip-cape-fly', b.zip, 1.55, 1.15, 0.3),
    cape('hero.scoot-cape', b.scoot, 1.25, 0, 0),
    cape('hero.scoot-cape-fly', b.scoot, 1.45, 1.35, 0.3),
    cape('hero.tug-cape', b.tug, 1.45, 0, 0),
    wing(),
    ribbon('hero.kite-ribbon', [[0, 0, 0], [0.5, -0.35, -0.25], [1.0, -0.75, -0.2], [1.25, -0.35, -0.1], [1.65, -0.25, 0], [1.75, -0.8, 0.05], [2.15, -0.95, 0.1]]),
    ribbon('hero.kite-ribbon-fly', [[0, 0, 0], [0.7, 0.05, 0], [1.4, 0.35, 0.05], [2.1, -0.05, 0], [2.8, -0.35, 0], [3.5, 0.05, 0.05], [4.1, 0.2, 0]]),
  ];
}
