import Phaser from 'phaser';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import bearUrl from '../../assets/models/bear.glb?url';
import smallUrl from '../../assets/models/bear-small.glb?url';
import { imageSize } from '../../manifests/images';
import { addArt, setBaseScale } from '../art';
import type { Bear, BearOptions, BearPose } from '../ui/Bear';
import { RIGS } from '../ui/puppetRigs';
import { Spring } from '../ui/spring';
import { bearMaterials } from './bearMaterials';
import { HELD_3D, type Held, type Model3D, setModel } from './Model3D';

// --- the model files ------------------------------------------------------------------------

let files: { full: T.Object3D; small: T.Object3D } | undefined;

/** Loads Bear's two finished models (once; they stay ready like the flat Bear's pictures). */
export async function loadBearModels(): Promise<void> {
  if (files) return;
  const loader = new GLTFLoader();
  const [full, small] = await Promise.all([bearUrl, smallUrl].map((url) => loader.loadAsync(url)));
  files = { full: full.scene.getObjectByName('bear')!, small: small.scene.getObjectByName('bear')! };
}

type Materials = ReturnType<typeof bearMaterials>;
/** Only these throw live shadows (his head and arms, onto his bib and tummy); fewer = faster. */
const CASTS = /^(face|ear|arm|hat-(dome|brim))/;

/** A fresh Bear from the model file, dressed in his materials. */
function dressed(small: boolean): { body: T.Object3D; materials: Materials } {
  const materials = bearMaterials(small);
  const body = clone(small ? files!.small : files!.full);
  body.traverse((o) => {
    o.frustumCulled = false;
    if (!(o instanceof T.Mesh)) return;
    const name = (o.material as T.Material).name;
    o.material = materials[name];
    if (small) return;
    o.castShadow = CASTS.test(o.name);
    o.receiveShadow = name !== 'white' && name !== 'mouth';
  });
  return { body, materials };
}

/**
 * Both Bears with EVERYTHING showing (both poses, open mouth, hat). The 3D layer draws this
 * once while the game loads, so the iPad has every piece ready; otherwise it stalls for a
 * moment the first time a pose or the hat appears. Keep the result: it holds the pieces.
 */
export function rehearsalBears(): { root: T.Object3D; materials: T.Material[] } {
  const root = new T.Group();
  const all = [false, true].map(dressed);
  for (const { body } of all) root.add(body);
  return { root, materials: all.flatMap((b) => Object.values(b.materials)) };
}

// --- his measurements (3D units, y up; the same joints as the flat Bear) ----------------------

const WAIST = -1;
const NECK_UP = 0.62 - WAIST;
const FLOOR = -2.02;
const UPPER_ARM = 0.7;
const LOWER_ARM = 0.7;
const DEG = Math.PI / 180;
/** Food in his paws: this far in front of his middle, and nearer when it's up at his mouth. */
const HOLD_Z = 1.5;
const HOLD_Z_MOUTH = 1.95;
/** (The camera looks down a little, so what is nearer shows lower: paws go up by this much of their z.) */
const HOLD_UP = 0.105;
/** The flat Bear's neck and nose (stage px), so hats and bubbles land in the same spots. */
const NECK_Y = -70;
const NOSE_Y = -88;
/** How much of his body shows when he swims (from the top), like the flat Bear. */
const SWIM_CUT = 0.58;
/** Hats that exist in 3D. Any other hat is a flat card on his head for now. */
const HATS_3D: Record<string, string> = { 'construction.hard-hat': 'hard-hat', 'farm.straw-hat': 'straw-hat', 'winter.hat': 'wool-hat', 'city.cap': 'city-cap', 'rescue.helmet': 'fire-helmet', 'train.cap': 'engine-cap', 'airport.cap': 'pilot-cap' };

type V3 = [number, number, number];
/** Where his paws rest (right paw; the left one mirrors it), which way the palms face, how far he is turned. */
const POSES: Record<BearPose, { body: 'sit' | 'stand'; paw: V3; palm: V3; yaw: number }> = {
  sit: { body: 'sit', paw: [0.62, -0.38, 1.22], palm: [0, 0.8, 0.6], yaw: 0 },
  stand: { body: 'stand', paw: [1.42, -0.72, 0.42], palm: [-0.7, 0, 0.7], yaw: 0 },
  // Paws up on a steering wheel, turned a little toward the way the vehicles drive (right),
  // but not so far that the cab's window hides his face.
  drive: { body: 'sit', paw: [0.5, 0.0, 1.5], palm: [-0.35, -0.25, 1], yaw: 0.35 },
};

const clamp = Phaser.Math.Clamp;
const spring = (stiffness: number, damping: number, v = 0) => new Spring(v, stiffness, damping);

/**
 * THE 3D BEAR: does everything the flat PuppetBear does (see ui/Bear.ts), so games can't
 * tell the difference. `container` is his invisible handle: games move, scale and fade it
 * as always and the 3D layer keeps the model on it. Each frame every joint has a wish
 * (look there, paw up here) and springs carry it there, as on the approved page.
 */
export class Bear3D implements Bear {
  readonly container: Phaser.GameObjects.Container;
  readonly model: Model3D;
  /** Follows his head on the stage; flat hats sit in it. */
  private headHandle: Phaser.GameObjects.Container;
  private inner = new T.Group(); // turning and squashing
  private part = new Map<string, T.Object3D>();
  private materials: Materials;
  private arms: Array<{ side: number; bones: T.Object3D[]; home: T.Vector3 }>;
  private paws: Array<{ at: Spring[]; palm: T.Vector3; want: T.Vector3 }>;
  private lickPath: V3[];
  private hats: Array<{ hat: T.Object3D; handle: Phaser.GameObjects.Image; size: number }> = [];

  private q = {
    yaw: spring(60, 0.8),
    turn: spring(80, 0.65),
    tilt: spring(100, 0.5),
    nod: spring(170, 0.55),
    lean: spring(90, 0.5),
    roll: spring(90, 0.45),
    earL: spring(220, 0.25),
    earR: spring(220, 0.25),
    mouth: spring(520, 0.65),
    jaw: spring(420, 0.6),
    cheekL: spring(260, 0.45),
    cheekR: spring(260, 0.45),
    grin: spring(140, 0.7),
    brow: spring(220, 0.45),
    lid: spring(300, 0.8),
    lookX: spring(300, 0.8),
    lookY: spring(300, 0.8),
    footL: spring(190, 0.35),
    footR: spring(190, 0.35),
    belly: spring(210, 0.22),
    air: spring(200, 0.6),
  };

  private t = 0;
  private now: BearPose;
  private watching?: { x: number; y: number };
  private grabby = false;
  private held?: { food: Phaser.GameObjects.Container; half: number; at: Held };
  private open = false;
  private joy = false;
  private swimming = false;
  // Moments, as "until when" / "since when" in Bear's own seconds.
  private chewUntil = -1;
  private clapSince = -99;
  private waveUntil = -1;
  private blinkAt = 2.4;
  private earAt = 3.5;
  private idleAt = 6;
  private idle: 'feet' | 'peek' = 'feet';
  private lastY?: number;
  private airUntil = -1;
  private water = new T.Plane();
  private alive = true;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    options: BearOptions,
  ) {
    const small = !!options.small;
    this.now = options.pose ?? 'sit';
    const { body, materials } = dressed(small);
    this.materials = materials;

    const root = new T.Group();
    root.add(this.inner);
    this.inner.add(body);
    body.traverse((o) => this.part.set(o.name, o));
    this.lickPath = body.userData.lick as V3[];
    for (const hat of Object.values(HATS_3D)) this.get(hat).visible = false;

    this.arms = [-1, 1].map((side) => {
      const k = side < 0 ? 'l' : 'r';
      return { side, bones: [`shoulder-${k}`, `elbow-${k}`, `wrist-${k}`].map((n) => this.get(n)), home: new T.Vector3(side * 0.98, 0.32 - WAIST, 0.12) };
    });
    const rest = POSES[this.now];
    this.paws = [-1, 1].map((side) => ({
      at: [side * rest.paw[0], rest.paw[1], rest.paw[2]].map((v) => spring(150, 0.62, v)),
      palm: new T.Vector3(...rest.palm),
      want: new T.Vector3(),
    }));
    this.q.yaw.value = rest.yaw;

    this.headHandle = scene.add.container(0, NECK_Y);
    this.container = scene.add.container(x, y, [this.headHandle]);
    setBaseScale(this.container, 1);
    this.model = { root, front: 2.3, back: 1.5, shadows: !small, placed: (a, n) => this.placed(a, n), dispose: () => this.dispose() };
    setModel(this.container, this.model);

    this.pose(this.now);
    this.update(0, 0);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  // --- what games ask for (same words as the flat Bear) ----------------------------------------

  pose(pose: BearPose): void {
    this.now = pose;
    const body = POSES[pose].body;
    for (const b of ['sit', 'stand']) for (const n of ['body', 'bib', 'hem']) this.get(`${n}-${b}`).visible = b === body;
  }

  watch(x: number, y: number): void {
    this.watching = { x, y };
  }
  stopWatching(): void {
    this.watching = undefined;
  }

  reach(on: boolean): void {
    this.grabby = on;
  }

  hold(food: Phaser.GameObjects.Container, half: number): void {
    this.held = { food, half: half / food.scaleX, at: { by: this.model, z: HOLD_Z } };
    food.setData(HELD_3D, this.held.at);
    this.grabby = false;
  }
  letGo(): void {
    if (this.held?.food.active) this.held.food.data.remove(HELD_3D);
    this.held = undefined;
  }

  mouthOpen(): void {
    this.open = true;
    this.chewUntil = -1;
  }
  mouthClosed(): void {
    if (this.open) this.chewUntil = this.t + 0.9; // something went in: munch, munch
    this.open = false;
  }
  nod(): void {
    this.q.nod.v += 1.6;
  }

  happy(): void {
    this.joy = true;
    this.grabby = false;
    this.open = false;
    this.clapSince = this.t;
  }

  wave(ms = 1800): void {
    this.waveUntil = this.t + ms / 1000;
    this.q.earL.v += 100;
  }

  normal(): void {
    this.joy = false;
    this.open = false;
  }

  wear(key: string): Phaser.GameObjects.Image {
    const img = addArt(this.scene, 0, -232, key).setOrigin(0.5, 0.9).setAngle(-8);
    this.headHandle.add(img);
    const name = HATS_3D[key];
    if (name) {
      // The picture is only the hat's handle: the real hat shows, the picture never does.
      img.addRenderStep(() => undefined, 0);
      img.setData('hidden3d', true);
      this.hats.push({ hat: this.get(name), handle: img, size: img.scaleX });
    }
    return img;
  }

  nose(): { x: number; y: number } {
    const m = this.headHandle.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty + NOSE_Y * this.container.scaleY };
  }

  swim(on: boolean): void {
    this.swimming = on;
    for (const m of Object.values(this.materials)) m.clippingPlanes = on ? [this.water] : null;
  }

  get waistY(): number {
    const h = imageSize('bear.body').height;
    return RIGS.bear.body.py - h * RIGS.bear.body.oy + h * SWIM_CUT;
  }

  hop(height = 28): void {
    const y = this.container.y;
    this.scene.tweens.add({ targets: this.container, y: y - height, duration: 140, yoyo: true, ease: 'Quad.easeOut', onComplete: () => this.container.setY(y) });
    this.q.earL.v += 140;
    this.q.earR.v -= 140;
  }

  blinkNow(): void {
    this.blinkAt = this.t;
  }

  destroy(): void {
    this.alive = false;
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  // --- every frame: decide what each joint wants --------------------------------------------------

  private update(_t: number, deltaMs: number): void {
    if (!this.alive || !this.container.active) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    this.t += dt;
    const { t, q } = this;
    const pose = POSES[this.now];
    const want = (o: Partial<Record<keyof typeof q, number>>) => {
      for (const [k, v] of Object.entries(o)) q[k as keyof typeof q].target = v;
    };

    // At rest in his pose; whatever he's doing then changes it.
    const sway = Math.sin(t * 0.8);
    want({ yaw: pose.yaw, turn: -pose.yaw * 0.95, tilt: 2 * sway, nod: 0, lean: 0, roll: 0.012 * sway, mouth: 0, jaw: 0, cheekL: 0, cheekR: 0 });
    want({ grin: this.joy ? 1 : 0, brow: 0, lid: 0, lookX: 0, lookY: 0, footL: 0, footR: 0, belly: 0, air: 0 });
    this.paws.forEach((_p, i) => {
      const s = i ? 1 : -1;
      const bump = this.now === 'drive' ? 0.05 * Math.sin(t * 2.2) * s : 0.02 * sway; // small turns of the wheel
      this.paw(i, s * pose.paw[0], pose.paw[1] + bump, pose.paw[2], s * pose.palm[0], pose.palm[1], pose.palm[2]);
    });

    let busy = false;
    let lick: number | undefined;
    if (this.watching) {
      busy = true;
      const m = this.headHandle.getWorldTransformMatrix();
      const size = Math.max(0.05, Math.hypot(m.a, m.b));
      const dx = (this.watching.x - m.tx) / size;
      const dy = (this.watching.y - (m.ty - 130 * size)) / size;
      want({
        turn: clamp(dx / 700, -0.45, 0.45) - pose.yaw * 0.6,
        tilt: clamp(-dx / 160, -3, 3),
        nod: clamp(dy / 1600, -0.16, 0.2),
        lookX: clamp(dx / 1100, -0.26, 0.26),
        lookY: clamp(-dy / 1200, -0.24, 0.2),
        brow: 0.4,
      });
    }
    if (this.grabby) {
      busy = true;
      want({ lean: 0.1, brow: 0.8, grin: 0.6 });
      this.paws.forEach((_p, i) => {
        const s = i ? 1 : -1;
        const g = Math.sin(t * 16 + i * 1.4);
        this.paw(i, s * (0.95 + 0.1 * g), 0.75 + 0.16 * g, 1.65, -s * 0.3, 0.2, 1);
      });
    }
    if (this.held && !this.held.food.active) this.held = undefined;
    if (this.held) {
      busy = true;
      const { food, half, at } = this.held;
      const c = this.container;
      const x = (food.x - c.x) / 100 / c.scaleX;
      const y = (c.y - food.y) / 100 / c.scaleY;
      at.z = HOLD_Z + (HOLD_Z_MOUTH - HOLD_Z) * clamp((y + 0.4) / 0.9, 0, 1);
      const side = Math.max(0.3, (half * food.scaleX) / 100 / c.scaleX) + 0.06;
      want({ nod: 0.1, lookY: -0.16, grin: 0.8, brow: 0.5 });
      this.paws.forEach((_p, i) => {
        const s = i ? 1 : -1;
        this.paw(i, x + s * side, y - 0.05 + at.z * HOLD_UP, at.z + 0.02, -s, 0.1, 0.25);
      });
    }
    if (this.open) {
      busy = true;
      want({ mouth: 1.05, jaw: 0.95, brow: 0.7 });
    }
    if (t < this.chewUntil) {
      busy = true;
      const c = Math.sin((this.chewUntil - t) * 15);
      want({ jaw: 0.16 + 0.24 * Math.max(0, c), cheekL: 0.75 + 0.25 * c, cheekR: 0.75 + 0.25 * c, grin: 0.9 });
    }
    if (t < this.waveUntil) {
      busy = true;
      want({ tilt: -6, roll: -0.05, brow: 0.8, grin: 0.9, mouth: 0.6, jaw: 0.5 });
      this.paw(1, 1.72 + 0.3 * Math.sin(t * 11), 1.22 - 0.08 * Math.abs(Math.sin(t * 11)), 0.75, 0, 0, 1);
    }
    const clap = t - this.clapSince;
    if (clap < 1.2) {
      busy = true;
      const n = Math.floor(clap / 0.15);
      const together = n % 2 === 0;
      want({ mouth: 0.55, jaw: 0.5, tilt: 4 * Math.sin(clap * 9), footL: 0.16 * Math.sin(t * 18), footR: -0.16 * Math.sin(t * 18) });
      this.paws.forEach((_p, i) => {
        const s = i ? 1 : -1;
        this.paw(i, s * (together ? 0.34 : 0.85), together ? 0.06 : 0, 1.62, -s, 0.1, 0.1);
      });
      if (together && Math.floor((clap - dt) / 0.15) !== n) {
        q.belly.v += 0.25;
        q.earL.v += 70;
        q.earR.v -= 70;
      }
    } else if (clap < 2.1) {
      busy = true;
      lick = (clap - 1.2) * 14;
    }

    // Off the ground (hopping, jumping): paws fly up, feet dangle, and a squish on landing.
    const y = this.container.y;
    const speed = dt > 0 && this.lastY !== undefined ? (y - this.lastY) / dt : 0;
    this.lastY = y;
    if (this.now === 'stand' && Math.abs(speed) > 90) {
      if (t > this.airUntil) for (const p of this.paws) p.at[1].v += 9; // take-off!
      this.airUntil = t + 0.15;
    }
    if (t < this.airUntil) {
      busy = true;
      want({ air: speed < 0 ? 0.09 : 0.04, footL: 0.5, footR: 0.5, brow: 0.8, grin: 0.8 });
      this.paws.forEach((_p, i) => this.paw(i, (i ? 1 : -1) * 1.75, 0.95, 0.8, 0, 0, 1));
    }

    // Small things he does by himself.
    if (busy) this.idleAt = t + 4;
    else if (t > this.idleAt) {
      const u = t - this.idleAt;
      if (this.idle === 'feet' && pose.body === 'sit') want({ footL: 0.2 * Math.sin(t * 9), footR: -0.2 * Math.sin(t * 9) });
      if (this.idle === 'peek' && this.now !== 'drive') {
        const s = u < 0.9 ? -1 : 1;
        want({ turn: 0.42 * s, lookX: 0.2 * s, tilt: -4 * s, brow: 0.5 });
      }
      if (u > 1.9) {
        this.idle = Math.random() < 0.5 ? 'feet' : 'peek';
        this.idleAt = t + 4 + Math.random() * 4;
      }
    }

    for (let i = 0; i < 2; i++) {
      for (const s of Object.values(q)) s.step(dt / 2);
      for (const p of this.paws) for (const s of p.at) s.step(dt / 2);
    }
    for (const p of this.paws) p.palm.lerp(p.want, 1 - Math.exp(-12 * dt));
    this.show(lick);
  }

  private paw(i: number, x: number, y: number, z: number, px: number, py: number, pz: number): void {
    const p = this.paws[i];
    p.at[0].target = x;
    p.at[1].target = y;
    p.at[2].target = z;
    p.want.set(px, py, pz);
  }

  // --- every frame: move the model's joints there ---------------------------------------------------

  private show(lick?: number): void {
    const { t, q } = this;
    const v = (k: keyof typeof q) => q[k].value;
    const breath = Math.sin(t * 2.6);

    // Turn, and stretch in the air / squash on landing, with his feet staying on the floor.
    const stretch = clamp(v('air'), -0.12, 0.12);
    this.inner.rotation.y = v('yaw');
    this.inner.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
    this.inner.position.y = FLOOR * -stretch;

    const chest = this.get('chest');
    const belly = v('belly');
    chest.rotation.set(v('lean'), 0, -v('roll'));
    chest.scale.set(1 + breath * 0.006 + belly * 0.35, 1 + breath * 0.012 - belly * 0.15, 1 + breath * 0.014 + belly * 0.55);
    chest.updateMatrix();
    const head = this.get('head');
    head.scale.set(1 / chest.scale.x, 1 / chest.scale.y, 1 / chest.scale.z);
    head.position.y = NECK_UP + breath * 0.02;
    head.rotation.set(v('nod') - v('lean') * 0.5, v('turn'), -v('tilt') * DEG + v('roll') * 0.6);
    this.get('ear-l').rotation.set(v('nod') * -0.4, 0, -v('earL') * DEG);
    this.get('ear-r').rotation.set(v('nod') * -0.4, 0, -v('earR') * DEG);
    if (POSES[this.now].body === 'sit') {
      this.get('sit-foot-l').rotation.set(-Math.abs(v('footL')) * 0.5, 0, v('footL') * 1.1);
      this.get('sit-foot-r').rotation.set(-Math.abs(v('footR')) * 0.5, 0, v('footR') * 1.1);
    } else {
      this.get('stand-foot-l').rotation.set(Math.abs(v('footL')) * 0.8, 0, -v('footL') * 0.35);
      this.get('stand-foot-r').rotation.set(Math.abs(v('footR')) * 0.8, 0, v('footR') * 0.35);
    }
    // The flat handle on his head follows along (hats, and nose() for bubbles).
    this.headHandle.setPosition(v('turn') * 25, NECK_Y - breath * 2).setAngle(v('tilt') + v('roll') * -30);

    this.arms.forEach((a, i) => this.bendArm(a, i));
    this.showFace(lick);

    for (const h of this.hats) {
      const on = h.handle.active && h.handle.visible;
      h.hat.visible = on && h.handle.scaleX > 0.001;
      if (h.hat.visible) h.hat.scale.setScalar((1.1 * h.handle.scaleX) / h.size);
    }
    this.hats = this.hats.filter((h) => h.handle.active);
  }

  private showFace(lick?: number): void {
    const { t, q } = this;
    const mouth = clamp(q.mouth.value, 0, 1.1);
    const jaw = clamp(q.jaw.value, 0, 1.1);
    const grin = clamp(q.grin.value, 0, 1.2);
    const cheeks = [clamp(q.cheekL.value, 0, 1.2), clamp(q.cheekR.value, 0, 1.2)];
    const open = mouth > 0.12;
    const face = this.get('face') as T.Mesh;
    // The open mouth's shape was made with the jaw this far down.
    [open ? Math.min(1, mouth * 0.9) : jaw, ...cheeks, grin].forEach((k, i) => {
      if (i < face.morphTargetInfluences!.length) face.morphTargetInfluences![i] = k;
    });

    this.get('mouth').visible = open;
    const smile = this.get('smile');
    smile.visible = !open;
    smile.position.y = -0.13 * jaw;
    smile.scale.x = 1 + grin * 0.14 - Math.max(...cheeks) * 0.12;
    if (open) {
      const wide = clamp((mouth - 0.55) / 0.55, 0, 1);
      const half = mouth < 0.55 ? clamp((mouth - 0.09) / 0.46, 0, 1) : 1 - wide;
      for (const n of ['mouth-inside', 'mouth-lip', 'mouth-tongue']) {
        const m = (this.get(n) as T.Mesh).morphTargetInfluences!;
        m[0] = half;
        m[1] = wide;
      }
    }
    const tongue = this.get('lick');
    tongue.visible = lick !== undefined && !open;
    if (tongue.visible) {
      const at = (Math.sin(lick!) * 0.5 + 0.5) * (this.lickPath.length - 1);
      const i = Math.min(this.lickPath.length - 2, Math.floor(at));
      const [a, b] = [this.lickPath[i], this.lickPath[i + 1]];
      tongue.position.set(...(a.map((c, k) => c + (b[k] - c) * (at - i)) as V3));
      tongue.rotation.z = Math.sin(lick!) * 0.5;
    }

    // Blinks and ear twitches happen by themselves.
    let blink = 0;
    if (t >= this.blinkAt) {
      const b = t - this.blinkAt;
      blink = b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : Math.max(0, 1 - (b - 0.11) / 0.09);
      if (b > 0.2) this.blinkAt = t + 2.2 + Math.random() * 2.3;
    }
    if (t > this.earAt) {
      (Math.random() < 0.5 ? q.earL : q.earR).v += 160;
      this.earAt = t + 2.5 + Math.random() * 3.5;
    }
    const lid = clamp(Math.max(blink, q.lid.value), 0, 1);
    const lx = q.lookX.value;
    const ly = q.lookY.value;
    for (const k of ['l', 'r']) {
      this.get(`eye-open-${k}`).visible = !this.joy;
      this.get(`joy-${k}`).visible = this.joy;
      this.get(`lid-${k}`).rotation.x = (-80 + 138 * lid) * DEG;
      const shine = this.get(`shine-${k}`);
      shine.visible = lid < 0.6;
      shine.position.set(lx, ly, -0.12 * Math.hypot(lx, ly));
      const brow = this.get(`brow-${k}`);
      brow.userData.y ??= brow.position.y;
      brow.position.y = (brow.userData.y as number) + 0.085 * q.brow.value + (this.joy ? 0.05 : 0);
    }
    this.get('nose').scale.setScalar(1 + 0.05 * jaw);
  }

  /** Say where the paw goes and the shoulder and elbow work themselves out. */
  private bendArm(arm: { side: number; bones: T.Object3D[]; home: T.Vector3 }, i: number): void {
    const p = this.paws[i];
    const from = arm.home.clone().applyMatrix4(this.get('chest').matrix);
    const dir = new T.Vector3(p.at[0].value, p.at[1].value, p.at[2].value).sub(from);
    const full = dir.length();
    const k = clamp(full / ((UPPER_ARM + LOWER_ARM) * 0.995), 1, 1.3); // stretchy arms
    const a = UPPER_ARM * k;
    const b = LOWER_ARM * k;
    const len = clamp(full, 0.05, (a + b) * 0.999);
    dir.normalize();
    const pole = new T.Vector3(arm.side, -0.75, -0.35); // elbows point out and down
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const cos = clamp((a * a + len * len - b * b) / (2 * a * len), -1, 1);
    const elbow = from.clone().addScaledVector(dir, a * cos).addScaledVector(pole, a * Math.sqrt(1 - cos * cos));
    const wrist = from.clone().addScaledVector(dir, len);
    const [upper, lower, paw] = arm.bones;
    upper.position.copy(from);
    lower.position.copy(elbow);
    paw.position.copy(wrist);
    upper.scale.y = lower.scale.y = k;
    this.aim(upper, elbow.clone().sub(from), p.palm);
    this.aim(lower, wrist.sub(elbow), p.palm);
    paw.quaternion.copy(lower.quaternion);
  }

  private aim(bone: T.Object3D, dir: T.Vector3, palm: T.Vector3): void {
    const y = dir.multiplyScalar(-1).normalize();
    const z = palm.clone().addScaledVector(y, -palm.dot(y));
    if (z.lengthSq() < 1e-4) z.set(0, 1, 0);
    z.normalize();
    bone.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z));
  }

  // --- with the 3D layer ------------------------------------------------------------------------------

  private placed(alpha: number, order: number): void {
    const faded = alpha < 0.99;
    for (const m of Object.values(this.materials)) {
      m.transparent = faded;
      m.opacity = alpha;
    }
    if (faded) this.inner.traverse((o) => (o.renderOrder = order));
    if (this.swimming) {
      // Keep only what is above the water line.
      const root = this.model.root;
      const up = new T.Vector3(0, 1, 0).applyQuaternion(root.quaternion);
      this.water.setFromNormalAndCoplanarPoint(up, root.localToWorld(new T.Vector3(0, -this.waistY / 100, 0)));
    }
  }

  private dispose(): void {
    for (const m of Object.values(this.materials)) m.dispose();
    this.inner.traverse((o) => {
      if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
    });
  }

  private get(name: string): T.Object3D {
    const p = this.part.get(name);
    if (!p) throw new Error(`Bear's model has no part "${name}" (run npm run make-models)`);
    return p;
  }
}
