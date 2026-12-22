import Phaser from 'phaser';
import * as T from 'three';
import { Cards } from './cards';
import { AS_3D } from './Model3D';
import type { DrawTip, Drawing } from './mode';
import type { Photo } from './Props';

/**
 * How a brush leaves its color: `high` = how thick (stage px), `edge` = how much of the dot is
 * its rounded side (1 = round like a worm, small = a flat top), `grain` = waxy and rough.
 */
const TIPS: Record<DrawTip, { high: number; edge: number; grain: number }> = {
  crayon: { high: 6, edge: 0.75, grain: 1 },
  soft: { high: 11, edge: 1, grain: 0 },
  round: { high: 7, edge: 0.3, grain: 0 },
};
/** A surface filled all over (the cover of a scratch picture) is this thick. */
const COVER = 9;

const DOT_VERTEX = /* glsl */ `
attribute vec4 paint; // color and strength
attribute vec4 dot4; // where in the dot (-1 to 1), how thick, its rounded side
attribute float wax;
varying vec4 vPaint;
varying vec4 vDot;
varying float vWax;
varying vec2 vPlace;
void main() {
  vPaint = paint;
  vDot = dot4;
  vWax = wax;
  vPlace = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const DOT_COLOR = /* glsl */ `
varying vec4 vPaint;
varying vec4 vDot;
void main() {
  float d = length(vDot.xy);
  float e = fwidth(d) + 0.001;
  float a = vPaint.a * (1.0 - smoothstep(1.0 - 1.6 * e, 1.0, d));
  gl_FragColor = vec4(vPaint.rgb * a, a);
}`;
const DOT_HIGH = /* glsl */ `
varying vec4 vDot;
varying float vWax;
varying vec2 vPlace;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rnd(i), rnd(i + vec2(1.0, 0.0)), f.x), mix(rnd(i + vec2(0.0, 1.0)), rnd(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float d = min(1.0, length(vDot.xy));
  float t = 1.0 - clamp((1.0 - d) / vDot.w, 0.0, 1.0);
  float h = vDot.z * sqrt(1.0 - t * t);
  h *= 1.0 - vWax * (0.34 * noise(vPlace * 0.3) + 0.2 * noise(vPlace * 0.75));
  gl_FragColor = vec4(h, 0.0, 0.0, 1.0);
}`;
/** Taking away (rubbing out, or making it flat): 1 in the middle, soft at the edge. */
const DOT_AWAY = /* glsl */ `
varying vec4 vDot;
void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(0.78, 1.0, length(vDot.xy))); }`;

const SHOW_VERTEX = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}`;
/** The light on it: from the top left, with a shine, and a soft shadow on what lies lower. */
const SHOW_FRAGMENT = /* glsl */ `
uniform sampler2D color;
uniform sampler2D high;
uniform vec2 px; // one stage px
varying vec2 vAt;
float at(vec2 d) { return texture2D(high, vAt + d * px).r; }
void main() {
  vec4 c = texture2D(color, vAt);
  float h = at(vec2(0.0));
  vec2 slope = vec2(at(vec2(1.5, 0.0)) - at(vec2(-1.5, 0.0)), at(vec2(0.0, 1.5)) - at(vec2(0.0, -1.5))) / 3.0;
  vec3 n = normalize(vec3(-slope * 0.85, 1.0));
  vec3 sun = normalize(vec3(-0.5, 0.68, 0.95));
  float lit = dot(n, sun) - sun.z;
  float shine = pow(max(0.0, dot(n, normalize(sun + vec3(0.0, 0.0, 1.0)))), 40.0) * smoothstep(0.08, 0.35, length(slope));
  float over = max(at(vec2(-4.0, 5.5)), at(vec2(-7.5, 10.0)) - 2.5) - h;
  float shade = smoothstep(1.0, 8.0, over) * 0.3;
  vec3 seen = c.rgb * (1.0 + 0.62 * lit) * (1.0 - shade) + vec3(1.0, 0.97, 0.9) * shine * 0.34 * c.a;
  gl_FragColor = vec4(min(seen, vec3(c.a)), c.a + shade * (1.0 - c.a));
}`;

/** Dots drawn in one go. */
const DOTS = 700;
type Mode = 'dot' | 'erase' | 'flat' | 'stamp';

/**
 * THE ART STUDIO'S DRAWINGS IN 3D. Everything drawn goes into two pictures on the graphics chip:
 * its color, and how thick it lies there (wax, paint, the cover of a scratch picture). Once per
 * frame, only where something changed, light falls on that thickness. So crayon looks like wax
 * and paint like paint, and a full page costs no more than an empty one.
 */
export class DrawingMaker {
  private cards: Cards;
  private stampStage = new T.Scene();
  private dotStage = new T.Scene();
  private showStage = new T.Scene();
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  private spots = new T.BufferAttribute(new Float32Array(DOTS * 12), 3).setUsage(T.DynamicDrawUsage);
  private paints = new T.BufferAttribute(new Float32Array(DOTS * 16), 4).setUsage(T.DynamicDrawUsage);
  private dots = new T.BufferAttribute(new Float32Array(DOTS * 16), 4).setUsage(T.DynamicDrawUsage);
  private waxes = new T.BufferAttribute(new Float32Array(DOTS * 4), 1).setUsage(T.DynamicDrawUsage);
  private shape = new T.BufferGeometry();
  private mesh: T.Mesh;
  private looks: { color: T.ShaderMaterial; high: T.ShaderMaterial; away: T.ShaderMaterial };
  private show: T.ShaderMaterial;
  private blank = new T.DataTexture(new Uint8Array(4), 1, 1);
  private open = new Map<string, () => void>();
  private made = 0;
  private ready = false;

  constructor(
    private renderer: T.WebGLRenderer,
    private photos: Map<string, Photo>,
  ) {
    this.cards = new Cards(renderer, (key) => photos.get(key));
    this.stampStage.add(this.cards.group);
    this.blank.needsUpdate = true;
    const index = new Uint16Array(DOTS * 6);
    for (let i = 0; i < DOTS; i++) index.set([0, 2, 1, 1, 2, 3].map((k) => i * 4 + k), i * 6);
    this.shape.setIndex(new T.BufferAttribute(index, 1)).setAttribute('position', this.spots).setAttribute('paint', this.paints).setAttribute('dot4', this.dots).setAttribute('wax', this.waxes);
    const look = (fragmentShader: string, blend: Partial<T.ShaderMaterialParameters>) =>
      new T.ShaderMaterial({ vertexShader: DOT_VERTEX, fragmentShader, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, ...blend });
    this.looks = {
      color: look(DOT_COLOR, { blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }),
      // (The thickest dot counts: a line made of dots becomes one smooth roll.)
      high: look(DOT_HIGH, { blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor }),
      away: look(DOT_AWAY, { blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor }),
    };
    this.mesh = new T.Mesh(this.shape, this.looks.color);
    this.mesh.frustumCulled = false;
    this.dotStage.add(this.mesh);
    this.show = new T.ShaderMaterial({
      vertexShader: SHOW_VERTEX,
      fragmentShader: SHOW_FRAGMENT,
      uniforms: { color: { value: this.blank }, high: { value: this.blank }, px: { value: new T.Vector2() } },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: T.NoBlending,
    });
    const all = new T.Mesh(new T.PlaneGeometry(1, 1), this.show);
    all.frustumCulled = false;
    this.showStage.add(all);
  }

  make(scene: Phaser.Scene, x: number, y: number, width: number, height: number, res: number): Drawing {
    // (The first time: one dot of everything, so the child's first stroke never stutters.)
    if (!this.ready) {
      this.ready = true;
      this.rehearse(scene);
    }
    const id = `draw3d.${++this.made}`;
    const [W, H] = [Math.round(width * res), Math.round(height * res)];
    const [color, high, seen] = [target(W, H), target(W, H, true), target(W, H)];
    for (const t of [color, high, seen]) this.clear(t, 0, 0);
    this.photos.set(id, { texture: seen.texture, margin: 0, fill: true });
    const image = scene.add.image(x, y, 'fx.dot').setData(AS_3D, id).setDisplaySize(width, height);
    const picture = new Phaser.GameObjects.Image(scene, 0, 0, 'fx.dot');
    const m = new T.Matrix4();
    let mode: Mode = 'dot';
    let waiting = 0;
    // What changed since the light last fell on it (stage px from the top left).
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    const touched = (px: number, py: number, r: number) => {
      x0 = Math.min(x0, px - r);
      y0 = Math.min(y0, py - r);
      x1 = Math.max(x1, px + r);
      y1 = Math.max(y1, py + r);
    };
    const aim = () => {
      Object.assign(this.camera, { left: 0, right: width, top: 0, bottom: -height });
      this.camera.updateProjectionMatrix();
    };
    const flush = () => {
      if (!waiting) return;
      aim();
      if (mode === 'stamp') {
        this.cards.end();
        this.draw(this.stampStage, color);
      } else {
        this.shape.setDrawRange(0, waiting * 6);
        for (const a of [this.spots, this.paints, this.dots, this.waxes]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, waiting * 4 * a.itemSize);
          a.needsUpdate = true;
        }
        const pass = (look: T.ShaderMaterial, to: T.WebGLRenderTarget) => {
          this.mesh.material = look;
          this.draw(this.dotStage, to);
        };
        if (mode === 'dot') {
          pass(this.looks.color, color);
          pass(this.looks.high, high);
        } else {
          if (mode === 'erase') pass(this.looks.away, color);
          pass(this.looks.away, high);
        }
      }
      waiting = 0;
    };
    const begin = (next: Mode) => {
      if (mode !== next || waiting >= DOTS) flush();
      if (next === 'stamp' && !waiting) this.cards.begin();
      mode = next;
    };
    const rgb = new T.Color();
    const add = (next: Mode, px: number, py: number, r: number, tint = 0, alpha = 1, thick = 0, edge = 1, wax = 0) => {
      begin(next);
      rgb.setHex(tint, T.LinearSRGBColorSpace);
      for (let i = 0; i < 4; i++) {
        const [u, v] = [(i & 1) * 2 - 1, (i >> 1) * 2 - 1];
        const k = waiting * 4 + i;
        this.spots.setXYZ(k, px + u * r, -py + v * r, 0);
        this.paints.setXYZW(k, rgb.r, rgb.g, rgb.b, alpha);
        this.dots.setXYZW(k, u, v, thick, edge);
        this.waxes.setX(k, wax);
      }
      waiting++;
      touched(px, py, r);
    };
    const free = () => {
      for (const t of [color, high, seen]) t.dispose();
      this.photos.delete(id);
      this.open.delete(id);
    };
    this.open.set(id, free);
    image.once(Phaser.GameObjects.Events.DESTROY, () => {
      picture.destroy();
      this.open.get(id)?.();
    });
    const all = () => touched(width / 2, height / 2, Math.max(width, height));
    return {
      image,
      dot: (px, py, r, tint, alpha, tip) => {
        const t = TIPS[tip];
        add('dot', px, py, r, tint, alpha, Math.min(t.high, r * 0.6), t.edge, t.grain);
      },
      stamp: (key, px, py, size, angle, tint) => {
        // (What was drawn there is pressed flat, or it would show through as a bump.)
        if (!key.startsWith('fx.')) add('flat', px, py, size * 0.42);
        begin('stamp');
        picture.setTexture(key).setTint(tint);
        const s = size / Math.max(picture.width, picture.height);
        const a = T.MathUtils.degToRad(angle);
        const [c, d] = [Math.cos(a) * s, Math.sin(a) * s];
        m.set(c, -d, 0, px, -d, -c, 0, -py, 0, 0, 1, 0, 0, 0, 0, 1);
        this.cards.show(picture, m, 1, waiting++);
        touched(px, py, size);
      },
      erase: (px, py, r) => add('erase', px, py, r),
      fill: (tint, alpha) => {
        flush();
        this.clear(color, tint, alpha);
        this.clear(high, 0, 1, COVER);
        all();
      },
      clear: () => {
        flush();
        this.clear(color, 0, 0);
        this.clear(high, 0, 0);
        all();
      },
      commit: () => {
        flush();
        if (x1 < x0) return;
        // (The shadow and the slope reach a little further than the paint.)
        const pad = 14;
        const [l, t] = [Math.max(0, Math.floor((x0 - pad) * res)), Math.max(0, Math.floor((y0 - pad) * res))];
        const [r, b] = [Math.min(W, Math.ceil((x1 + pad) * res)), Math.min(H, Math.ceil((y1 + pad) * res))];
        [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
        if (r <= l || b <= t) return;
        const u = this.show.uniforms;
        u.color.value = color.texture;
        u.high.value = high.texture;
        u.px.value.set(1 / width, 1 / height);
        seen.scissor.set(l, H - b, r - l, b - t);
        seen.scissorTest = true;
        this.draw(this.showStage, seen);
      },
    };
  }

  /** Gets the graphics chip ready, behind the curtain of the scene opening. */
  private rehearse(scene: Phaser.Scene): void {
    const d = this.make(scene, 0, 0, 16, 16, 1);
    d.dot(8, 8, 6, 0xffffff, 1, 'crayon');
    d.erase(8, 8, 2);
    d.stamp('fx.dot', 8, 8, 4, 0, 0xffffff);
    d.commit();
    d.image.destroy();
  }

  /** Free it all (the game was left). */
  release(): void {
    for (const free of [...this.open.values()]) free();
    this.cards.release();
  }

  private clear(to: T.WebGLRenderTarget, tint: number, alpha: number, high?: number): void {
    const gl = this.renderer.getContext();
    const r = this.renderer;
    r.setRenderTarget(to);
    const c = new T.Color().setHex(tint, T.LinearSRGBColorSpace);
    r.state.buffers.color.setClear(high ?? c.r * alpha, high ? 0 : c.g * alpha, high ? 0 : c.b * alpha, alpha, false);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // (Back to the layer's own clear color.)
    r.setClearColor(r.getClearColor(new T.Color()), r.getClearAlpha());
    r.setRenderTarget(null);
  }

  private draw(what: T.Scene, to: T.WebGLRenderTarget): void {
    const r = this.renderer;
    const auto = r.autoClear;
    r.autoClear = false;
    r.setRenderTarget(to);
    r.render(what, this.camera);
    r.setRenderTarget(null);
    r.autoClear = auto;
  }
}

/** A picture on the graphics chip. `thick` = only one number per pixel, but a fine one. */
function target(w: number, h: number, thick = false): T.WebGLRenderTarget {
  return new T.WebGLRenderTarget(w, h, {
    depthBuffer: false,
    generateMipmaps: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    ...(thick ? { format: T.RedFormat, type: T.HalfFloatType } : {}),
  });
}
