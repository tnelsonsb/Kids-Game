import Phaser from 'phaser';
import * as T from 'three';
import { RENDER_SCALE } from '../layout';
import { Cards } from './cards';
import { AS_3D } from './Model3D';
import type { FoodPaint } from './mode';
import type { Photo } from './Props';

/** Painted food: pixels per stage px, and never more than this many across. */
const SHARP = 1.4;
const MOST = 1024;

/**
 * SPREADS (sauce, butter, syrup): brushes that leave something thick and smooth instead of
 * their own picture. `rough` = how lumpy, `streaks` = lines from the knife, `gloss` = shine.
 */
interface Spread {
  color: string;
  gloss: number;
  rough: number;
  streaks: number;
  alpha: number;
}
const SPREADS: Record<string, Spread> = {
  'pizza.sauce-splat': { color: '#ee4a34', gloss: 0.5, rough: 1, streaks: 0, alpha: 1 },
  'rainbow.sauce-splat': { color: '#ff62bb', gloss: 0.55, rough: 0.6, streaks: 0, alpha: 1 },
  'sandwich.spread-splat': { color: '#ffd84f', gloss: 0.3, rough: 0.35, streaks: 1, alpha: 1 },
  'pancake.syrup-splat': { color: '#e08a22', gloss: 1, rough: 0.12, streaks: 0, alpha: 0.8 },
};

/** One soft dab: how thick the food is there. Dabs melt together into one smooth layer. */
const DAB_VERTEX = /* glsl */ `
attribute vec3 dab; // where in the dab (-1 to 1), and how thick
varying vec3 vDab;
void main() {
  vDab = dab;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const DAB_FRAGMENT = /* glsl */ `
varying vec3 vDab;
void main() {
  float d = max(0.0, 1.0 - dot(vDab.xy, vDab.xy));
  gl_FragColor = vec4(d * d * vDab.z);
}`;

/** Turns thickness into something you see: light from the top left, a shine, a soft shadow beside it. */
const SHOW_VERTEX = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}`;
const SHOW_FRAGMENT = /* glsl */ `
uniform sampler2D thick;
uniform vec3 color;
uniform vec4 look; // gloss, rough, streaks, alpha
uniform float px; // one pixel
uniform float units; // how many units across
varying vec2 vAt;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rnd(i), rnd(i + vec2(1.0, 0.0)), f.x), mix(rnd(i + vec2(0.0, 1.0)), rnd(i + vec2(1.0, 1.0)), f.x), f.y);
}
float high(vec2 at) {
  float h = texture2D(thick, at).r;
  vec2 u = at * units;
  float bumps = (noise(u * 5.0) * 0.6 + noise(u * 11.0) * 0.4) * 0.2 * look.y;
  bumps += (noise(vec2(u.x * 2.0 + u.y * 1.2, u.y * 13.0 - u.x * 7.0)) - 0.5) * 0.17 * look.z;
  return smoothstep(0.08, 0.62, h) * 0.62 + h * 0.38 + bumps * smoothstep(0.1, 0.3, h);
}
void main() {
  float h = texture2D(thick, vAt).r;
  float on = smoothstep(0.09, 0.135, h);
  float shade = smoothstep(0.08, 0.34, texture2D(thick, vAt + vec2(-7.0, 9.0) * px).r) * 0.26 * (1.0 - on);
  float e = 1.6 * px;
  vec2 slope = vec2(high(vAt + vec2(e, 0.0)) - high(vAt - vec2(e, 0.0)), high(vAt + vec2(0.0, e)) - high(vAt - vec2(0.0, e)));
  vec3 n = normalize(vec3(-slope * 7.0, 1.0));
  vec3 sun = normalize(vec3(-0.5, 0.68, 0.72));
  float lit = max(0.0, dot(n, sun));
  vec3 c = color * (0.56 + 0.64 * lit) * mix(0.8, 1.0, smoothstep(0.09, 0.4, h));
  float shine = pow(max(0.0, dot(n, normalize(sun + vec3(0.0, 0.0, 1.0)))), 46.0);
  c += vec3(1.0, 0.96, 0.88) * shine * look.x * 0.6;
  float a = on * look.w;
  gl_FragColor = vec4(min(c, 1.0) * a, a + shade * (1.0 - a));
}`;

/** Dabs drawn in one go. */
const DABS = 600;

/**
 * PAINTED FOOD in 3D. What the child spreads or sprinkles goes into a picture of its own on
 * the graphics chip, which is then shown as one card, however much is on it:
 *   - a SPREAD (see SPREADS): every dab makes the layer thicker there; then light falls on
 *     that thickness once per change, so sauce has soft edges, lumps and a shine
 *   - anything else (cheese, sprinkles): the brushes' own 3D photos, laid on top of each other
 * It also takes the picture of the finished dish (snapshot) for cutting and serving.
 */
export class FoodPainter {
  private cards: Cards;
  private stage = new T.Scene();
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  private targets = new Map<string, T.WebGLRenderTarget[]>();
  private dabStage = new T.Scene();
  private showStage = new T.Scene();
  private spots = new T.BufferAttribute(new Float32Array(DABS * 12), 3).setUsage(T.DynamicDrawUsage);
  private dabs = new T.BufferAttribute(new Float32Array(DABS * 12), 3).setUsage(T.DynamicDrawUsage);
  private dabShape = new T.BufferGeometry();
  private show: T.ShaderMaterial;
  private blank = new T.DataTexture(new Uint8Array(4), 1, 1);
  private made = 0;
  private m = new T.Matrix4();

  constructor(
    private renderer: T.WebGLRenderer,
    private photos: Map<string, Photo>,
  ) {
    this.cards = new Cards(renderer, (key) => photos.get(key));
    this.stage.add(this.cards.group);
    this.blank.needsUpdate = true;
    const index = new Uint16Array(DABS * 6);
    for (let i = 0; i < DABS; i++) index.set([0, 2, 1, 1, 2, 3].map((k) => i * 4 + k), i * 6);
    this.dabShape.setIndex(new T.BufferAttribute(index, 1)).setAttribute('position', this.spots).setAttribute('dab', this.dabs);
    // Thicker on thicker, but never more than 1: what's there + (new x the room that's left).
    const dab = new T.ShaderMaterial({ vertexShader: DAB_VERTEX, fragmentShader: DAB_FRAGMENT, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneMinusDstColorFactor, blendDst: T.OneFactor });
    const mesh = new T.Mesh(this.dabShape, dab);
    mesh.frustumCulled = false;
    this.dabStage.add(mesh);
    this.show = new T.ShaderMaterial({
      vertexShader: SHOW_VERTEX,
      fragmentShader: SHOW_FRAGMENT,
      uniforms: { thick: { value: this.blank }, color: { value: new T.Vector3() }, look: { value: new T.Vector4() }, px: { value: 0 }, units: { value: 1 } },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: T.NoBlending,
    });
    const all = new T.Mesh(new T.PlaneGeometry(1, 1), this.show);
    all.frustumCulled = false;
    this.showStage.add(all);
  }

  /** Get the graphics chip ready while loading. */
  rehearse(): void {
    const thick = target(8, true);
    const seen = target(8);
    this.dabShape.setDrawRange(0, 6);
    this.look(4);
    this.draw(this.dabStage, thick, true);
    this.show.uniforms.thick.value = thick.texture;
    this.draw(this.showStage, seen, true);
    thick.dispose();
    seen.dispose();
  }

  make(scene: Phaser.Scene, size: number): FoodPaint {
    const id = `paint3d.${++this.made}`;
    const px = Math.min(MOST, Math.round(size * SHARP));
    const targets: T.WebGLRenderTarget[] = [];
    this.targets.set(id, targets);
    // Until something is painted there is nothing to see (and no memory used).
    const photo: Photo = { texture: this.blank, margin: 0, fill: true };
    this.photos.set(id, photo);
    const image = scene.add.image(0, 0, 'fx.dot').setData(AS_3D, id).setDisplaySize(size, size);
    const brush = new Phaser.GameObjects.Image(scene, 0, 0, 'fx.dot');
    image.once('destroy', () => brush.destroy());
    let spread: Spread | undefined;
    let waiting = 0;

    const newTarget = (thick: boolean) => {
      const t = target(px, thick);
      targets.push(t);
      return t;
    };
    const flush = () => {
      if (!waiting) return;
      this.look(size / 2);
      if (spread) {
        const first = !targets.length;
        if (first) {
          photo.texture = newTarget(false).texture;
          newTarget(true);
        }
        this.dabShape.setDrawRange(0, waiting * 6);
        for (const a of [this.spots, this.dabs]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, waiting * 12);
          a.needsUpdate = true;
        }
        this.draw(this.dabStage, targets[1], first);
      } else {
        const first = !targets.length;
        if (first) photo.texture = newTarget(false).texture;
        this.cards.end();
        this.draw(this.stage, targets[0], first);
      }
      waiting = 0;
    };
    return {
      image,
      stamp: (key, x, y, o = {}) => {
        spread = SPREADS[key];
        if (waiting >= DABS) flush();
        const turn = T.MathUtils.degToRad(o.angle ?? 0);
        if (spread) {
          const r = (scene.textures.get(key).getSourceImage().width / RENDER_SCALE / 2) * (o.scale ?? 1) * 1.28;
          const thick = 0.34 + 0.12 * ((Math.abs(turn) * 7.7) % 1);
          for (let i = 0; i < 4; i++) {
            const [u, v] = [(i & 1) * 2 - 1, (i >> 1) * 2 - 1];
            this.spots.setXYZ(waiting * 4 + i, x + u * r, -y + v * r, 0);
            this.dabs.setXYZ(waiting * 4 + i, u, v, thick);
          }
        } else {
          if (!waiting) this.cards.begin();
          brush.setTexture(key).setTint(o.tint ?? 0xffffff);
          const s = (o.scale ?? 1) / RENDER_SCALE;
          this.place(s * Math.cos(turn), s * Math.sin(turn), -s * Math.sin(turn), s * Math.cos(turn), x, y);
          this.cards.show(brush, this.m, o.alpha ?? 1, waiting);
        }
        waiting++;
      },
      commit: () => {
        if (!waiting) return;
        flush();
        if (!spread) return;
        const u = this.show.uniforms;
        const c = new T.Color().setStyle(spread.color, T.LinearSRGBColorSpace);
        u.color.value.set(c.r, c.g, c.b);
        u.look.value.set(spread.gloss, spread.rough, spread.streaks, spread.alpha);
        u.thick.value = targets[1].texture;
        u.px.value = 1 / px;
        u.units.value = size / 100;
        this.draw(this.showStage, targets[0], true);
      },
    };
  }

  /** One picture of a container and everything in it (its own place and size don't count). */
  snapshot(key: string, of: Phaser.GameObjects.Container, size: number): void {
    this.drop(key);
    const t = target(Math.min(MOST, Math.round(size * SHARP)));
    this.targets.set(key, [t]);
    this.cards.begin();
    let order = 0;
    const walk = (c: Phaser.GameObjects.Container, a: number, b: number, d: number, e: number, x: number, y: number, alpha: number) => {
      for (const child of c.list) {
        const o = child as Phaser.GameObjects.Image | Phaser.GameObjects.Container;
        if (!o.visible || o.alpha <= 0) continue;
        const [cos, sin] = [Math.cos(o.rotation), Math.sin(o.rotation)];
        const [a1, b1, d1, e1] = [cos * o.scaleX, sin * o.scaleX, -sin * o.scaleY, cos * o.scaleY];
        const [A, B, D, E] = [a * a1 + d * b1, b * a1 + e * b1, a * d1 + d * e1, b * d1 + e * e1];
        const [X, Y] = [a * o.x + d * o.y + x, b * o.x + e * o.y + y];
        if ('list' in o) walk(o, A, B, D, E, X, Y, alpha * o.alpha);
        else {
          this.place(A, B, D, E, X, Y);
          this.cards.show(o, this.m, alpha * o.alpha, order++);
        }
      }
    };
    walk(of, 1, 0, 0, 1, 0, 0, 1);
    this.cards.end();
    this.look(size / 2);
    this.draw(this.stage, t, true);
    this.photos.set(key, { texture: t.texture, margin: 0, fill: true });
  }

  /** Free it all (the game was left). */
  release(): void {
    for (const key of [...this.targets.keys()]) this.drop(key);
    this.cards.release();
  }

  private drop(key: string): void {
    for (const t of this.targets.get(key) ?? []) t.dispose();
    if (this.targets.delete(key)) this.photos.delete(key);
  }

  /** Stage directions (y down) to the camera's (y up). */
  private place(a: number, b: number, c: number, d: number, x: number, y: number): void {
    this.m.set(a, c, 0, x, -b, -d, 0, -y, 0, 0, 1, 0, 0, 0, 0, 1);
  }

  private look(half: number): void {
    Object.assign(this.camera, { left: -half, right: half, top: half, bottom: -half });
    this.camera.updateProjectionMatrix();
  }

  private draw(what: T.Scene, to: T.WebGLRenderTarget, clear: boolean): void {
    const r = this.renderer;
    const color = r.getClearColor(new T.Color());
    const alpha = r.getClearAlpha();
    const auto = r.autoClear;
    r.setRenderTarget(to);
    r.autoClear = false;
    if (clear) {
      r.setClearColor('#000000', 0);
      r.clear(true, false, false);
      r.setClearColor(color, alpha);
    }
    r.render(what, this.camera);
    r.autoClear = auto;
    r.setRenderTarget(null);
  }
}

/** A picture on the graphics chip. `thick` = only one number per pixel, but a fine one. */
function target(px: number, thick = false): T.WebGLRenderTarget {
  return new T.WebGLRenderTarget(px, px, {
    depthBuffer: false,
    generateMipmaps: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    ...(thick ? { format: T.RedFormat, type: T.HalfFloatType } : {}),
  });
}
