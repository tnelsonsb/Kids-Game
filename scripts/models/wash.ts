/**
 * WINDOW WASH: the tower's wall from close by, a big window (a real hole in its frame), the room behind it, mud, a sponge
 * and who lives there: Grandma, a fish in a bowl, and a bathtub for the mole (who is Scoot's, borrowed).
 */
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf } from './photos.ts';
import { FRAME, GOLD } from './swing.ts';
import { ball, box, cut, mat, Model, outline, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('wash');
const INKY = mat('#2f170d', { rough: 0.2, coat: 1 });
const rect = (x: number, y: number, r: number) => outline([[-x, -y], [x, -y], [x, y], [-x, y]], r);

function wall(): T.Group {
  const m = new Model('wash.bg-wall', { photo: { yaw: 0, pitch: 0, margin: 0, distance: 60, at: [0, 0] } });
  m.add(sheet(24, 18), mat('#a27fdc', { rough: 0.95 }), [0, 0, -0.1]);
  const looks = ['#c3a4f4', '#bb99ee', '#c9adf6'].map((c) => mat(c, { rough: 0.8 }));
  for (let y = 0; y < 11; y++) for (let x = 0; x < 10; x++) m.add(box(2.42, 1.32, 0.3, 0.12, 1), looks[(x * 2 + y * 5) % 3], [-11.25 + x * 2.5 + (y % 2 ? 1.25 : 0), 7 - y * 1.4, 0]);
  return m.done();
}

function window(): T.Group[] {
  // 600 x 640; its opening is 460 x 500, the middle 30 px above the picture's.
  const w = photo('window', { yaw: 0, pitch: 0, margin: 30, distance: 40 });
  const hole = rect(2.86, 2.83, 0.3);
  hole.holes.push(rect(2.3, 2.5, 0.16));
  w.add(cut(hole, 0, 0.3, 0.1, 8), FRAME, [0, 0.3, 0]).add(box(5.9, 0.52, 0.9, 0.16, 3), GOLD, [0, -2.68, 0.3]);
  const room = photo('room', { yaw: 0, pitch: 0, margin: 0, distance: 40 });
  room.add(sheet(6, 6), mat('#ffe6bc', { rough: 0.95, glow: 0.15, glowColor: '#ffd08a' }), [0, 0, -0.6]);
  const dots = mat('#ffd59a', { rough: 0.95 });
  for (let i = 0; i < 24; i++) room.add(ball(0.1, 12), dots, [-2.2 + (i % 6) * 0.88 + (Math.floor(i / 6) % 2) * 0.44, 2.2 - Math.floor(i / 6) * 0.9, -0.6], [0, 0, 0], [1, 1, 0.1]);
  room.add(box(5.4, 0.9, 0.5, 0.06), mat('#dba06a', { rough: 0.7 }), [0, -2.5, -0.2]);
  const cloth = soft('#ff7f6b');
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) room.add(pipe([[s * (2.35 - i * 0.3), 2.8, 0], [s * (2.38 - i * 0.24), 1.2, 0.05], [s * (2.42 - i * 0.07), 0.1, 0]], 0.17, 20), cloth);
  return [w.done(), room.done()];
}

function dirt(): T.Group[] {
  const mud = [mat('#8f6040', { rough: 0.55, coat: 0.35 }), mat('#7b5034', { rough: 0.55, coat: 0.35 })];
  const splats: Array<Array<[number, number, number]>> = [
    [[0, 0, 0.72], [-0.5, 0.22, 0.42], [0.5, 0.3, 0.42], [0.42, -0.36, 0.44], [-0.38, -0.42, 0.4], [0.02, 0.55, 0.32]],
    [[0, -0.02, 0.7], [-0.52, -0.08, 0.42], [0.56, 0.02, 0.38], [0.18, 0.46, 0.4], [-0.3, 0.42, 0.36], [0.1, -0.56, 0.32]],
  ];
  const out = splats.map((list, i) => {
    const m = photo(`mud-${i + 1}`, { yaw: 0, pitch: 0, margin: 12, sharp: 1 });
    for (const [x, y, r] of list) m.add(ball(r, 30), mud[i], [x, y, 0], [0, 0, 0], [1, 1, 0.24]);
    return m.done();
  });
  const sponge = photo('sponge', { yaw: -0.2, pitch: 0.3, margin: 20, sharp: 1.6 });
  const yellow = mat('#ffd64a', { rough: 0.9 });
  sponge.add(box(1.4, 0.7, 0.8, 0.2, 4), yellow, [0, 0.08, 0]).add(box(1.42, 0.24, 0.82, 0.1, 3), mat('#58c795', { rough: 0.95 }), [0, -0.34, 0]);
  const pore = mat('#e0a92a', { rough: 1 });
  for (const [x, y, r] of [[-0.45, 0.2, 0.08], [-0.15, 0.02, 0.06], [0.12, 0.24, 0.09], [0.42, 0.08, 0.07], [-0.5, -0.06, 0.05], [0.3, -0.1, 0.05]]) sponge.add(ball(1, 14), pore, [x, y, 0.39], [0, 0, 0], [r, r * 0.75, 0.03]);
  const foam = mat('#ffffff', { rough: 0.35, coat: 0.6, glow: 0.35, glowColor: '#cfeeff' });
  const suds = photo('suds', { yaw: 0, pitch: 0.1, margin: 10, sharp: 1.2 });
  for (const [x, y, r] of [[-0.2, -0.1, 0.24], [0.18, -0.12, 0.26], [0, 0.2, 0.22], [0.3, 0.2, 0.11], [-0.32, 0.2, 0.1]]) suds.add(ball(r, 22), foam, [x, y, 0]);
  return [...out, sponge.done(), suds.done()];
}

function people(): T.Group[] {
  // Grandma, 330 x 390, down to her shawl.
  const g = photo('grandma', { yaw: -0.1, pitch: 0.05, margin: 20, sharp: 1.4 });
  const [skin, hair, shawl] = [mat('#ffd3ae', { rough: 0.55, coat: 0.15 }), mat('#ece9f6', { rough: 0.7 }), soft('#8f6cc8')];
  g.add(ball(1, 40), shawl, [0, -1.55, -0.05], [0, 0, 0], [1.2, 1.15, 0.75]);
  for (let i = 0; i < 11; i++) { const a = -1.15 + i * 0.23; g.add(ball(0.15, 16), mat('#ffd64a', { rough: 0.6 }), [Math.sin(a) * 0.88, -0.86 - 0.34 * Math.cos(a), 0.52 * Math.cos(a) + 0.05]); }
  g.add(ball(1, 40), hair, [0, 0.36, -0.12], [0, 0, 0], [0.98, 0.94, 0.8]).add(ball(0.42, 30), hair, [0, 1.42, -0.12]);
  g.add(ball(1, 40), skin, [0, 0.16, 0.1], [0, 0, 0], [0.82, 0.8, 0.76]);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; g.add(ball(0.22, 20), hair, [Math.sin(a) * 0.74, 0.32 + Math.cos(a) * 0.56, 0.5 * Math.cos(a) + 0.12]); }
  for (const s of [-1, 1]) {
    g.add(ring(0.24, 0.045, 40, 12), GOLD, [s * 0.31, 0.2, 0.86], [0, s * 0.25, 0]).add(ball(1, 20), INKY, [s * 0.3, 0.2, 0.8], [0, s * 0.3, 0], [0.085, 0.11, 0.05]).add(ball(0.03, 10), mat('#ffffff', { flat: true }), [s * 0.3 - 0.03, 0.25, 0.85]);
    g.add(ball(1, 18), mat('#ff9d90', { rough: 0.6 }), [s * 0.52, -0.1, 0.64], [0, s * 0.6, 0], [0.13, 0.09, 0.04]);
  }
  g.add(pipe([[-0.08, 0.24, 0.9], [0, 0.27, 0.92], [0.08, 0.24, 0.9]], 0.035, 10), GOLD).add(ball(1, 18), mat('#ffb893', { rough: 0.5 }), [0, 0.05, 0.88], [0, 0, 0], [0.11, 0.09, 0.09]);
  g.add(pipe([[-0.24, -0.2, 0.8], [0, -0.34, 0.85], [0.24, -0.2, 0.8]], 0.035, 24), mat('#8f2a22', { rough: 0.5 }));

  // The bowl, 280 x 240. (Flat see-through glass over the fish: such things can't have shadows.)
  const b = photo('fish', { yaw: 0, pitch: 0.08, margin: 16, sharp: 1.5 });
  const glass = (color: string, alpha: number) => mat(color, { flat: true, alpha, name: 'no-shadow-glass' });
  const sand = mat('#ffdf9c', { rough: 0.95 });
  b.add(ball(1, 36), sand, [0, -0.86, 0], [0, 0, 0], [0.8, 0.16, 0.5]);
  const fin = soft('#ff8a3c');
  b.add(ball(1, 34), fin, [-0.06, -0.12, 0], [0, 0, 0], [0.5, 0.34, 0.25]);
  for (const s of [-1, 1]) b.add(ball(1, 24), fin, [0.56, -0.12 + s * 0.15, 0], [0, 0, s * 0.6], [0.26, 0.14, 0.07]);
  b.add(ball(1, 20), fin, [0, 0.24, 0], [0, 0, 0.3], [0.2, 0.14, 0.05]).add(ball(1, 20), mat('#fff3df', { rough: 0.5 }), [0.06, -0.12, 0.04], [0, 0, 0], [0.09, 0.32, 0.235]);
  b.add(ball(1, 20), mat('#ffffff', { rough: 0.2, coat: 0.8 }), [-0.33, -0.05, 0.19], [0, -0.5, 0], [0.11, 0.12, 0.05]).add(ball(1, 16), INKY, [-0.345, -0.05, 0.235], [0, -0.5, 0], [0.06, 0.07, 0.03]);
  b.add(pipe([[-0.5, -0.24, 0.12], [-0.42, -0.29, 0.18], [-0.32, -0.27, 0.21]], 0.02, 12), INKY);
  b.add(new T.CircleGeometry(1.1, 70, Math.PI - 0.28, Math.PI + 0.56).deleteAttribute('uv') as T.BufferGeometry, mat('#8fd9fa', { flat: true, name: 'no-shadow-water' }), [0, 0.02, -0.6]);
  b.add(new T.CircleGeometry(1.12, 70).deleteAttribute('uv') as T.BufferGeometry, mat('#dcf5ff', { flat: true, name: 'no-shadow-water' }), [0, 0, -0.64]);
  b.add(ring(1.1, 0.035, 80, 10), mat('#ffffff', { rough: 0.2, coat: 1, glow: 0.3, glowColor: '#bfeaff' }), [0, 0, 0.62]).add(rod(0.82, 0.12, 'y', 50), mat('#ffffff', { rough: 0.2, coat: 1, glow: 0.3, glowColor: '#bfeaff' }), [0, 0.96, 0.3]);
  b.add(ball(1, 20), glass('#ffffff', 0.8), [-0.66, 0.42, 0.66], [0, 0, 0.7], [0.2, 0.09, 0.01]);

  // The tub, 520 x 260.
  const t = photo('tub', { yaw: 0, pitch: 0.16, margin: 20 });
  const enamel = mat('#ffffff', { rough: 0.15, coat: 1, glow: 0.14, glowColor: '#cfe6ff' });
  t.add(turned([[0, -1.0], [1.3, -1.0], [1.9, -0.7], [2.25, 0.1], [2.3, 0.4]], 60), enamel, [0, 0, 0], [0, 0, 0], [1, 1, 0.5]);
  t.add(ring(2.3, 0.15, 90, 18), soft('#25a7a5'), [0, 0.42, 0], [Math.PI / 2, 0, 0], [1, 0.5, 1]);
  const foam = mat('#ffffff', { rough: 0.4, coat: 0.5, glow: 0.4, glowColor: '#cfeeff' });
  for (let i = 0; i < 15; i++) t.add(ball(0.26 + 0.1 * ((i * 7) % 4) / 3, 22), foam, [-1.96 + i * 0.28, 0.56 + 0.12 * (i % 3), 0.42 * Math.cos((i - 7) * 0.22) + 0.1 * (i % 2)]);
  return [g.done(), b.done(), t.done()];
}

export const wash = (): T.Group[] => [wall(), ...window(), ...dirt(), ...people()];
