/**
 * STARRY NIGHT: stars with one to eight dots, the pictures the stars draw (their corners: src/core/hero/starShapes.json,
 * the same numbers the game uses), the sleepy moon, and the night sky.
 */
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { soft } from './construction.ts';
import { photosOf, place, star } from './photos.ts';
import { smiley } from './skyrescue.ts';
import { flat, GOLD } from './swing.ts';
import { ball, box, cut, fading, mat, type Model, type N3, outline, pipe, rod } from './tools.ts';

interface Shape { w: number; h: number; color: string; stars: Array<[number, number]> }
const SHAPES = JSON.parse(readFileSync('src/core/hero/starShapes.json', 'utf8')) as Record<string, Shape>;
const photo = photosOf('starry');
const CREAM = soft('#fff3df');
const DARK = mat('#3a2b6a', { rough: 0.4, coat: 0.5 });
const DOTS: Record<number, number[]> = { 1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 1, 2], 6: [2, 2, 2], 7: [2, 3, 2], 8: [3, 2, 3] };
/** A thin flat piece on the front of a picture. */
const on = (pts: Array<[number, number]>, r = 0.08, z = 0.18) => cut(outline(pts, r), z, z + 0.1, 0.04);

function stars(): T.Group[] {
  const look = mat('#ffd64a', { rough: 0.3, coat: 0.8, glow: 0.4, glowColor: '#ffb52e' });
  return Object.entries(DOTS).map(([n, rows]) => {
    const m = photo(`star-${n}`, { yaw: 0, pitch: 0.04, margin: 14, sharp: 1.2, distance: 40 });
    m.add(cut(outline(star(1.04, 0.74), 0.16), -0.16, 0.16, 0.13, 10, 5), look);
    rows.forEach((k, r) => { for (let c = 0; c < k; c++) m.add(ball(1, 18), DARK, [(c - (k - 1) / 2) * 0.35, ((rows.length - 1) / 2 - r) * 0.33, 0.16], [0, 0, 0], [0.125, 0.125, 0.06]); });
    return m.done();
  });
}

const DETAILS: Record<string, (m: Model) => void> = {
  hat: (m) => {
    for (const [x, y, c] of [[-0.9, -1.9, '#ffd64a'], [0.55, -0.9, '#7fd8ff'], [-0.35, 0.35, '#ffd64a'], [1.0, -2.05, '#7fd8ff'], [0.1, 1.2, '#fff3df']] as const) m.add(ball(1, 20), soft(c), [x, y, 0.2], [0, 0, 0], [0.2, 0.2, 0.08]);
    m.add(ball(0.42, 28), soft('#ffd64a'), [0, 2.75, 0.05]).add(box(4.5, 0.34, 0.5, 0.16), CREAM, [0, -2.55, 0]);
    smiley(m, 0, -1.2, 0.2, 1.5);
  },
  melon: (m) => {
    m.add(box(6.3, 0.62, 0.52, 0.24), soft('#4fb455'), [0, 1.85, 0]).add(box(5.9, 0.2, 0.5, 0.08), soft('#e9f7c9'), [0, 1.48, 0.02]);
    for (const [x, y] of [[-1.5, 0.95], [1.5, 0.95], [-0.8, -0.75], [0.8, -0.75], [0, 1.0], [0.05, -1.35]]) m.add(ball(1, 16), DARK, [x, y, 0.2], [0, 0, x * 0.2], [0.09, 0.15, 0.06]);
    smiley(m, 0, 0.35, 0.2, 1.5);
  },
  sail: (m) => {
    m.add(on([[-1.25, 0.1], [-0.4, 0.1], [-0.4, 1.5]]), soft('#ff7f6b')).add(rod(0.09, 4.9, 'y', 14), soft('#a8602f'), [-0.3, 0.25, -0.25]);
    m.add(cut(outline([[-2.7, -1.45], [2.7, -1.45], [1.9, -2.75], [-1.9, -2.75]], 0.4), -0.3, 0.34, 0.14), soft('#ff7564')).add(box(4.9, 0.2, 0.2, 0.08), CREAM, [0, -1.75, 0.32]);
    smiley(m, 0, -2.15, 0.36, 1.2);
    smiley(m, 0.35, -0.35, 0.2, 0.01);
  },
  house: (m) => {
    m.add(cut(outline([[-2.65, 0.3], [0, 2.95], [2.65, 0.3], [2.3, 0.05], [0, 2.3], [-2.3, 0.05]], 0.14), -0.3, 0.42, 0.1), soft('#ff6f61'));
    m.add(on([[-0.5, -2.55], [0.5, -2.55], [0.5, -1.0], [-0.5, -1.0]], 0.3), soft('#4db7ea')).add(ball(0.08, 12), GOLD, [0.3, -1.8, 0.32]);
    for (const x of [-1.45, 1.45]) m.add(on([[x - 0.45, -1.7], [x + 0.45, -1.7], [x + 0.45, -0.8], [x - 0.45, -0.8]], 0.12), mat('#fff0a8', { glow: 0.5, glowColor: '#ffd64a' }));
    smiley(m, 0, 0.35, 0.2, 1.6);
  },
  cat: (m) => {
    for (const s of [-1, 1]) {
      m.add(on([[s * 2.05, 2.0], [s * 1.0, 1.15], [s * 1.95, 0.7]], 0.12), soft('#ffb7c9'));
      m.add(ball(1, 24), DARK, [s * 0.95, 0.05, 0.2], [0, 0, 0], [0.24, 0.32, 0.08]).add(ball(0.09, 10), mat('#ffffff', { flat: true }), [s * 0.95 - 0.07, 0.17, 0.29]);
      for (const y of [-0.75, -1.05]) m.add(pipe([[s * 0.95, y, 0.24], [s * 1.9, y + (y > -0.9 ? 0.14 : -0.14), 0.24]], 0.035, 8), CREAM);
    }
    m.add(ball(1, 18), soft('#ff7fae'), [0, -0.55, 0.24], [0, 0, 0], [0.2, 0.14, 0.1]);
    m.add(pipe([[-0.45, -0.95, 0.24], [-0.22, -1.12, 0.25], [0, -0.72, 0.26], [0.22, -1.12, 0.25], [0.45, -0.95, 0.24]] as N3[], 0.05, 24), DARK);
  },
  gem: (m) => {
    const pale = soft('#a9e8ff');
    m.add(on([[-1.35, 1.8], [1.35, 1.8], [1.0, 0.5], [-1.0, 0.5]]), pale).add(on([[-0.85, 0.2], [0.85, 0.2], [0, -1.95]]), soft('#7fd8fa'));
    for (const s of [-1, 1]) m.add(on([[s * 1.6, 1.7], [s * 2.55, 0.4], [s * 1.25, 0.45]]), soft('#39aee0'));
    smiley(m, 0, 0.0, 0.3, 1.5);
  },
  fish: (m) => {
    for (const x of [-0.6, 0.5]) m.add(pipe([[x + 0.1, 1.45, 0.2], [x - 0.25, 0, 0.24], [x + 0.1, -1.45, 0.2]], 0.16, 20), CREAM);
    m.add(on([[2.5, 0.2], [3.1, 1.5], [1.6, 0.9]]), soft('#ffd64a')).add(on([[2.5, -0.2], [3.1, -1.5], [1.6, -0.9]]), soft('#ffd64a'));
    m.add(ball(1, 26), CREAM, [-1.85, 0.45, 0.2], [0, 0, 0], [0.42, 0.42, 0.1]).add(ball(1, 20), DARK, [-1.95, 0.45, 0.3], [0, 0, 0], [0.22, 0.25, 0.08]);
    m.add(pipe([[-2.8, -0.25, 0.2], [-2.4, -0.55, 0.24], [-1.9, -0.5, 0.24]], 0.06, 14), DARK).add(ball(1, 16), soft('#ff7a7a'), [-1.5, -0.3, 0.2], [0, 0, 0], [0.22, 0.14, 0.06]);
  },
  rocket: (m) => {
    m.add(cut(outline([[0, 2.75], [1.1, 1.0], [1.0, -1.6], [-1.0, -1.6], [-1.1, 1.0]], 0.7), -0.25, 0.4, 0.2), CREAM);
    m.add(on([[0, 2.85], [0.78, 1.65], [-0.78, 1.65]], 0.12, 0.36), soft('#ff6f61')).add(ball(1, 30), GOLD, [0, 0.55, 0.4], [0, 0, 0], [0.66, 0.66, 0.12]).add(ball(1, 28), mat('#7fd3fa', { rough: 0.1, coat: 1 }), [0, 0.55, 0.46], [0, 0, 0], [0.5, 0.5, 0.12]);
    smiley(m, 0, -0.7, 0.4, 1.1);
    for (const [y, r, c] of [[-2.35, 0.55, '#ff9a35'], [-2.6, 0.32, '#ffe066']] as const) m.add(ball(1, 22), mat(c, { glow: 0.6, glowColor: '#ffb52e' }), [0, y, 0.1], [0, 0, 0], [r, r * 1.5, 0.25]);
  },
  butterfly: (m) => {
    for (const s of [-1, 1]) {
      m.add(ball(1, 24), soft('#ffd64a'), [s * 1.75, 1.55, 0.2], [0, 0, 0], [0.5, 0.5, 0.08]).add(ball(1, 22), soft('#ff8fc0'), [s * 1.75, -1.45, 0.2], [0, 0, 0], [0.42, 0.42, 0.08]).add(ball(1, 18), CREAM, [s * 1.05, 0.55, 0.2], [0, 0, 0], [0.22, 0.22, 0.07]);
      m.add(pipe([[s * 0.1, 1.5, 0.1], [s * 0.35, 2.2, 0.1], [s * 0.75, 2.5, 0.1]], 0.055, 14), DARK).add(ball(0.13, 14), DARK, [s * 0.78, 2.52, 0.1]);
    }
    m.add(ball(1, 28), mat('#6a4a9c', { rough: 0.5, coat: 0.5 }), [0, -0.15, 0.1], [0, 0, 0], [0.32, 1.5, 0.35]).add(ball(0.55, 28), soft('#8f6cc8'), [0, 1.25, 0.15]);
    smiley(m, 0, 1.3, 0.62, 0.6);
  },
};

function pictures(): T.Group[] {
  return Object.entries(SHAPES).map(([name, s]) => {
    const m = photo(`pic-${name}`, { yaw: 0, pitch: 0.03, margin: 0, sharp: 0.7, distance: 60 });
    m.add(cut(outline(s.stars.map(([x, y]) => [x / 100, -y / 100]), 0.32), -0.2, 0.2, 0.12), soft(s.color));
    DETAILS[name](m);
    return m.done();
  });
}

function moon(key: string, awake: boolean): T.Group {
  const m = photo(key, { yaw: -0.1, pitch: 0.05, margin: 10, sharp: 0.9 });
  const pale = mat('#fff0b0', { rough: 0.7, glow: 0.35, glowColor: '#ffe07a' });
  const at: N3 = [-0.1, -0.4, 0];
  m.add(ball(2.1, 44), pale, at);
  for (const [x, y, r] of [[-1.2, 0.35, 0.28], [1.25, -1.0, 0.34], [1.45, 0.1, 0.18], [-1.1, -1.25, 0.2]]) m.add(ball(1, 22), mat('#f3dc8e', { rough: 0.9 }), [at[0] + x, at[1] + y, Math.sqrt(4.41 - x * x - y * y) - 0.03], [0, x * 0.4, 0], [r, r, 0.06]);
  smiley(m, at[0], at[1] - 0.05, 2.02, awake ? 2 : 1.7, !awake);
  if (!awake) m.add(ball(1, 22), mat('#7a3a4a', { rough: 0.6 }), [at[0], at[1] - 0.95, 1.86], [0.4, 0, 0], [0.27, 0.32, 0.08]);
  // His nightcap: around the head, over to the side, a pompom.
  const cap = mat('#6f7fe0', { rough: 0.7 });
  const tip = new T.CatmullRomCurve3([[-0.2, 1.3, 0], [0.3, 1.95, 0], [1.1, 2.15, 0.1], [1.95, 1.7, 0.25]].map((p) => new T.Vector3(...p)));
  for (let i = 0; i < 22; i++) { const p = tip.getPoint(i / 21); m.add(ball(1.05 - 0.036 * i, 16), cap, [p.x, p.y, p.z]); }
  m.add(ball(1, 28), cap, [-0.25, 1.05, 0], [0, 0, 0.12], [1.62, 0.95, 1.62]).add(pipe(Array.from({ length: 25 }, (_, i): N3 => { const a = (i / 24) * 6.283; return [-0.2 + 1.68 * Math.cos(a), 0.85 + 0.2 * Math.cos(a), 1.68 * Math.sin(a)]; }), 0.24, 40), CREAM).add(ball(0.36, 26), CREAM, [2.05, 1.75, 0.3]);
  return m.done();
}

/** (Fewer corners than the day's clouds: they are far away in the dark.) */
const puffs = (m: Model, list: N3[], z: number, color: string, glow: string) => {
  const look = mat(color, { rough: 0.95, glow: 0.4, glowColor: glow, name: 'no-shadow-cloud' });
  for (const [x, y, s] of list) for (const [dx, dy, r] of [[-1, 0, 0.55], [-0.35, 0.35, 0.75], [0.45, 0.2, 0.65], [1.05, -0.05, 0.45]]) m.add(ball(r * s, 18), look, [x + dx * s, y + dy * s, z], [0, 0, 0], [1, 0.85, 0.7]);
};

function night(): T.Group {
  const { m } = place('starry.bg-night', 1390);
  m.add(fading(70, 26, '#25357c', '#6f7fd6'), flat, [0, 6, -15]);
  const glint = mat('#fff3c4', { flat: true, name: 'no-shadow-star' });
  for (let i = 0; i < 90; i++) m.add(new T.CircleGeometry(0.03 + (i % 4) * 0.016, 12).deleteAttribute('uv') as T.BufferGeometry, glint, [-14.5 + ((i * 397) % 290) / 10, 3.5 + ((i * 233) % 118) / 10, -12]);
  puffs(m, Array.from({ length: 12 }, (_, i): N3 => [-13 + i * 2.35, 0.7 + 0.5 * Math.sin(i * 2.1), 1.5]), -6, '#7d8de0', '#5a6cc8');
  puffs(m, Array.from({ length: 9 }, (_, i): N3 => [-12.4 + i * 3.1, 2.2 + 0.5 * Math.sin(i * 1.7), 0.8]), -9, '#6474cc', '#4d5eb8');
  return m.done();
}

export function starry(): T.Group[] {
  const line = photo('line', { yaw: 0, pitch: 0, margin: 0, sharp: 0.6 });
  line.add(box(2.2, 0.2, 0.2, 0.09), mat('#fff3a8', { glow: 0.7, glowColor: '#ffe27a' }));
  const card = photo('card', { yaw: 0, pitch: 0.04, margin: 12, sharp: 0.9 });
  card.add(rod(1.22, 0.2, 'z', 60), soft('#8fa2ee')).add(rod(1.08, 0.06, 'z', 60), mat('#e9efff', { rough: 0.7 }), [0, 0, 0.12]);
  return [...stars(), ...pictures(), line.done(), card.done(), moon('moon', false), moon('moon-awake', true), night()];
}
