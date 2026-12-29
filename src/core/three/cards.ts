import Phaser from 'phaser';
import * as T from 'three';
import { imageSize } from '../../manifests/images';
import { AS_3D } from './Model3D';
import type { Photo } from './Props';

/**
 * FLAT CARDS: a picture with no 3D model yet stands in the 3D scene as a flat card with
 * exactly the colors, tint and see-through-ness it has in 2D (no light falls on it). So a
 * game that is only half converted still plays.
 *
 * Cards that come right after each other are drawn TOGETHER, in one go, as long as they use
 * no more than four different pictures: a hundred Christmas lights with their glows cost
 * the graphics chip about as much as one card.
 */
const VERTEX = /* glsl */ `
attribute vec2 spot; // where in its picture
attribute vec4 shade; // its tint and see-through-ness
attribute float slot; // which of the four pictures
varying vec2 vSpot;
varying vec4 vShade;
varying float vSlot;
void main() {
  vSpot = spot;
  vShade = shade;
  vSlot = slot;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAGMENT = /* glsl */ `
uniform sampler2D map0;
uniform sampler2D map1;
uniform sampler2D map2;
uniform sampler2D map3;
varying vec2 vSpot;
varying vec4 vShade;
varying float vSlot;
void main() {
  vec4 c;
  if (vSlot < 0.5) c = texture2D(map0, vSpot);
  else if (vSlot < 1.5) c = texture2D(map1, vSpot);
  else if (vSlot < 2.5) c = texture2D(map2, vSpot);
  else c = texture2D(map3, vSpot);
  gl_FragColor = c * vShade;
}`;
/** Pictures in one go, and the most cards there can be on the stage at once. */
const SLOTS = 4;
const MOST = 1500;
/** Numbers kept for each corner: place (3), spot (2), shade (4), slot (1). */
const PER_CORNER = 10;

type Picture = Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
interface Cropped {
  _crop: { x: number; y: number; width: number; height: number };
}

/** Cards drawn in one go. */
interface Batch {
  mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
  /** The pictures in its slots. */
  maps: T.Texture[];
  first: number;
  count: number;
  /** The turn (back to front) of its last card: the next card may join only if it comes right after. */
  last: number;
}

export class Cards {
  readonly group = new T.Group();
  private corners = new T.InterleavedBuffer(new Float32Array(MOST * 4 * PER_CORNER), PER_CORNER).setUsage(T.DynamicDrawUsage);
  private index: T.BufferAttribute;
  private pool: Batch[] = [];
  private used = 0;
  private count = 0;
  private textures = new Map<Phaser.Textures.TextureSource, T.Texture>();
  private white: T.DataTexture;
  private local = new T.Matrix4();
  private p = new T.Vector3();
  private part = new T.Vector4(); // which part of the picture shows (left, top, width, height; 0 to 1)
  private tint = new T.Color();

  constructor(
    private renderer: T.WebGLRenderer,
    /** The photo of a 3D model that replaces this picture, if there is one. */
    private photoOf: (key: string) => Photo | undefined,
  ) {
    this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.white.needsUpdate = true;
    const index = new Uint16Array(MOST * 6);
    for (let i = 0; i < MOST; i++) index.set([0, 2, 1, 1, 2, 3].map((k) => i * 4 + k), i * 6);
    this.index = new T.BufferAttribute(index, 1);
  }

  get textureCount(): number {
    return this.textures.size;
  }

  /** The memory its copies of the pictures take (4 bytes per dot). */
  get bytes(): number {
    let n = 0;
    for (const src of this.textures.keys()) n += src.width * src.height * 4;
    return n;
  }

  begin(): void {
    this.used = 0;
    this.count = 0;
  }

  /** The photo that replaces a picture, if there is one (AS_3D may name another one than its own). */
  private photoFor(obj: Phaser.GameObjects.Image): Photo | undefined {
    const other = obj.data ? (obj.getData(AS_3D) as string | undefined) : undefined;
    return (other ? this.photoOf(other) : undefined) ?? this.photoOf(obj.texture.key);
  }

  /** Show one picture. `stage` = its place on the stage as a matrix at the right distance. */
  show(obj: Picture, stage: T.Matrix4, alpha: number, order: number): void {
    if (this.count >= MOST) return;
    let map: T.Texture;
    let photo: Photo | undefined;
    const w = obj.width;
    const h = obj.height;
    const { part, tint } = this;
    let x0 = 0;
    let y0 = 0;
    let cw = w;
    let ch = h;
    if (obj instanceof Phaser.GameObjects.Rectangle) {
      map = this.white;
      part.set(0, 0, 1, 1);
      tint.setHex(obj.fillColor, T.LinearSRGBColorSpace);
      alpha *= obj.fillAlpha;
    } else if ((photo = this.photoFor(obj))) {
      const size = photo.fill ? { width: w, height: h } : imageSize(obj.texture.key);
      map = photo.texture;
      // A photo may stick out a little around the old picture; it is stored upside down.
      const k = w / size.width;
      cw = (size.width + 2 * photo.margin) * k;
      ch = (size.height + 2 * photo.margin) * (h / size.height);
      x0 = (w - cw) / 2;
      y0 = (h - ch) / 2;
      part.set(0, 1, 1, -1);
      if (obj.isCropped) {
        // Only a piece of it, side to side (a stretch of road) and from the top down.
        const c = (obj as unknown as Cropped)._crop;
        part.set((c.x - x0) / cw, 1 - (c.y - y0) / ch, c.width / cw, -c.height / ch);
        x0 = obj.flipX ? w - c.x - c.width : c.x;
        y0 = c.y;
        cw = c.width;
        ch = c.height;
      }
      if (obj.flipX) part.set(part.x + part.z, part.y, -part.z, part.w);
      tint.setHex(obj.tintTopLeft, T.LinearSRGBColorSpace);
    } else {
      const f = obj.frame;
      const src = f.source;
      const crop = (obj as unknown as Cropped)._crop;
      if (obj.isCropped) {
        cw = crop.width;
        ch = crop.height;
        x0 = obj.flipX ? w - crop.x - cw : crop.x;
        y0 = obj.flipY ? h - crop.y - ch : crop.y;
      }
      map = this.texture(src);
      const sx = obj.isCropped ? crop.x : 0;
      const sy = obj.isCropped ? crop.y : 0;
      part.set((f.cutX + sx) / src.width, (f.cutY + sy) / src.height, cw / src.width, ch / src.height);
      if (obj.flipX) part.set(part.x + part.z, part.y, -part.z, part.w);
      if (obj.flipY) part.set(part.x, part.y + part.w, part.z, -part.w);
      tint.setHex(obj.tintTopLeft, T.LinearSRGBColorSpace);
    }
    this.local.makeScale(cw, ch, 1).setPosition(x0 - w * obj.originX, y0 - h * obj.originY, 0).premultiply(stage);
    const batch = this.batchFor(map, order);
    // "Add" mode is how glows are drawn: they only make things brighter (they cover nothing).
    const cover = obj.blendMode === Phaser.BlendModes.ADD ? 0 : alpha;
    const { array } = this.corners;
    let at = this.count * 4 * PER_CORNER;
    for (let i = 0; i < 4; i++) {
      const [x, y] = [i & 1, i >> 1];
      this.p.set(x, y, 0).applyMatrix4(this.local);
      array[at++] = this.p.x;
      array[at++] = this.p.y;
      array[at++] = this.p.z;
      array[at++] = part.x + x * part.z;
      array[at++] = part.y + y * part.w;
      array[at++] = tint.r * alpha;
      array[at++] = tint.g * alpha;
      array[at++] = tint.b * alpha;
      array[at++] = cover;
      array[at++] = batch.maps.indexOf(map);
    }
    this.count++;
    batch.count++;
    batch.last = order;
  }

  /** The batch this card can join, or a new one. */
  private batchFor(map: T.Texture, order: number): Batch {
    const now = this.used ? this.pool[this.used - 1] : undefined;
    if (now && now.last === order - 1 && (now.maps.includes(map) || now.maps.length < SLOTS)) {
      if (!now.maps.includes(map)) now.maps.push(map);
      return now;
    }
    const b = this.pool[this.used] ?? this.grow();
    this.used++;
    b.maps = [map];
    b.first = this.count;
    b.count = 0;
    b.mesh.renderOrder = order;
    return b;
  }

  end(): void {
    this.pool.forEach((b, i) => {
      b.mesh.visible = i < this.used;
      if (!b.mesh.visible) return;
      b.mesh.geometry.setDrawRange(b.first * 6, b.count * 6);
      for (let k = 0; k < SLOTS; k++) b.mesh.material.uniforms[`map${k}`].value = b.maps[k] ?? this.white;
    });
    if (!this.count) return;
    this.corners.clearUpdateRanges();
    this.corners.addUpdateRange(0, this.count * 4 * PER_CORNER);
    this.corners.needsUpdate = true;
  }

  prewarm(src: Phaser.Textures.TextureSource): void {
    this.renderer.initTexture(this.texture(src));
  }

  /** Free every picture (the game was left). */
  release(): void {
    this.begin();
    this.end();
    for (const b of this.pool) for (let k = 0; k < SLOTS; k++) b.mesh.material.uniforms[`map${k}`].value = this.white;
    for (const t of this.textures.values()) t.dispose();
    this.textures.clear();
  }

  private texture(src: Phaser.Textures.TextureSource): T.Texture {
    let t = this.textures.get(src);
    if (!t) {
      t = new T.Texture(src.image as HTMLImageElement);
      // Colors go through untouched, so cards match the 2D game exactly.
      t.colorSpace = T.NoColorSpace;
      t.flipY = false;
      t.premultiplyAlpha = true;
      t.generateMipmaps = false;
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      this.textures.set(src, t);
    }
    return t;
  }

  private grow(): Batch {
    const material = new T.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: Object.fromEntries(Array.from({ length: SLOTS }, (_, k) => [`map${k}`, { value: this.white }])),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
    // (All batches share the same list of corners; each draws its own part of it.)
    const g = new T.BufferGeometry();
    g.setIndex(this.index);
    [['position', 3], ['spot', 2], ['shade', 4], ['slot', 1]].reduce((at, [name, size]) => {
      g.setAttribute(name as string, new T.InterleavedBufferAttribute(this.corners, size as number, at));
      return at + (size as number);
    }, 0);
    const mesh = new T.Mesh(g, material);
    mesh.frustumCulled = false;
    const batch: Batch = { mesh, maps: [], first: 0, count: 0, last: -1 };
    this.pool.push(batch);
    this.group.add(mesh);
    return batch;
  }
}
