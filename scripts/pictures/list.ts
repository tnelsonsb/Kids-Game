/**
 * THE MENU TILES, as data: which 3D things stand in each little frame, and where.
 * A tile is 3.4 units wide and high (1 unit = 100 stage px), its middle at (0, 0), y up.
 */
export interface Thing {
  /** A 3D model by its key... */
  key?: string;
  /** ...or a whole vehicle, or an animal, or Bear. */
  car?: 'fire-truck' | 'monster-truck' | 'race-car' | 'police-car' | 'tractor' | 'roller' | 'excavator' | 'dump-truck' | 'garbage-truck' | 'train';
  /** Nobody at the wheel (the big Bear is somewhere else in the picture). */
  empty?: boolean;
  animal?: 'cow' | 'pig' | 'chicken' | 'bunny';
  bear?: 'sit' | 'stand' | 'drive';
  snowman?: boolean;
  /** One of the Whoosh Squad, and what they do (ACTS in heroes.ts). */
  hero?: 'zip' | 'scoot' | 'kite' | 'tug';
  act?: 'cheer' | 'proud' | 'hang' | 'skate' | 'fly' | 'lift';
  hat?: string;
  joy?: boolean;
  /** Middle left/right, and what it stands on (or its middle, with `hang`). z = toward us. */
  x: number;
  y: number;
  z?: number;
  hang?: boolean;
  /** How high (or wide) it is; the rest follows. */
  h?: number;
  w?: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  /** Squeezed front to back (a deep house in a shallow frame). */
  deep?: number;
  /** Its paint. */
  color?: string;
}
export interface Tile {
  /** The thick frame, and the wall behind (top, bottom). */
  frame: string;
  wall: [string, string];
  /** The ground, if there is one, and how high it goes. */
  floor?: string;
  line?: [left: number, right: number];
  /** Little things on the wall: [x, y, size]. */
  clouds?: Array<[number, number, number]>;
  stars?: Array<[number, number, number]>;
  snow?: boolean;
  /** Soap bubbles in front of the wall: [x, y, how wide half of it is]. */
  bubbles?: Array<[number, number, number]>;
  things: Thing[];
}

const SKY: [string, string] = ['#7ccbf8', '#d5f1ff'];
const NIGHT: [string, string] = ['#2c3470', '#5a64a8'];
const GRASS = '#86cf55';
const CLOUDS: Tile['clouds'] = [[-0.85, 0.95, 0.85], [0.85, 0.7, 0.65]];
const STARS: Tile['stars'] = [[-1.05, 1.0, 0.8], [-0.35, 1.2, 0.5], [0.5, 1.1, 0.7], [1.1, 0.85, 0.6], [1.15, 0.1, 0.5], [-1.15, 0.2, 0.5]];
/** Where things stand: near the bottom of the frame. */
const G = -1.12;

export const TILES: Record<string, Tile> = {
  // The worlds
  'ui.world-kitchen': { frame: '#ff8f70', wall: ['#ffd3b0', '#ffeeda'], floor: '#e9a765', things: [{ key: 'menu.pot', x: 0, y: G, w: 2.5, yaw: 0, pitch: 0.12 }] },
  'ui.world-garage': { frame: '#4aa8f5', wall: SKY, floor: '#b9c3d3', clouds: [[-1.0, 1.0, 0.7]], things: [{ key: 'menu.garage', x: 0, y: G + 0.12, w: 2.75, z: -0.25, yaw: 0, pitch: 0.06 }, { car: 'fire-truck', x: 0.05, y: G - 0.12, z: 0.75, w: 1.75, color: '#ff5a5f' }] },
  'ui.world-construction': { frame: '#ffb938', wall: SKY, floor: '#d79a5c', clouds: [[0.75, 1.05, 0.7]], things: [{ car: 'excavator', x: 0.02, y: G - 0.02, z: 0.1, w: 2.75 }, { key: 'road.deco-cone', x: 1.0, y: G - 0.2, z: 0.75, h: 0.72 }] },
  'ui.world-farm': { frame: '#6fc24a', wall: SKY, floor: GRASS, clouds: [[0.8, 1.0, 0.8]], things: [{ key: 'menu.barn', x: -0.55, y: G + 0.2, z: -0.3, h: 2.05, yaw: 0.25, pitch: 0.04 }, { animal: 'cow', x: 0.5, y: G - 0.18, z: 0.6, h: 1.65, yaw: 0.1 }] },
  'ui.world-studio': { frame: '#a77bf0', wall: ['#e2d3ff', '#f6efff'], floor: '#dba566', things: [{ key: 'menu.easel', x: -0.2, y: G, z: -0.1, h: 2.4, yaw: 0.12 }, { key: 'menu.palette', x: 0.78, y: G - 0.14, z: 0.7, w: 1.35, yaw: -0.25, pitch: -0.25 }, { key: 'menu.brush', x: 1.02, y: G + 0.5, z: 1.0, h: 1.2, roll: -0.5 }] },
  'ui.world-winter': { frame: '#6db7ee', wall: ['#8fcaf5', '#eaf7ff'], floor: '#f7fbff', snow: true, things: [{ key: 'winter.tree', x: -0.88, y: G + 0.12, z: -0.35, h: 1.85 }, { key: 'winter.tree', x: 1.0, y: G + 0.16, z: -0.4, h: 1.5 }, { snowman: true, x: 0.08, y: G - 0.14, z: 0.4, h: 2.35 }] },
  'ui.world-city': { frame: '#5b9cf0', wall: SKY, floor: '#7d889c', clouds: [[-0.95, 1.1, 0.6]], things: [{ key: 'menu.tower-1', x: -0.72, y: G + 0.3, z: -0.4, deep: 0.5, h: 1.95, yaw: 0.12, pitch: 0.04 }, { key: 'menu.tower-2', x: 0.78, y: G + 0.3, z: -0.42, deep: 0.5, h: 1.55, yaw: -0.12, pitch: 0.04 }, { car: 'garbage-truck', x: 0, y: G - 0.08, z: 0.6, w: 2.3 }] },
  'ui.world-hero': { frame: '#25a7a5', wall: SKY, floor: '#ffc79a', clouds: [[-0.95, 1.1, 0.6], [0.95, 0.95, 0.5]], things: [{ hero: 'scoot', act: 'cheer', x: -0.83, y: G + 0.24, z: -0.35, h: 1.62 }, { hero: 'kite', act: 'cheer', x: 0.86, y: G + 0.24, z: -0.35, h: 1.68 }, { hero: 'zip', act: 'cheer', x: 0, y: G - 0.14, z: 0.6, h: 2.1 }] },
  // The heroes, inside the Whoosh Squad
  'ui.world-zip': { frame: '#25a7a5', wall: SKY, floor: '#ffc79a', clouds: CLOUDS, things: [{ hero: 'zip', act: 'cheer', x: 0, y: G - 0.14, z: 0.4, h: 2.75 }] },
  'ui.world-scoot': { frame: '#f0407f', wall: ['#ffc4dd', '#ffeef5'], floor: '#b9c3d3', things: [{ hero: 'scoot', act: 'cheer', x: 0, y: G - 0.14, z: 0.4, h: 2.75 }] },
  'ui.world-kite': { frame: '#ffb52e', wall: ['#ffe39c', '#fff7de'], floor: GRASS, things: [{ hero: 'kite', act: 'cheer', x: 0, y: G - 0.14, z: 0.4, h: 2.75 }] },
  'ui.world-tug': { frame: '#8f6cc8', wall: ['#cbb2ff', '#f3e6ff'], floor: '#aab4c6', things: [{ hero: 'tug', act: 'cheer', x: 0, y: G - 0.14, z: 0.4, h: 2.35 }] },
  // Their games that are still to come
  'ui.tile-zip-line': { frame: '#25a7a5', wall: SKY, clouds: [[0.1, -0.2, 1.5]], things: [{ key: 'menu.tower-1', x: -0.9, y: -1.4, z: -0.5, deep: 0.4, h: 1.7, yaw: 0.1, pitch: 0.04 }, { key: 'menu.tower-2', x: 0.9, y: -1.4, z: -0.5, deep: 0.4, h: 1.2, yaw: -0.1, pitch: 0.04 }, { key: 'swing.teddy', x: 0.88, y: -0.22, z: 0.3, h: 1.0, yaw: 0 }, { hero: 'zip', act: 'hang', x: -0.4, y: -0.75, z: 0.5, h: 1.9 }] },
  'ui.tile-special-delivery': { frame: '#25a7a5', wall: SKY, floor: '#ffc79a', things: [{ key: 'swing.house-1', x: 0.6, y: G + 0.12, z: -0.35, deep: 0.4, h: 2.0, yaw: -0.15, pitch: 0.04 }, { hero: 'zip', act: 'proud', x: -0.6, y: G - 0.1, z: 0.5, h: 1.8 }, { key: 'tree.present-1', x: 0.5, y: G - 0.18, z: 0.9, h: 0.8 }] },
  'ui.tile-window-wash': { frame: '#25a7a5', wall: SKY, bubbles: [[-0.85, 0.75, 0.36], [-0.95, -0.15, 0.22], [-0.7, -0.75, 0.3], [1.0, -0.95, 0.24]], things: [{ key: 'menu.tower-1', x: -0.35, y: -1.4, z: -0.5, deep: 0.4, h: 2.65, yaw: 0.1, pitch: 0.04 }, { hero: 'zip', act: 'hang', x: 0.35, y: -1.0, z: 0.5, h: 2.0 }] },
  'ui.tile-skate-park': { frame: '#f0407f', wall: ['#ffc4dd', '#ffeef5'], floor: '#8fc4ff', line: [1.75, 0.5], things: [{ hero: 'scoot', act: 'skate', x: -0.05, y: -0.72, z: 0.4, h: 1.95, roll: -0.3 }, { key: 'gang.cone', x: 0.95, y: G - 0.15, z: 0.8, h: 0.7 }] },
  'ui.tile-hide-seek': { frame: '#f0407f', wall: ['#ffc4dd', '#ffeef5'], floor: GRASS, things: [{ key: 'gang.mole-head-1', x: 0.42, y: G + 0.95, z: -0.3, h: 1.4, yaw: 0, pitch: 0 }, { key: 'eggs.hide-bush', x: 0.45, y: G - 0.08, z: 0.3, w: 1.75 }, { key: 'gang.tree', x: -0.75, y: G + 0.02, z: 0, h: 2.2 }] },
  'ui.tile-bubble-pop': { frame: '#f0407f', wall: ['#7ccbf8', '#c9ecff'], bubbles: [[-0.38, 0.3, 0.8], [0.72, -0.62, 0.56], [0.95, 0.85, 0.25], [-0.85, -0.9, 0.32]], things: [{ key: 'gang.ball', x: -0.38, y: 0.3, z: 0.1, hang: true, h: 0.85, yaw: 0 }, { key: 'gang.sock', x: 0.72, y: -0.62, z: 0.1, hang: true, h: 0.65, yaw: 0 }] },
  'ui.tile-starry-night': { frame: '#ffb52e', wall: NIGHT, stars: STARS, things: [{ key: 'sky.star', x: -0.8, y: -0.65, z: 0.3, hang: true, h: 0.85, yaw: 0 }, { key: 'sky.star', x: -0.1, y: 0.55, z: 0.3, hang: true, h: 1.05, yaw: 0 }, { key: 'sky.star', x: 0.8, y: -0.3, z: 0.3, hang: true, h: 0.85, yaw: 0 }] },
  'ui.tile-rainbow-painter': { frame: '#ffb52e', wall: SKY, things: [{ key: 'sky.rainbow', x: 0, y: -0.55, z: -0.2, w: 2.5, yaw: 0, pitch: 0 }, { key: 'sky.cloud-1', x: -0.75, y: -0.75, z: 0.3, hang: true, w: 1.25, yaw: 0 }, { key: 'menu.brush', x: 0.6, y: -0.45, z: 0.7, hang: true, h: 1.7, roll: -0.5 }] },
  'ui.tile-baby-birds': { frame: '#ffb52e', wall: SKY, clouds: CLOUDS, floor: GRASS, things: [{ key: 'eggs.chick', x: -0.55, y: G - 0.05, z: 0.5, h: 1.45, yaw: 0.3 }, { key: 'eggs.chick', x: 0.6, y: G - 0.1, z: 0.6, h: 1.0, yaw: -0.3 }] },
  'ui.tile-stack-smash': { frame: '#8f6cc8', wall: ['#cbb2ff', '#f3e6ff'], floor: '#aab4c6', things: [{ key: 'strong.rock', x: 0, y: G - 0.1, z: 0.2, h: 0.85, yaw: 0 }, { key: 'strong.pumpkin', x: 0.04, y: -0.46, z: 0.2, h: 0.85, yaw: 0 }, { key: 'strong.donut', x: -0.02, y: 0.3, z: 0.2, h: 0.85, yaw: 0 }] },
  'ui.tile-moving-day': { frame: '#8f6cc8', wall: SKY, floor: GRASS, things: [{ hero: 'tug', act: 'lift', x: 0, y: G - 0.06, z: 0.1, h: 1.65 }, { key: 'tree.present-1', x: -0.35, y: 0.42, z: 0.2, h: 0.85 }, { key: 'tree.present-2', x: 0.4, y: 0.42, z: 0.2, h: 0.75 }] },
  'ui.tile-tug-of-war': { frame: '#8f6cc8', wall: SKY, floor: '#c99360', things: [{ hero: 'tug', act: 'proud', x: -0.55, y: G + 0.02, z: 0.1, h: 1.75 }, { key: 'gang.mole-head-1', x: 0.45, y: G + 0.25, z: 0.0, h: 1.0, yaw: 0, pitch: 0 }, { key: 'gang.mole-head-2', x: 0.95, y: G - 0.05, z: 0.5, h: 1.0, yaw: 0, pitch: 0 }] },
  'ui.tile-rooftop-swing': { frame: '#25a7a5', wall: SKY, clouds: [[-0.85, 1.0, 0.7]], things: [{ key: 'menu.tower-2', x: -0.8, y: -1.4, z: -0.5, deep: 0.4, h: 1.3, yaw: 0.1, pitch: 0.04 }, { key: 'menu.tower-1', x: 0.86, y: -1.4, z: -0.5, deep: 0.4, h: 1.95, yaw: -0.1, pitch: 0.04 }, { hero: 'zip', act: 'hang', x: -0.05, y: -0.95, z: 0.4, h: 2.2 }, { key: 'hero.hook', x: 0.93, y: 0.98, z: 0.4, hang: true, h: 0.55 }] },
  'ui.tile-giggle-gang': { frame: '#f0407f', wall: ['#ffc4dd', '#ffeef5'], floor: '#b9c3d3', things: [{ hero: 'scoot', act: 'skate', x: 0, y: G - 0.06, z: 0.3, h: 2.3 }] },
  'ui.tile-sky-rescue': { frame: '#ffb52e', wall: SKY, clouds: [[-0.85, -0.95, 1.0], [0.85, -1.05, 0.9], [0.8, 1.0, 0.5]], things: [{ hero: 'kite', act: 'fly', x: 0, y: -1.0, z: 0.3, h: 2.15 }] },
  'ui.tile-super-strong': { frame: '#8f6cc8', wall: SKY, floor: '#aab4c6', things: [{ hero: 'tug', act: 'lift', x: 0, y: G - 0.06, z: 0.1, h: 1.6 }, { key: 'hero.bus', x: 0, y: 0.24, z: 0.1, w: 2.3, yaw: -0.14, roll: 0.05 }] },
  // Kitchen
  'ui.tile-pizza': { frame: '#ff6f5a', wall: ['#ffd9b8', '#fff0dc'], things: [{ key: 'menu.pizza', x: 0, y: 0, z: 0.1, hang: true, w: 2.55, yaw: 0, pitch: -0.42 }] },
  'ui.tile-rainbow-pizza': { frame: '#a86cf0', wall: ['#cbb2ff', '#f3e6ff'], stars: [[-1.1, 1.1, 0.9], [1.12, -1.05, 0.8], [1.08, 1.05, 0.5]], things: [{ key: 'menu.rainbow', x: 0, y: 0, z: 0.1, hang: true, w: 2.55, yaw: 0, pitch: -0.42 }] },
  'ui.tile-cupcake': { frame: '#4fcf9f', wall: ['#c5f5df', '#effdf6'], floor: '#8fe0c0', things: [{ key: 'menu.cupcake', x: 0, y: G - 0.02, z: 0.2, h: 2.42, yaw: 0, pitch: 0.12 }] },
  'ui.tile-smoothie': { frame: '#ffb52e', wall: ['#ffe9ae', '#fff7de'], floor: '#ffc95e', things: [{ key: 'menu.smoothie', x: 0.05, y: G - 0.02, z: 0.2, h: 2.42, yaw: 0, pitch: 0.12 }] },
  'ui.tile-pancake': { frame: '#ffa63d', wall: ['#ffe2ac', '#fff4dc'], floor: '#ffc476', things: [{ key: 'menu.pancakes', x: 0, y: G - 0.08, z: 0.2, w: 2.6, yaw: 0, pitch: 0.24 }] },
  'ui.tile-sandwich': { frame: '#4fc0ee', wall: ['#bfeaff', '#eefaff'], floor: '#8ed8f7', things: [{ key: 'menu.sandwich', x: 0, y: G - 0.06, z: 0.2, w: 2.6, yaw: 0.32, pitch: 0.2 }] },
  // Garage
  'ui.tile-fire-truck': { frame: '#ffb52e', wall: ['#ffe39c', '#fff5d4'], floor: '#9aa3b8', things: [{ car: 'fire-truck', x: 0, y: G + 0.12, z: 0.3, w: 2.85, color: '#ff4d4d' }] },
  'ui.tile-monster-truck': { frame: '#a86cf0', wall: ['#cbb2ff', '#efe5ff'], floor: '#c99360', things: [{ car: 'monster-truck', x: 0, y: G + 0.06, z: 0.3, w: 2.75, color: '#6ed04a' }] },
  'ui.tile-race-car': { frame: '#5fc53f', wall: ['#c4f0a8', '#effbe4'], floor: '#8a93a8', things: [{ car: 'race-car', x: 0, y: G + 0.28, z: 0.3, w: 2.9, color: '#ffbe1f' }] },
  'ui.tile-police-car': { frame: '#3f96f2', wall: ['#a9d8ff', '#e6f4ff'], floor: '#9aa3b8', things: [{ car: 'police-car', x: 0, y: G + 0.16, z: 0.3, w: 2.85, color: '#ffffff' }] },
  // Construction
  'ui.tile-bear-house': { frame: '#ff8f70', wall: SKY, floor: GRASS, clouds: CLOUDS, things: [{ key: 'lights.house-1', x: -0.22, y: G + 0.18, z: -0.3, deep: 0.3, h: 2.2, yaw: 0.2, pitch: 0.05 }, { bear: 'stand', hat: 'construction.hard-hat', joy: true, x: 0.78, y: G - 0.12, z: 0.7, h: 1.5 }] },
  'ui.tile-playground': { frame: '#ffb52e', wall: SKY, floor: GRASS, clouds: [[0.1, 1.05, 0.7]], things: [{ key: 'playground.slide', x: 0.35, y: G + 0.02, z: -0.2, h: 2.0, yaw: -0.3, color: '#4fb0ff' }, { bear: 'sit', joy: true, x: -0.72, y: G - 0.14, z: 0.7, h: 1.3 }, { key: 'playground.deco-ball', x: 0.2, y: G - 0.2, z: 0.95, h: 0.5 }] },
  'ui.tile-road': { frame: '#ffcf3a', wall: SKY, floor: '#767d92', clouds: [[0.8, 1.0, 0.75]], things: [{ car: 'roller', bear: 'drive', x: 0, y: G + 0.02, z: 0.2, w: 2.55 }] },
  'ui.tile-pool': { frame: '#3fb6ee', wall: SKY, floor: '#6ad0f5', clouds: [[-0.8, 1.0, 0.75]], things: [{ key: 'pool.umbrella', x: 0.85, y: G + 0.35, z: -0.4, h: 2.05, color: '#ff8f5a' }, { bear: 'sit', joy: true, x: -0.2, y: G - 0.05, z: 0.35, h: 1.6 }, { key: 'pool.deco-duck', x: 0.85, y: G - 0.18, z: 1.0, h: 0.62 }, { key: 'pool.deco-beachball', x: -1.05, y: G - 0.2, z: 0.95, h: 0.55 }] },
  // Farm
  'ui.tile-feed': { frame: '#ffc53a', wall: SKY, floor: GRASS, clouds: CLOUDS, things: [{ animal: 'pig', x: -0.5, y: G + 0.05, z: 0, h: 1.75, yaw: 0.2 }, { animal: 'bunny', x: 0.68, y: G - 0.02, z: 0.25, h: 2.0, yaw: -0.1 }, { key: 'feed.food-apple', x: -0.35, y: G - 0.22, z: 1.0, h: 0.55 }, { key: 'feed.food-carrot', x: 0.35, y: G - 0.24, z: 1.0, h: 0.6 }] },
  'ui.tile-garden': { frame: '#5fc53f', wall: SKY, floor: '#a8703f', things: [{ key: 'menu.sun', x: 0.92, y: 0.98, z: -0.35, hang: true, h: 0.85, yaw: 0, pitch: 0 }, { key: 'garden.veg-carrot', x: -0.72, y: G - 0.12, z: 0.35, h: 2.05 }, { key: 'garden.veg-radish', x: 0.18, y: G - 0.12, z: 0.45, h: 1.5 }, { key: 'garden.veg-beet', x: 0.92, y: G - 0.14, z: 0.4, h: 1.35 }] },
  'ui.tile-eggs': { frame: '#ff9fc6', wall: SKY, floor: GRASS, clouds: [[-0.75, 1.0, 0.8]], things: [{ key: 'eggs.hide-bush', x: 0.55, y: G + 0.1, z: -0.3, w: 1.7 }, { key: 'eggs.egg', x: 0.62, y: G - 0.18, z: 0.85, h: 0.85, color: '#ffa0cc', roll: 0.15 }, { key: 'eggs.egg', x: 1.08, y: G - 0.14, z: 0.6, h: 0.72, color: '#6cbcff', roll: -0.2 }, { key: 'eggs.chick', x: -0.55, y: G - 0.14, z: 0.7, h: 1.45, yaw: -0.75 }] },
  'ui.tile-tractor': { frame: '#e8564a', wall: SKY, floor: '#a8703f', clouds: CLOUDS, things: [{ car: 'tractor', bear: 'drive', hat: 'farm.straw-hat', x: 0, y: G - 0.02, z: 0.2, w: 2.35 }] },
  // Bear City
  'ui.tile-garbage-truck': { frame: '#4fb95e', wall: SKY, floor: '#8a93a8', clouds: CLOUDS, things: [{ car: 'garbage-truck', x: 0, y: G + 0.06, z: 0.3, w: 2.75 }] },
  'ui.tile-fire-rescue': { frame: '#ff6f5a', wall: SKY, floor: GRASS, clouds: [[-0.8, 1.0, 0.7]], things: [{ key: 'city.tree', x: 0.95, y: G + 0.16, z: -0.4, h: 2.1 }, { car: 'fire-truck', x: -0.12, y: G + 0.02, z: 0.45, w: 2.35, color: '#ff4d4d' }] },
  'ui.tile-train-yard': { frame: '#ff9fc6', wall: SKY, floor: '#a9917c', clouds: CLOUDS, things: [{ key: 'menu.train', x: 0, y: G + 0.04, z: 0.2, w: 2.7 }] },
  'ui.tile-airport': { frame: '#4fc0ee', wall: SKY, clouds: [[-0.8, -0.85, 1.0], [0.85, -1.0, 0.8], [0.7, 1.05, 0.6]], things: [{ key: 'menu.plane', x: 0, y: 0.1, z: 0.3, hang: true, w: 2.7, yaw: -0.45, pitch: 0.2, roll: 0.16 }] },
  // Studio
  'ui.tile-doodle': { frame: '#ffc53a', wall: ['#ffe9ae', '#fff8e2'], things: [{ key: 'menu.doodle', x: -0.02, y: 0.08, z: -0.1, hang: true, w: 2.45, yaw: 0, pitch: 0 }, { key: 'menu.crayon-red', x: 0.55, y: -0.78, z: 0.5, hang: true, h: 1.25, roll: -0.9 }, { key: 'menu.crayon-green', x: 0.95, y: -0.65, z: 0.75, hang: true, h: 1.25, roll: -0.55 }] },
  'ui.tile-coloring': { frame: '#4fc0ee', wall: ['#bfeaff', '#eefaff'], things: [{ key: 'menu.coloring', x: -0.08, y: 0.1, z: -0.1, hang: true, w: 2.35, yaw: 0, pitch: 0 }, { key: 'menu.blob', x: 0.85, y: -0.8, z: 0.55, hang: true, h: 0.95, yaw: 0, pitch: 0 }] },
  'ui.tile-magic': { frame: '#7f6cf0', wall: NIGHT, stars: STARS, things: [{ key: 'menu.firework-1', x: -0.55, y: 0.55, hang: true, h: 1.3, yaw: 0, pitch: 0 }, { key: 'menu.firework-2', x: 0.72, y: 0.72, hang: true, h: 0.85, yaw: 0, pitch: 0 }, { key: 'menu.road', x: 0, y: -0.72, z: 0, hang: true, w: 2.8, yaw: 0, pitch: 0 }, { key: 'garage.toy-car-red', x: 0.1, y: -0.62, z: 0.5, h: 0.72, roll: 0.1 }] },
  'ui.tile-scratch': { frame: '#ff8fc0', wall: ['#ffd6e8', '#fff1f7'], things: [{ key: 'menu.scratch', x: -0.04, y: 0.08, z: -0.1, hang: true, w: 2.45, yaw: 0, pitch: 0 }, { key: 'menu.stick', x: 0.72, y: -0.72, z: 0.45, hang: true, h: 1.05, yaw: 0.2, roll: 0.55 }] },
  // Winter
  'ui.tile-tree': { frame: '#3f9d5a', wall: ['#2f7d58', '#7cc59a'], floor: '#f7fbff', snow: true, things: [{ key: 'winter.tree', x: 0, y: G, z: 0, h: 2.3 }, { key: 'winter.star', x: 0, y: 1.22, z: 0.12, hang: true, h: 0.6 }, { key: 'tree.orn-red', x: -0.3, y: 0.32, z: 0.62, hang: true, h: 0.36 }, { key: 'tree.orn-blue', x: 0.3, y: 0.02, z: 0.78, hang: true, h: 0.36 }, { key: 'tree.orn-bell', x: -0.4, y: -0.38, z: 0.95, hang: true, h: 0.38 }, { key: 'tree.present-1', x: 0.85, y: G - 0.18, z: 0.9, h: 0.7 }, { key: 'tree.present-2', x: -0.92, y: G - 0.18, z: 0.85, h: 0.6 }] },
  'ui.tile-snowman': { frame: '#6db7ee', wall: ['#8fcaf5', '#eaf7ff'], floor: '#f7fbff', snow: true, things: [{ snowman: true, x: 0, y: G - 0.08, z: 0.2, h: 2.55 }] },
  'ui.tile-sledding': { frame: '#ff9a6b', wall: ['#ffb089', '#ffe9cf'], floor: '#f7fbff', line: [2.0, 0.55], snow: true, things: [{ key: 'winter.sled-ride', x: 0.0, y: -0.78, z: 0.3, w: 1.75, roll: -0.42, yaw: -0.35 }, { bear: 'sit', hat: 'winter.hat', joy: true, x: -0.02, y: -0.55, z: 0.3, h: 1.6, roll: -0.36 }] },
  'ui.tile-lights': { frame: '#5a64c8', wall: NIGHT, floor: '#c9d6f5', stars: STARS, things: [{ key: 'lights.house-3-lit', x: 0, y: G, z: -0.28, deep: 0.3, h: 2.25, yaw: 0.2, pitch: 0.04 }, { key: 'lights.wreath', x: 0.92, y: G + 0.55, z: 0.7, hang: true, h: 0.7 }] },
};

/**
 * THE APP ICON and two others to choose from: 1024 x 1024, no frame, right to the edges (Apple rounds the
 * corners). Saved as art/icon/<name>.png; `npm run icons` turns the chosen one into every icon.
 */
export const ICONS: Record<string, Pick<Tile, 'wall' | 'things'>> = {
  'icon.fire-truck': { wall: ['#4db4f5', '#bfe8ff'], things: [{ bear: 'stand', x: 0, y: -2.24, z: 0, h: 3.76 }, { car: 'fire-truck', empty: true, x: 0.02, y: -2.3, z: 2.2, w: 2.95, color: '#ff4d4d' }] },
  'icon.hard-hat': { wall: ['#4db4f5', '#bfe8ff'], things: [{ bear: 'stand', hat: 'construction.hard-hat', x: 0, y: -2.5, z: 0, h: 4.05 }] },
  'icon.train': { wall: ['#4db4f5', '#bfe8ff'], things: [{ car: 'train', x: 2.32, y: -4.35, z: 0, w: 10.4, yaw: -0.12, pitch: 0.05 }] },
};

/** Whole places, the paper and the frame: a photo of one 3D model, at this many dots per stage px. */
/** Friends who come to cheer: one thing on nothing (they never turn, so a picture is enough). */
export const FIGURES: Record<string, Thing> = Object.fromEntries((['zip', 'scoot', 'kite', 'tug'] as const).map((hero) => [`squad.friend-${hero}`, { hero, act: 'cheer', x: 0, y: -1.62, ...(hero === 'tug' ? { w: 2.86 } : { h: 3.1 }) }]));
const BACKDROPS = ['squad.bg-city', 'gang.bg-street', 'sky.bg-sky', 'strong.bg-hill', 'bg.home', 'bg.night', 'bg.kitchen', 'garage.bg-room', 'construction.bg-site', 'farm.bg-farm', 'winter.bg-snow', 'city.bg-city', 'studio.bg-studio', 'magic.bg-meadow', 'magic.bg-night'];
const PLACES = { ...Object.fromEntries(BACKDROPS.map((k) => [k, 1])), 'scratch.bg-space': 1.2, 'scratch.bg-sea': 1.2, 'scratch.bg-sky': 1.2, 'studio.paper': 1, 'studio.frame': 1.2 };

/** Every picture scenes.ts makes, and how many dots per stage px (left out = the usual). */
export const SCENES: Record<string, number | undefined> = { ...Object.fromEntries(Object.keys(TILES).map((k) => [k, undefined])), ...PLACES, ...Object.fromEntries(Object.keys(FIGURES).map((k) => [k, 1.3])), ...Object.fromEntries(Object.keys(ICONS).map((k) => [k, 1])) };
