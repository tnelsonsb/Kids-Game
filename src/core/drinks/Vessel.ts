import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { layerFor, type Liquid } from '../three/mode';
import type { VesselShape } from './types';

/**
 * A SEE-THROUGH CONTAINER (blender jar, glass): its back, the drink inside (drawn
 * here, any color, any level, with a wobbly top while blending), anything floating
 * in it (fruit, a straw), then its glass front with the shine on top.
 */
export class Vessel {
  readonly container: Phaser.GameObjects.Container;
  /** Things inside the drink (fruit, straw): drawn behind the glass front. */
  readonly inside: Phaser.GameObjects.Container;
  /** Things on top (cream, cherry, umbrella): drawn in front of everything. */
  readonly onTop: Phaser.GameObjects.Container;
  level = 0;
  color = 0xffffff;
  /** 0 = still; higher = the top of the drink waves (blending, pouring). */
  wave = 0;
  private liquid?: Phaser.GameObjects.Graphics;
  /** The drink as a real 3D thing (when playing in 3D). */
  private solid?: Liquid;
  private t = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly shape: VesselShape,
  ) {
    const back = addArt(scene, 0, 0, shape.back);
    this.solid = layerFor(scene)?.makeLiquid(scene, shape.bottom - 2, shape.bottomHalf - 4);
    if (!this.solid) this.liquid = scene.add.graphics();
    this.inside = scene.add.container(0, 0);
    const front = addArt(scene, 0, 0, shape.front);
    this.onTop = scene.add.container(0, 0);
    this.container = scene.add.container(x, y, [back, this.solid?.container ?? this.liquid!, this.inside, front, this.onTop]);
    setBaseScale(this.container, 1);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
    this.draw();
  }

  get x(): number {
    return this.container.x;
  }
  get y(): number {
    return this.container.y;
  }

  /** Height of the drink's surface (vessel-local y) at a given level. */
  surfaceY(level = this.level): number {
    const s = this.shape;
    return Phaser.Math.Linear(s.bottom, s.top, level);
  }

  /** Half-width of the inside at a vessel-local height. */
  halfWidthAt(y: number): number {
    const s = this.shape;
    const t = (y - s.top) / (s.bottom - s.top);
    return Phaser.Math.Linear(s.topHalf, s.bottomHalf, Phaser.Math.Clamp(t, 0, 1));
  }

  private update(_time: number, delta: number): void {
    if (!this.container.active) return;
    this.t += delta / 1000;
    if (this.wave > 0 || this.level > 0) this.draw();
  }

  private draw(): void {
    if (this.solid) {
      const y = this.surfaceY();
      this.solid.container.setVisible(this.level > 0.005);
      this.solid.set(y, this.halfWidthAt(y) - 4, this.color, this.wave, this.t);
      return;
    }
    const g = this.liquid!.clear();
    if (this.level <= 0.005) return;
    const s = this.shape;
    const top = this.surfaceY();
    const pts: Phaser.Types.Math.Vector2Like[] = [];
    const hw = this.halfWidthAt(top) - 4;
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const x = -hw + (2 * hw * i) / steps;
      const y = top + Math.sin(this.t * 9 + i * 0.9) * this.wave * 10 + Math.sin(this.t * 2 + i * 0.5) * 2;
      pts.push({ x, y });
    }
    pts.push({ x: s.bottomHalf - 4, y: s.bottom - 2 }, { x: -s.bottomHalf + 4, y: s.bottom - 2 });
    g.fillStyle(this.color, 1).fillPoints(pts as Phaser.Math.Vector2[], true);
    // A lighter band just under the surface makes it look like a drink.
    g.fillStyle(0xffffff, 0.22).fillRect(-hw + 6, top + 6, hw * 2 - 12, 10);
  }
}

/** Mixes colors (0xRRGGBB) by weight. */
export function mixColors(colors: Array<{ color: number; weight: number }>): number {
  let r = 0;
  let g = 0;
  let b = 0;
  let w = 0;
  for (const c of colors) {
    r += ((c.color >> 16) & 255) * c.weight;
    g += ((c.color >> 8) & 255) * c.weight;
    b += (c.color & 255) * c.weight;
    w += c.weight;
  }
  if (!w) return 0xffffff;
  return (Math.round(r / w) << 16) | (Math.round(g / w) << 8) | Math.round(b / w);
}

/** Blends from color a to color b (0 = a, 1 = b). */
export function lerpColor(a: number, b: number, t: number): number {
  return mixColors([
    { color: a, weight: 1 - t },
    { color: b, weight: t },
  ]);
}

/**
 * Mixes fruit colors like PAINT for a 3-year-old: blue + yellow = green, red + blue =
 * purple, red + yellow = orange, and it stays bright (never a muddy grey). It averages
 * the colors on a painter's red-yellow-blue color wheel, then picks a cheerful
 * saturation and a soft lightness.
 */
export function mixFruitColors(colors: number[]): number {
  if (!colors.length) return 0xffffff;
  let x = 0;
  let y = 0;
  let sat = 0;
  for (const c of colors) {
    const hsv = Phaser.Display.Color.RGBToHSV(...rgb(c));
    const a = (toPainter(hsv.h * 360) / 360) * Math.PI * 2;
    x += Math.cos(a);
    y += Math.sin(a);
    sat += hsv.s;
  }
  let deg = (Math.atan2(y, x) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  // If the colors cancel out completely, keep the first fruit's color.
  if (Math.hypot(x, y) < 0.15 * colors.length) deg = toPainter(Phaser.Display.Color.RGBToHSV(...rgb(colors[0])).h * 360);
  const s = Math.max(0.55, Math.min(0.85, sat / colors.length));
  const out = Phaser.Display.Color.HSVToRGB(fromPainter(deg) / 360, s, 0.92) as Phaser.Types.Display.ColorObject;
  return (out.r << 16) | (out.g << 8) | out.b;
}

// Screen colors (red-green-blue wheel) <-> painter's colors (red-yellow-blue wheel).
const WHEEL: Array<[number, number]> = [
  [0, 0],
  [60, 120],
  [120, 180],
  [240, 240],
  [360, 360],
];
function along(h: number, from: 0 | 1): number {
  const to = from ? 0 : 1;
  for (let i = 1; i < WHEEL.length; i++) {
    const a = WHEEL[i - 1];
    const b = WHEEL[i];
    if (h <= b[from]) return a[to] + ((h - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
  }
  return h;
}
const toPainter = (h: number) => along(h, 0);
const fromPainter = (h: number) => along(h, 1);

function rgb(c: number): [number, number, number] {
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
}
