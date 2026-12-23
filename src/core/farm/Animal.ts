import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { groundShadow } from '../three/groundShadow';
import { layerFor } from '../three/mode';
import { AS_3D, BACK_3D, setToy, YAW_3D } from '../three/Model3D';
import { ANIMAL_RIGS, type AnimalKind, type AnimalRig } from './animalRigs';

/** In 3D: turned a little so its side and chest both show; its head turns back to face the child. */
const BODY_YAW = 0.3;
/** How wide each one's shadow is (stage px). */
const SHADOW: Record<AnimalKind, number> = { cow: 430, pig: 380, chicken: 230, bunny: 250 };

/**
 * A FARM ANIMAL (cow, pig, chicken, bunny): a body and a head that moves on its neck,
 * with eyes that blink and look around, and a mouth that opens to talk and chew.
 * Pieces: scripts/make-farm-art.py (pictures + animalRigs.ts, where the pieces go).
 * (0, 0) is the ground under its middle. It faces the child; its body points left.
 *
 * Something always moves: it breathes, its head bobs a little, it blinks.
 */
export class Animal {
  readonly container: Phaser.GameObjects.Container;
  readonly rig: AnimalRig;
  private body: Phaser.GameObjects.Image;
  private head: Phaser.GameObjects.Container;
  private eyes: Phaser.GameObjects.Image[];
  private mouth: Phaser.GameObjects.Image;
  private time = Math.random() * 5000;
  /** The head tilts (degrees) and dips (px) for talking and eating. */
  private tilt = 0;
  private dip = 0;
  private look?: { x: number; y: number };
  private talking = 0;
  private timers: Phaser.Time.TimerEvent[] = [];
  private walking = false;
  /** Where the ground is while it hops (its shadow stays there). */
  private ground?: number;
  /** Played in 3D? Then it can't fade: it gets smaller instead. */
  private readonly solid: boolean;
  private turn = 0;
  /** How far its body is turned (its head turns back by the same, to face the child). */
  private bodyYaw = BODY_YAW;

  constructor(
    private scene: Phaser.Scene,
    readonly kind: AnimalKind,
    x: number,
    y: number,
    depth: number,
    scale = 1,
  ) {
    const r = (this.rig = ANIMAL_RIGS[kind]);
    this.body = addArt(scene, 0, 0, r.body).setOrigin(r.bodyOrigin.x, r.bodyOrigin.y);
    const headImg = addArt(scene, 0, 0, r.head).setOrigin(r.headOrigin.x, r.headOrigin.y);
    this.eyes = r.eyes.map((e) => {
      const eye = addArt(scene, e.x, e.y, 'farm.eye');
      eye.setScale(eye.scaleX * r.eyeScale);
      setBaseScale(eye, eye.scaleX);
      return eye;
    });
    this.mouth = addArt(scene, r.mouth.x, r.mouth.y, r.mouth.key).setVisible(false);
    this.mouth.setScale(this.mouth.scaleX * r.mouth.scale);
    this.head = scene.add.container(r.neck.x, r.neck.y, [headImg, ...this.eyes, this.mouth]);
    this.container = scene.add.container(x, y, [this.body, this.head]).setDepth(depth).setScale(scale);
    setBaseScale(this.container, scale);
    this.solid = !!layerFor(scene);
    setToy(this.container, { yaw: BODY_YAW, pitch: 0.1, side: 1, seat: 0, whole: true });
    this.eyes.forEach((e, i) => e.setData(AS_3D, `farm.${kind}-eye-${i + 1}`));
    this.mouth.setData(AS_3D, `farm.${kind}-mouth`);
    groundShadow(scene, this.container, { width: SHADOW[kind], height: 80, feet: 0 }, () => this.ground);

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this.scheduleBlink();
  }

  get x(): number {
    return this.container.x;
  }

  /** It sits in something that carries it (a train car), its body turned by `yaw` and `back` a little; nothing = on its own feet again. */
  ride(yaw?: number, back = 0): void {
    this.bodyYaw = yaw ?? BODY_YAW;
    this.container.setData({ [YAW_3D]: yaw ?? 0, [BACK_3D]: back });
  }

  /** It looks out of a small window: only its head shows. */
  headOnly(on: boolean): void {
    this.body.setVisible(!on);
  }

  /** Where its mouth is on the stage (food goes there). */
  mouthPoint(): { x: number; y: number } {
    const m = this.head.getWorldTransformMatrix();
    const p = m.transformPoint(this.rig.mouth.x, this.rig.mouth.y);
    return { x: p.x, y: p.y };
  }

  /** The middle of its face on the stage (to point at it, sparkle on it). */
  facePoint(): { x: number; y: number } {
    const s = this.container.scaleY;
    return { x: this.container.x + this.rig.neck.x * this.container.scaleX, y: this.container.y + (this.rig.neck.y - 70) * s };
  }

  /** Is a stage point on it (body or head, generously)? */
  hits(x: number, y: number, pad = 60): boolean {
    const s = this.container.scaleY;
    const half = (this.body.displayWidth / 2) * s + pad;
    return Math.abs(x - this.container.x) < half && y < this.container.y + pad && y > this.container.y - this.rig.height * s - pad;
  }

  /** Its eyes follow a stage point (food being carried), or look ahead again. */
  watch(pt?: { x: number; y: number }): void {
    this.look = pt;
  }

  /** It says its sound ("Moo!"), head up, mouth going. */
  speak(): void {
    app.voice.say(`farm.say.${this.kind}`);
    this.talk(1100);
  }

  /** Mouth flaps for a while (talking), head tilted up a bit. */
  talk(ms = 900): void {
    this.talking = Math.max(this.talking, ms);
    this.tilt = -8;
  }

  /** Mouth open, waiting for food. */
  open(on: boolean): void {
    if (this.talking > 0) return;
    this.mouth.setVisible(on);
    this.tilt = on ? -5 : 0;
  }

  /** Munch, munch: the head dips and the mouth chews a few times. */
  chew(times = 3, done?: () => void): void {
    this.talking = 0;
    let n = 0;
    const step = () => {
      const open = n % 2 === 0;
      this.mouth.setVisible(open);
      this.dip = open ? 10 : 2;
      this.tilt = open ? 6 : 2;
      if (!open) app.audio.playSfx('chomp', { volume: 0.6, pitch: 0.9 + Math.random() * 0.25 });
      n++;
      if (n < times * 2) this.later(170, step);
      else {
        this.mouth.setVisible(false);
        this.dip = 0;
        this.tilt = 0;
        done?.();
      }
    };
    step();
  }

  /** A happy hop. */
  hop(height = 40): void {
    const c = this.container;
    const y = c.y;
    const b = baseScale(c);
    this.ground ??= y;
    this.scene.tweens.add({
      targets: c,
      y: y - height,
      duration: 170,
      yoyo: true,
      ease: 'Sine.easeOut',
      onComplete: () => {
        c.setY(y);
        this.ground = undefined;
      },
    });
    this.scene.tweens.add({ targets: c, scaleY: b.y * 1.06, scaleX: b.x * 0.96, duration: 170, yoyo: true });
    app.audio.playSfx('boing', { volume: 0.5, pitch: 1 + Math.random() * 0.2 });
  }

  /** Hearts float up from it. */
  hearts(count = 3): void {
    const f = this.facePoint();
    for (let i = 0; i < count; i++) {
      const h = addArt(this.scene, f.x + Phaser.Math.Between(-60, 60), f.y - 20, 'farm.heart').setDepth(this.container.depth + 1);
      const s = h.scaleX * Phaser.Math.FloatBetween(0.5, 0.8);
      h.setScale(0);
      this.scene.tweens.add({ targets: h, scale: s, duration: 220, delay: i * 160, ease: 'Back.easeOut' });
      this.scene.tweens.add({
        targets: h,
        y: h.y - 220,
        x: h.x + Phaser.Math.Between(-40, 40),
        alpha: 0,
        delay: i * 160 + 200,
        duration: 1300,
        ease: 'Sine.easeOut',
        onComplete: () => h.destroy(),
      });
    }
  }

  /**
   * Walk to x (and y), bobbing step by step; it turns to face the way it's going.
   * `done` when it's there.
   */
  walkTo(x: number, y: number, ms: number, done?: () => void): void {
    const c = this.container;
    const b = baseScale(c);
    c.setScale(x > c.x ? -Math.abs(b.x) : Math.abs(b.x), b.y);
    this.walking = true;
    this.scene.tweens.add({
      targets: c,
      x,
      y,
      duration: ms,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.walking = false;
        c.setScale(Math.abs(b.x), b.y);
        done?.();
      },
    });
  }

  /** Into the barn: walks to the doors, getting smaller, and fades away. */
  goIn(door: { x: number; y: number }, ms: number, done?: () => void): void {
    const c = this.container;
    this.walkTo(door.x, door.y, ms, () => {
      this.scene.tweens.add({ targets: c, alpha: this.solid ? 1 : 0, scale: c.scaleY * (this.solid ? 0.01 : 0.7), duration: 350, onComplete: () => { c.setVisible(false); done?.(); } });
    });
  }

  /** Comes out of the barn doors (small and see-through at first) and walks to x, y. */
  comeOut(door: { x: number; y: number }, x: number, y: number, ms: number, done?: () => void): void {
    const c = this.container;
    const b = baseScale(c);
    const from = this.solid ? 0.02 : 0.7;
    c.setPosition(door.x, door.y).setVisible(true).setAlpha(this.solid ? 1 : 0).setScale(b.x * from, b.y * from);
    this.scene.tweens.add({ targets: c, alpha: 1, scaleX: b.x, scaleY: b.y, duration: 320, ease: 'Sine.easeOut' });
    this.scene.time.delayedCall(330, () => this.walkTo(x, y, ms, done));
  }

  private update(_t: number, delta: number): void {
    if (!this.container.active) return;
    this.time += delta;
    const t = this.time / 1000;
    // Breathing, and a step-by-step bounce while walking.
    const sy = 1 + Math.sin(t * 2.4) * 0.012;
    this.body.setScale(this.body.scaleX, baseScale(this.body).y * sy);
    const step = this.walking ? Math.abs(Math.sin(t * 9)) * -10 : 0;
    this.body.y = step;
    // The head: a gentle bob, plus talking / eating tilts.
    if (this.talking > 0) {
      this.talking -= delta;
      this.mouth.setVisible(Math.floor(this.time / 130) % 2 === 0 && this.talking > 0);
      if (this.talking <= 0) this.tilt = 0;
    }
    const bobA = Math.sin(t * 1.7) * 3 + (this.walking ? Math.sin(t * 9) * 4 : 0);
    this.head.angle = Phaser.Math.Linear(this.head.angle, bobA + this.tilt, 0.2);
    const r = this.rig;
    this.head.y = Phaser.Math.Linear(this.head.y, r.neck.y + this.dip + step + Math.sin(t * 2.4) * 2, 0.25);
    // Eyes (and in 3D the whole head) look toward what it's watching.
    const dir = this.container.scaleX < 0 ? -1 : 1;
    let ex = 0;
    let ey = 0;
    if (this.look) {
      const f = this.facePoint();
      const d = Math.max(1, Phaser.Math.Distance.Between(f.x, f.y, this.look.x, this.look.y));
      ex = ((this.look.x - f.x) / d) * 5 * dir;
      ey = ((this.look.y - f.y) / d) * 5;
    }
    // (It faces the child; with nothing to watch it glances around a little.)
    const wish = -this.bodyYaw + (this.look ? ex * 0.07 : Math.sin(t * 0.7) * 0.09);
    this.turn = Phaser.Math.Linear(this.turn, wish, 0.12);
    this.head.setData(YAW_3D, this.turn);
    this.eyes.forEach((e, i) => e.setPosition(r.eyes[i].x + ex, r.eyes[i].y + ey));
  }

  private scheduleBlink(): void {
    this.later(Phaser.Math.Between(1800, 4200), () => {
      for (const e of this.eyes) {
        const b = baseScale(e);
        this.scene.tweens.add({ targets: e, scaleY: b.y * 0.1, duration: 70, yoyo: true, onComplete: () => e.setScale(b.x, b.y) });
      }
      this.scheduleBlink();
    });
  }

  private later(ms: number, fn: () => void): void {
    this.timers.push(this.scene.time.delayedCall(ms, fn));
  }

  destroy(): void {
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.timers.forEach((t) => t.remove());
    this.timers = [];
    if (this.container.active) this.container.destroy();
  }
}
