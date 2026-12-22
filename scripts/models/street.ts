/** LIGHTS ON THE HOUSES (picture group "lights"): the street at night, four houses (dark and lit up), the wreath. */
import * as T from 'three';
import { slanted, soft } from './construction.ts';
import { chance } from './farm.ts';
import { q, slab } from './machines.ts';
import { photosOf, place } from './photos.ts';
import { ball, box, cut, mat, type Model, type N3, outline, type P2, ring, rod } from './tools.ts';
import { drift, GOLD, hills, pines, RIBBON, SNOW, sky, snowfield } from './winter.ts';

const photo = photosOf('lights');

/** One house, 300 x 340 px like the drawing (its front is exactly the old picture, so the lights fit its roof). */
function house(n: number, wall: string, roof: string, door: string, lit: boolean): T.Group {
  const m: Model = photo(`house-${n}${lit ? '-lit' : ''}`, { ...slanted(300, 340, 0, 0), ...(lit ? { size: [300, 340] } : {}) } as never);
  const boards = mat(wall, { rough: 0.7 });
  const trim = mat('#ffffff', { rough: 0.55, glow: 0.12, glowColor: '#8fbcff' });
  const back = -1.7;
  // Walls: boards at the front and the side, and the gable under the roof.
  for (let i = 0; i < 9; i++) slab(m, boards, 36, 146 + i * 21, 264, 146 + (i + 1) * 21 - 1, back, -0.04 + (i % 2) * 0.005, 0.03);
  m.add(cut(outline(q([[44, 150], [150, 50], [256, 150]]), 0.02), back, -0.05, 0.01), boards);
  for (const x of [38, 262]) slab(m, trim, x - 6, 142, x + 6, 334, -0.1, 0.03, 0.02);
  // The roof and its thick snow.
  const slope = (grow: number, thick: number): P2[] => [[14 - grow, 150 + grow * 0.5], [150, 24 - grow], [286 + grow, 150 + grow * 0.5], [286 + grow - thick * 0.3, 150 + thick], [150, 24 + thick * 1.35], [14 - grow + thick * 0.3, 150 + thick]];
  m.add(cut(outline(q(slope(0, 13)), 0.03), back - 0.12, 0.14, 0.04), mat(roof, { rough: 0.6, coat: 0.2 }));
  const snow = q([[8, 144], [40, 106], [96, 54], [150, 4], [204, 54], [260, 106], [292, 144], [280, 150], [262, 136], [246, 130], [226, 108], [208, 98], [190, 76], [168, 60], [150, 38], [132, 60], [112, 74], [92, 98], [72, 108], [54, 132], [36, 136], [20, 150]] as P2[]);
  m.add(cut(outline(snow, 0.09), back - 0.18, 0.2, 0.09, 6, 4), SNOW);
  // The chimney, a little way back.
  const brick = mat('#a86a58', { rough: 0.85 });
  slab(m, brick, 192, 22, 232, 130, -0.9, -0.5, 0.03);
  slab(m, SNOW, 187, 10, 237, 27, -0.94, -0.46, 0.07);
  // Windows.
  const glass = lit ? mat('#ffd46a', { rough: 0.5, glow: 0.85, glowColor: '#ffae2b' }) : mat('#39406a', { rough: 0.15, coat: 1 });
  for (const x of [56, 180]) {
    slab(m, glass, x, 180, x + 64, 240, -0.05, 0.01, 0.01);
    for (const [a, b, c, d] of [[x - 5, 174, x + 69, 182], [x - 5, 238, x + 69, 246], [x - 5, 174, x + 3, 246], [x + 61, 174, x + 69, 246], [x + 30, 180, x + 34, 240], [x, 208, x + 64, 212]]) slab(m, trim, a, b, c, d, 0, 0.07, 0.015);
    slab(m, SNOW, x - 9, 240, x + 73, 250, 0, 0.2, 0.05);
  }
  // The door with its arch, a step, and snow heaped along the wall.
  const arch = (g: number): T.Shape => { const s = new T.Shape(); const [a, b, y, r] = [(124 - g) / 100, (176 + g) / 100, -2.74, 0.24 + g / 100]; s.moveTo(a, -3.32); s.lineTo(a, y); s.quadraticCurveTo((a + b) / 2, y + r * 1.7, b, y); s.lineTo(b, -3.32); s.closePath(); return s; };
  m.add(cut(arch(7), -0.04, 0.05, 0.02), trim);
  m.add(cut(arch(0), 0, 0.09, 0.03), soft(door));
  m.add(ball(0.045, 12), GOLD, [1.66, -3.02, 0.11]);
  slab(m, mat('#8c93a8', { rough: 0.9 }), 114, 328, 186, 338, -0.1, 0.26, 0.03);
  for (const [x, w, h] of [[64, 0.52, 0.2], [30, 0.3, 0.16], [232, 0.56, 0.21], [276, 0.32, 0.17]]) m.add(ball(1, 28), SNOW, [x / 100, -3.4, 0.06], [0, 0, 0], [w, h, 0.24]);
  return m.done();
}

function wreath(): T.Group {
  const m = photo('wreath', { yaw: -0.15, pitch: 0.1, margin: 10, sharp: 1.8 });
  const greens = ['#3f9d49', '#4caf52', '#2f8a41'].map((c) => mat(c, { rough: 0.7 }));
  m.add(ring(0.37, 0.1, 40, 12), greens[2]);
  for (let i = 0; i < 54; i++) { const a = i * 0.2333; const k = [-0.09, 0.02, 0.1][i % 3]; m.add(ball(1, 8), greens[i % 3], [Math.cos(a) * (0.37 + k), Math.sin(a) * (0.37 + k), 0.09 - Math.abs(k) * 0.4], [0.3, 0, a + 0.7 + k * 4], [0.1, 0.045, 0.045]); }
  for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.9; m.add(ball(0.05, 12), RIBBON, [Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0.15]); }
  for (const s of [-1, 1]) {
    m.add(ball(1, 18), RIBBON, [s * 0.12, -0.35, 0.17], [0, 0, s * 0.35], [0.12, 0.075, 0.05]);
    m.add(box(0.07, 0.2, 0.03, 0.01), RIBBON, [s * 0.07, -0.46, 0.15], [0, 0, s * 0.4]);
  }
  m.add(ball(0.055, 14), RIBBON, [0, -0.35, 0.2]);
  return m.done();
}

function street(): T.Group {
  const line = 965;
  const { m, wall, floor, far: away } = place('lights.bg-street', line);
  sky(m, '#151c4a', '#5561a6');
  const up = (y: number) => wall(1000, y)[1];
  const far = -10;
  const starLook = mat('#fff3b0', { flat: true, name: 'no-shadow-star' });
  const r = chance(11);
  for (const [x, y] of [[260, 160], [520, 90], [880, 200], [1180, 110], [1500, 180], [1760, 120], [380, 330], [1300, 300]]) { const p = away(x, y, far); for (const a of [0, Math.PI / 2]) m.add(box(0.34, 0.06, 0.02, 0.01, 1), starLook, p, [0, 0, a]); m.add(ball(0.07, 10), starLook, p); }
  for (let i = 0; i < 60; i++) m.add(ball(0.022 + r() * 0.022, 6), starLook, away(r() * 2000, 20 + r() * 560, far));
  // The moon: a crescent.
  const moon = new T.Shape();
  moon.absarc(0, 0, 0.85, 0.75, 0.75 + 4.2, false);
  moon.quadraticCurveTo(-0.05, -0.05, Math.cos(0.75) * 0.85, Math.sin(0.75) * 0.85);
  m.add(cut(moon, 0, 0.1, 0.04, 30), mat('#fff0a8', { flat: true, name: 'no-shadow-moon' }), away(1640, 280, far));
  const hill = (c: string) => mat(c, { rough: 0.95, name: `no-shadow-${c}` });
  hills(m, [[-6, up(660), 8], [6.5, up(650), 8]], [hill('#4b58a0')], -6.5);
  hills(m, [[1, up(740), 9], [-12, up(730), 6], [12.5, up(730), 6]], [hill('#6271b8')], -4.4);
  const night = mat('#c5d2f4', { rough: 0.9, glow: 0.1, glowColor: '#5f7fe0' });
  pines(m, wall, line, [[90, 900, 300], [230, 890, 190], [1790, 895, 210], [1930, 900, 320], [860, 880, 130], [1150, 880, 140]], { green: mat('#2c5c68', { rough: 0.9 }), snow: night, bark: mat('#5a4b55', { rough: 0.9 }) }, 1);
  snowfield(m, night, 5, 0.09);
  for (const [x, y, w] of [[140, 985, 1.9], [760, 975, 1.6], [1300, 978, 1.8], [1850, 988, 2]]) { const p = floor(x, y); drift(m, [p[0], -0.06, p[2]], w, 0.3, night, 0.7); }
  // A path of footsteps along the street.
  const print = mat('#9fb0dd', { rough: 0.95, name: 'no-shadow-print' });
  for (let i = 0; i < 20; i++) { const p = floor(240 + i * 84, 1262 + Math.sin(i * 0.7) * 16 + (i % 2) * 30) as N3; m.add(rod(1, 0.02, 'y', 14), print, [p[0], 0.12, p[2]], [0, 0, 0], [0.17, 1, 0.1]); }
  return m.done();
}

const HOUSES: Array<[string, string, string]> = [['#ffc48f', '#c23d3f', '#2f8a41'], ['#a5d8fb', '#5468b8', '#ee4148'], ['#d3bbfa', '#3a8a4c', '#8a5530'], ['#ffe794', '#935a33', '#3a9bf4']];
export const street3d = (): T.Group[] => [...HOUSES.flatMap(([w, r, d], i) => [house(i + 1, w, r, d, false), house(i + 1, w, r, d, true)]), wreath(), street()];
