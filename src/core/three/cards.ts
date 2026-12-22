import Phaser from 'phaser';
import * as T from 'three';
import { imageSize } from '../../manifests/images';
import type { Photo } from './Props';

/**
 * FLAT CARDS: a picture with no 3D model yet stands in the 3D scene as a flat card with
 * exactly the colors, tint and see-through-ness it has in 2D (no light falls on it). So a
 * game that is only half converted still plays.
 */
const VERTEX = /* glsl */ `
uniform vec4 part; // which part of the picture shows (left, top, width, height; 0 to 1)
varying vec2 vUv;
void main() {
  vUv = part.xy + uv * part.zw;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAGMENT = /* glsl */ `
uniform sampler2D map;
uniform vec3 tint;
uniform float alpha;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(map, vUv) * vec4(tint * alpha, alpha);
}`;

type Picture = Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
interface Cropped {
  _crop: { x: number; y: number; width: number; height: number };
}

/** A square from (0, 0) to (1, 1) with y going down, like a picture. */
function unitSquare(): T.BufferGeometry {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  return g;
}

export class Cards {
  readonly group = new T.Group();
  private square = unitSquare();
  private pool: Array<T.Mesh<T.BufferGeometry, T.ShaderMaterial>> = [];
  private used = 0;
  private textures = new Map<Phaser.Textures.TextureSource, T.Texture>();
  private white: T.DataTexture;
  private local = new T.Matrix4();

  constructor(
    private renderer: T.WebGLRenderer,
    /** The photo of a 3D model that replaces this picture, if there is one. */
    private photoOf: (key: string) => Photo | undefined,
  ) {
    this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.white.needsUpdate = true;
  }

  get textureCount(): number {
    return this.textures.size;
  }

  begin(): void {
    this.used = 0;
  }

  /** Show one picture. `stage` = its place on the stage as a matrix at the right distance. */
  show(obj: Picture, stage: T.Matrix4, alpha: number, order: number): void {
    const mesh = this.pool[this.used] ?? this.grow();
    this.used++;
    const u = mesh.material.uniforms;
    const w = obj.width;
    const h = obj.height;
    const part = u.part.value as T.Vector4;
    let x0 = 0;
    let y0 = 0;
    let cw = w;
    let ch = h;
    if (obj instanceof Phaser.GameObjects.Rectangle) {
      u.map.value = this.white;
      part.set(0, 0, 1, 1);
      (u.tint.value as T.Color).setHex(obj.fillColor, T.LinearSRGBColorSpace);
      alpha *= obj.fillAlpha;
    } else if (this.photoOf(obj.texture.key)) {
      const photo = this.photoOf(obj.texture.key)!;
      const size = imageSize(obj.texture.key);
      u.map.value = photo.texture;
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
      (u.tint.value as T.Color).setHex(obj.tintTopLeft, T.LinearSRGBColorSpace);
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
      u.map.value = this.texture(src);
      const sx = obj.isCropped ? crop.x : 0;
      const sy = obj.isCropped ? crop.y : 0;
      part.set((f.cutX + sx) / src.width, (f.cutY + sy) / src.height, cw / src.width, ch / src.height);
      if (obj.flipX) part.set(part.x + part.z, part.y, -part.z, part.w);
      if (obj.flipY) part.set(part.x, part.y + part.w, part.z, -part.w);
      (u.tint.value as T.Color).setHex(obj.tintTopLeft, T.LinearSRGBColorSpace);
    }
    u.alpha.value = alpha;
    this.local.makeScale(cw, ch, 1).setPosition(x0 - w * obj.originX, y0 - h * obj.originY, 0);
    mesh.matrix.multiplyMatrices(stage, this.local);
    mesh.matrixWorldNeedsUpdate = true;
    mesh.renderOrder = order;
    mesh.visible = true;
    // "Add" mode is how glows are drawn: they only make things brighter.
    mesh.material.blendDst = obj.blendMode === Phaser.BlendModes.ADD ? T.OneFactor : T.OneMinusSrcAlphaFactor;
  }

  end(): void {
    for (let i = this.used; i < this.pool.length; i++) this.pool[i].visible = false;
  }

  prewarm(src: Phaser.Textures.TextureSource): void {
    this.renderer.initTexture(this.texture(src));
  }

  /** Free every picture (the game was left). */
  release(): void {
    this.begin();
    this.end();
    for (const m of this.pool) m.material.uniforms.map.value = this.white;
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

  private grow(): T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
    const material = new T.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { map: { value: this.white }, tint: { value: new T.Color() }, alpha: { value: 1 }, part: { value: new T.Vector4(0, 0, 1, 1) } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
    const mesh = new T.Mesh(this.square, material);
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    this.pool.push(mesh);
    this.group.add(mesh);
    return mesh;
  }
}
