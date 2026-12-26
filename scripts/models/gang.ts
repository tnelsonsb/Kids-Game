/**
 * SCOOT AND THE GIGGLE GANG, photographed while the game loads: the moles (body, arm, and a head for each cap, grinning
 * or laughing: the game moves them like a puppet), what they took, the hero phone, holes, bubbles, the street
 * and the party. Each one stands where the flat picture stands (scripts/make-hero-art.py).
 */
import * as T from 'three';
import { cone, soft, standing } from './construction.ts';
import { moleInto } from './giggle.ts';
import { scootGear } from './heroes.ts';
import { photosOf, place } from './photos.ts';
import { clothCape, flat, FRAME, GOLD, PANE, puffs, skyline } from './swing.ts';
import { ball, box, cut, fading, mat, Model, type N3, outline, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('gang');
const CREAM = soft('#fff3df');
const CORAL = soft('#ff6f61');
const MINT = soft('#5fe0c0');

function moles(): T.Group[] {
  // (0,0,0 of the pictures' middles, from the ground, the neck and the shoulder: core/hero/Mole.ts puts them back.)
  const pose = { yaw: 0, pitch: 0.1, margin: 24, distance: 26, at: [0, 0] as [number, number], sharp: 1.5 };
  const body = new Model('gang.mole-body', { photo: pose }, [0, 0.9, 0]);
  const arm = new Model('gang.mole-arm', { photo: pose }, [0, -0.35, 0]);
  moleInto({ body, arm });
  const heads = ['#ff6f86', '#4db7ea', '#ffc23c'].flatMap((c, i) => (['eyes', 'laugh'] as const).map((face) => {
    const head = new Model(`gang.mole-${face === 'laugh' ? 'laugh' : 'head'}-${i + 1}`, { photo: pose }, [0.15, 1.05, 0]);
    moleInto({ head, face, stripe: mat(c, { rough: 0.6 }) });
    return head.done();
  }));
  return [body.done(), arm.done(), ...heads];
}

function street(): T.Group[] {
  const out: T.Group[] = [];
  const colors = [['#86aef5', '#ff8a4c', '#ff6f61'], ['#ffcf62', '#25a7a5', '#4db7ea'], ['#86d4a0', '#b48ff0', '#ff9fc6']];
  colors.forEach(([wall, door, stripe], n) => {
    const m = photo(`shop-${n + 1}`, { ...standing(620, 0), margin: 50 });
    m.add(box(4.7, 5.5, 2, 0.1), mat(wall, { rough: 0.7 }), [0, 2.75, 0]).add(box(5.05, 0.44, 2.4, 0.13, 3), FRAME, [0, 5.6, 0]).add(box(4.8, 0.13, 2.1, 0.05), FRAME, [0, 3.55, 0]);
    for (const x of [-1.4, 0, 1.4]) {
      m.add(box(1.0, 1.2, 0.14, 0.1, 3), FRAME, [x, 4.5, 1.0]).add(box(0.74, 0.94, 0.14, 0.06), PANE, [x, 4.5, 1.04]).add(box(0.05, 0.94, 0.16, 0.02), FRAME, [x, 4.5, 1.04]).add(box(1.1, 0.13, 0.3, 0.05), FRAME, [x, 3.88, 1.08]);
    }
    m.add(box(2.7, 1.95, 0.14, 0.1, 3), FRAME, [-0.78, 1.35, 1.0]).add(box(2.4, 1.65, 0.14, 0.07), PANE, [-0.78, 1.35, 1.04]);
    m.add(cut(outline([[-0.62, 0], [0.62, 0], [0.62, 2.35], [-0.62, 2.35]], 0.3), 0, 0.12, 0.04), FRAME, [1.45, 0, 1.0]).add(cut(outline([[-0.47, 0], [0.47, 0], [0.47, 2.18], [-0.47, 2.18]], 0.24), 0, 0.14, 0.04), soft(door), [1.45, 0, 1.04]).add(ball(0.07, 12), GOLD, [1.12, 1.1, 1.22]);
    // What's in the window: cupcakes, balls, plants. No words to read.
    for (let i = 0; i < 3; i++) {
      const x = -1.55 + i * 0.77;
      if (n === 0) m.add(rod(0.2, 0.26, 'y', 20, 0.26), soft('#c98455'), [x, 0.8, 1.16]).add(ball(0.28, 20), soft(['#ff9fc6', '#fff3df', '#8a5a3c'][i]), [x, 1.02, 1.16], [0, 0, 0], [1, 0.8, 0.7]).add(ball(0.08, 12), CORAL, [x, 1.27, 1.2]);
      if (n === 1) m.add(ball(0.3 - 0.05 * (i % 2), 24), soft(['#ff6f61', '#4da3ff', '#ffd64a'][i]), [x, 0.93, 1.14], [0, 0, 0], [1, 1, 0.6]);
      if (n === 2) m.add(rod(0.17, 0.3, 'y', 20, 0.22), CORAL, [x, 0.8, 1.16]).add(ball(0.27, 18), mat('#4fae4c', { rough: 0.75 }), [x, 1.15, 1.16], [0, 0, 0], [1, 1.1, 0.7]);
    }
    for (let i = 0; i < 9; i++) {
      const look = i % 2 ? CREAM : soft(stripe);
      m.add(box(0.53, 0.09, 1.0, 0.04), look, [-2.12 + i * 0.53, 2.98, 1.45], [0.5, 0, 0]).add(rod(0.265, 0.09, 'z', 24), look, [-2.12 + i * 0.53, 2.62, 1.92]);
    }
    out.push(m.done());
  });

  const tree = photo('tree', standing(460, -0.2));
  tree.add(turned([[0.36, 0], [0.24, 0.25], [0.2, 1.2], [0.24, 2.2], [0, 2.3]], 26), mat('#b57c4f', { rough: 0.8 }));
  const leaf = mat('#69bf55', { rough: 0.8 });
  for (const [x, y, z, r] of [[0, 3.1, 0, 1.08], [-0.62, 2.55, 0.2, 0.68], [0.64, 2.6, 0.15, 0.7], [0.1, 3.75, -0.1, 0.68], [-0.5, 3.45, 0.3, 0.6], [0.55, 3.4, 0.3, 0.56]]) tree.add(ball(r, 30), leaf, [x, y, z]);
  const lamp = photo('lamp', standing(480, -0.2));
  const post = mat('#5b6b8c', { rough: 0.4, coat: 0.5 });
  lamp.add(turned([[0.34, 0], [0.34, 0.12], [0.16, 0.26], [0.09, 0.4], [0.08, 3.6], [0.2, 3.72], [0.2, 3.82], [0, 3.84]], 24), post).add(ball(0.46, 30), mat('#fff3c4', { rough: 0.2, coat: 1, glow: 0.35, glowColor: '#ffe9a0' }), [0, 4.18, 0]).add(rod(0.2, 0.12, 'y', 22, 0.1), post, [0, 4.64, 0]);

  const { m, floor } = place('gang.bg-street', 800);
  m.add(fading(70, 26, '#58b8f4', '#e3f6ff'), flat, [0, 6, -15]);
  puffs(m, [[-6.2, 5.6, 1.0], [5.0, 6.2, 0.95], [0.6, 6.9, 0.55]], -8);
  skyline(m, -6, ['#a3cdec', '#b4daf3', '#acd3ef'], '#8fc6f2', -14, 14, 1.25, 1.5, 3.9, 67, '#d3ebfa');
  m.add(sheet(80, 40), mat('#97d86f', { rough: 0.95 }), [0, -0.02, 6], [-Math.PI / 2, 0, 0]);
  for (let x = -12; x <= 12; x += 1.1) m.add(ball(0.6, 22), mat('#5fb457', { rough: 0.85 }), [x, 0.25, -0.5 + 0.1 * Math.sin(x * 9)], [0, 0, 0], [1.15, 0.85 + 0.12 * Math.sin(x * 5), 0.9]);
  const strip = (from: number, to: number, h: number, look: T.Material) => { const [a, b] = [floor(1000, from)[2], floor(1000, to)[2]]; m.add(box(60, 0.2, b - a, 0.03), look, [0, h - 0.1, (a + b) / 2]); };
  strip(850, 985, 0.05, mat('#f0dcc2', { rough: 0.9 }));
  strip(980, 1000, 0.12, FRAME);
  strip(998, 1295, 0.01, mat('#aeb7c8', { rough: 0.9 }));
  strip(1290, 1310, 0.1, FRAME);
  for (let x = -12; x <= 12; x += 1.5) m.add(box(0.05, 0.02, floor(1000, 980)[2] - floor(1000, 852)[2], 0.005, 1), mat('#dcc3a4', { rough: 0.9 }), [x, 0.055, (floor(1000, 852)[2] + floor(1000, 980)[2]) / 2]);
  return [...out, tree.done(), lamp.done(), m.done()];
}

/** The birthday cake, standing on y = 0. */
function cake(m: Model): void {
  m.add(turned([[0, 0], [0.5, 0], [0.55, 0.06], [1.12, 0.12], [1.16, 0.18], [0, 0.18]], 48), mat('#e4eefa', { rough: 0.2, coat: 1 }));
  const icing = soft('#fff8ea');
  const tier = (r: number, y: number, h: number, color: string) => {
    m.add(turned([[0, y], [r, y], [r, y + h - 0.08], [r - 0.08, y + h], [0, y + h]], 48), soft(color));
    m.add(turned([[0, y + h + 0.05], [r - 0.06, y + h + 0.05], [r + 0.03, y + h - 0.02], [r + 0.03, y + h - 0.12], [r, y + h - 0.14]], 48), icing);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; m.add(ball(0.1, 14), icing, [Math.sin(a) * r, y + h - 0.16 - 0.07 * (i % 2), Math.cos(a) * r], [0, 0, 0], [1, 1.5, 0.8]); }
  };
  tier(0.95, 0.18, 0.8, '#ff9fc6');
  tier(0.6, 1.0, 0.56, '#ffe08a');
  const berry = mat('#e8334f', { rough: 0.2, coat: 1 });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + 0.2; m.add(ball(0.11, 16), berry, [Math.sin(a) * 0.44, 1.67, Math.cos(a) * 0.44]).add(ball(0.09, 14), berry, [Math.sin(a) * 0.78, 1.08, Math.cos(a) * 0.78]); }
  m.add(rod(0.06, 0.4, 'y', 14), soft('#5fc9f0'), [0, 1.82, 0]).add(turned([[0, -0.1], [0.075, 0], [0.05, 0.1], [0, 0.24]], 18), mat('#ffb52e', { flat: true, name: 'no-shadow-flame' }), [0, 2.12, 0]);
}

function things(): T.Group[] {
  const cakeM = new Model('gang.cake', { photo: { yaw: 0, pitch: 0.22, margin: 24, distance: 26, at: [0, 0], sharp: 1.5 } }, [0, 1.1, 0]);
  cake(cakeM);
  const beach = photo('ball', { yaw: -0.3, pitch: 0.35, margin: 20, sharp: 1.6 });
  // (Six colored slices.)
  ['#ff6f61', '#fff8ea', '#4da3ff', '#fff8ea', '#ffd64a', '#fff8ea'].forEach((c, i) => beach.add(new T.SphereGeometry(0.63, 12, 30, (i / 6) * Math.PI * 2, Math.PI / 3).deleteAttribute('uv') as T.BufferGeometry, mat(c, { rough: 0.2, coat: 1 })));
  beach.add(ball(0.09, 16), CREAM, [0, 0.62, 0], [0, 0, 0], [1, 0.4, 1]);

  const sock = photo('sock', { yaw: -0.3, pitch: 0.1, margin: 20, sharp: 1.8 });
  const wool = mat('#79d275', { rough: 0.85 });
  const line = new T.CatmullRomCurve3([[0.18, 0.55, 0], [0.18, 0.1, 0], [0.12, -0.28, 0], [-0.12, -0.46, 0.02], [-0.36, -0.46, 0.04]].map((p) => new T.Vector3(...(p as N3))));
  const bands = 11;
  for (let i = 0; i < bands; i++) {
    const [a, b] = [line.getPointAt(i / bands), line.getPointAt((i + 1) / bands)];
    sock.add(pipe([a, a.clone().lerp(b, 0.5), b].map((p) => p.toArray() as N3), 0.255 + 0.02 * (i > 6 ? 1 : 0), 6), i % 3 === 1 ? CREAM : wool);
  }
  sock.add(ball(0.275, 24), CREAM, [-0.37, -0.46, 0.04]).add(ring(0.24, 0.1, 30, 12), CREAM, [0.18, 0.57, 0], [Math.PI / 2, 0, 0]);

  const slice = photo('slice', { yaw: -0.35, pitch: 0.2, margin: 16, sharp: 1.6 });
  const wedge = (h: number) => cut(outline([[-0.4, -0.35], [0.4, -0.35], [0, 0.55]], 0.05), 0, h, 0.02).rotateX(-Math.PI / 2);
  slice.add(wedge(0.62), soft('#ffdc94'), [0, -0.55, 0], [0, Math.PI, 0]).add(wedge(0.13), soft('#ff9fc6'), [0, -0.3, 0], [0, Math.PI, 0], [1.03, 1, 1.03]).add(wedge(0.16), soft('#fff8ea'), [0, 0.03, 0], [0, Math.PI, 0], [1.07, 1, 1.07]);
  slice.add(ball(0.17, 22), mat('#e8334f', { rough: 0.2, coat: 1 }), [0, 0.32, 0.1]);

  const table = photo('table', { ...standing(260, 0), pitch: 0.24 });
  table.add(box(7.1, 0.14, 2.2, 0.06), CREAM, [0, 2.2, 0]).add(box(6.0, 2.1, 1.8, 0.06), soft('#ff9d7a'), [0, 1.05, 0]);
  for (let i = 0; i < 12; i++) table.add(rod(0.31, 0.1, 'z', 28), i % 2 ? soft('#fff3df') : MINT, [-3.24 + i * 0.59, 1.98, 1.06]).add(box(0.59, 0.24, 0.1, 0.03), i % 2 ? soft('#fff3df') : MINT, [-3.24 + i * 0.59, 2.1, 1.06]);

  const thought = photo('thought', { yaw: 0, pitch: 0, margin: 20 });
  const white = mat('#ffffff', { rough: 0.9, glow: 0.45, glowColor: '#dff0ff' });
  for (const [x, y, r] of [[-0.55, 0.35, 0.52], [0.1, 0.55, 0.58], [0.68, 0.3, 0.5], [-0.62, -0.02, 0.42], [0.05, 0.05, 0.75], [0.65, -0.08, 0.45]]) thought.add(ball(r, 30), white, [x, y, -0.3], [0, 0, 0], [1, 1, 0.45]);
  thought.add(ball(0.15, 20), white, [-0.24, -0.78, 0], [0, 0, 0], [1, 1, 0.6]).add(ball(0.09, 18), white, [-0.4, -1.02, 0], [0, 0, 0], [1, 1, 0.6]);

  // The hero phone, big and round, with a dial of dots.
  const phone = photo('phone', { yaw: 0, pitch: 0.2, margin: 20 });
  const red = soft('#ff6f61');
  phone.add(cut(outline([[-0.92, -0.85], [0.92, -0.85], [0.62, 0.42], [-0.62, 0.42]], 0.28), -0.45, 0.4, 0.14, 10, 5), red);
  phone.add(rod(0.42, 0.12, 'z', 40), CREAM, [0, -0.3, 0.52], [-0.12, 0, 0]).add(rod(0.16, 0.12, 'z', 30), GOLD, [0, -0.3, 0.6], [-0.12, 0, 0]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; phone.add(ball(0.055, 12), soft(['#4db7ea', '#ffc23c', '#5fe0c0', '#ff9fc6'][i % 4]), [Math.cos(a) * 0.29, -0.3 + Math.sin(a) * 0.29, 0.585 - 0.035 * Math.sin(a)]); }
  for (const s of [-1, 1]) phone.add(box(0.2, 0.34, 0.5, 0.08, 3), red, [s * 0.42, 0.55, 0]);
  const ear = photo('phone-ear', { yaw: 0, pitch: 0.2, margin: 20 });
  ear.add(pipe([[-0.75, -0.05, 0], [-0.5, 0.18, 0], [0, 0.24, 0], [0.5, 0.18, 0], [0.75, -0.05, 0]], 0.15, 40), red);
  for (const s of [-1, 1]) ear.add(ball(1, 26), red, [s * 0.78, -0.1, 0], [0, 0, s * 0.25], [0.3, 0.24, 0.32]).add(rod(0.24, 0.1, 'y', 26), CREAM, [s * 0.8, -0.26, 0], [0, 0, s * 0.2]);
  const stand = photo('post', { ...standing(260, 0), pitch: 0.24 });
  stand.add(turned([[0.74, 0], [0.74, 0.1], [0.34, 0.24], [0.2, 0.5], [0.18, 1.7], [0.36, 1.95], [0, 1.96]], 34), mat('#c98455', { rough: 0.55, coat: 0.3 })).add(rod(0.98, 0.22, 'y', 44), GOLD, [0, 2.06, 0]);

  // A hole in the road: its rim all around, and once more its front half, for in front of the mole.
  const stone = mat('#99a3b6', { rough: 0.7 });
  const how = { yaw: 0, pitch: 0.38, margin: 20, distance: 26 };
  const hole = photo('hole', how);
  hole.add(ring(1.3, 0.22, 60, 16), stone, [0, 0, 0], [Math.PI / 2, 0, 0]).add(rod(1.25, 0.02, 'y', 50), mat('#3b3350', { flat: true }), [0, 0, 0]);
  const front = photo('hole-front', how);
  front.add(new T.TorusGeometry(1.3, 0.22, 16, 40, Math.PI).deleteAttribute('uv') as T.BufferGeometry, stone, [0, 0, 0], [Math.PI / 2, 0, 0]);

  // (Rings of light and a shine, like in the first drawing. Flat: see-through things can't have shadows.)
  const bubble = photo('bubble', { yaw: 0, pitch: 0, margin: 8 });
  const glass = (color: string, alpha: number) => mat(color, { flat: true, alpha, name: 'no-shadow-glass' });
  bubble.add(new T.CircleGeometry(1.84, 70).deleteAttribute('uv') as T.BufferGeometry, glass('#d4f4ff', 0.2));
  [['#8fe9ff', 1.82, 0.75], ['#ff9ad0', 1.76, 0.5], ['#fff2a8', 1.7, 0.3]].forEach(([c, r, a], i) => bubble.add(ring(r as number, 0.035, 80, 8), glass(c as string, a as number), [0, 0, 0.05 + i * 0.05]));
  bubble.add(new T.CircleGeometry(0.3, 28).deleteAttribute('uv') as T.BufferGeometry, glass('#ffffff', 0.85), [-0.92, 1.0, 0.3], [0, 0, 0.75], [1.5, 0.7, 1]).add(new T.CircleGeometry(0.1, 20).deleteAttribute('uv') as T.BufferGeometry, glass('#ffffff', 0.85), [-1.3, 0.48, 0.3]);

  const puddle = photo('puddle', { yaw: 0, pitch: 0.3, margin: 16 });
  const water = mat('#5cbcf0', { rough: 0.05, coat: 1, glow: 0.12, glowColor: '#8fdcff' });
  for (const [x, z, r] of [[-0.55, 0, 0.62], [0.1, 0.15, 0.85], [0.68, -0.1, 0.5]]) puddle.add(ball(1, 40), water, [x, -0.02, z], [0, 0, 0], [r, 0.07, r * 1.1]);
  const cones = photo('cone', { yaw: -0.2, pitch: 0.16, margin: 16 });
  cones.add(cone, soft('#ff7a35'), [0, -0.75, 0], [0, 0, 0], [1.5, 1.62, 1.5]).add(box(1.1, 0.14, 1.1, 0.06), soft('#ff7a35'), [0, -0.64, 0]).add(turned([[0.372, 0.4], [0.385, 0.4], [0.29, 0.66], [0.276, 0.66]].map(([r, y]) => [r + 0.012, y]), 28), CREAM, [0, -0.7, 0]);

  // The very pieces she puts on, seen from the front.
  const gear = scootGear(new Model('gang.helmet', { photo: { yaw: -0.3, pitch: 0.12, margin: 40, distance: 26, at: [0, 0], sharp: 1.6 } }, [0, 1.55, 0]), new Model('gang.wand', { photo: { yaw: -0.3, pitch: 0.05, margin: 20, distance: 26, at: [0, 0], sharp: 2 } }, [0, 0.5, 0]));
  gear[0].children.forEach((c) => c.scale.setScalar(0.84));
  gear[1].children.forEach((c) => c.scale.setScalar(1.2));
  return [...[cakeM, beach, sock, slice, table, thought, phone, ear, stand, hole, front, bubble, puddle, cones].map((m) => m.done()), ...gear, clothCape('gang')];
}

export const gang = (): T.Group[] => [...moles(), ...street(), ...things()];
