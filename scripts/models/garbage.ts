/**
 * THE GARBAGE TRUCK GAME's 3D models. LIVE (they move): the truck's pieces and the street bin, made
 * around the same joints as the flat drawings (scripts/make-city-art.py; px, y down, z in units).
 * PHOTOS: the recycling center, the heap, the two sorting bins, the six things to sort, the buttons.
 */
import * as T from 'three';
import { sky } from './city.ts';
import { soft, standing } from './construction.ts';
import { CHROME, DARK, GLASS, PAINT, STEEL } from './look.ts';
import { bar, piece, q, slab, spot, truckCab, truckFront, W, wheel } from './machines.ts';
import { patch, photosOf, place, star } from './photos.ts';
import { ball, box, cut, mat, type Model, type N3, outline, pipe, ring, rod, sheet, turned } from './tools.ts';

const photo = photosOf('garbage');
const GREEN = mat('#55c264', { rough: 0.36, coat: 0.6 });
const GREEN_DEEP = mat('#379a4b', { rough: 0.4, coat: 0.5 });
const CREAM = mat('#fff3df', { rough: 0.38, coat: 0.6, glow: 0.08, glowColor: '#9cc8ff' });
const ORANGE = mat('#ff9335', { rough: 0.38, coat: 0.5 });
const WHITE = mat('#ffffff', { rough: 0.4, coat: 0.5, glow: 0.14, glowColor: '#a8ceff' });
const INSIDE = mat('#48564f', { rough: 0.9 });
const CARD = mat('#d9a066', { rough: 0.85 });

/** Bear City's recycling sign: a leaf on a white disc, facing us. */
function leaf(m: Model, x: number, y: number, z: number, s: number): void {
  const l = new T.Shape();
  l.moveTo(-0.26 * s, -0.24 * s);
  l.quadraticCurveTo(-0.36 * s, 0.26 * s, 0.3 * s, 0.3 * s);
  l.quadraticCurveTo(0.34 * s, -0.34 * s, -0.26 * s, -0.24 * s);
  m.add(rod(0.46 * s, 0.06, 'z', 40), WHITE, [x, y, z]);
  m.add(cut(l, 0, 0.06, 0.02, 14), GREEN, [x, y, z + 0.02]);
  m.add(pipe([[-0.32 * s, -0.33 * s, 0.09], [-0.1 * s, -0.08 * s, 0.09], [0.14 * s, 0.12 * s, 0.09]], 0.03 * s, 14), WHITE, [x, y, z + 0.02]);
}

function truck(): T.Group[] {
  const body = piece('garbage.truck-body', 4, -15);
  truckFront(body, GREEN, GREEN_DEEP, -286, [-170, 180]);
  // The two joints of the arm.
  for (const s of [-1, 1]) body.add(rod(0.2, 0.2, 'z', 22), CHROME, spot(86, -20, s * 1.1));
  slab(body, STEEL, 72, -40, 104, 40, -W, W, 0.05);

  // The box: its hinge at (0, 0). The near side has a window, so the load shows.
  const back = piece('garbage.box-back', 164, -97);
  slab(back, INSIDE, 4, -184, 326, -8, -W + 0.1, -W + 0.16, 0.02);
  const side = (window: boolean) => {
    const s = outline(q([[0, -4], [-4, -186], [330, -186], [330, -4]]), 0.12);
    if (window) s.holes.push(outline(q([[56, -44], [292, -44], [292, -146], [56, -146]]), 0.14));
    return s;
  };
  const shell = piece('garbage.box', 164, -105);
  shell.add(cut(side(false), -W, -W + 0.12, 0.05), CREAM);
  shell.add(cut(side(true), W - 0.12, W, 0.05), CREAM);
  slab(shell, CREAM, 318, -184, 332, -6, -W + 0.06, W - 0.06, 0.04);
  slab(shell, STEEL, 0, -14, 326, -2, -W + 0.06, W - 0.06, 0.03);
  slab(shell, CREAM, -2, -188, 56, -174, -W + 0.06, W - 0.06, 0.04);
  slab(shell, CREAM, 252, -188, 330, -174, -W + 0.06, W - 0.06, 0.04);
  // The funnel on top, where the bins are tipped in.
  for (const s of [-1, 1]) slab(shell, GREEN, 46, -210, 262, -184, s * (W - 0.08) - 0.07, s * (W - 0.08) + 0.07, 0.05);
  for (const [x, lean] of [[52, 0.3], [256, -0.3]]) shell.add(box(0.12, 0.34, 2 * W - 0.1, 0.05), GREEN, spot(x, -198, 0), [0, 0, lean]);
  // A green stripe, the window's frame and glass, a leaf.
  slab(shell, GREEN, 0, -34, 328, -14, W - 0.02, W + 0.035, 0.03);
  const frame = outline(q([[46, -36], [302, -36], [302, -154], [46, -154]]), 0.18);
  frame.holes.push(outline(q([[58, -46], [290, -46], [290, -144], [58, -144]]), 0.12));
  shell.add(cut(frame, W - 0.03, W + 0.06, 0.03), GREEN_DEEP);
  shell.add(cut(outline(q([[56, -44], [292, -44], [292, -146], [56, -146]]), 0.12), W - 0.08, W - 0.05, 0), GLASS);
  shell.add(rod(0.12, 1.9, 'z', 18), CHROME);

  const gate = piece('garbage.gate');
  slab(gate, GREEN, -16, -6, 6, 178, -W + 0.02, W - 0.02, 0.07);
  for (const y of [40, 100]) slab(gate, GREEN_DEEP, -22, y, -10, y + 16, -W + 0.12, W - 0.12, 0.03);
  gate.add(rod(0.1, 2 * W + 0.06, 'z', 16), CHROME);

  const press = piece('garbage.press');
  slab(press, ORANGE, -2, -72, 20, 74, -W + 0.18, W - 0.18, 0.05);
  for (const z of [-0.4, 0.4]) press.add(rod(0.09, 0.5, 'x', 16), CHROME, spot(34, 0, z));

  // What's inside: a colorful jumble (it is squeezed from its left end).
  const load = piece('garbage.load');
  const colors = ['#d9a066', '#4da3ff', '#f7f1e4', '#ff6b5a', '#ffcf3f', '#6fcf5a', '#ff9a3d'].map((c) => mat(c, { rough: 0.55, coat: 0.2 }));
  let n = 0;
  for (const [y, count, wide] of [[-26, 5, 52], [-70, 5, 46], [-108, 3, 46]]) for (let i = 0; i < count; i++) for (const z of [-0.45, 0.45]) {
    const x = 140 + (i - (count - 1) / 2) * wide + (z > 0 ? 6 : -6);
    const look = colors[(n * 3 + (z > 0 ? 1 : 0)) % colors.length];
    const s = 0.44 + (n % 3) * 0.05;
    if (n % 4 === 1) load.add(rod(s * 0.42, s * 1.25, 'y', 18), look, spot(x, y, z), [n * 0.7, 0, n * 1.1]);
    else if (n % 4 === 3) load.add(ball(s * 0.58, 16), look, spot(x, y, z));
    else load.add(box(s, s * 0.9, 0.66, 0.08), look, spot(x, y, z), [n * 0.2, n * 0.3, ((n * 37) % 60) / 60 - 0.5]);
    n++;
  }

  // The arm: one on each side of the cab, a bar in front, two forks round the bin.
  const arm = piece('garbage.arm');
  for (const s of [-1, 1]) {
    const z = s * (W + 0.16);
    bar(arm, ORANGE, [0, 0, z], [206, 34, z], 0.11, 16);
    bar(arm, ORANGE, [206, 34, z], [218, 96, z], 0.11, 16);
    arm.add(ball(0.13, 18), ORANGE, spot(206, 34, z));
    arm.add(ball(0.13, 18), ORANGE, spot(218, 96, z));
    arm.add(rod(0.2, 0.16, 'z', 24), CHROME, spot(0, 0, z));
    arm.add(rod(0.08, 0.2, 'z', 14), STEEL, spot(0, 0, z));
    bar(arm, ORANGE, [218, 96, s * 0.72], [350, 96, s * 0.72], 0.08, 14);
    arm.add(ball(0.09, 14), ORANGE, spot(350, 96, s * 0.72));
  }
  bar(arm, STEEL, [218, 96, -W - 0.16], [218, 96, W + 0.16], 0.1, 16);

  // The street bin (white: it takes a color), and its lid (its joint at the right end).
  const bin = piece('garbage.bin');
  bin.add(cut(outline(q([[-60, -72], [60, -72], [49, 78], [-49, 78]]), 0.08), -0.5, 0.5, 0.06), PAINT);
  bin.add(box(1.34, 0.12, 1.14, 0.05), PAINT, spot(0, -68, 0));
  for (const x of [-20, 20]) { bin.add(ball(0.085, 16), DARK, spot(x, -22, 0.5), [0, 0, 0], [0.9, 1.15, 0.5]); bin.add(ball(0.026, 8), WHITE, spot(x - 3, -26, 0.54)); }
  bin.add(pipe([[-0.16, 0.02, 0.51], [-0.08, -0.07, 0.52], [0.08, -0.07, 0.52], [0.16, 0.02, 0.51]], 0.032, 18), DARK);
  const lid = piece('garbage.bin-lid');
  lid.add(cut(outline(q([[-138, 2], [-132, -20], [-6, -20], [4, 2]]), 0.08), -0.6, 0.6, 0.06), PAINT);
  lid.add(box(0.12, 0.09, 0.5, 0.04), DARK, spot(-138, -6, 0));
  return [...[body, back, shell, gate, press, load, arm, bin, lid].map((m) => m.done()), ...truckCab('garbage'), ...wheel('garbage.wheel', CREAM)];
}

/** Something to sort: `(x, y, z)` = its middle, `s` = its size (so the signs on the bins can show it too). */
type Thing = (m: Model, at: N3, s: number) => void;
const parts = (m: Model, [x, y, z]: N3, s: number) => (g: T.BufferGeometry, look: T.Material, p: N3 = [0, 0, 0], turn: N3 = [0, 0, 0]) => m.add(g, look, [x + p[0] * s, y + p[1] * s, z + p[2] * s], turn, [s, s, s]);
const newspaper: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  const paper = mat('#fbf6ea', { rough: 0.85 });
  for (let i = 0; i < 3; i++) add(box(1.16, 1.02, 0.06, 0.03), i % 2 ? mat('#e6dfcf', { rough: 0.9 }) : paper, [i * 0.03, -i * 0.03, -i * 0.07]);
  add(box(0.78, 0.15, 0.03, 0.01), DARK, [-0.06, 0.36, 0.035]);
  add(box(0.42, 0.44, 0.03, 0.02), soft('#4da3ff'), [-0.26, -0.12, 0.035]);
  add(ball(0.09, 14), mat('#ffd84d', { rough: 0.6 }), [-0.17, -0.02, 0.05], [0, 0, 0]);
  for (let i = 0; i < 4; i++) add(box(0.4, 0.05, 0.03, 0.01, 1), mat('#9aa3b0', { rough: 0.9 }), [0.27, 0.06 - i * 0.12, 0.035]);
};
const carton: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  add(box(1.1, 0.78, 0.9, 0.04), CARD, [0, -0.1, 0]);
  add(box(0.26, 0.8, 0.92, 0.03), mat('#f2d3a0', { rough: 0.6 }), [0, -0.1, 0]);
  for (const k of [-1, 1]) { add(box(0.34, 0.04, 0.88, 0.02), mat('#c98f55', { rough: 0.85 }), [k * 0.68, 0.36, 0], [0, 0, k * 0.5]); }
};
const letter: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  add(box(1.26, 0.84, 0.1, 0.05), WHITE);
  add(cut(outline([[-0.6, 0.4], [0.6, 0.4], [0, -0.1]], 0.04), 0.04, 0.09, 0.02), mat('#e9eef6', { rough: 0.5 }));
  const h = new T.Shape();
  h.moveTo(0, -0.16); h.bezierCurveTo(-0.26, 0.02, -0.18, 0.2, 0, 0.09); h.bezierCurveTo(0.18, 0.2, 0.26, 0.02, 0, -0.16);
  add(cut(h, 0.08, 0.14, 0.03, 12), soft('#ff5f57'), [0, -0.05, 0]);
};
const bottle: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  add(turned([[0, -0.66], [0.28, -0.66], [0.34, -0.6], [0.34, 0.06], [0.3, 0.2], [0.15, 0.36], [0.14, 0.52], [0, 0.52]], 40), mat('#7bdc84', { rough: 0.14, coat: 1, glow: 0.12 }));
  add(turned([[0.345, -0.42], [0.36, -0.4], [0.36, -0.06], [0.345, -0.04]], 40), WHITE);
  add(ball(0.1, 16), soft('#4da3ff'), [0, -0.23, 0.33]);
  add(rod(0.18, 0.18, 'y', 26), soft('#ff5f57'), [0, 0.6, 0]);
};
const can: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  add(turned([[0, -0.56], [0.3, -0.56], [0.4, -0.46], [0.4, 0.42], [0.32, 0.52], [0, 0.52]], 44), soft('#ff5f57'));
  for (const y of [-0.5, 0.48]) add(ring(0.33, 0.05, 40), CHROME, [0, y, 0], [Math.PI / 2, 0, 0]);
  add(cut(outline(star(0.2, 0.09), 0.02), 0, 0.05, 0.02), mat('#ffd84d', { rough: 0.35, coat: 0.6 }), [0, -0.02, 0.39]);
  add(ring(0.08, 0.025, 18), CHROME, [0, 0.55, 0.06], [Math.PI / 2, 0, 0]);
};
const jar: Thing = (m, at, s) => {
  const add = parts(m, at, s);
  add(turned([[0, -0.6], [0.42, -0.6], [0.5, -0.5], [0.5, 0.16], [0.4, 0.3], [0, 0.3]], 44), mat('#b9e6fb', { rough: 0.1, coat: 1, glow: 0.08 }));
  add(turned([[0.505, -0.42], [0.52, -0.4], [0.52, -0.02], [0.505, 0]], 44), WHITE);
  add(ball(0.13, 18), soft('#ff5f57'), [0, -0.21, 0.47]);
  add(rod(0.46, 0.24, 'y', 40), ORANGE, [0, 0.42, 0]);
};

/** A hungry bin with big eyes; its sign shows what it eats. */
function sortBin(name: string, color: string, deep: string, sign: (m: Model) => void): T.Group {
  const m = photo(name, { ...standing(380, 0), margin: 40, sharp: 1.1 });
  const [a, b] = [mat(color, { rough: 0.35, coat: 0.7 }), mat(deep, { rough: 0.38, coat: 0.6 })];
  patch(m, 1.7, 1.0);
  m.add(cut(outline([[-1.36, 2.9], [1.36, 2.9], [1.16, 0.04], [-1.16, 0.04]], 0.2), -0.9, 0.9, 0.12, 10, 4), a);
  m.add(box(3.08, 0.6, 2.0, 0.22, 5), b, [0, 3.05, 0]);
  for (const s of [-1, 1]) {
    m.add(ball(0.22, 28), WHITE, [s * 0.58, 2.45, 0.86], [0, 0, 0], [1, 1.08, 0.6]);
    m.add(ball(0.11, 20), DARK, [s * 0.56, 2.42, 0.98], [0, 0, 0], [1, 1.1, 0.5]);
    m.add(ball(0.034, 10), WHITE, [s * 0.56 - 0.04, 2.48, 1.04]);
  }
  m.add(box(1.56, 1.24, 0.08, 0.04), WHITE, [0, 0.92, 0.94]);
  sign(m);
  return m.done();
}

/** A round button to hold: a colored ring, a white middle, and its picture. */
function pressButton(name: string, look: T.Material, sign: (m: Model) => void): T.Group {
  const m = photo(name, { yaw: 0, pitch: 0.16, margin: 16, at: [0, 0.02], sharp: 1.2 });
  m.add(rod(1.17, 0.36, 'z', 72), look, [0, 0, -0.12]);
  m.add(ring(1.06, 0.14, 72, 16), look, [0, 0, 0.06]);
  m.add(rod(0.96, 0.12, 'z', 72), WHITE, [0, 0, 0.04]);
  sign(m);
  return m.done();
}

function center(): T.Group {
  const { m, wall, floor } = place('garbage.bg-center', 900);
  sky(m, [[-7.2, 5.6, 0.9], [7, 5.5, 0.9]]);
  m.add(sheet(60, 30), mat('#aab4bf', { rough: 0.92 }), [0, 0, 11.9], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) m.add(sheet(24, 9), mat('#6fae57', { rough: 0.95 }), [s * 18.5, 0.01, -1.6], [-Math.PI / 2, 0, 0]);
  const cream = mat('#ffe6c2', { rough: 0.75 });
  const [a, b] = [wall(400, 390), wall(1600, 390)];
  const h = a[1];
  m.add(box(b[0] - a[0], h, 3, 0.05), cream, [0, h / 2, -1.6]);
  for (let i = 0; i < 6; i++) m.add(box(b[0] - a[0] + 0.04, 0.04, 0.04, 0.01, 1), mat('#f0cf9f', { rough: 0.8 }), [0, 0.5 + i * 0.9, -0.09]);
  // The green roof with the leaf.
  const [r0, r1, top] = [wall(345, 392), wall(1655, 392), wall(1000, 190)];
  m.add(cut(outline([[r0[0], r0[1]], [r1[0], r1[1]], [0, top[1]]], 0.2), -3.2, 0.28, 0.08), GREEN);
  leaf(m, 0, wall(1000, 312)[1], 0.36, 1.45);
  // Three rolling doors, half open: dark inside.
  for (const [x0, x1] of [[470, 770], [830, 1170], [1230, 1530]]) {
    const [p, r] = [wall(x0, 520), wall(x1, 520)];
    const [w, x] = [r[0] - p[0], (p[0] + r[0]) / 2];
    m.add(box(w + 0.3, p[1] + 0.15, 0.1, 0.05), GREEN_DEEP, [x, (p[1] + 0.15) / 2, -0.08]);
    m.add(box(w, p[1], 0.1, 0.03), mat('#5b6c78', { rough: 0.9 }), [x, p[1] / 2, -0.05]);
    for (let i = 0; i < 4; i++) m.add(rod(0.15, w, 'x', 16), mat('#dde4ec', { rough: 0.4, metal: 0.2 }), [x, p[1] - 0.12 - i * 0.24, 0.02]);
  }
  // Bales of squeezed cans and paper by the walls.
  const tones = ['#4da3ff', '#ff6b5a', '#ffcf3f', '#d9a066', '#6fcf5a'].map((c) => mat(c, { rough: 0.6 }));
  for (const [px, k] of [[330, 0], [1665, 2]]) {
    const p = floor(px, 930);
    for (let j = 0; j < 2; j++) for (let i = 0; i < (j ? 1 : 2); i++) m.add(box(0.95, 0.75, 0.9, 0.12), tones[(k + i + j * 2) % 5], [p[0] + (i - 0.5) * 1.0 + j * 0.5, 0.38 + j * 0.76, p[2]]);
  }
  const line = floor(1000, 1010)[2];
  for (let x = -13; x < 13; x += 1.6) m.add(box(0.9, 0.02, 0.16, 0.005, 1), mat('#ffd84d', { rough: 0.7 }), [x, 0.012, line]);
  return m.done();
}

export function garbage(): T.Group[] {
  const heap = photo('heap', { yaw: -0.2, pitch: 0.2, margin: 40, at: [0, -1.0] });
  patch(heap, 2.5, 1.0);
  const things = [carton, newspaper, can, bottle, letter, jar];
  let n = 0;
  for (const [y, count, wide, z] of [[0.36, 6, 0.78, 0.35], [0.4, 5, 0.8, -0.35], [0.88, 4, 0.76, 0.05], [1.34, 2, 0.7, 0]]) for (let i = 0; i < count; i++) things[(n++ * 5 + 2) % 6](heap, [(i - (count - 1) / 2) * wide, y, z + (i % 2) * 0.16], 0.62 + (n % 3) * 0.05);

  const item = (name: string, thing: Thing) => { const m = photo(`item-${name}`, { yaw: -0.3, pitch: 0.24, margin: 26, sharp: 1.6 }); thing(m, [0, 0, 0], 1.04); return m.done(); };
  const mouth = photo('mouth', { yaw: 0, pitch: 0, margin: 10 });
  mouth.add(ball(0.66, 40), mat('#6b2a2a', { rough: 0.8 }), [0, 0, 0], [0, 0, 0], [1, 0.5, 0.12]);
  mouth.add(ball(0.36, 30), soft('#ff6b6b'), [0, -0.16, 0.08], [0, 0, 0], [1, 0.36, 0.2]);

  const base = photo('lever-base', { ...standing(150, 0), pitch: 0.24, margin: 30 });
  patch(base, 1.3, 0.7);
  base.add(box(2.16, 0.7, 1.1, 0.2, 4), STEEL, [0, 0.36, 0]);
  base.add(cut(outline([[-0.7, 0.6], [0.7, 0.6], [0.52, 1.14], [-0.52, 1.14]], 0.24), -0.4, 0.4, 0.08, 10), CHROME);
  base.add(box(0.7, 0.12, 0.3, 0.05), DARK, [0, 1.14, 0.1]);
  const lever = photo('lever', { yaw: 0, pitch: 0.05, margin: 20, at: [0, -1.55] });
  lever.add(rod(0.12, 2.7, 'y', 24), CHROME, [0, 1.3, 0]);
  lever.add(ball(0.47, 44), mat('#ff5a4d', { rough: 0.22, coat: 1 }), [0, 2.72, 0]);

  return [
    ...truck(), center(), heap.done(),
    sortBin('sort-paper', '#4da3ff', '#2f7fd6', (m) => { newspaper(m, [-0.26, 0.96, 1.05], 0.66); letter(m, [0.34, 0.72, 1.2], 0.5); }),
    sortBin('sort-bottles', '#ffc93d', '#eda21f', (m) => { bottle(m, [-0.3, 0.92, 1.14], 0.76); can(m, [0.3, 0.88, 1.16], 0.74); }),
    mouth.done(),
    item('newspaper', newspaper), item('box', carton), item('letter', letter), item('bottle', bottle), item('can', can), item('jar', jar),
    pressButton('lift-button', GREEN, (m) => { m.add(cut(outline([[0, 0.5], [0.46, 0.04], [0.2, 0.04], [0.2, -0.44], [-0.2, -0.44], [-0.2, 0.04], [-0.46, 0.04]], 0.05), 0.08, 0.24, 0.06), GREEN_DEEP); }),
    pressButton('tip-button', ORANGE, (m) => {
      m.add(box(1.0, 0.5, 0.18, 0.08), ORANGE, [0.02, 0.12, 0.18], [0, 0, -0.42]);
      m.add(box(1.24, 0.09, 0.14, 0.04), DARK, [0, -0.36, 0.16]);
      for (const x of [-0.36, 0.36]) m.add(rod(0.13, 0.16, 'z', 22), DARK, [x, -0.46, 0.18]);
    }),
    base.done(), lever.done(),
  ];
}
