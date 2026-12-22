/**
 * THE CHEF in 3D: one live model per puppet piece (src/core/ui/PuppetChef.ts moves them as always).
 * Each piece's 0,0 is its joint, like the picture's. He is small on screen, so his shapes are simple.
 */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { dent, dome } from './kitchen.ts';
import { ball, mat, Model, type N3, type P2, pipe, ring, rod, turned } from './tools.ts';

const COAT = mat('#ffffff', { rough: 0.7, glow: 0.16, glowColor: '#a8ceff' });
const RED = mat('#f0564a', { rough: 0.55 });
const RED_DARK = mat('#c93a30', { rough: 0.55 });
const SKIN = mat('#ffcfa8', { rough: 0.6, glow: 0.06, glowColor: '#ff9a70' });
const HAIR = mat('#6e3d22', { rough: 0.5 });
const LINE = mat('#3a1c10', { rough: 0.45 });

const piece = (name: string, fill: (m: Model) => void): T.Group => {
  const m = new Model(`chef.${name}`);
  fill(m);
  return m.done();
};
/** Part of something turned: from angle `a` on, `b` far (0 = the front). */
export function arc(pts: P2[], a: number, b: number, seg = 28): T.BufferGeometry {
  const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), seg, a, b);
  g.deleteAttribute('uv');
  return mergeVertices(g, 1e-4);
}

/** How far out his face is at a spot (from the neck). */
const FACE: N3 = [1.22, 1.12, 1.1];
const faceZ = (x: number, y: number) => FACE[2] * Math.sqrt(Math.max(0.05, 1 - (x / FACE[0]) ** 2 - ((y - 1.1) / FACE[1]) ** 2));
/** Bends something flat onto his face; `x`, `y` = where the game puts it. */
const onFace = (g: T.BufferGeometry, x: number, y: number) => dent(g, (p) => (p.z += faceZ(x + p.x, y + p.y)));
const line = (pts: P2[], x: number, y: number, r: number) => pipe(pts.map(([a, b]): N3 => [a, b, faceZ(x + a, y + b) + 0.02]), r, 12);

function hair(): T.BufferGeometry {
  return dent(ball(1, 44), (p) => {
    const front = p.z > -0.15;
    const x = p.x * 1.33;
    const low = front ? 0.3 + 0.075 * Math.cos(x * 9.5) - 0.9 * Math.max(0, Math.abs(p.x) - 0.72) ** 0.8 * 2 : -0.55;
    // Above the hairline it lies on his head, below it sinks into it.
    const k = T.MathUtils.smoothstep(p.y, low - 0.07, low + 0.07);
    p.multiply(new T.Vector3(1.08, 0.98, 0.95).lerp(new T.Vector3(1.31, 1.2, 1.22), k));
    p.y += 1.12;
  });
}

export function chef(): T.Group[] {
  const arm = (side: 'l' | 'r') => {
    const s = side === 'l' ? -1 : 1;
    return [
      piece(`arm-upper-${side}`, (m) => m.add(ball(0.3, 16), COAT, [0, 0, 0.3]).add(rod(0.29, 0.62, 'y', 16), COAT, [0, -0.31, 0.3]).add(ball(0.28, 14), COAT, [0, -0.6, 0.3])),
      piece(`arm-lower-${side}`, (m) => {
        m.add(ball(0.27, 14), COAT, [0, 0, 0.3]).add(rod(0.26, 0.5, 'y', 16), COAT, [0, -0.25, 0.3]).add(rod(0.33, 0.24, 'y', 18), COAT, [0, -0.45, 0.3]);
        m.add(ball(0.29, 18), SKIN, [0, -0.84, 0.3]).add(ball(0.13, 12), SKIN, [-s * 0.24, -0.74, 0.38], [0, 0, 0], [0.9, 1.25, 0.9]);
      }),
    ];
  };
  const D = 0.68; // (his body is less deep than wide)
  return [
    piece('legs', (m) => {
      const [pants, shoe] = [mat('#5f3a28', { rough: 0.7 }), mat('#a8602f', { rough: 0.35 })];
      for (const s of [-1, 1]) m.add(rod(0.31, 0.95, 'y', 18), pants, [s * 0.49, 0.5, 0]).add(ball(1, 20), shoe, [s * 0.55, 0.14, 0.16], [0, s * 0.15, 0], [0.42, 0.24, 0.56]);
    }),
    piece('torso', (m) => {
      m.add(turned([[0, 0], [1.1, 0], [1.28, 0.1], [1.36, 0.5], [1.36, 1.2], [1.29, 1.75], [1.13, 2.15], [0.8, 2.45], [0, 2.56]], 30), COAT, [0, 0, 0], [0, 0, 0], [1, 1, D]);
      for (const x of [-0.34, 0.34]) for (const y of [1.2, 1.68]) m.add(ball(0.095, 12), mat('#e08a4a', { rough: 0.3 }), [x, y, 0.89], [0, 0, 0], [1, 1, 0.5]);
      m.add(ring(0.7, 0.15, 28, 10), RED, [0, 2.26, 0.05], [Math.PI / 2 - 0.12, 0, 0], [1, 0.95, 1]);
      m.add(ball(0.17, 14), RED, [0, 2.1, 0.8]);
      for (const s of [-1, 1]) m.add(ball(1, 14), RED, [s * 0.2, 1.84, 0.86], [0, 0, s * 0.6], [0.13, 0.32, 0.07]);
    }),
    piece('apron', (m) => {
      const put = (g: T.BufferGeometry, look: T.Material) => m.add(g, look, [0, 0, 0], [0, 0, 0], [1, 1, D]);
      put(arc([[1.4, -1.12], [1.47, -1.16], [1.5, -1.1], [1.42, 0.08], [1.36, 0.1]], -1, 2), RED);
      put(arc([[1.4, -0.12], [1.47, -0.1], [1.48, 0.02], [1.47, 0.12], [1.4, 0.13]], -1.02, 2.04), RED_DARK);
      put(arc([[1.46, -0.86], [1.53, -0.84], [1.5, -0.45], [1.44, -0.44]], -0.24, 0.48, 10), RED_DARK);
    }),
    ...arm('l'),
    ...arm('r'),
    piece('head', (m) => {
      m.add(ball(1, 32), SKIN, [0, 1.1, 0], [0, 0, 0], FACE);
      m.add(hair(), HAIR);
      for (const s of [-1, 1]) {
        m.add(ball(0.26, 16), SKIN, [s * 1.22, 1.02, 0], [0, 0, 0], [0.75, 1.05, 0.6]);
        m.add(onFace(dome(0.25, 0.012, 2, undefined, 24, 6), s * 0.76, 0.62), mat('#ffab9c', { rough: 0.8, glow: 0.12, glowColor: '#ff8f80' }), [s * 0.76, 0.62, 0.004], [0, 0, 0], [1, 0.7, 1]);
      }
      m.add(ball(0.14, 14), mat('#ffb58c', { rough: 0.5 }), [0, 0.77, 1.1], [0, 0, 0], [1, 0.85, 0.8]);
    }),
    piece('eye', (m) => {
      const z = 0.98;
      m.add(ball(1, 20), mat('#2f170d', { rough: 0.15 }), [0, 0, z], [0, 0, 0], [0.235, 0.3, 0.1]);
      m.add(ball(1, 14), mat('#8a4c28', { rough: 0.3 }), [0, -0.12, z + 0.055], [0, 0, 0], [0.13, 0.11, 0.045]);
      m.add(ball(0.095, 12), mat('#ffffff', { flat: true }), [-0.07, 0.11, z + 0.08], [0, 0, 0], [1, 1, 0.35]);
      m.add(ball(0.04, 10), mat('#ffffff', { flat: true }), [0.08, -0.12, z + 0.09], [0, 0, 0], [1, 1, 0.35]);
    }),
    piece('eye-happy', (m) => m.add(line([[-0.2, -0.08], [-0.1, 0.03], [0, 0.07], [0.1, 0.03], [0.2, -0.08]], 0.46, 1.03, 0.045), LINE)),
    piece('eye-shut', (m) => m.add(line([[-0.2, 0.04], [-0.1, -0.03], [0, -0.06], [0.1, -0.03], [0.2, 0.04]], 0.46, 1.03, 0.045), LINE)),
    piece('brow', (m) => m.add(line([[-0.18, -0.04], [0, 0.03], [0.18, -0.04]], 0.46, 1.4, 0.045), HAIR, [0, 0, 0.03])),
    piece('mouth-smile', (m) => m.add(line([[-0.24, 0.05], [-0.12, -0.03], [0, -0.05], [0.12, -0.03], [0.24, 0.05]], 0, 0.47, 0.04), mat('#8a3624', { rough: 0.5 }))),
    piece('mouth-open', (m) => {
      // Flat on top, round below.
      const lips = (k: number) => (a: number) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return k / ((Math.abs(c) / 0.28) ** 3 + (Math.abs(s) / (s > 0 ? 0.17 : 0.23)) ** 3) ** (1 / 3); };
      const put = (g: T.BufferGeometry, look: T.Material, x: number, y: number, z: number) => m.add(onFace(g, x, 0.59 + y), look, [x, y, z]);
      put(dome(lips(1.12), 0.02, 6, undefined, 32, 8), mat('#5c1d14', { rough: 0.5 }), 0, -0.17, 0.02);
      put(dome(lips(0.96), 0.02, 6, undefined, 32, 8), mat('#8f2a22', { rough: 0.6 }), 0, -0.17, 0.034);
      m.add(onFace(dome(0.2, 0.025, 3, undefined, 20, 6).scale(1, 0.32, 1), 0, 0.53), mat('#ffffff', { rough: 0.4 }), [0, -0.06, 0.045]);
      m.add(onFace(dome(0.17, 0.03, 2, undefined, 20, 6).scale(1, 0.52, 1), 0, 0.31), mat('#ff8a86', { rough: 0.5 }), [0, -0.29, 0.045]);
    }),
    piece('hat', (m) => {
      m.add(turned([[1.0, -0.1], [1.1, -0.06], [1.14, 0.1], [1.14, 0.4], [1.06, 0.48], [0.9, 0.5]], 32), COAT);
      for (let i = 0; i < 7; i++) { const a = 0.45 + (i / 7) * 6.283; m.add(ball(0.66, 16), COAT, [Math.sin(a) * 0.86, 1.02, Math.cos(a) * 0.8]); }
      for (let i = 0; i < 4; i++) { const a = 0.8 + (i / 4) * 6.283; m.add(ball(0.66, 16), COAT, [Math.sin(a) * 0.52, 1.6, Math.cos(a) * 0.46]); }
      m.add(ball(0.9, 18), COAT, [0, 1.1, 0]);
    }),
  ];
}
