import Phaser from 'phaser';
import * as T from 'three';
import type { Trail, TrailLook } from './mode';
import { type Model3D, setModel } from './Model3D';

/** The most cross-sections one trail can have (a very, very long line), and points across each. */
const MOST = 3200;
const ACROSS = 9;
/** A new cross-section every this far (part of the trail's radius; 7 stage px at least). */
const STEP = 0.3;
/** Rounded ends: how far along the last half circle each extra cross-section is. */
const ENDS = [0.3, 0.65, 0.92, 1].map((s) => ({ out: s, wide: Math.sqrt(1 - s * s) }));

/**
 * What trails are made of. (One material per look, made once and drawn once while loading,
 * so nothing has to be prepared when the child starts to draw.)
 */
const LOOKS: Record<TrailLook, T.Material> = {
  // The sledding hill: a long roll of snow. The blue shine keeps it white in the warm light.
  snow: new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, emissive: '#8fbcff', emissiveIntensity: 0.2, transparent: true }),
  // The wire the Christmas lights hang on.
  wire: new T.MeshStandardMaterial({ color: '#2b5a34', roughness: 0.6, transparent: true }),
  // The zip line Zip rides on.
  rope: new T.MeshStandardMaterial({ color: '#ff8238', roughness: 0.5, emissive: '#ff8238', emissiveIntensity: 0.15, transparent: true }),
  // Milk, batter, smoothie: takes the drink's color.
  pour: new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.22, transparent: true }),
  // The groove a snowball leaves: its shading is painted on (see groove()).
  track: new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }),
};
const GROOVE = { floor: new T.Color('#bcd1ec'), shade: new T.Color('#92afd6'), shine: new T.Color('#ffffff') };

/**
 * A TRAIL in 3D: a line that grows as the finger draws. Either a round roll (the snowy
 * hill, the wire of the lights) or a groove pressed into the snow. It's one long ribbon;
 * only the newest bit is sent to the graphics chip, so long lines stay fast.
 */
export class Trail3D implements Trail {
  readonly container: Phaser.GameObjects.Container;
  private mesh: T.Mesh<T.BufferGeometry, T.Material>;
  private place: T.BufferAttribute;
  private extra: T.BufferAttribute;
  private rows = 0;
  private links: number[] = [];
  private index: T.BufferAttribute;
  private last?: { x: number; y: number; r: number; dx: number; dy: number };

  constructor(
    scene: Phaser.Scene,
    private look: TrailLook,
    /** Row limit (the rehearsal needs only a few). */
    private most = look === 'pour' ? 120 : MOST,
    color?: number,
  ) {
    const paint = LOOKS[look];
    if (color !== undefined && paint instanceof T.MeshStandardMaterial) {
      paint.color.setHex(color);
      paint.emissive.setHex(color);
    }
    const n = (most + ENDS.length) * ACROSS;
    const g = new T.BufferGeometry();
    this.place = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage);
    this.extra = new T.BufferAttribute(new Float32Array(n * (look === 'track' ? 4 : 3)), look === 'track' ? 4 : 3).setUsage(T.DynamicDrawUsage);
    this.index = new T.BufferAttribute(new Uint16Array((most + ENDS.length) * (ACROSS - 1) * 6), 1).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position', this.place);
    g.setAttribute(look === 'track' ? 'color' : 'normal', this.extra);
    g.setIndex(this.index);
    g.setDrawRange(0, 0);
    this.mesh = new T.Mesh(g, LOOKS[look]);
    this.mesh.frustumCulled = false;
    const root = new T.Group();
    root.add(this.mesh);
    const model: Model3D = {
      root,
      front: look === 'snow' ? 0.36 : 0.03,
      back: 0,
      shadows: false,
      facing: true,
      placed: (alpha, order) => {
        this.mesh.material.opacity = alpha;
        this.mesh.renderOrder = order;
      },
      dispose: () => g.dispose(),
    };
    this.container = scene.add.container(0, 0);
    setModel(this.container, model);
    this.container.once(Phaser.GameObjects.Events.DESTROY, () => {
      root.removeFromParent();
      g.dispose();
    });
  }

  draw(x: number, y: number, radius: number): void {
    const l = this.last;
    if (!l) {
      this.last = { x, y, r: radius, dx: 0, dy: 0 };
      this.dot(x, y, radius);
      return;
    }
    const long = Math.hypot(x - l.x, y - l.y);
    const step = Math.max(7, radius * STEP);
    if (long < step * 0.6) return;
    const [ux, uy] = [(x - l.x) / long, (y - l.y) / long];
    const began = l.dx || l.dy;
    // A sharp turn: end here and begin again from the same spot (two round ends make a neat corner).
    if (!began || l.dx * ux + l.dy * uy < 0.2) {
      if (!began) {
        this.rows -= this.dotRows;
        this.links.length -= this.dotLinks;
      }
      this.dotRows = 0;
      [l.dx, l.dy] = [ux, uy];
      this.cap(l.x, l.y, l.r, ux, uy, -1);
    }
    const n = Math.ceil(long / step);
    const from = { ...l };
    for (let i = 1; i <= n; i++) {
      // (The direction follows the finger softly, so a shaky line is still a smooth roll.)
      const [mx, my] = [l.dx * 0.65 + ux * 0.35, l.dy * 0.65 + uy * 0.35];
      const k = Math.hypot(mx, my) || 1;
      [l.dx, l.dy] = [mx / k, my / k];
      const t = i / n;
      this.row(from.x + (x - from.x) * t, from.y + (y - from.y) * t, from.r + (radius - from.r) * t, l.dx, l.dy, true);
    }
    [l.x, l.y, l.r] = [x, y, radius];
    // The round end, after the last row: the next piece writes over it.
    const keep = this.rows;
    const kept = this.links.length;
    this.cap(x, y, radius, l.dx, l.dy, 1);
    this.send();
    this.rows = keep;
    this.links.length = kept;
  }

  /** How many rows the little round start (before there is a direction) used. */
  private dotRows = 0;
  private dotLinks = 0;
  private dot(x: number, y: number, r: number): void {
    const at = this.rows;
    const links = this.links.length;
    this.cap(x, y, r, 1, 0, -1);
    this.cap(x, y, r, 1, 0, 1);
    this.dotLinks = this.links.length - links;
    this.dotRows = this.rows - at;
    this.send();
  }

  /** A rounded end (`way` -1 = the beginning, 1 = the end). */
  private cap(x: number, y: number, r: number, dx: number, dy: number, way: 1 | -1): void {
    const list = way < 0 ? [...ENDS].reverse() : ENDS;
    list.forEach((e, i) => this.row(x + dx * way * e.out * r, y + dy * way * e.out * r, r * e.wide, dx, dy, way > 0 || i > 0, way * e.out));
    if (way < 0) this.row(x, y, r, dx, dy, true);
  }

  /** One cross-section: across the line, bulging toward us. `lean` = tipped toward the line's end. */
  private row(x: number, y: number, r: number, dx: number, dy: number, joined: boolean, lean = 0): void {
    if (this.rows >= this.most + ENDS.length - 1) return;
    const at = this.rows * ACROSS;
    const flat = Math.sqrt(Math.max(0, 1 - lean * lean));
    for (let j = 0; j < ACROSS; j++) {
      const v = at + j;
      if (this.look === 'track') this.groove(v, (j / (ACROSS - 1)) * 2 - 1, x, y, r, dx, dy);
      else {
        const a = ((j / (ACROSS - 1)) * 2 - 1) * 1.62;
        const [s, c] = [Math.sin(a), Math.cos(a)];
        // Stage px (y down) to units (y up); "across" is the line turned a quarter.
        this.place.setXYZ(v, (x - dy * s * r) / 100, -(y + dx * s * r) / 100, (c * r) / 100);
        this.extra.setXYZ(v, -dy * s * flat + dx * lean, -(dx * s * flat + dy * lean), c * flat);
      }
      if (joined && j) {
        const [p, q] = [at - ACROSS + j - 1, at + j - 1];
        this.links.push(p, p + 1, q, q, p + 1, q + 1);
      }
    }
    this.rows++;
  }

  /** The groove's colors: the side toward the sun lies in the shade, the far side catches the light. */
  private groove(v: number, s: number, x: number, y: number, r: number, dx: number, dy: number): void {
    this.place.setXYZ(v, (x - dy * s * r) / 100, -(y + dx * s * r) / 100, 0);
    const wall = Phaser.Math.Clamp((Math.abs(s) - 0.35) / 0.4, 0, 1);
    const sun = (dy * 0.5 + dx * 0.85) * Math.sign(s); // (more than 0 = the lower right side)
    const c = GROOVE.floor.clone().lerp(sun > 0 ? GROOVE.shine : GROOVE.shade, wall * Math.min(1, Math.abs(sun)) * 0.9);
    this.extra.setXYZW(v, c.r, c.g, c.b, Math.abs(s) > 0.95 ? 0 : Math.abs(s) > 0.7 ? 0.75 : 0.9);
  }

  private sentRows = 0;
  private sentLinks = 0;
  /** Hands the new bit to the graphics chip. */
  private send(): void {
    const links = Math.min(this.links.length, this.index.count);
    for (let i = this.sentLinks; i < links; i++) this.index.setX(i, this.links[i]);
    const from = this.sentRows * ACROSS;
    for (const a of [this.place, this.extra]) {
      a.addUpdateRange(from * a.itemSize, (this.rows * ACROSS - from) * a.itemSize);
      a.needsUpdate = true;
    }
    this.index.addUpdateRange(this.sentLinks, links - this.sentLinks);
    this.index.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, links);
    // (The round end is written over next time, so it is sent again.)
    this.sentRows = Math.max(0, this.rows - 2 * ENDS.length - 2);
    this.sentLinks = Math.max(0, links - (2 * ENDS.length + 2) * (ACROSS - 1) * 6);
  }

  lift(): void {
    if (!this.last) return;
    // The end that is showing now stays.
    const l = this.last;
    if (l.dx || l.dy) this.cap(l.x, l.y, l.r, l.dx, l.dy, 1);
    this.dotRows = 0;
    this.last = undefined;
  }

  clear(): void {
    this.rows = this.links.length = this.sentRows = this.sentLinks = this.dotRows = 0;
    this.last = undefined;
    this.mesh.geometry.setDrawRange(0, 0);
  }

  destroy(): void {
    this.container.destroy();
  }
}

/** A tiny bit of every kind of trail, to get the graphics chip ready while loading. */
export function rehearsalTrails(): T.Object3D {
  const root = new T.Group();
  for (const [look, m] of Object.entries(LOOKS)) {
    const g = new T.PlaneGeometry(0.1, 0.1);
    g.deleteAttribute('uv');
    if (look === 'track') {
      g.deleteAttribute('normal');
      g.setAttribute('color', new T.Float32BufferAttribute(new Array(16).fill(1), 4));
    }
    root.add(new T.Mesh(g, m));
  }
  return root;
}
