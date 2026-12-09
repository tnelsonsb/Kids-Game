import Phaser from 'phaser';
import { RENDER_SCALE } from '../layout';

/** The brush tip pictures, drawn in code once (white, so any color can tint them). */
const BRUSH = 'studio.brush';
const SOFT = 'studio.brush-soft';
const ROUND = 'studio.brush-round';
/** Their size in pixels (a dot is scaled to the size it needs). */
const TIP = 64;

/** Draws the brush tips: a crayon dot with a slightly grainy edge, a soft round dot, and a plain round one. */
export function makeBrushTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists(BRUSH)) {
    const t = scene.textures.createCanvas(BRUSH, TIP, TIP)!;
    const c = t.getContext();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(TIP / 2, TIP / 2, TIP / 2 - 2, 0, Math.PI * 2);
    c.fill();
    // Crayon grain: little specks taken out of the dot.
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (TIP / 2 - 4);
      c.globalAlpha = 0.15 + Math.random() * 0.25;
      c.beginPath();
      c.arc(TIP / 2 + Math.cos(a) * r, TIP / 2 + Math.sin(a) * r, 1 + Math.random() * 2, 0, Math.PI * 2);
      c.fill();
    }
    t.refresh();
  }
  if (!scene.textures.exists(ROUND)) {
    const t = scene.textures.createCanvas(ROUND, TIP, TIP)!;
    const c = t.getContext();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(TIP / 2, TIP / 2, TIP / 2 - 1, 0, Math.PI * 2);
    c.fill();
    t.refresh();
  }
  if (!scene.textures.exists(SOFT)) {
    const t = scene.textures.createCanvas(SOFT, TIP, TIP)!;
    const c = t.getContext();
    const g = c.createRadialGradient(TIP / 2, TIP / 2, 0, TIP / 2, TIP / 2, TIP / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.75, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, TIP, TIP);
    t.refresh();
  }
}

/**
 * A DRAWING SURFACE: a picture the game paints into (strokes stay, nothing is redrawn every
 * frame, which keeps the iPad 8 fast). It covers a rectangle of the stage; positions are
 * stage coordinates. The picture is made at the screen's sharpness (`res`), or less for
 * big surfaces whose lines are soft anyway.
 */
export class Canvas {
  readonly image: Phaser.GameObjects.RenderTexture;
  readonly left: number;
  readonly top: number;
  private dirty = false;

  constructor(
    private scene: Phaser.Scene,
    readonly x: number,
    readonly y: number,
    readonly width: number,
    readonly height: number,
    private res = RENDER_SCALE,
  ) {
    makeBrushTextures(scene);
    this.left = x - width / 2;
    this.top = y - height / 2;
    this.image = scene.add.renderTexture(x, y, Math.round(width * res), Math.round(height * res)).setScale(1 / res);
    // The drawing is copied in once per frame, after all of that frame's dots are in.
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.flush, this);
    this.image.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.flush, this));
  }

  setDepth(d: number): this {
    this.image.setDepth(d);
    return this;
  }

  /** Is this stage point on the surface (with some extra room around it)? */
  contains(x: number, y: number, margin = 0): boolean {
    return x >= this.left - margin && x <= this.left + this.width + margin && y >= this.top - margin && y <= this.top + this.height + margin;
  }

  /** Keeps a point on the surface. */
  clamp(p: { x: number; y: number }): { x: number; y: number } {
    return {
      x: Phaser.Math.Clamp(p.x, this.left, this.left + this.width),
      y: Phaser.Math.Clamp(p.y, this.top, this.top + this.height),
    };
  }

  /** A round dot of paint (radius in stage px): crayon (grainy), soft (blurry edge) or round (plain). */
  dot(x: number, y: number, radius: number, color: number, alpha = 1, tip: 'crayon' | 'soft' | 'round' = 'crayon'): void {
    const r = this.res;
    this.image.stamp(tip === 'soft' ? SOFT : tip === 'round' ? ROUND : BRUSH, undefined, (x - this.left) * r, (y - this.top) * r, {
      scale: (radius * 2 * r) / TIP,
      tint: color,
      alpha,
    });
    this.dirty = true;
  }

  /** Any picture stamped on: its middle, how big (stage px, its longer side), angle and tint. */
  stamp(key: string, x: number, y: number, size: number, angle = 0, tint = 0xffffff): void {
    const r = this.res;
    const f = this.scene.textures.getFrame(key);
    const scale = (size * r) / Math.max(f.width, f.height);
    this.image.stamp(key, undefined, (x - this.left) * r, (y - this.top) * r, { scale, angle, tint });
    this.dirty = true;
  }

  /** Rubs out a round spot (scratch pictures). */
  erase(x: number, y: number, radius: number): void {
    const r = this.res;
    this.image.stamp(SOFT, undefined, (x - this.left) * r, (y - this.top) * r, {
      scale: (radius * 2 * r) / TIP,
      blendMode: Phaser.BlendModes.ERASE,
    });
    this.dirty = true;
  }

  /** Calls `dot` along the line from a to b, close enough together to look like one line. */
  static along(a: { x: number; y: number }, b: { x: number; y: number }, spacing: number, fn: (x: number, y: number, t: number) => void): void {
    const d = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
    const n = Math.max(1, Math.ceil(d / spacing));
    for (let i = 1; i <= n; i++) fn(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, i / n);
  }

  fill(color: number, alpha = 1): void {
    this.image.fill(color, alpha);
    this.dirty = true;
  }

  clear(): void {
    this.image.clear();
    this.dirty = true;
  }

  private flush(): void {
    if (!this.dirty || !this.image.active) return;
    this.dirty = false;
    this.image.render();
  }

  destroy(): void {
    this.image.destroy();
  }
}
