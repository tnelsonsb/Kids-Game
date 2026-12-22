import * as T from 'three';
import { lightUp, setTone, studioLight } from '../../src/core/three/light';

/**
 * FROM A FLAT DRAWING TO A CLAY ONE (stickers, step icons, buttons, the pointing hand).
 * Reads the flat drawing (art/flat/<group>/<name>.svg) shape by shape, leaves out its dark
 * outlines, and puffs every shape up like a piece of clay lying on the one below. That gives
 * a "height" for every dot of the picture; then the game's own 3D light shines on it.
 */

/** The dark outline color of the flat drawings. */
const DARK = '#4a2c1d';
/** Worked out this much bigger than the finished picture, then shrunk (smooth edges). */
const BIGGER = 2;

interface Layer {
  /** Paints the shape's area (in white) or its colors. */
  area(c: CanvasRenderingContext2D): void;
  colors(c: CanvasRenderingContext2D): void;
  alpha: number;
  /** flat = only color; groove = a line pressed in; disc = a flat plate with rounded edges; puff = clay. */
  kind: 'flat' | 'disc' | 'sunk' | 'puff' | 'tiny' | 'groove' | 'bite';
}

type Paint = string | CanvasGradient;

export class ReliefMaker {
  private renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
  private plate = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, transparent: true }));

  constructor() {
    this.renderer = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true });
    setTone(this.renderer);
    this.renderer.setClearColor(0, 0);
    const sun = lightUp(this.scene, 16);
    sun.castShadow = false;
    sun.position.set(-3.2, 5.2, 6);
    this.scene.environment = studioLight(this.renderer);
    this.scene.add(this.plate);
    this.camera.position.z = 5;
  }

  /** The finished picture, `scale` times as big as the drawing. */
  make(svgText: string, scale: number): HTMLCanvasElement {
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;left:-9999px;top:0';
    holder.innerHTML = svgText;
    document.body.append(holder);
    const svg = holder.querySelector('svg')!;
    const [w, h] = [Number(svg.getAttribute('width')), Number(svg.getAttribute('height'))];
    const layers = readLayers(svg);
    const k = scale * BIGGER;
    const [W, H] = [Math.round(w * k), Math.round(h * k)];
    const n = W * H;

    const paper = (fill: (c: CanvasRenderingContext2D) => void) => {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const c = cv.getContext('2d', { willReadFrequently: true })!;
      c.scale(k, k);
      fill(c);
      return c.getImageData(0, 0, W, H).data;
    };

    const color = new Float32Array(n * 3);
    const cover = new Float32Array(n);
    const height = new Float32Array(n); // in stage px
    for (const l of layers) {
      const area = paper((c) => l.area(c));
      const paint = paper((c) => l.colors(c));
      const mask = new Float32Array(n);
      for (let i = 0; i < n; i++) mask[i] = area[i * 4 + 3] / 255;
      if (l.kind !== 'flat') this.raise(height, mask, cover, W, H, k, l.kind);
      for (let i = 0; i < n; i++) {
        const a = mask[i] * l.alpha;
        if (a <= 0) continue;
        const pa = Math.max(1, paint[i * 4 + 3]);
        const out = a + cover[i] * (1 - a);
        for (let j = 0; j < 3; j++) color[i * 3 + j] = (paint[i * 4 + j] / 255 * Math.min(1, pa / 255 + 1) * a + color[i * 3 + j] * cover[i] * (1 - a)) / out;
        cover[i] = out;
      }
    }
    holder.remove();
    const pic = this.light(color, cover, height, W, H, k);

    // A soft shadow under the whole thing, then shrink.
    const out = document.createElement('canvas');
    out.width = Math.round(w * scale);
    out.height = Math.round(h * scale);
    const c = out.getContext('2d')!;
    c.imageSmoothingQuality = 'high';
    c.shadowColor = 'rgba(52,28,30,0.38)';
    c.shadowBlur = 5 * scale;
    c.shadowOffsetX = 1.2 * scale;
    c.shadowOffsetY = 2.6 * scale;
    c.drawImage(pic, 0, 0, out.width, out.height);
    return out;
  }

  /** Lays one more piece of clay on what is there. */
  private raise(height: Float32Array, mask: Float32Array, cover: Float32Array, W: number, H: number, k: number, kind: Layer['kind']): void {
    const n = W * H;
    if (kind === 'bite') {
      for (let i = 0; i < n; i++) height[i] += (2.4 - height[i]) * mask[i]; // (as deep as the pressed-in circle)
      return;
    }
    const d = distance(mask, W, H);
    let r = 0;
    for (let i = 0; i < n; i++) if (d[i] > r) r = d[i];
    r /= k;
    // It bends softly over what lies under it.
    const under = new Float32Array(n);
    const weight = new Float32Array(n);
    for (let i = 0; i < n; i++) { const m = mask[i] * (0.02 + cover[i]); under[i] = height[i] * m; weight[i] = m; }
    const soft = Math.max(2, Math.min(9, r * 0.5)) * k;
    blur(under, W, H, soft);
    blur(weight, W, H, soft);
    const round = kind === 'disc' ? 6 : kind === 'sunk' ? 5 : Math.min(r, 21);
    const high = kind === 'disc' ? 6 : kind === 'sunk' ? -3.6 : kind === 'groove' ? -3 : kind === 'tiny' ? Math.min(r * 0.45, 2.2) : round * 0.62;
    const step = kind === 'puff' ? Math.min(1.6, r * 0.25) : 0;
    for (let i = 0; i < n; i++) {
      if (mask[i] <= 0) continue;
      const t = Math.min(1, d[i] / k / round);
      const base = kind === 'disc' || kind === 'sunk' || kind === 'groove' ? height[i] : under[i] / Math.max(1e-5, weight[i]);
      const rise = kind === 'sunk' ? high * smooth(t) : step * Math.min(1, d[i] / k / 1.2) + high * Math.sqrt(1 - (1 - t) ** 2);
      height[i] += (base + rise - height[i]) * mask[i];
    }
  }

  /** The sun, the sky and the shadows on it. */
  private light(color: Float32Array, cover: Float32Array, height: Float32Array, W: number, H: number, k: number): HTMLCanvasElement {
    const n = W * H;
    const h = height.map((v) => v * k);
    blur(h, W, H, 0.75 * k);
    const wide = h.slice();
    blur(wide, W, H, 5 * k);
    const map = new Uint8ClampedArray(n * 4);
    const normal = new Float32Array(n * 4);
    // Shadows: walk from each dot toward the sun (top left) and see if something higher is in the way.
    const [sx, sy, up] = [-0.55, -0.83, 0.8];
    const far = Math.round(20 * k);
    const shadow = new Float32Array(n);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (cover[i] <= 0.02) continue;
      let s = 0;
      for (let q = 2; q < far; q += 2) {
        const [px, py] = [Math.round(x + sx * q), Math.round(y + sy * q)];
        if (px < 0 || py < 0 || px >= W) break;
        const over = h[py * W + px] - h[i] - q * up;
        if (over > s) s = over;
      }
      shadow[i] = Math.min(1, s / (1.6 * k));
    }
    blur(shadow, W, H, 1.1 * k);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const at = (a: number, b: number) => { const j = Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a)); return cover[j] > 0.02 ? h[j] : Math.min(h[j], h[i]); };
      const nx = -(at(x + 1, y) - at(x - 1, y)) / 2;
      const ny = (at(x, y + 1) - at(x, y - 1)) / 2;
      const len = Math.hypot(nx, ny, 1);
      normal[i * 4] = (nx / len) * 0.5 + 0.5;
      normal[i * 4 + 1] = (ny / len) * 0.5 + 0.5;
      normal[i * 4 + 2] = (1 / len) * 0.5 + 0.5;
      normal[i * 4 + 3] = 1;
      const nook = Math.max(0, Math.min(1, (wide[i] - h[i]) / (5 * k)));
      const dark = (1 - 0.42 * shadow[i]) * (1 - 0.4 * nook);
      // (Shadows lean a little warm, like in the game.)
      for (let j = 0; j < 3; j++) map[i * 4 + j] = color[i * 3 + j] * 255 * dark ** (1 + j * 0.12);
      map[i * 4 + 3] = cover[i] * 255;
    }
    const m = this.plate.material;
    m.map?.dispose();
    m.normalMap?.dispose();
    const tex = new T.DataTexture(new Uint8Array(map.buffer), W, H);
    tex.colorSpace = T.SRGBColorSpace;
    const nor = new T.DataTexture(normal, W, H, T.RGBAFormat, T.FloatType);
    for (const t of [tex, nor]) { t.flipY = true; t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; }
    m.map = tex;
    m.normalMap = nor;
    // (Sunlight is warm: a little blue from inside keeps white things white.)
    m.emissiveMap = tex;
    m.emissive.set('#7fb2ff');
    m.emissiveIntensity = 0.13;
    m.needsUpdate = true;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }
}

// --- reading the drawing -------------------------------------------------------------------------------

function readLayers(svg: SVGSVGElement): Layer[] {
  const list = [...svg.querySelectorAll<SVGGeometryElement>('path,circle,ellipse,rect,line')].filter((e) => !e.closest('defs'));
  const look = (e: Element, name: string): string | undefined => {
    for (let n: Element | null = e; n && n !== svg.parentElement; n = n.parentElement) { const v = n.getAttribute(name); if (v) return v; }
    return undefined;
  };
  const own = (e: Element) => { let a = 1; for (let n: Element | null = e; n && n !== svg; n = n.parentElement) a *= Number(n.getAttribute('opacity') ?? 1); return a; };
  const whole = Number(svg.getAttribute('width')) * Number(svg.getAttribute('height'));
  const out: Layer[] = [];
  let plates = 0;
  let plateColor = '';
  list.forEach((e, at) => {
    const fill = look(e, 'fill') ?? '#000000';
    const stroke = look(e, 'stroke') ?? 'none';
    const width = stroke === 'none' ? 0 : Number(look(e, 'stroke-width') ?? 1);
    const alpha = own(e) * Number(look(e, 'fill-opacity') ?? 1);
    const box = e.getBBox();
    const color = (v: string) => v.toLowerCase();
    const isWhite = /^#f{3}(f{3})?$/i.test(fill === 'none' ? stroke : fill);
    // Painted shine and painted shadows: the light makes those now.
    const groove = fill === 'none' && alpha < 0.95 && color(stroke) === DARK;
    if (alpha < 0.95 && !groove && (isWhite || color(fill === 'none' ? stroke : fill) === DARK)) return;
    // A dark line with the same line, thinner and in color, right on top of it (a stem): its outline.
    const next = list[at + 1];
    if (color(stroke) === DARK && next && e.getAttribute('d') && next.getAttribute('d') === e.getAttribute('d') && color(look(next, 'stroke') ?? DARK) !== DARK) return;
    // A dark line around a shape that is drawn on its own (under it or over it) is that shape's outline.
    const same = (a: Element) => a !== e && ['d', 'cx', 'cy', 'r', 'x', 'y'].every((n) => a.getAttribute(n) === e.getAttribute(n)) && a.getAttribute('transform') === e.getAttribute('transform');
    if (fill === 'none' && color(stroke) === DARK && list.some((a, i) => same(a) && (i > at || (a.getAttribute('fill') ?? 'none') !== 'none'))) return;

    const path = new Path2D();
    const d = e.tagName === 'path' ? e.getAttribute('d')! : '';
    const num = (n: string) => Number(e.getAttribute(n) ?? 0);
    if (d) path.addPath(new Path2D(d));
    else if (e.tagName === 'circle') path.arc(num('cx'), num('cy'), num('r'), 0, 7);
    else if (e.tagName === 'ellipse') path.ellipse(num('cx'), num('cy'), num('rx'), num('ry'), 0, 0, 7);
    else if (e.tagName === 'rect') path.roundRect(num('x'), num('y'), num('width'), num('height'), Math.min(num('rx') || num('ry'), num('width') / 2, num('height') / 2));
    else { path.moveTo(num('x1'), num('y1')); path.lineTo(num('x2'), num('y2')); }
    const m = e.getCTM()!;
    const base = svg.getCTM()!;
    const rel = base.inverse().multiply(m);
    const dash = look(e, 'stroke-dasharray')?.split(/[ ,]+/).map(Number) ?? [];
    const filled = fill !== 'none';
    const rule = (look(e, 'fill-rule') as CanvasFillRule | undefined) ?? 'nonzero';
    const outline = filled && width > 0 && color(stroke) === DARK;
    const draw = (c: CanvasRenderingContext2D, body: Paint, line: Paint) => {
      c.save();
      c.transform(rel.a, rel.b, rel.c, rel.d, rel.e, rel.f);
      c.fillStyle = body;
      c.strokeStyle = line;
      c.lineWidth = width;
      c.lineCap = (look(e, 'stroke-linecap') as CanvasLineCap) ?? 'butt';
      c.lineJoin = (look(e, 'stroke-linejoin') as CanvasLineJoin) ?? 'miter';
      c.setLineDash(dash);
      if (filled) c.fill(path, rule);
      if (width) c.stroke(path);
      c.restore();
    };
    const paintOf = (c: CanvasRenderingContext2D, v: string): Paint => (v.startsWith('url') ? gradient(c, svg.querySelector(v.slice(4, -1).replace(/["']/g, ''))!, box) : v);
    // The round plate a sticker or icon lies on, and the colored circle pressed into it.
    const size = box.width * box.height * Math.abs(rel.a * rel.d - rel.b * rel.c);
    const round = e.tagName === 'circle' && size > whole * 0.55;
    const plate = size > whole * 0.55 && plates < 2 && (round || e.tagName === 'rect');
    if (plate) plates++;
    if (plate) plateColor = color(fill);
    // Something in the plate's own color only takes a bite out of what is there (the moon's dark side).
    const bite = !plate && plates > 0 && filled && color(fill) === plateColor && plateColor !== '#fff';
    const kind: Layer['kind'] = groove ? 'groove' : bite ? 'bite' : plate ? (plates === 1 ? 'disc' : 'sunk') : alpha < 0.95 ? 'flat' : Math.min(box.width, box.height) + width < 15 && filled ? 'tiny' : 'puff';
    out.push({
      kind,
      alpha: groove ? alpha * 0.3 : alpha,
      area: (c) => draw(c, '#fff', '#fff'),
      // (No outline: that part gets the color of the shape itself.)
      colors: (c) => { const body = filled ? paintOf(c, fill) : '#000'; draw(c, body, outline ? body : width ? paintOf(c, stroke) : '#000'); },
    });
  });
  return out;
}

function gradient(c: CanvasRenderingContext2D, g: Element, box: DOMRect): CanvasGradient {
  const v = (n: string, or: number) => Number(g.getAttribute(n) ?? or);
  const X = (t: number) => box.x + t * box.width;
  const Y = (t: number) => box.y + t * box.height;
  const out = g.tagName === 'linearGradient'
    ? c.createLinearGradient(X(v('x1', 0)), Y(v('y1', 0)), X(v('x2', 1)), Y(v('y2', 0)))
    : c.createRadialGradient(X(v('cx', 0.5)), Y(v('cy', 0.5)), 0, X(v('cx', 0.5)), Y(v('cy', 0.5)), v('r', 0.5) * Math.max(box.width, box.height));
  for (const s of g.querySelectorAll('stop')) out.addColorStop(Number(s.getAttribute('offset')), s.getAttribute('stop-color')!);
  return out;
}

// --- sums ----------------------------------------------------------------------------------------------

const smooth = (t: number) => t * t * (3 - 2 * t);

/** How far each dot inside the shape is from its edge (px). */
function distance(mask: Float32Array, W: number, H: number): Float32Array {
  const INF = 1e12;
  const f = new Float64Array(W * H);
  for (let i = 0; i < f.length; i++) f[i] = mask[i] > 0.5 ? INF : 0;
  const size = Math.max(W, H);
  const [g, d, v, z] = [new Float64Array(size), new Float64Array(size), new Int32Array(size), new Float64Array(size + 1)];
  const line = (n: number) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = (g[q] + q * q - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (g[q] + q * q - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      v[++k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) g[y] = f[y * W + x]; line(H); for (let y = 0; y < H; y++) f[y * W + x] = d[y]; }
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) g[x] = f[y * W + x]; line(W); for (let x = 0; x < W; x++) out[y * W + x] = Math.min(1e5, Math.max(0, Math.sqrt(d[x]) - 0.5)); }
  return out;
}

/** Softens (three box blurs = almost exactly a round soft brush). `r` in px. */
function blur(a: Float32Array, W: number, H: number, r: number): void {
  const R = Math.max(1, Math.round(r * 0.62));
  const line = new Float32Array(Math.max(W, H));
  const pass = (start: number, step: number, n: number) => {
    for (let i = 0; i < n; i++) line[i] = a[start + i * step];
    let sum = line[0] * (R + 1);
    for (let i = 1; i <= R; i++) sum += line[Math.min(n - 1, i)];
    for (let i = 0; i < n; i++) {
      a[start + i * step] = sum / (2 * R + 1);
      sum += line[Math.min(n - 1, i + R + 1)] - line[Math.max(0, i - R)];
    }
  };
  for (let t = 0; t < 3; t++) {
    for (let y = 0; y < H; y++) pass(y * W, 1, W);
    for (let x = 0; x < W; x++) pass(x, W, H);
  }
}
