import type Phaser from 'phaser';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { imageSize } from '../../manifests/images';
import { MENUS, plays3D } from './mode';

/** Every model file, by picture group ("garage" → garage.glb). Only the address: nothing loads yet. */
const FILES = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../../assets/models/*.glb', { query: '?url', import: 'default', eager: true })).map(([path, url]) => [
    path.replace(/^.*\/|\.glb$/g, ''),
    url,
  ]),
);

/** A picture taken of a 3D model (`margin` = how far it may stick out around the old picture, stage px). */
export interface Photo {
  texture: T.Texture;
  margin: number;
  /** Fills whatever picture shows it, exactly (painted food: Paint3D.ts). */
  fill?: boolean;
}
/** How to take it (written into the model file by scripts/models/garage.ts). */
export interface Pose {
  yaw: number;
  pitch: number;
  margin: number;
  distance: number;
  at: [number, number];
  /** The picture's size (stage px), for a photo that isn't a picture of the 2D game (a house lit up). */
  size?: [number, number];
  /** Photo pixels per stage px, for a small thing the game shows bigger than its picture. */
  sharp?: number;
  /** Drawn slanted instead of turned: the front stays exactly the old picture, and its depth shows to the right and on top. */
  slant?: [number, number];
  /** Only a menu shows it (from its finished picture), never a game: no photo, which saves 11 MB. */
  menu?: boolean;
}

/** Gets the model (in `turn`), the camera and the sun ready for a photo of `w` x `h` stage px. */
export function strikePose(pose: Pose, w: number, h: number, turn: T.Group, camera: T.PerspectiveCamera, sun: T.DirectionalLight): void {
  turn.rotation.set(pose.pitch, pose.yaw, 0);
  turn.position.set(pose.at[0], pose.at[1], 0);
  turn.matrixAutoUpdate = !pose.slant;
  if (pose.slant) {
    const [x, y] = pose.slant;
    turn.matrix.set(1, 0, -x, pose.at[0], 0, 1, -y, pose.at[1], 0, 0, 1, 0, 0, 0, 0, 1);
    turn.matrixWorldNeedsUpdate = true;
  }
  camera.position.z = pose.distance;
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / 200 / pose.distance));
  camera.aspect = w / h;
  camera.near = pose.distance - 25;
  camera.far = pose.distance + 60;
  camera.updateProjectionMatrix();
  // The sun's shadow has to cover what's in the picture.
  const r = (Math.max(w, h) / 200) * 1.25;
  sun.position.set(-5, 9, 8).multiplyScalar(Math.max(1, r / 6));
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 60 });
  sun.shadow.camera.updateProjectionMatrix();
}

/** Never freed: the Chef, who also waves on the home screen and in the kitchen's menu. */
const ALWAYS = plays3D(MENUS) ? ['chef'] : [];

/** Photo pixels per stage px: things, and the big soft backgrounds. */
const SHARP = 1.3;
const SHARP_BIG = 1;

/**
 * THE 3D MODELS OF THE GAME BEING PLAYED, by the key of the picture each one replaces.
 *   live    real 3D while playing: things that turn, spin or change (the truck, its wheels)
 *   photos  things only ever seen from one side (the room, the road, trees, stickers): one
 *           picture is taken of the 3D model while the game loads, and shown as a flat
 *           card. The camera never moves, so it looks the same and costs almost nothing.
 */
export class Props {
  readonly live = new Map<string, T.Object3D>();
  readonly photos = new Map<string, Photo>();
  private groups = new Map<string, T.Object3D>();

  /**
   * Loads these groups' models (skips what's there, drops the rest). Returns the new ones.
   * "farm#cow|pig" = only those models of the group whose names start with cow or pig: the
   * train borrows the animals without the whole farmyard.
   */
  async load(groups: string[]): Promise<string[]> {
    this.keep(groups);
    const want = [...new Set([...ALWAYS, ...groups])].filter((g) => FILES[g.split('#')[0]] && !this.groups.has(g));
    const loader = new GLTFLoader();
    const files = await Promise.all(want.map((g) => loader.loadAsync(FILES[g.split('#')[0]])));
    files.forEach((file, i) => {
      this.groups.set(want[i], file.scene);
      const [group, names] = want[i].split('#');
      if (names) {
        const wanted = new RegExp(`^${group}\\.(${names})`);
        for (const o of [...file.scene.children]) dropUnwanted(o, wanted);
      }
      // (Collect first: the list changes when models are taken out.)
      const found: T.Object3D[] = [];
      file.scene.traverse((o) => o.userData.key && !o.userData.whole && !o.userData.turns && found.push(o));
      for (const o of found) {
        o.traverse((m) => {
          if (!(m instanceof T.Mesh)) return;
          const made = m.material as T.Material;
          // "Hole" ground: invisible, but hides what is below it (the sides of the pit).
          if (made.name === 'no-shadow-hole') Object.assign(made, { blending: T.NoBlending, transparent: false, opacity: 0, depthWrite: true });
          m.castShadow = m.receiveShadow = !made.transparent && !made.name.startsWith('no-shadow');
          if (m.material instanceof T.MeshBasicMaterial) m.material.toneMapped = false;
        });
        if (!o.userData.photo) this.live.set(o.userData.key as string, o);
      }
    });
    return want;
  }

  /** Take the photos of these groups (or all). `lit` = a scene with the same light as the game. */
  photograph(renderer: T.WebGLRenderer, lit: T.Scene, sun: T.DirectionalLight, groups = [...this.groups.keys()]): void {
    const camera = new T.PerspectiveCamera();
    const turn = new T.Group();
    lit.add(turn);
    const clear = { color: renderer.getClearColor(new T.Color()), alpha: renderer.getClearAlpha() };
    renderer.setClearColor('#000000', 0);
    renderer.setPixelRatio(1);
    for (const file of groups.map((g) => this.groups.get(g)!)) {
      const models: T.Object3D[] = [];
      file.traverse((o) => o.userData.photo && !(o.userData.photo as Pose).menu && models.push(o));
      for (const model of models) {
        const key = model.userData.key as string;
        const pose = model.userData.photo as Pose;
        const size = pose.size ? { width: pose.size[0], height: pose.size[1] } : imageSize(key);
        const w = size.width + 2 * pose.margin;
        const h = size.height + 2 * pose.margin;
        const sharp = pose.sharp ?? (w > 1500 ? SHARP_BIG : SHARP);
        const [pw, ph] = [Math.round(w * sharp), Math.round(h * sharp)];

        turn.add(model);
        strikePose(pose, w, h, turn, camera, sun);

        renderer.setSize(pw, ph, false);
        renderer.shadowMap.needsUpdate = true;
        renderer.render(lit, camera);
        this.photos.get(key)?.texture.dispose();
        const texture = new T.FramebufferTexture(pw, ph);
        texture.minFilter = texture.magFilter = T.LinearFilter;
        renderer.copyFramebufferToTexture(texture);
        this.photos.set(key, { texture, margin: pose.margin });
        model.removeFromParent();
        file.add(model); // (kept, in case the iPad takes the graphics memory away)
      }
    }
    turn.removeFromParent();
    renderer.setClearColor(clear.color, clear.alpha);
  }

  /** Free every group except these (and the ones the menus always need). */
  keep(groups: string[]): void {
    for (const [name, g] of [...this.groups]) {
      if (ALWAYS.includes(name) || groups.includes(name)) continue;
      this.groups.delete(name);
      g.traverse((o) => {
        const key = o.userData.key as string | undefined;
        if (key) {
          this.live.delete(key);
          this.photos.get(key)?.texture.dispose();
          this.photos.delete(key);
        }
        if (!(o instanceof T.Mesh)) return;
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      });
    }
  }
}

/** Takes out (and frees) the models whose keys don't match. */
function dropUnwanted(o: T.Object3D, wanted: RegExp): void {
  const key = o.userData.key as string | undefined;
  if (key === undefined) return [...o.children].forEach((c) => dropUnwanted(c, wanted));
  if (wanted.test(key)) return;
  o.removeFromParent();
  o.traverse((m) => m instanceof T.Mesh && m.geometry.dispose());
}

/** The pale outline that shows where a part goes: one even see-through color. */
const outline = new T.MeshLambertMaterial({ color: '#dbe9f7', emissive: '#8fb2d6', emissiveIntensity: 0.35, transparent: true });
/** Drawn first: marks which side of the outline is in front, so its insides don't show through. */
const outlineFront = new T.MeshBasicMaterial({ colorWrite: false, transparent: true });

/** One picture of a toy, as a real 3D model. */
export class PropModel {
  readonly node: T.Object3D;
  private own: T.MeshStandardMaterial[] = [];
  private paint?: T.MeshStandardMaterial;
  private flash?: { m: T.MeshStandardMaterial; color: T.Color; glow: number };
  private hidden: T.Object3D[] = [];
  private tint = -1;
  /** The part that turns round its own length (the mixer's drum). */
  private turning?: T.Object3D;

  constructor(
    readonly source: T.Object3D,
    ghost: boolean,
  ) {
    this.node = source.clone();
    const meshes: T.Mesh[] = [];
    this.node.traverse((o) => {
      if (o.userData.whole) this.hidden.push(o);
      if (o.userData.turns) this.turning = o;
      if (o instanceof T.Mesh) meshes.push(o);
    });
    for (const m of meshes) {
      const from = m.material as T.MeshStandardMaterial;
      if (ghost) {
        m.castShadow = m.receiveShadow = false;
        m.material = outline;
        if (from.transparent) m.visible = false;
        const front = new T.Mesh(m.geometry, outlineFront);
        front.userData.first = true;
        m.parent!.add(front);
        front.visible = m.visible;
      } else if (from.name === 'paint' || from.name === 'flash') {
        // These change color, so every vehicle needs its own.
        const mine = from.clone();
        m.material = mine;
        this.own.push(mine);
        if (from.name === 'paint') this.paint = mine;
        else this.flash = { m: mine, color: mine.color.clone(), glow: mine.emissiveIntensity };
      }
    }
  }

  update(img: Phaser.GameObjects.Image, whole: boolean, alpha: number, order: number, ghost: boolean): void {
    for (const h of this.hidden) h.visible = whole;
    if (this.turning) this.turning.rotation.x = (img.getData('turn3d') as number | undefined) ?? 0;
    if (ghost) outline.opacity = Math.min(1, alpha * 2);
    this.node.traverse((o) => (o.renderOrder = order - (o.userData.first ? 0.5 : 0)));
    if (img.tintTopLeft === this.tint) return;
    this.tint = img.tintTopLeft;
    if (this.paint) {
      this.paint.color.setHex(this.tint);
      // The warm light makes white look like cream: a little cool glow keeps it white.
      const { s } = this.paint.color.getHSL({ h: 0, s: 0, l: 0 });
      this.paint.emissive.set('#9cc8ff');
      this.paint.emissiveIntensity = s < 0.35 ? 0.16 : 0;
    }
    if (this.flash) {
      const on = this.tint !== 0xffffff || img.isTinted;
      const { m, color, glow } = this.flash;
      // White and grey = the lamp's own color, bright or dim. Any other color replaces it.
      const [r, g, b] = [(this.tint >> 16) & 255, (this.tint >> 8) & 255, this.tint & 255];
      m.color.copy(color);
      if (on && r === g && g === b) m.color.multiplyScalar(r / 255);
      else if (on) m.color.setHex(this.tint);
      m.emissive.copy(m.color);
      m.emissiveIntensity = on ? 0.9 : glow;
    }
  }

  dispose(): void {
    this.node.removeFromParent();
    for (const m of this.own) m.dispose();
  }
}

/** Every live model once, plus one as an outline, to get the graphics chip ready while loading. */
export function rehearsalProps(live: Map<string, T.Object3D>): T.Object3D {
  const root = new T.Group();
  for (const o of live.values()) root.add(new PropModel(o, false).node);
  const first = live.values().next().value;
  if (first) root.add(new PropModel(first, true).node);
  return root;
}
