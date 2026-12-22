/** BUILD A SNOWMAN and SLEDDING (picture groups "snowman", "sledding"): the snowball, what the snowman wears, the snow pile, the sledding hills. */
import * as T from 'three';
import { soft, standing } from './construction.ts';
import { dome } from './dirt.ts';
import { photosOf, place } from './photos.ts';
import { ball, box, mat, Model, type N3, pipe, ring, rod, turned } from './tools.ts';
import { BARK, BLACK, clouds, drift, GOLD, hills, pines, SNOW, sky, snowfield } from './winter.ts';

const photo = photosOf('snowman');

/** The snowball: real 3D (it rolls), lumpy enough to see it turning. */
function snowball(): T.Group {
  const m = new Model('snowman.ball');
  const g = ball(1, 44);
  const p = g.attributes.position;
  const v = new T.Vector3();
  const lumps = Array.from({ length: 26 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 26; const a = i * 2.4; const r = Math.sqrt(1 - y * y); return { at: new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), up: i % 3 ? 0.03 : -0.035, wide: 0.16 + (i % 4) * 0.05 }; });
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1.11;
    for (const l of lumps) k += l.up * Math.exp(-((v.distanceTo(l.at) / l.wide) ** 2));
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  m.add(g, SNOW);
  return m.done();
}

function clothes(): T.Group[] {
  const coal = photo('coal', { yaw: -0.2, pitch: 0.15, margin: 6, sharp: 2.4 });
  coal.add(ball(0.2, 9), mat('#34333d', { rough: 0.4, coat: 0.5 }), [0, 0, 0], [0.3, 0.4, 0.2], [1, 0.95, 0.7]);

  const carrot = photo('carrot', { yaw: -0.45, pitch: 0.12, margin: 10, sharp: 2 });
  const orange = mat('#ff9433', { rough: 0.45, coat: 0.3 });
  carrot.add(turned([[0, -0.44], [0.13, -0.42], [0.17, -0.34], [0.14, -0.1], [0.08, 0.3], [0.03, 0.56], [0, 0.58]], 28), orange, [-0.04, 0, 0], [0, 0, -Math.PI / 2]);
  for (const [x, r] of [[-0.22, 0.155], [0.02, 0.122], [0.24, 0.088]]) carrot.add(ring(r, 0.011, 28, 6), mat('#de7120', { rough: 0.6 }), [x, 0, 0], [0, Math.PI / 2, 0]);

  const hat = photo('tophat', { yaw: 0, pitch: 0.2, margin: 14, sharp: 1.8, at: [0, -0.5] });
  hat.add(turned([[0, 0.02], [0.68, 0.02], [0.72, 0.06], [0.7, 0.11], [0.46, 0.12], [0.42, 0.18], [0.44, 0.9], [0.41, 0.95], [0, 0.96]], 48), BLACK);
  hat.add(turned([[0.44, 0.15], [0.465, 0.17], [0.47, 0.32], [0.445, 0.34]], 48), soft('#ee4148'));
  hat.add(ball(0.07, 14), GOLD, [0.3, 0.26, 0.38]);

  // The scarf: a fat knitted roll round the neck with one end hanging down.
  const scarf = photo('scarf', { yaw: 0, pitch: 0.12, margin: 14, sharp: 1.6 });
  const wool = [mat('#ee4148', { rough: 0.8 }), mat('#fff6f0', { rough: 0.8 })];
  const along = (k: number): N3 => { const a = Math.PI * (1.02 - k * 1.04); return [Math.cos(a) * 0.86, 0.4 - Math.sin(k * Math.PI) * 0.3, Math.sin(a) * 0.55]; };
  for (let i = 0; i < 30; i++) { const k = i / 29; const [a, b] = [along(k - 0.01), along(k + 0.01)]; scarf.add(ball(1, 14), wool[Math.floor(i / 5) % 2], along(k), [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))], [0.05, 0.19, 0.12]); }
  for (let i = 0; i < 9; i++) scarf.add(box(0.3, 0.085, 0.13, 0.04, 3), wool[Math.floor((i + 1) / 3) % 2], [0.44 + i * 0.012, 0.04 - i * 0.075, 0.55], [0, 0, 0.12]);
  for (let i = 0; i < 4; i++) scarf.add(rod(0.025, 0.12, 'y', 6), wool[0], [0.44 + i * 0.075, -0.66, 0.55]);

  const arm = photo('arm', { yaw: 0, pitch: 0.05, margin: 12, sharp: 1.6 });
  const [k, X, Y] = [0.76 / 100, 95, 45.5];
  const at = (x: number, y: number, z = 0): N3 => [x * k - X / 100, Y / 100 - y * k, z];
  for (const [pts, r] of [[[at(10, 100), at(90, 72, 0.03), at(160, 44, -0.02), at(230, 20)], 0.055], [[at(170, 42), at(180, 24, 0.04), at(190, 4)], 0.036], [[at(120, 60), at(136, 70, 0.04), at(150, 84)], 0.036], [[at(196, 32), at(214, 36, 0.03), at(232, 44)], 0.028]] as Array<[N3[], number]>) {
    arm.add(pipe(pts, r, 20), BARK);
    arm.add(ball(r, 10), BARK, pts[0]);
    arm.add(ball(r, 10), BARK, pts[pts.length - 1]);
  }

  const button = photo('button', { yaw: -0.2, pitch: 0.12, margin: 6, sharp: 2.4 });
  const red = soft('#ee4148');
  button.add(turned([[0, -0.05], [0.17, -0.05], [0.19, 0], [0.185, 0.05], [0.15, 0.06], [0.13, 0.035], [0, 0.03]], 36), red, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) button.add(rod(0.025, 0.02, 'z', 12), mat('#8f1d25', { rough: 0.8 }), [x * 0.05, y * 0.05, 0.035]);
  return [coal, carrot, hat, scarf, arm, button].map((m) => m.done());
}

export const snowman = (): T.Group[] => [snowball(), ...clothes()];

// --- sledding ------------------------------------------------------------------------------------------

function pile(): T.Group {
  const m = new Model('sledding.pile', { photo: { ...standing(160, 0), distance: 26 } });
  const lump = dome(4, 0.035);
  for (const [x, w, h, z] of [[-0.1, 1.25, 0.95, -0.2], [0.5, 0.95, 1.18, -0.3], [-0.75, 0.75, 0.75, 0], [0.95, 0.62, 0.66, 0.1], [0.1, 0.9, 0.6, 0.35], [-1.15, 0.36, 0.34, 0.25], [1.25, 0.3, 0.3, 0.3]]) m.add(lump, SNOW, [x, 0, z], [0, x * 3, 0], [w, h, 0.7]);
  for (const [x, y, z, r] of [[-1.35, 0.06, 0.6, 0.12], [1.4, 0.05, 0.55, 0.1], [0.5, 0.08, 0.95, 0.13], [-0.5, 0.05, 0.95, 0.09]]) m.add(ball(r, 14), SNOW, [x, y, z]);
  return m.done();
}

function slopes(key: string, c: { top: string; bottom: string; sun: string; far: string; mid: string; snow: T.Material; cloud: string; glow: string; stars?: boolean }): T.Group {
  const line = 1070;
  const { m, wall, floor, far } = place(`sledding.${key}`, line);
  sky(m, c.top, c.bottom);
  const up = (y: number) => wall(1000, y)[1];
  m.add(ball(0.95, 40), mat(c.sun, { flat: true, name: 'no-shadow-sun' }), far(1560, 300, -11), [0, 0, 0], [1, 1, 0.3]);
  clouds(m, far, [[480, 230, 0.9], [1120, 200, 0.7]], c.cloud, c.glow);
  if (c.stars) for (const [x, y] of [[300, 140], [700, 90], [1100, 160], [1800, 220], [500, 260], [900, 250], [1300, 90]]) { const p = far(x, y, -10); for (const a of [0, Math.PI / 2]) m.add(box(0.26, 0.05, 0.02, 0.01, 1), mat('#fffbe0', { flat: true, name: 'no-shadow-star' }), p, [0, 0, a]); }
  const hill = (color: string) => mat(color, { rough: 0.95, glow: 0.12, glowColor: c.glow, name: `no-shadow-${color}` });
  hills(m, [[-6, up(560), 8], [7, up(570), 8]], [hill(c.far)], -7);
  hills(m, [[-11, up(660), 7], [1.5, up(720), 8], [12, up(640), 6.5]], [hill(c.mid)], -4.5);
  pines(m, wall, line, [[170, 960, 340], [1877, 960, 320], [1718, 990, 210], [330, 1000, 200], [1000, 930, 110], [1090, 940, 140], [700, 950, 120]], { snow: c.snow }, 0.9, 0.002);
  snowfield(m, c.snow, 4);
  for (const [x, y, w] of [[120, 1090, 1.8], [620, 1084, 1.6], [1200, 1086, 2], [1800, 1090, 1.7]]) { const p = floor(x, y); drift(m, [p[0], -0.06, p[2]], w, 0.32, c.snow, 0.7); }
  return m.done();
}

export const sledding = (): T.Group[] => [
  pile(),
  slopes('bg-hill', { top: '#64b8f2', bottom: '#e4f4ff', sun: '#ffe88a', far: '#b4cfef', mid: '#cfe1f6', snow: SNOW, cloud: '#ffffff', glow: '#bfe0ff' }),
  slopes('bg-sunset', { top: '#f27fa6', bottom: '#ffe0ae', sun: '#ffd257', far: '#e9c3dc', mid: '#f6d9e4', snow: mat('#fff0f2', { rough: 0.85, glow: 0.12, glowColor: '#ff9fc4' }), cloud: '#ffd9e2', glow: '#ff9fc4', stars: true }),
];

