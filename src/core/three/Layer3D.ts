import Phaser from 'phaser';
import * as T from 'three';
import { imageSize } from '../../manifests/images';
import { DESIGN, RENDER_SCALE } from '../layout';
import type { Hero, HeroOptions, PlayableHero } from '../hero/Hero';
import { Hero3D, heroReady, loadHero, rehearsalHero } from '../hero/Hero3D';
import type { Bear, BearOptions } from '../ui/Bear';
import { Bear3D, loadBearModels, rehearsalBears } from './Bear3D';
import { Cards } from './cards';
import { lightUp, setTone, studioLight } from './light';
import { AS_3D, BACK_3D, HELD_3D, type Held, type Model3D, modelOf, ROLL_3D, type Toy, toyOf, YAW_3D } from './Model3D';
import { DrawingMaker } from './Draw3D';
import { Liquid3D, rehearsalLiquid } from './Liquid3D';
import type { Drawing, FoodPaint, Liquid, SpeedParts, ThreeLayer, Trail, TrailLook } from './mode';
import { FoodPainter } from './Paint3D';
import { PropModel, Props, rehearsalProps } from './Props';
import { rehearsalTrails, Trail3D } from './Trail3D';

/** From this depth up (tracker, buttons, stickers, the hand), things stay on the front canvas. */
const FRONT_DEPTH = 600;
/** Stage px per 3D unit. */
const UNIT = 100;
/** How far the camera is from things drawn at normal size: a long lens, so little distortion. */
const FOCUS = 26;
/** The camera looks down a little, so models show a bit of their tops. */
const TILT = Phaser.Math.DegToRad(6);
/** Where the back-most thing stands, and how much nearer each next card is. */
const FARTHEST = 90;
const CARD_STEP = 0.02;
const NEAREST = 3;
/** A thing being held is this thin (part of its real thickness), so it fits between the hands. */
const HELD_THIN = 0.08;
/** 3D pixels per screen point: above this nobody sees the difference, but it costs a lot. */
const SHARPEST = 1.5;

type Steppable = Phaser.GameObjects.GameObject & { _renderSteps: unknown[]; addRenderStep(fn: (...a: never[]) => void, i: number): void };

/**
 * THE 3D LAYER: a second canvas BEHIND the game's own (which is see-through in 3D).
 * Phaser keeps running the game: touch, steps, tweens, timing, buttons, sparkles. Every
 * frame, just before Phaser draws, this walks through the scene's pictures from back to
 * front and shows each one here instead:
 *   - a container with a model (setModel) → the 3D model, at that place, size and angle
 *   - a toy (setToy: a vehicle)            → its pictures' 3D models, as one solid thing
 *   - any other picture or rectangle      → a flat card (cards.ts), which may show a photo
 *                                           of a 3D model instead (Props.ts)
 * Phaser then skips drawing those, but still uses them for touch.
 *
 * DEPTH: things are placed in the order Phaser would draw them (setDepth, order in a
 * container), each a little nearer to the camera, models by their real thickness. Things
 * nearer the camera are shrunk to match, so everything stays exactly under the finger.
 */
export class Layer3D implements ThreeLayer {
  private scene3 = new T.Scene();
  private camera = new T.PerspectiveCamera(26, 1, 1, 100);
  private cards: Cards;
  private painter: FoodPainter;
  private drawings: DrawingMaker;
  private sun: T.DirectionalLight;
  private active?: Phaser.Scene;
  private models = new Set<Model3D>();
  private shown = new Set<Model3D>();
  /** Pictures being drawn here this frame (Phaser skips them). */
  private drawn = new WeakSet<object>();
  private hooked = new WeakSet<object>();
  private props = new Props();
  private toys = new Map<Handle, ToyModel>();
  private propModels = new Map<Phaser.GameObjects.Image, PropModel>();
  /** Containers inside a toy (the dump truck's bed, the digger's bucket). */
  private parts = new WeakMap<Phaser.GameObjects.Container, T.Group>();
  private distance = FARTHEST;
  private order = 0;
  /** Where each model stands this frame (for what it holds). */
  private places = new WeakMap<Model3D, { distance: number; size: number }>();
  private thin = 1;
  private sharpness = Math.min(window.devicePixelRatio || 1, SHARPEST);
  private slow = 0;
  /** The speed before the last time it was made less sharp (0 = not waiting to see). */
  private speedBefore = 0;
  private settled = false;
  private testing?: SpeedParts;
  /** Holds on to everything that was made ready while loading (see rehearse). */
  ready?: unknown;
  private frames = 0;
  private since = 0;
  private size = '';
  private m = new T.Matrix4();
  private p = new T.Vector3();
  private lost = false;

  static async create(game: Phaser.Game): Promise<Layer3D> {
    const canvas = document.createElement('canvas');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    try {
      await loadBearModels();
    } catch (err) {
      renderer.dispose();
      renderer.forceContextLoss();
      throw err;
    }
    const layer = new Layer3D(game, renderer);
    await layer.rehearse();
    return layer;
  }

  private constructor(
    private game: Phaser.Game,
    private renderer: T.WebGLRenderer,
  ) {
    const canvas = renderer.domElement;
    canvas.style.cssText = 'position:absolute;pointer-events:none;display:none';
    game.canvas.style.position = 'relative'; // in front of ours
    game.canvas.parentElement!.prepend(canvas);
    // If the iPad takes the graphics memory away, Phaser draws the pictures until it's back.
    canvas.addEventListener('webglcontextlost', () => (this.lost = true));
    canvas.addEventListener('webglcontextrestored', () => {
      // Everything drawn here ourselves has to be drawn again.
      this.scene3.environment = studioLight(this.renderer);
      if (this.props.photos.size) this.photograph();
      this.lost = false;
    });

    renderer.setClearColor('#ffd9a8');
    setTone(renderer);
    renderer.shadowMap.autoUpdate = false; // only when a model with shadows is showing
    renderer.localClippingEnabled = true; // (Bear in the water)
    this.cards = new Cards(renderer, (key) => this.props.photos.get(key));
    this.painter = new FoodPainter(renderer, this.props.photos);
    this.drawings = new DrawingMaker(renderer, this.props.photos);

    // The approved page's light: soft sky, warm sun from the top left, a cool edge from behind.
    const s = this.scene3;
    s.environment = studioLight(this.renderer);
    this.sun = lightUp(s, 768);

    this.camera.rotation.x = -TILT;
    this.camera.add(this.cards.group); // cards always face the camera
    s.add(this.camera);
    this.camera.updateMatrixWorld(true);

    game.events.on(Phaser.Core.Events.PRE_RENDER, this.frame, this);
  }

  // --- the game's own models (Props.ts) -------------------------------------------------------

  async prepareGame(groups: string[]): Promise<void> {
    const fresh = await this.props.load(groups);
    if (!fresh.length) return;
    this.photograph(fresh);
    // Draw every live model once, unseen, so nothing has to be prepared during play.
    const root = rehearsalProps(this.props.live);
    const practice = [rehearsalTrails(), rehearsalLiquid()];
    root.add(...practice);
    this.painter.rehearse();
    await this.practise(root);
    // (These were made just for this: throw them away, or every game would leave some behind.)
    for (const p of practice) p.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
  }

  async prepareHero(name: PlayableHero): Promise<void> {
    if (!(await loadHero(name))) return;
    await this.practise(rehearsalHero(name));
  }

  makeHero(scene: Phaser.Scene, x: number, y: number, name: PlayableHero, options: HeroOptions): Hero | undefined {
    return heroReady(name) ? new Hero3D(scene, x, y, name, options) : undefined;
  }

  releaseGame(): void {
    this.props.keep([]);
  }

  /** Draw these once, unseen. */
  private async practise(root: T.Object3D): Promise<void> {
    root.position.set(0, 0, -FOCUS);
    this.scene3.add(root);
    await this.renderer.compileAsync(this.scene3, this.camera);
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene3, this.camera);
    root.removeFromParent();
  }

  /** Take the pictures of the models that only ever show one side. */
  private photograph(groups?: string[]): void {
    const lit = new T.Scene();
    lit.environment = this.scene3.environment;
    const sun = lightUp(lit, 2048);
    this.props.photograph(this.renderer, lit, sun, groups);
    sun.dispose();
    this.size = ''; // (the canvas gets its own size back before the next frame)
  }

  /** Draw every piece of both Bears once, unseen, so nothing has to be prepared during play. */
  private async rehearse(): Promise<void> {
    const { root, materials } = rehearsalBears();
    root.position.set(0, 0, -FOCUS);
    this.scene3.add(root);
    for (const water of [null, [new T.Plane(new T.Vector3(0, 1, 0), 100)]]) {
      for (const m of materials) m.clippingPlanes = water;
      await this.renderer.compileAsync(this.scene3, this.camera);
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.render(this.scene3, this.camera);
    }
    root.removeFromParent();
    this.ready = materials;
  }

  // --- what the game asks for ---------------------------------------------------------------

  attach(scene: Phaser.Scene): void {
    if (this.active) this.detach();
    this.active = scene;
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.active === scene) this.detach();
    });
  }

  has(scene: Phaser.Scene): boolean {
    return this.active === scene;
  }

  prewarm(scene: Phaser.Scene, keys: string[]): void {
    for (const key of keys) if (scene.textures.exists(key) && !this.props.photos.has(key) && !this.props.live.has(key)) this.cards.prewarm(scene.textures.get(key).source[0]);
  }

  makeBear(scene: Phaser.Scene, x: number, y: number, options: BearOptions): Bear {
    const bear = new Bear3D(scene, x, y, options);
    this.models.add(bear.model);
    this.scene3.add(bear.model.root);
    bear.container.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.models.delete(bear.model);
      bear.model.root.removeFromParent();
      bear.model.dispose();
    });
    return bear;
  }

  makeTrail(scene: Phaser.Scene, look: TrailLook, color?: number): Trail {
    return new Trail3D(scene, look, undefined, color);
  }

  makePaint(scene: Phaser.Scene, size: number): FoodPaint {
    return this.painter.make(scene, size);
  }

  makeDrawing(scene: Phaser.Scene, x: number, y: number, width: number, height: number, res: number): Drawing {
    return this.drawings.make(scene, x, y, width, height, res);
  }

  makeLiquid(scene: Phaser.Scene, bottom: number, bottomHalf: number): Liquid {
    return new Liquid3D(scene, bottom, bottomHalf);
  }

  snapshot(key: string, of: Phaser.GameObjects.Container, size: number): void {
    this.painter.snapshot(key, of, size);
  }

  tryOut(parts?: SpeedParts): void {
    if (!this.testing && parts) this.settled = true; // (keep the sharpness steady meanwhile)
    this.testing = parts;
    if (parts) this.sharpness = parts.sharpness;
    const front = parts?.front ?? true;
    this.game.canvas.style.visibility = front ? '' : 'hidden';
    for (const s of this.game.scene.getScenes(true)) s.cameras.main.setVisible(front);
  }

  stats(): { triangles: number; sharpness: number; textures: number; bytes: number } {
    let bytes = this.cards.bytes;
    for (const { texture } of this.props.photos.values()) {
      const { width, height } = texture.image as { width: number; height: number };
      bytes += width * height * 4;
    }
    return { triangles: this.renderer.info.render.triangles, sharpness: this.sharpness, textures: this.cards.textureCount, bytes };
  }

  private detach(): void {
    this.active = undefined;
    this.renderer.domElement.style.display = 'none';
    this.cards.release();
    this.painter.release();
    this.drawings.release();
    for (const p of this.propModels.values()) p.dispose();
    this.propModels.clear();
    for (const t of this.toys.values()) t.root.removeFromParent();
    this.toys.clear();
    this.parts = new WeakMap();
  }

  // --- every frame ----------------------------------------------------------------------------

  private frame(_r: unknown, time: number): void {
    const scene = this.active;
    this.drawn = new WeakSet();
    if (!scene || this.lost || !scene.sys.isVisible()) return;
    this.fit();
    this.distance = FARTHEST;
    this.order = 0;
    this.shown.clear();
    this.cards.begin();
    scene.children.depthSort();
    for (const obj of scene.children.list) {
      if (((obj as unknown as { depth?: number }).depth ?? 0) < FRONT_DEPTH) this.visit(obj, 1);
    }
    this.cards.end();
    for (const m of [...this.models, ...this.toys.values()]) m.root.visible = this.shown.has(m) && (this.testing?.models ?? true);
    if (this.testing && !this.testing.canvas3d) {
      this.renderer.domElement.style.display = 'none';
      return;
    }
    this.aimSun();
    this.renderer.render(this.scene3, this.camera);
    this.renderer.domElement.style.display = 'block';
    this.keepSmooth(time);
  }

  /** One thing on the stage (and everything inside it), back to front. */
  private visit(obj: Phaser.GameObjects.GameObject, parentAlpha: number): void {
    const o = obj as unknown as { visible: boolean; alpha: number };
    if (!o.visible) return;
    const alpha = parentAlpha * (o.alpha ?? 1);
    if (alpha <= 0) return;
    const held = obj.data ? (obj.getData(HELD_3D) as Held | undefined) : undefined;
    const holder = held && this.thin === 1 && this.places.get(held.by);
    if (holder) {
      // In somebody's hands: at the depth of the paws, which then close around its edges.
      const before = this.distance;
      this.distance = holder.distance * (1 - (held.z * holder.size) / FOCUS);
      this.thin = HELD_THIN;
      this.visit(obj, parentAlpha);
      this.thin = 1;
      this.distance = Math.min(before, this.distance);
      return;
    }
    if (obj instanceof Phaser.GameObjects.Container) {
      const toy = toyOf(obj);
      if (toy && obj.list.some((c) => this.liveOf(c))) return this.placeToy(obj, toy, alpha);
      const model = modelOf(obj);
      if (model) {
        if (model.root.parent !== this.scene3) this.scene3.add(model.root);
        this.placeModel(obj, model, alpha);
      }
      for (const child of obj.list) {
        // (Something real he wears, like his swim ring, goes round him.)
        if (model && this.liveOf(child)) this.placeLive(child as Phaser.GameObjects.Image, model.root, true, true, alpha);
        else this.visit(child, alpha);
      }
    } else if (obj instanceof Phaser.GameObjects.Image || (obj instanceof Phaser.GameObjects.Rectangle && obj.isFilled)) {
      if (obj.data && obj.getData('hidden3d')) return; // (a handle whose 3D version already shows)
      const toy = toyOf(obj);
      if (toy && this.liveOf(obj)) {
        // One picture that is a real 3D thing all by itself (the rolling snowball).
        const model = this.toyModel(obj, toy);
        this.placeLive(obj as Phaser.GameObjects.Image, model.inner, true, true, alpha, false, true);
        this.placeModel(obj, model, alpha);
        return;
      }
      this.nearer(CARD_STEP);
      const w = obj.getWorldTransformMatrix();
      const k = this.distance / FOCUS / UNIT;
      const { cx, cy } = DESIGN;
      // Stage (y down) to camera space (y up) at this distance.
      this.m.set(w.a * k, w.c * k, 0, (w.tx - cx) * k, -w.b * k, -w.d * k, 0, (cy - w.ty) * k, 0, 0, 1, -this.distance, 0, 0, 0, 1);
      this.cards.show(obj, this.m, alpha, ++this.order);
      this.takeOver(obj);
    }
  }

  private placeModel(handle: Handle, model: Model3D, alpha: number): void {
    const w = handle.getWorldTransformMatrix();
    const mirrored = w.a * w.d - w.b * w.c < 0 ? -1 : 1; // (a car facing left)
    const sx = Math.hypot(w.a, w.b);
    const sy = Math.hypot(w.c, w.d);
    if (sx < 0.002 || sy < 0.002) return;
    const size = (sx + sy) / 2;
    this.nearer((model.back * this.thin * size * this.distance) / FOCUS);
    this.places.set(model, { distance: this.distance, size });
    const k = this.distance / FOCUS;
    this.p.set(((w.tx - DESIGN.cx) / UNIT) * k, ((DESIGN.cy - w.ty) / UNIT) * k, -this.distance);
    const root = model.root;
    root.position.copy(this.camera.localToWorld(this.p));
    root.rotation.set(model.facing ? -TILT : 0, 0, -Math.atan2(w.b * mirrored, w.a * mirrored));
    root.scale.set(sx * k * mirrored, sy * k, size * k * this.thin);
    root.updateMatrixWorld(true);
    model.placed?.(alpha, ++this.order);
    this.shown.add(model);
    this.nearer((model.front * this.thin * size * this.distance) / FOCUS);
  }

  /** The 3D model that replaces this picture, if it is a live one. */
  private liveOf(obj: Phaser.GameObjects.GameObject): T.Object3D | undefined {
    if (!(obj instanceof Phaser.GameObjects.Image)) return undefined;
    // (One picture may have several 3D versions: the cow's eye and the pig's eye.)
    return this.props.live.get((obj.data && (obj.getData(AS_3D) as string)) || obj.texture.key);
  }

  /** A toy: its pictures' models (and Bear in his seat) as one solid thing; stickers go in front. */
  private placeToy(c: Phaser.GameObjects.Container, toy: Toy, alpha: number): void {
    const model = this.toyModel(c, toy);
    for (const o of model.inner.children) o.visible = false;
    const flat: Phaser.GameObjects.GameObject[] = [];
    this.fillToy(c, model.inner, toy, alpha, flat);
    this.placeModel(c, model, alpha);
    for (const child of flat) this.visit(child, alpha);
  }

  /** The 3D stand-in for a toy (made the first time). */
  private toyModel(c: Handle, toy: Toy): ToyModel {
    let model = this.toys.get(c);
    if (!model) {
      const root = new T.Group();
      const inner = new T.Group();
      root.add(inner);
      this.scene3.add(root);
      inner.rotation.set(toy.pitch, toy.yaw, 0);
      // Keep the near side exactly where the flat picture was (and a loose part where it will land).
      const a = toy.anchor ?? { x: 0, y: 0 };
      const near = new T.Vector3(0, 0, toy.side).applyEuler(inner.rotation);
      const part = new T.Vector3(a.x / 100, -a.y / 100, 0);
      const turned = part.clone().applyEuler(inner.rotation);
      inner.position.set(turned.x - part.x - near.x, turned.y - part.y - near.y, 0);
      model = { root, inner, front: toy.front ?? 2.2, back: 2.2, shadows: !!toy.whole, dispose: () => undefined };
      this.toys.set(c, model);
      const made = model;
      c.once(Phaser.GameObjects.Events.DESTROY, () => {
        made.root.removeFromParent();
        this.toys.delete(c);
      });
    }
    return model;
  }

  /** Puts a container's pictures into a toy; a container inside it (a tipping bed) moves as one part. */
  private fillToy(c: Phaser.GameObjects.Container, into: T.Object3D, toy: Toy, alpha: number, flat: Phaser.GameObjects.GameObject[]): void {
    for (const child of c.list) {
      const o = child as Phaser.GameObjects.Image | Phaser.GameObjects.Container;
      const show = o.visible && o.alpha > 0 && Math.abs(o.scaleX) > 0.002;
      const rider = child instanceof Phaser.GameObjects.Container ? modelOf(child) : undefined;
      if (rider) {
        if (!show) continue;
        into.add(rider.root);
        rider.root.position.set(o.x / 100, -o.y / 100, toy.seat);
        rider.root.rotation.set(0, 0, -o.rotation);
        rider.root.scale.set(o.scaleX, o.scaleY, o.scaleX);
        rider.placed?.(alpha * o.alpha, ++this.order);
        rider.root.visible = true;
        this.shown.add(rider);
      } else if (child instanceof Phaser.GameObjects.Container && child.list.some((g) => this.liveOf(g))) {
        let part = this.parts.get(child);
        if (!part) {
          part = new T.Group();
          this.parts.set(child, part);
        }
        if (part.parent !== into) into.add(part); // (new, or it moved: the hen hops onto the engine)
        part.visible = show;
        part.position.set(o.x / 100, -o.y / 100, -((child.data && (child.getData(BACK_3D) as number)) || 0));
        part.rotation.set(0, (child.data && (child.getData(YAW_3D) as number)) || 0, -o.rotation);
        part.scale.set(o.scaleX, o.scaleY, o.scaleX);
        this.fillToy(child, part, toy, alpha * o.alpha, flat);
      } else if (this.liveOf(child)) {
        this.placeLive(child as Phaser.GameObjects.Image, into, show, !!toy.whole, alpha, !!toy.ghost);
      } else flat.push(child);
    }
  }

  /** One picture's live model, standing in a toy (or worn by Bear). */
  private placeLive(img: Phaser.GameObjects.Image, into: T.Object3D, show: boolean, whole: boolean, alpha: number, ghost = false, alone = false): void {
    const source = this.liveOf(img)!;
    let p = this.propModels.get(img);
    if (p && p.source !== source) {
      p.dispose(); // (it turned into another picture)
      p = undefined;
    }
    if (!p) {
      if (!this.propModels.has(img)) {
        img.once(Phaser.GameObjects.Events.DESTROY, () => {
          this.propModels.get(img)?.dispose();
          this.propModels.delete(img);
        });
      }
      p = new PropModel(source, ghost);
      this.propModels.set(img, p);
    }
    if (p.node.parent !== into) into.add(p.node); // (new, or it moved: the snowball joins the snowman)
    const k = img.frame.width / imageSize(img.texture.key).width;
    p.node.visible = show;
    if (alone) p.node.scale.setScalar(k); // (its toy already has its place and size)
    else {
      p.node.position.set(img.x / 100, -img.y / 100, 0);
      p.node.rotation.z = -img.rotation;
      p.node.scale.set(img.scaleX * k, img.scaleY * k, img.scaleX * k);
    }
    const roll = img.getData(ROLL_3D) as number[] | undefined;
    if (roll) p.node.quaternion.set(roll[1], roll[2], roll[3], roll[0]);
    p.update(img, whole, alpha * img.alpha, ++this.order, ghost);
    this.takeOver(img);
  }

  private nearer(by: number): void {
    this.distance = Math.max(NEAREST, this.distance - by);
  }

  /** Phaser skips this picture while it is drawn here (touch still works). */
  private takeOver(obj: Phaser.GameObjects.GameObject): void {
    this.drawn.add(obj);
    if (this.hooked.has(obj)) return;
    this.hooked.add(obj);
    // Phaser runs an object's "render steps" in order; ours comes first and may stop there.
    const steps = (obj as Steppable)._renderSteps;
    (obj as Steppable).addRenderStep((...args: never[]) => {
      if (this.drawn.has(obj)) return;
      const next = [...args] as unknown[];
      next[4] = 1; // (which step this is)
      (steps[1] as (...a: unknown[]) => void)(...next);
    }, 0);
  }

  /** Live shadows follow the biggest model that has them. */
  private aimSun(): void {
    let main: Model3D | undefined;
    for (const m of this.shown) if (m.shadows && (!main || m.root.scale.y > main.root.scale.y)) main = m;
    const sun = this.sun;
    this.renderer.shadowMap.needsUpdate = !!main && (this.testing?.shadows ?? true) && main.root.visible;
    const at = main ? main.root.position : this.p.set(0, 0, 0);
    const s = main ? main.root.scale.y : 1;
    sun.target.position.copy(at);
    sun.position.set(-5, 9, 8).multiplyScalar(s).add(at);
    if (!main) return;
    const c = sun.shadow.camera;
    if (Math.abs(c.right - 4.2 * s) < 0.001) return;
    Object.assign(c, { left: -4.2 * s, right: 4.2 * s, top: 4.2 * s, bottom: -4.2 * s, near: 5 * s, far: 20 * s });
    c.updateProjectionMatrix();
  }

  // --- size and sharpness ------------------------------------------------------------------------

  /** Our canvas sits exactly behind the game's. */
  private fit(): void {
    const g = this.game.canvas;
    const size = `${g.offsetLeft},${g.offsetTop},${g.clientWidth},${g.clientHeight},${g.width},${g.height},${this.sharpness}`;
    if (size === this.size) return;
    this.size = size;
    this.renderer.setPixelRatio(this.sharpness);
    this.renderer.setSize(g.clientWidth, g.clientHeight);
    Object.assign(this.renderer.domElement.style, { left: `${g.offsetLeft}px`, top: `${g.offsetTop}px` });
    const high = g.height / RENDER_SCALE / UNIT; // how much of the stage shows, in 3D units
    this.camera.fov = Phaser.Math.RadToDeg(2 * Math.atan(high / 2 / FOCUS));
    this.camera.aspect = g.width / g.height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Too slow for a few seconds in a row? Draw the 3D picture a little less sharp. If that
   * doesn't make it faster (say the iPad itself is limiting the speed, as Low Power Mode
   * does), go back to sharp: no point in a blurry picture for nothing.
   */
  private keepSmooth(time: number): void {
    this.frames++;
    if (time - this.since < 1000) return;
    const gap = time - this.since;
    const fps = (this.frames * 1000) / gap;
    this.frames = 0;
    this.since = time;
    if (gap > 1500) return; // (just started, or the app was in the background)
    if (this.settled) return;
    this.slow = fps < 50 ? this.slow + 1 : 0;
    if (this.slow < 3) return;
    this.slow = 0;
    if (this.speedBefore && fps < this.speedBefore * 1.08) {
      this.sharpness += 0.25;
      this.settled = true;
      return;
    }
    if (this.sharpness <= 1) return;
    this.speedBefore = fps;
    this.sharpness = Math.max(1, this.sharpness - 0.25);
  }
}

/** What the game moves on the stage. */
type Handle = Phaser.GameObjects.Container | Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;

/** A toy in the 3D scene: `root` follows its container, `inner` is turned toward us. */
interface ToyModel extends Model3D {
  inner: T.Group;
}
