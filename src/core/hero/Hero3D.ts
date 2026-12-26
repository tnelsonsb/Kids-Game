import Phaser from 'phaser';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { setBaseScale } from '../art';
import type { Hero, HeroGear, HeroOptions, HeroPose, PlayableHero } from './Hero';
import { type Model3D, setModel } from '../three/Model3D';
import { Spring } from '../ui/spring';
import { capeShape } from './cape';
import { FACE, faceZ, HEROES, type HeroBody, joints } from './heroRigs';

const FILES = import.meta.glob<string>('../../assets/models/hero-*.glb', { query: '?url', import: 'default', eager: true });

const pieces = new Map<PlayableHero, Map<string, T.Object3D>>();
export const heroReady = (name: PlayableHero): boolean => pieces.has(name);
/** Loads a hero's finished pieces (once; they stay ready). True = just now. */
export async function loadHero(name: PlayableHero): Promise<boolean> {
  if (pieces.has(name)) return false;
  const file = await new GLTFLoader().loadAsync(FILES[`../../assets/models/hero-${name}.glb`]);
  const found = new Map<string, T.Object3D>();
  file.scene.traverse((o) => {
    if (o.userData.key) found.set(o.userData.key as string, o);
  });
  pieces.set(name, found);
  return true;
}

/** Every piece of a hero once, with his cape's and rope's materials: shown unseen while loading, so nothing has to be prepared during play. */
export function rehearsalHero(name: PlayableHero): T.Object3D {
  const root = new T.Group();
  for (const o of pieces.get(name)!.values()) root.add(o.clone());
  const bit = new T.PlaneGeometry(0.1, 0.1);
  bit.setAttribute('color', new T.Float32BufferAttribute(new Array(12).fill(1), 3));
  root.add(new T.Mesh(bit, capeLook(0xffffff)), new T.Mesh(bit, ropeLook()));
  root.traverse((o) => {
    if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = !(o.material as T.Material).transparent;
  });
  return root;
}
const capeLook = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.6, side: T.DoubleSide, emissive: color, emissiveIntensity: 0.14 });
const ropeLook = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });

type V3 = [number, number, number];
/** Which way an arm or leg points: its upper half, then its lower half (from the hips; -y = down, z = toward his front). */
type Limb = [upper: V3, lower: V3];
interface Pose {
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
}
const LIMBS = ['armL', 'armR', 'legL', 'legR'] as const;
const STAND: Pose = {
  armL: [[-0.45, -1, 0.05], [-0.15, -1, 0.35]],
  armR: [[0.45, -1, 0.05], [0.15, -1, 0.35]],
  legL: [[-0.06, -1, 0], [0, -1, 0]],
  legR: [[0.06, -1, 0], [0, -1, 0]],
};
/**
 * THE MOVES, the same for every hero. A pose is only a handful of directions; springs carry the arms and
 * legs from one pose to the next, so any pose can follow any other.
 */
const POSES = {
  stand: STAND,
  /** On the rope: one arm holds on (see `grab`), the legs trail behind... */
  hang: { ...STAND, armL: [[-1, 0.1, -0.2], [-0.9, 0.5, 0]], legL: [[-0.1, -0.8, -0.6], [0, -0.5, -1]], legR: [[0.1, -0.9, 0.35], [0.05, -1, -0.35]] },
  /** ...and swing forward on the way up. */
  hangUp: { ...STAND, armL: [[-1, 0.3, 0], [-0.8, 0.8, 0.1]], legL: [[-0.15, -0.6, 0.8], [0, -1, 0.3]], legR: [[0.15, -0.4, 1], [0, -0.7, 0.7]] },
  /** Through the air, without the rope. */
  fly: { armL: [[-1, 0.35, 0], [-0.8, 0.9, 0.1]], armR: [[1, 0.35, 0], [0.8, 0.9, 0.1]], legL: [[-0.25, -0.9, -0.3], [-0.1, -0.6, -1]], legR: [[0.25, -0.7, 0.55], [0.1, -1, -0.2]] },
  cheer: { ...STAND, armL: [[-1, 0.3, 0.1], [-0.45, 1, 0.1]], armR: [[1, 0.3, 0.1], [0.45, 1, 0.1]] },
  /** Showing off his cape: his back to us, looking over his shoulder. */
  show: { ...STAND, armL: [[-0.75, -0.7, 0.1], [0.55, -0.8, 0.45]], armR: [[1, 0.2, 0.2], [0.5, 1, 0.15]], legL: [[-0.22, -1, 0], [-0.05, -1, 0]], legR: [[0.22, -1, 0.05], [0.05, -1, 0]] },
  /** Rolling along: her legs push in turn (see `update`), one arm ahead. */
  skate: { armL: [[-1, -0.15, -0.5], [-0.8, 0.45, -0.5]], armR: [[0.6, -0.5, 0.8], [0.3, 0.2, 1]], legL: [[-0.1, -1, 0], [0, -1, -0.3]], legR: [[0.1, -1, 0], [0, -1, -0.3]] },
  /** Blowing bubbles: the wand held up in front of the mouth. */
  blow: { ...STAND, armR: [[0.7, -0.1, 0.9], [-0.1, 0.75, 0.7]] },
  /** No peeking: both hands over the eyes. */
  cover: { ...STAND, armL: [[-0.45, 0.5, 0.75], [0.46, 0.56, 0.59]], armR: [[0.45, 0.5, 0.75], [-0.46, 0.56, 0.59]] },
  /** Flying on her wings: lying on the wind, arms wide... */
  soar: { armL: [[-1, 0.12, 0.1], [-1, 0.35, 0.15]], armR: [[1, 0.12, 0.1], [1, 0.35, 0.15]], legL: [[-0.12, -1, -0.12], [0, -1, -0.35]], legR: [[0.12, -1, 0.05], [0, -1, -0.6]] },
  /** ...or both hands ahead, pushing. */
  push: { armL: [[-0.5, 0.4, 1], [0.1, 0.5, 1]], armR: [[0.5, 0.4, 1], [-0.1, 0.5, 1]], legL: [[-0.12, -1, -0.12], [0, -1, -0.35]], legR: [[0.12, -1, 0.05], [0, -1, -0.6]] },
  /** Strong: hands low in front, legs wide... */
  heave: { armL: [[-0.6, -0.8, 0.7], [0.15, -0.35, 1]], armR: [[0.6, -0.8, 0.7], [-0.15, -0.35, 1]], legL: [[-0.5, -1, 0.1], [-0.1, -1, 0]], legR: [[0.5, -1, 0.1], [0.1, -1, 0]] },
  /** ...then all the way up, over his head... */
  lift: { armL: [[-0.68, 1, 0.12], [0, 1, 0.12]], armR: [[0.68, 1, 0.12], [0, 1, 0.12]], legL: [[-0.5, -1, 0.1], [-0.1, -1, 0]], legR: [[0.5, -1, 0.1], [0.1, -1, 0]] },
  /** ...or both hands ahead against something that rolls, one foot back. */
  shove: { armL: [[-0.4, 0.05, 1], [0.05, 0.2, 1]], armR: [[0.4, 0.05, 1], [-0.05, 0.2, 1]], legL: [[-0.15, -0.9, 0.5], [0, -1, 0]], legR: [[0.15, -0.8, -0.7], [0, -1, -0.5]] },
} satisfies Record<HeroPose, Pose>;

/** What each hero puts on, and where it belongs. (The cape is made below: it moves.) */
const GEAR: Record<PlayableHero, Partial<Record<HeroGear, 'head' | 'hips' | 'hand' | 'arms' | 'legs'>>> = {
  zip: { goggles: 'head', reel: 'hips' },
  scoot: { helmet: 'head', wand: 'hand' },
  // (Her wings and her ribbon move by themselves: see Flutter.)
  kite: { mask: 'head' },
  // (Two of each: one for the left, and the same one mirrored.)
  tug: { mitts: 'arms', boots: 'legs' },
};

/** How he is turned while he stands or swings: toward the way he goes, but his face stays with us. */
const YAW = 0.5;
/** In the air he turns further, so the cape streams out behind him where we can see it. */
const YAW_AIR = 0.95;
const DOWN = new T.Vector3(0, -1, 0);
const UP = new T.Vector3(0, 1, 0);
/** Arms stretch a little, cartoon style, to reach past his big head. */
const REACH = 1.3;
const CAPE_LONG = 1.75;
const [ACROSS, ALONG] = [22, 11];
/** Kite's ribbon: so many points, this far apart. */
const [KNOTS, LINK] = [22, 0.2];

/** A direction that swings to where it should point. */
class Swing {
  readonly to = new T.Vector3();
  readonly now = new T.Vector3();
  private v = new T.Vector3();
  private a = new T.Vector3();
  constructor(
    d: V3,
    private stiffness: number,
    private damping: number,
  ) {
    this.now.copy(this.to.set(...d).normalize());
  }
  step(dt: number): void {
    const k = this.stiffness;
    this.a.copy(this.to).sub(this.now).multiplyScalar(k).addScaledVector(this.v, -2 * Math.sqrt(k) * this.damping);
    this.v.addScaledVector(this.a, dt);
    this.now.addScaledVector(this.v, dt);
  }
}

interface LimbParts {
  upper: T.Group;
  lower: T.Group;
  from: T.Vector3;
  long: [number, number];
  swing: [Swing, Swing];
}

/**
 * A WHOOSH SQUAD HERO in 3D. `container` is the invisible handle the game moves (its middle = the hips);
 * the 3D layer keeps the model on it, exactly like the 3D Bear. The rope belongs to the hero: `grab(x, y)`
 * shoots it to that spot on the stage, and it stays in his hand until `letGo()`.
 */
export class Hero3D implements Hero {
  readonly container: Phaser.GameObjects.Container;
  private body: HeroBody;
  private root = new T.Group();
  private inner = new T.Group();
  private head = new T.Group();
  private eyes: T.Object3D[] = [];
  private happyEyes: T.Object3D[] = [];
  private smile: T.Object3D;
  private mouth: T.Object3D;
  private limbs: Record<(typeof LIMBS)[number], LimbParts>;
  /** What takes the color the child picks: the cape, or the stripes of Kite's wings. */
  private paint: T.MeshStandardMaterial;
  private cloth?: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  private tail?: Tail;
  private wings: T.Group[] = [];
  private rope: T.Mesh;
  private slack: T.Mesh;
  private gear = new Map<HeroGear, T.Object3D[]>();
  private made: Array<{ dispose(): void }> = [];

  private q = {
    yaw: new Spring(YAW, 90, 0.6),
    pitch: new Spring(0, 120, 0.55),
    roll: new Spring(0, 110, 0.5),
    squash: new Spring(1, 320, 0.35),
    headX: new Spring(0, 130, 0.5),
    headY: new Spring(-YAW * 0.6, 110, 0.6),
    headZ: new Spring(0, 110, 0.45),
    reach: new Spring(1, 260, 0.7),
    reachL: new Spring(1, 260, 0.7),
    mouth: new Spring(0, 380, 0.6),
    lift: new Spring(0, 45, 0.45),
    wave: new Spring(0.05, 40, 0.8),
    spread: new Spring(1, 60, 0.5),
  };
  private t = 0;
  private now: HeroPose = 'stand';
  private joy = false;
  private hook?: { x: number; y: number };
  /** How far the rope has come: 0 = in the reel, 1 = at the hook. */
  private out = 0;
  private dizzyUntil = -1;
  /** Going around: from 1 down to 0. */
  private round = 0;
  private blinkAt = 2;
  private flutter = 0;
  /** How fast he walks (body lengths a second, + = to the right). */
  private pace = 0;
  private last?: { x: number; y: number };
  private first = 3;
  private hand = new T.Vector3();
  private p = new T.Vector3();
  private d = new T.Vector3();
  private e = new T.Quaternion();

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    private name: PlayableHero,
    options: HeroOptions,
  ) {
    const b = (this.body = HEROES[name]);
    const j = joints(b);
    this.root.add(this.inner);
    this.inner.add(this.piece(`${name}-torso`, false));
    const limb = (side: number, upper: string, lower: string, from: V3, long: [number, number], pose: Limb, k: number, c: number): LimbParts => {
      const hang = (key: string) => {
        const o = this.piece(`${name}-${key}`, upper.startsWith('arm'));
        if (side > 0) o.scale.x = -1;
        const g = new T.Group();
        g.add(o);
        this.inner.add(g);
        return g;
      };
      return { upper: hang(upper), lower: hang(lower), from: new T.Vector3(...from), long, swing: [new Swing(pose[0], k, c), new Swing(pose[1], k * 0.75, c * 0.85)] };
    };
    const arm = (s: number, pose: Limb) => limb(s, 'arm-upper', 'arm-lower', [s * j.shoulder.x, j.shoulder.y, 0], [b.arm[0], b.arm[1] + 0.02], pose, 170, 0.5);
    const leg = (s: number, pose: Limb) => limb(s, 'thigh', 'shin', [s * j.leg.x, 0, 0], [b.leg[0], b.leg[1]], pose, 150, 0.45);
    this.limbs = { armL: arm(-1, STAND.armL), armR: arm(1, STAND.armR), legL: leg(-1, STAND.legL), legR: leg(1, STAND.legR) };

    // The head and its face.
    this.head.position.y = j.neck;
    this.head.scale.setScalar(b.head);
    this.head.add(this.piece(`${name}-head`, true));
    this.inner.add(this.head);
    for (const [what, where] of Object.entries(GEAR[name]) as Array<[HeroGear, 'head' | 'hips' | 'hand' | 'arms' | 'legs']>) {
      if (where === 'arms' || where === 'legs') {
        const pair = [-1, 1].map((s) => {
          const o = this.piece(`${name}-${what}`, where === 'arms');
          if (s > 0) o.scale.x = -1;
          this.limbs[`${where === 'arms' ? 'arm' : 'leg'}${s < 0 ? 'L' : 'R'}`].lower.add(o);
          return o;
        });
        this.gear.set(what, pair);
        continue;
      }
      const o = this.piece(`${name}-${what}`, false);
      this.gear.set(what, [o]);
      if (where === 'hand') {
        // (Held upright in the mitten.)
        o.position.y = -b.arm[1] - 0.17;
        o.rotation.x = 1.1;
      }
      (where === 'head' ? this.head : where === 'hips' ? this.inner : this.limbs.armR.lower).add(o);
    }
    const face = (key: string, at: { x: number; y: number }, s: number): T.Object3D => {
      const o = this.piece(key, false);
      o.position.set(s * at.x, at.y, faceZ(at.x, at.y));
      this.head.add(o);
      return o;
    };
    for (const s of [-1, 1]) {
      const eye = face('eye', FACE.eye, s);
      // (Lying flat on the round face.)
      const out = new T.Vector3((s * FACE.eye.x) / FACE.size[0] ** 2, (FACE.eye.y - FACE.at) / FACE.size[1] ** 2, faceZ(FACE.eye.x, FACE.eye.y) / FACE.size[2] ** 2).normalize();
      eye.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), out);
      this.eyes.push(eye);
      const happy = face('eye-happy', FACE.eye, s);
      happy.scale.x = s;
      this.happyEyes.push(happy);
    }
    // (The others have goggles, a helmet or a mask there.)
    if (name === 'tug') for (const s of [-1, 1]) face('brow', FACE.brow, s).rotation.z = s * -0.2;
    this.smile = face('mouth-smile', FACE.mouth, 1);
    this.mouth = face('mouth-open', FACE.mouth, 1);

    this.paint = capeLook(options.cape);
    this.made.push(this.paint);
    if (name === 'kite') this.giveWings();
    else this.giveCape();
    // The rope, one unit long (stretched to fit), and the bit between his hand and the reel.
    const [rope, slack] = [ropeShape(0.075), ropeShape(0.05)];
    const look = ropeLook();
    this.rope = new T.Mesh(rope, look);
    this.slack = new T.Mesh(slack, look);
    for (const m of [this.rope, this.slack]) {
      m.frustumCulled = false;
      this.root.add(m);
    }
    this.rope.visible = this.slack.visible = false;
    this.made.push(rope, slack, look);

    this.container = scene.add.container(x, y).setScale(options.scale);
    setBaseScale(this.container, options.scale);
    const model: Model3D = { root: this.root, front: 1.7, back: 1.7, shadows: true, dispose: () => undefined };
    setModel(this.container, model);
    this.container.once(Phaser.GameObjects.Events.DESTROY, this.free, this);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.free, this);
    this.update(0, 16);
  }

  private piece(key: string, casts: boolean): T.Object3D {
    const o = pieces.get(this.name)!.get(`hero.${key}`)!.clone();
    o.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      const see = (m.material as T.Material).transparent;
      // (Only his head and arms throw shadows on him: fewer = faster.)
      m.castShadow = casts && !see;
      m.receiveShadow = !see;
      m.frustumCulled = false;
      if (m.material instanceof T.MeshBasicMaterial) m.material.toneMapped = false;
    });
    return o;
  }

  // --- what the game asks for ---------------------------------------------------------------------

  pose(pose: HeroPose): void {
    this.now = pose;
  }
  wear(what: HeroGear, on: boolean): void {
    for (const o of what === 'cape' ? [this.cloth] : (this.gear.get(what) ?? [])) if (o) o.visible = on;
    if (what === 'wings') for (const w of this.wings) w.visible = on;
    if (what === 'ribbon') this.tail?.show(on);
    // (With the mask on, her eyes lie a little further out.)
    if (what === 'mask') for (const e of [...this.eyes, ...this.happyEyes]) e.position.z = faceZ(FACE.eye.x, FACE.eye.y) + (on ? 0.07 : 0);
  }
  cape(color: number): void {
    this.paint.color.setHex(color);
    this.paint.emissive.setHex(color);
    // (It flaps once.)
    this.q.lift.v += 9;
  }
  ribbon(color: number): void {
    this.tail?.tint(color);
  }
  /** A big happy face. */
  happy(on: boolean): void {
    this.joy = on;
  }
  /** The rope shoots to this spot on the stage (call it again every frame if the spot moves). */
  grab(x: number, y: number): void {
    this.hook = { x, y };
  }
  letGo(): void {
    this.hook = undefined;
  }
  /** The rope has reached the hook. */
  get holding(): boolean {
    return !!this.hook && this.out >= 1;
  }
  /** Knees bent, ready to jump. */
  crouch(deep = 0.4): void {
    this.q.squash.target = 1 - 0.5 * deep;
  }
  loop(): void {
    if (!this.round) this.round = 1;
  }
  seat(i: number): { x: number; y: number } {
    const c = this.container;
    if (i === 2) this.head.localToWorld(this.p.set(0, 2.62, 0.1));
    else (this.wings[i % 2] ?? this.head).localToWorld(this.p.set((i % 2 ? 1 : -1) * (i > 2 ? 0.95 : 1.95), i > 2 ? 0.85 : 0.75, 0));
    // (From where the 3D layer has her now, back to her own middle.)
    this.root.worldToLocal(this.p);
    return { x: c.x + this.p.x * 100 * c.scaleX, y: c.y - this.p.y * 100 * c.scaleY };
  }
  jump(): void {
    this.q.squash.target = 1;
    this.q.squash.v = 4;
  }
  /** A soft landing: a squish, and he wobbles a bit, a little dizzy. */
  land(): void {
    this.q.squash.target = 1;
    this.q.squash.v = -5;
    this.q.headZ.v += 3;
    this.dizzyUntil = this.t + 0.65;
  }
  /** How he leans, following the rope (radians, + = his feet swing ahead to the right). */
  lean(angle: number): void {
    this.q.roll.target = angle;
  }

  // --- every frame -----------------------------------------------------------------------------------

  private update(_time: number, deltaMs: number): void {
    if (!this.container.active) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    this.t += dt;
    const { t, q, container: c } = this;
    const dizzy = Math.max(0, this.dizzyUntil - t);
    const still = this.now === 'stand' || this.now === 'cheer' || this.now === 'show' || this.now === 'blow' || this.now === 'cover' || this.now === 'heave' || this.now === 'lift';

    // How fast he moves (for the cape): body lengths a second.
    const vx = this.last && dt > 0 ? (this.wind.x + (c.x - this.last.x) / dt) / 100 / c.scaleX : 0;
    const vy = this.last && dt > 0 ? (c.y - this.last.y) / dt / 100 / c.scaleX : 0;
    this.last = { x: c.x, y: c.y };
    const fast = Math.min(1, Math.hypot(vx, vy) / 14);
    q.lift.target = Phaser.Math.Clamp(0.12 * Math.abs(vx) + 0.05 * vy, 0, 1.05) + (still ? 0.1 + 0.08 * Math.sin(t * 1.7) : 0);
    const breeze = this.now === 'show' ? 0.15 : fast;
    q.wave.target = 0.07 + 0.3 * breeze;
    this.flutter += dt * (2.5 + 13 * breeze);

    // Arms and legs.
    const pose: Pose = POSES[this.now];
    for (const k of LIMBS) for (const i of [0, 1] as const) this.limbs[k].swing[i].to.set(...(pose[k][i] as V3)).normalize();
    if (this.now === 'cheer') for (const s of ['armL', 'armR'] as const) this.limbs[s].swing[1].to.x += 0.45 * Math.sin(t * 14);
    if (this.now === 'skate') {
      // Push, glide, push, glide.
      const a = Math.sin(t * 7.5);
      for (const [k, s] of [['legL', a], ['legR', -a]] as const) {
        const [up, low] = this.limbs[k].swing;
        up.to.z += 0.55 * s;
        low.to.z += Math.min(0, s) * 0.9;
      }
      this.limbs.armL.swing[0].to.z += 0.35 * a;
      this.limbs.armR.swing[0].to.z -= 0.25 * a;
    }
    const strong = this.now === 'heave' || this.now === 'lift' || this.now === 'shove';
    this.pace = Phaser.Math.Linear(this.pace, this.name === 'tug' && (strong || this.now === 'stand') ? Phaser.Math.Clamp(vx, -3, 3) : 0, 1 - Math.exp(-dt * 9));
    if (Math.abs(this.pace) > 0.25) {
      // Stomp, stomp: his legs go in turn.
      const a = Math.sin(t * 11) * Math.min(1, Math.abs(this.pace));
      for (const [k, s] of [['legL', a], ['legR', -a]] as const) {
        this.limbs[k].swing[0].to.z += 0.75 * s;
        this.limbs[k].swing[1].to.z += Math.min(0, s) * 0.8;
      }
    }
    if (still && !strong) this.limbs.armL.swing[0].to.z += 0.08 * Math.sin(t * 2);
    if (dizzy) {
      // Arms going round to keep his balance.
      const a = t * 17;
      this.limbs.armL.swing[0].to.set(-1, 0.45 * Math.sin(a), 0.45 * Math.cos(a));
      this.limbs.armR.swing[0].to.set(1, -0.45 * Math.sin(a), -0.45 * Math.cos(a));
    }
    q.reachL.target = this.now === 'lift' ? 1.34 : this.now === 'shove' ? 1.15 : this.now === 'cover' ? 1.75 : 1;
    q.reach.target = this.hook ? REACH : q.reachL.target;
    if (this.now === 'show') q.lift.target += 0.42;
    const air = this.now === 'soar' || this.now === 'push';
    q.yaw.target = air ? 0.5 : this.now === 'cheer' || this.now === 'cover' ? 0.1 : this.now === 'show' ? (this.tail ? 0.12 : 2.45) : this.now === 'shove' ? 1.1 : strong ? 0.1 + 0.16 * this.pace : still ? (Math.abs(this.pace) > 0.25 ? 0.9 * Math.sign(this.pace) : YAW) : YAW_AIR;
    q.headY.target = -q.yaw.target * (this.now === 'show' ? 0.55 : 0.6) + (this.now === 'stand' ? 0.12 * Math.sin(t * 0.7) : 0);
    q.headX.target = this.now === 'hang' || this.now === 'hangUp' ? -0.08 : air ? -0.72 : still ? 0.03 * Math.sin(t * 2.1) : -0.05;
    q.headZ.target = dizzy ? 0.16 * Math.sin(t * 13) : this.hook ? 0.14 : 0.04 * Math.sin(t * 1.1);
    q.pitch.target = this.now === 'fly' ? 0.12 : this.now === 'skate' ? 0.16 : air ? 0.85 : 0;
    q.mouth.target = (this.now === 'stand' || this.now === 'show' || this.now === 'blow' || this.now === 'cover') && !this.joy ? 0 : 1;
    if (this.now !== 'hang' && this.now !== 'hangUp' && this.now !== 'skate' && !air) q.roll.target = 0;
    q.spread.target = air ? 1.55 : this.now === 'stand' ? 1 : 1.2;
    this.round = Math.max(0, this.round - dt / 0.85);

    if (this.hook) this.out = Math.min(1, this.out + dt / 0.16);
    else this.out = Math.max(0, this.out - dt / 0.14);
    for (const s of Object.values(q)) for (let i = 0; i < 2; i++) s.step(dt / 2);

    // Turned, leaning, squashed (his feet stay on the ground).
    const sq = q.squash.value + (still ? 0.012 * Math.sin(t * 3) : 0);
    const down = joints(this.body).hips;
    this.inner.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.inner.position.y = -down * (1 - sq);
    this.inner.rotation.set(q.pitch.value, q.yaw.value, q.roll.value + Math.PI * 2 * Phaser.Math.Easing.Sine.InOut(this.round && 1 - this.round), 'ZYX');
    this.inner.updateMatrix();
    this.head.rotation.set(q.headX.value, q.headY.value, q.headZ.value, 'YXZ');

    if (this.hook) {
      // The arm with the rope points at the hook, whichever way he is turned.
      this.toHook(this.p).applyMatrix4(this.limbs.armR.upper.parent!.matrix.clone().invert()).sub(this.limbs.armR.from).normalize();
      const [a, b] = this.limbs.armR.swing;
      b.to.copy(this.p);
      a.to.copy(this.p).add(this.d.set(0.55, -0.15, 0.1)).normalize();
    }
    for (const k of LIMBS) this.placeLimb(k, dt);
    if (this.gear.has('reel')) this.placeRope();
    this.placeCape();
    this.placeWings(vy, still, dt);

    // The face.
    if (t > this.blinkAt + 0.13) this.blinkAt = t + 2 + Math.random() * 3;
    const shut = t > this.blinkAt || this.now === 'cover' ? 0.1 : 1;
    const joy = this.joy && !dizzy;
    // (The very first pictures show every piece once, so nothing stutters later.)
    const all = this.first > 0;
    if (all) this.first--;
    for (const e of this.eyes) {
      e.visible = all || !joy;
      e.scale.y = shut;
    }
    for (const e of this.happyEyes) e.visible = all || joy;
    const open = q.mouth.value;
    this.mouth.visible = all || open > 0.15;
    this.mouth.scale.set(0.8 + 0.2 * open, Math.max(0.15, open), 1);
    this.smile.visible = all || open <= 0.15;
  }

  /** While the world slides past and he stays in place: how fast he really goes (stage px a second). */
  readonly wind = { x: 0 };

  private placeLimb(k: (typeof LIMBS)[number], dt: number): void {
    const l = this.limbs[k];
    const long = k === 'armR' ? this.q.reach.value : k === 'armL' ? this.q.reachL.value : 1;
    const at = this.p.copy(l.from);
    [l.upper, l.lower].forEach((g, i) => {
      l.swing[i].step(dt / 2);
      l.swing[i].step(dt / 2);
      this.d.copy(l.swing[i].now).normalize();
      g.position.copy(at);
      g.quaternion.setFromUnitVectors(DOWN, this.d);
      g.scale.y = long;
      at.addScaledVector(this.d, l.long[i] * long);
    });
    if (k === 'armR') this.hand.copy(at).addScaledVector(this.d, 0.15 * long).applyMatrix4(this.inner.matrix);
  }

  /** Where the hook is, from his hips (units). */
  private toHook(into: T.Vector3): T.Vector3 {
    const c = this.container;
    return into.set((this.hook!.x - c.x) / 100 / c.scaleX, (c.y - this.hook!.y) / 100 / c.scaleY, 0);
  }

  private tip = new T.Vector3();
  private placeRope(): void {
    this.rope.visible = this.slack.visible = this.out > 0.01 || this.first > 0;
    if (!this.rope.visible) return;
    if (this.hook) this.toHook(this.tip);
    lay(this.rope, this.hand, this.d.copy(this.hand).lerp(this.tip, this.out), this.e);
    const b = this.body;
    this.p.set(Math.sin(0.62) * (b.wide + 0.2), 0.2 * b.tall, Math.cos(0.62) * (b.wide * b.deep + 0.2)).applyMatrix4(this.inner.matrix);
    lay(this.slack, this.hand, this.p, this.e);
  }

  /** The cape: a sheet whose points are placed anew every frame. */
  private giveCape(): void {
    const cloth = new T.BufferGeometry();
    cloth.setAttribute('position', new T.BufferAttribute(new Float32Array((ACROSS + 1) * (ALONG + 1) * 3), 3).setUsage(T.DynamicDrawUsage));
    const faces: number[] = [];
    for (let v = 0; v < ALONG; v++)
      for (let u = 0; u < ACROSS; u++) {
        const i = v * (ACROSS + 1) + u;
        faces.push(i, i + ACROSS + 1, i + 1, i + 1, i + ACROSS + 1, i + ACROSS + 2);
      }
    cloth.setIndex(faces);
    this.cloth = new T.Mesh(cloth, this.paint);
    this.cloth.receiveShadow = true;
    this.cloth.frustumCulled = false;
    this.inner.add(this.cloth);
    this.made.push(cloth);
  }

  /** Kite's wings on her back, and the long ribbon. */
  private giveWings(): void {
    for (const s of [-1, 1]) {
      const w = this.piece('kite-wing', true);
      if (s > 0) w.scale.x = -1;
      w.traverse((o) => {
        if (o instanceof T.Mesh && (o.material as T.Material).name === 'paint') o.material = this.paint;
      });
      const joint = new T.Group();
      joint.position.set(s * 0.2, 0.92, -0.48);
      joint.add(w);
      this.inner.add(joint);
      this.wings.push(joint);
    }
    this.tail = new Tail([1, 2, 3].map((i) => this.piece(`kite-bow-${i}`, false)));
    this.root.add(this.tail.group);
    this.made.push(this.tail);
  }

  private placeWings(vy: number, still: boolean, dt: number): void {
    if (!this.tail) return;
    const { t, q } = this;
    // They beat faster on the way up, and fold back a little while she stands.
    const beat = still ? 0.1 * Math.sin(t * 2.2) : 0.24 * Math.sin(t * (vy < -1.5 ? 15 : 6.5));
    this.wings.forEach((w, i) => {
      const s = i ? 1 : -1;
      w.rotation.y = s * ((still ? 0.24 : 0.04) + beat + 0.35 * (q.lift.value - 0.2));
      w.scale.setScalar(q.spread.value);
    });
    const c = this.container;
    this.p.set(0, 0.1, -0.5).applyMatrix4(this.inner.matrix);
    this.tail.move(this.p, { x: c.x / 100 / c.scaleX, y: -c.y / 100 / c.scaleY }, this.wind.x / 100 / c.scaleX, still ? -joints(this.body).hips + 0.08 : undefined, t, dt);
  }

  private placeCape(): void {
    if (!this.cloth) return;
    const at = capeShape(this.body, CAPE_LONG, { lift: this.q.lift.value, wave: this.q.wave.value, phase: this.flutter });
    const g = this.cloth.geometry;
    const p = g.attributes.position;
    let i = 0;
    for (let v = 0; v <= ALONG; v++) for (let u = 0; u <= ACROSS; u++) p.setXYZ(i++, ...at(u / ACROSS, v / ALONG));
    p.needsUpdate = true;
    g.computeVertexNormals();
  }

  private free(): void {
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.free, this);
    this.root.removeFromParent();
    for (const m of this.made.splice(0)) m.dispose();
  }
}

/**
 * KITE'S RIBBON: a chain of points that hangs from her back. The wind and her own flying pull it along, so it
 * draws every turn she makes behind her; the little bows ride on it.
 */
class Tail {
  readonly group = new T.Group();
  private at: T.Vector3[] = [];
  private before: T.Vector3[] = [];
  private shape = new T.BufferGeometry();
  private look = capeLook(0xff7f6b);
  private where?: { x: number; y: number };
  private d = new T.Vector3();
  private side = new T.Vector3();

  constructor(private bows: T.Object3D[]) {
    for (let i = 0; i < KNOTS; i++) {
      this.at.push(new T.Vector3(-0.1 * i, -LINK * i, 0));
      this.before.push(this.at[i].clone());
    }
    this.shape.setAttribute('position', new T.BufferAttribute(new Float32Array(KNOTS * 2 * 3), 3).setUsage(T.DynamicDrawUsage));
    const faces: number[] = [];
    for (let i = 0; i < KNOTS - 1; i++) faces.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    this.shape.setIndex(faces);
    const strip = new T.Mesh(this.shape, this.look);
    strip.frustumCulled = false;
    this.group.add(strip, ...bows);
  }
  show(on: boolean): void {
    this.group.visible = on;
  }
  tint(color: number): void {
    this.look.color.setHex(color);
    this.look.emissive.setHex(color);
  }
  dispose(): void {
    this.shape.dispose();
    this.look.dispose();
  }

  /** `from` = where it's tied on; `she` = where she is on the stage; `wind` = how fast she flies; `ground` = how low it may hang (all in units). */
  move(from: T.Vector3, she: { x: number; y: number }, wind: number, ground: number | undefined, t: number, dt: number): void {
    const { at, before, d } = this;
    // (She moved: from her point of view, the ribbon stayed behind.)
    const [dx, dy] = this.where ? [she.x - this.where.x, she.y - this.where.y] : [0, 0];
    this.where = { x: she.x, y: she.y };
    const far = Math.hypot(dx, dy) > 3;
    const blow = 1.5 + wind * 2.6;
    for (let i = 1; i < KNOTS; i++) {
      const p = at[i];
      if (!far) {
        p.x -= dx;
        p.y -= dy;
        before[i].x -= dx;
        before[i].y -= dy;
      }
      d.copy(p).sub(before[i]).multiplyScalar(0.93);
      before[i].copy(p);
      p.add(d);
      p.x -= blow * dt * dt;
      p.y += (-9 + (4 + wind * 2.2) * Math.sin(t * 7 - i * 0.62)) * dt * dt;
      p.z = from.z - 0.02 * i;
    }
    at[0].copy(from);
    for (let n = 0; n < 8; n++) {
      for (let i = 1; i < KNOTS; i++) {
        d.copy(at[i]).sub(at[i - 1]);
        const off = (d.length() - LINK) / (d.length() || 1);
        const share = i === 1 ? 1 : 0.5;
        at[i].addScaledVector(d, -off * share);
        if (i > 1) at[i - 1].addScaledVector(d, off * 0.5);
      }
      if (ground !== undefined) for (let i = 1; i < KNOTS; i++) at[i].y = Math.max(at[i].y, ground + 0.03 * Math.sin(i));
    }
    const pos = this.shape.attributes.position;
    for (let i = 0; i < KNOTS; i++) {
      d.copy(at[Math.min(KNOTS - 1, i + 1)]).sub(at[Math.max(0, i - 1)]).normalize();
      // (Its flat side turns slowly, like a real ribbon.)
      const a = 0.35 + 0.5 * Math.sin(i * 0.55 - t * 3);
      this.side.set(-d.y * Math.cos(a), d.x * Math.cos(a), Math.sin(a)).multiplyScalar(0.11);
      const p = at[i];
      pos.setXYZ(i * 2, p.x + this.side.x, p.y + this.side.y, p.z + this.side.z);
      pos.setXYZ(i * 2 + 1, p.x - this.side.x, p.y - this.side.y, p.z - this.side.z);
      const bow = this.bows[[8, 13, KNOTS - 2].indexOf(i)];
      if (bow) {
        bow.position.copy(p);
        bow.rotation.z = Math.atan2(d.y, d.x) + Math.PI / 2;
      }
    }
    pos.needsUpdate = true;
    this.shape.computeVertexNormals();
  }
}

/** Puts a rope (one unit long) between two points. */
function lay(rope: T.Mesh, from: T.Vector3, to: T.Vector3, turn: T.Quaternion): void {
  const long = Math.max(0.001, from.distanceTo(to));
  rope.position.copy(from);
  rope.quaternion.copy(turn.setFromUnitVectors(UP, to.clone().sub(from).divideScalar(long)));
  rope.scale.set(1, long, 1);
}

/** A rope one unit long, with a bright thread winding around it. */
function ropeShape(r: number): T.BufferGeometry {
  const g = new T.CylinderGeometry(r, r, 1, 12, 36, true).translate(0, 0.5, 0);
  const p = g.attributes.position;
  const colors: number[] = [];
  const [orange, cream] = [new T.Color('#ff8a4c'), new T.Color('#fff3df')];
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)) / (Math.PI * 2);
    colors.push(...(Phaser.Math.Wrap(a + p.getY(i) * 6, 0, 1) < 0.25 ? cream : orange).toArray());
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return g;
}
