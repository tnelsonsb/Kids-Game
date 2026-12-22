import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import type { Bear } from './Bear';
import { RIGS, type BearPart } from './puppetRigs';
import { Spring } from './spring';

const RIG = RIGS.bear;
const NECK_Y = -70;
const SHOULDER_X = 112;
const SHOULDER_Y = -24;
const REST_ARM = 18; // paws resting on the table, a little inward
/** How much of his body shows when he swims (from the top). */
const SWIM_CUT = 0.58;

/**
 * THE BEAR CUSTOMER: drawn as shaded puppet pieces (scripts/draw-art.ts → images/bear/)
 * and moved by springs every frame, like the chef. He breathes, blinks, twitches his
 * ears, watches the food you carry, reaches for it with grabby paws, chomps with a
 * smoothly opening mouth, then claps and licks his lips.
 * (0, 0) is his middle; the table and plate hide him from about y 150 down.
 */
export class PuppetBear implements Bear {
  readonly container: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Image;
  private armL: Phaser.GameObjects.Container;
  private armR: Phaser.GameObjects.Container;
  private ears: Phaser.GameObjects.Image[];
  private eyes: Phaser.GameObjects.Image[];
  private smile: Phaser.GameObjects.Image;
  private mouth: Phaser.GameObjects.Image;
  private tongue: Phaser.GameObjects.Image;

  private s = {
    armL: new Spring(-REST_ARM, 160, 0.5),
    armR: new Spring(REST_ARM, 160, 0.5),
    head: new Spring(0, 120, 0.45),
    nod: new Spring(0, 260, 0.35),
    earL: new Spring(0, 220, 0.25),
    earR: new Spring(0, 220, 0.25),
    mouth: new Spring(0, 600, 0.6),
    lookX: new Spring(0, 300, 0.8),
    lookY: new Spring(0, 300, 0.8),
  };
  private time = 0;
  private blink = 1;
  private happyEyes = false;
  private grabby = false;
  private clapping = false;
  private waving = false;
  private watching?: { x: number; y: number };
  private licking = 0;
  private timers: Phaser.Time.TimerEvent[] = [];
  private base: Record<string, { x: number; y: number }> = {};

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
  ) {
    const part = (name: BearPart, px: number, py: number) => addArt(scene, px, py, `bear.${name}`).setOrigin(RIG[name].ox, RIG[name].oy);
    const h = (name: BearPart, px: number, py: number) => part(name, px, py - NECK_Y);

    this.body = part('body', RIG.body.px, RIG.body.py);
    this.ears = [h('ear-l', RIG['ear-l'].px, RIG['ear-l'].py), h('ear-r', RIG['ear-r'].px, RIG['ear-r'].py)];
    const headBase = h('head', 0, NECK_Y);
    this.eyes = [h('eye', -55, -200), h('eye', 55, -200)];
    this.smile = h('mouth-smile', 0, -122);
    this.mouth = h('mouth-open', 0, -128).setVisible(false);
    this.tongue = h('tongue', 0, -112).setVisible(false);
    this.head = scene.add.container(0, NECK_Y, [...this.ears, headBase, ...this.eyes, this.smile, this.mouth, this.tongue]);
    this.armL = scene.add.container(-SHOULDER_X, SHOULDER_Y, [part('arm-l', 0, 0)]);
    this.armR = scene.add.container(SHOULDER_X, SHOULDER_Y, [part('arm-r', 0, 0)]);
    this.container = scene.add.container(x, y, [this.body, this.armL, this.armR, this.head]);
    setBaseScale(this.container, 1);
    this.base = { head: { x: 0, y: NECK_Y }, eyeL: { x: this.eyes[0].x, y: this.eyes[0].y }, eyeR: { x: this.eyes[1].x, y: this.eyes[1].y } };

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this.scheduleBlink();
    this.scheduleEarTwitch();
  }

  // --- what the serve step asks for ------------------------------------------------------

  /** Eyes (and a little head tilt) follow a stage point, e.g. the slice being carried. */
  watch(x: number, y: number): void {
    this.watching = { x, y };
  }
  stopWatching(): void {
    this.watching = undefined;
  }

  /** "Gimme!": paws up and grabbing while food is coming. */
  reach(on: boolean): void {
    this.grabby = on;
    if (!on && !this.clapping) this.restArms();
  }

  mouthOpen(): void {
    this.s.mouth.target = 1;
  }
  mouthClosed(): void {
    this.s.mouth.target = 0;
  }
  /** A chewing nod. */
  nod(): void {
    this.s.nod.v += 90;
  }

  /** Yum! Happy eyes, clapping, ears wiggling, then a lick of the lips. */
  happy(): void {
    this.happyEyes = true;
    this.setEyes();
    this.grabby = false;
    this.s.mouth.target = 0;
    this.clapping = true;
    let n = 0;
    const clap = () => {
      const closed = n % 2 === 0;
      this.s.armL.target = closed ? -62 : -20;
      this.s.armR.target = closed ? 62 : 20;
      if (closed) {
        this.s.earL.v += 120;
        this.s.earR.v -= 120;
      }
      if (++n < 8) this.after(150, clap);
      else {
        this.clapping = false;
        this.restArms();
        this.licking = 1;
        this.tongue.setVisible(true);
        this.after(900, () => {
          this.licking = 0;
          this.tongue.setVisible(false);
        });
      }
    };
    clap();
  }

  /** Hello! One paw up, waving, for `ms`. */
  wave(ms = 1800): void {
    this.waving = true;
    this.s.earL.v += 100;
    this.after(ms, () => {
      this.waving = false;
      this.restArms();
    });
  }

  normal(): void {
    this.happyEyes = false;
    this.setEyes();
    this.s.mouth.target = 0;
  }

  /** Puts something on his head (the party hat): its bottom sits on top of his head, and it moves with him. */
  wear(key: string): Phaser.GameObjects.Image {
    const img = addArt(this.scene, 0, -232, key).setOrigin(0.5, 0.9).setAngle(-8);
    this.head.add(img);
    return img;
  }

  /** Where his nose is on the stage (for bubbles and butterflies). */
  nose(): { x: number; y: number } {
    const m = this.head.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty - 88 * this.container.scaleY };
  }

  /**
   * In the water (a pool): only his top half shows, his legs are under the water.
   * (His body picture is cut off at the waist; `false` puts his legs back.)
   */
  swim(on: boolean): void {
    const f = this.body.frame;
    if (on) this.body.setCrop(0, 0, f.width, f.height * SWIM_CUT);
    else this.body.setCrop();
  }

  /** Where his waist is (in his own units, from his middle): the water line when he swims. */
  get waistY(): number {
    return this.body.y - this.body.displayHeight * this.body.originY + this.body.displayHeight * SWIM_CUT;
  }

  /** A little hop in his seat. */
  hop(height = 28): void {
    const y = this.container.y;
    this.scene.tweens.add({ targets: this.container, y: y - height, duration: 140, yoyo: true, ease: 'Quad.easeOut', onComplete: () => this.container.setY(y) });
    this.s.earL.v += 140;
    this.s.earR.v -= 140;
  }

  /** Blinks happen by themselves; this asks for an extra one now. */
  blinkNow(): void {
    if (this.happyEyes) return;
    this.scene.tweens.add({ targets: this, blink: 0.08, duration: 70, yoyo: true, hold: 40 });
  }

  /** (Only the 3D Bear has different poses.) */
  pose(): void {}

  // --- every frame -------------------------------------------------------------------------

  private update(_t: number, deltaMs: number): void {
    if (!this.container.active) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    this.time += dt;
    const t = this.time;
    const S = this.s;

    // Where to look: the carried food, or straight ahead.
    let tilt = 0;
    if (this.watching) {
      const m = this.head.getWorldTransformMatrix();
      const dx = this.watching.x - m.tx;
      const dy = this.watching.y - (m.ty - 130);
      S.lookX.target = Phaser.Math.Clamp(dx / 40, -7, 7);
      S.lookY.target = Phaser.Math.Clamp(dy / 50, -5, 6);
      tilt = Phaser.Math.Clamp(-dx / 60, -8, 8);
    } else {
      S.lookX.target = 0;
      S.lookY.target = 0;
    }
    S.head.target = tilt;

    // Grabby paws wiggle while waiting for the food.
    if (this.grabby) {
      S.armL.target = 128 + 14 * Math.sin(t * 16);
      S.armR.target = -128 - 14 * Math.sin(t * 16 + 1.4);
    }
    if (this.waving) S.armR.target = -150 + 24 * Math.sin(t * 11);
    for (const sp of Object.values(S)) sp.step(dt);

    // Breathing and a gentle sway.
    const breath = Math.sin(t * 3);
    this.body.scaleY = baseScale(this.body).y * (1 + breath * 0.015);
    this.head.y = this.base.head.y - breath * 3;
    this.head.angle = S.head.value + S.nod.value * 0.1 + 2 * Math.sin(t * 0.8);
    this.head.x = S.nod.value * 0.05;
    this.ears[0].angle = S.earL.value - 3 * Math.sin(t * 0.8);
    this.ears[1].angle = S.earR.value + 3 * Math.sin(t * 0.8 + 0.5);
    this.armL.angle = S.armL.value + (this.grabby ? 0 : 2 * Math.sin(t * 1.2));
    this.armR.angle = S.armR.value - (this.grabby ? 0 : 2 * Math.sin(t * 1.2 + 0.7));
    this.armL.y = SHOULDER_Y - breath * 2;
    this.armR.y = SHOULDER_Y - breath * 2;

    // Eyes and mouth.
    this.eyes.forEach((e, i) => {
      const b = this.base[i ? 'eyeR' : 'eyeL'];
      const bs = baseScale(e);
      e.setPosition(b.x + (this.happyEyes ? 0 : S.lookX.value), b.y + (this.happyEyes ? 0 : S.lookY.value));
      e.setScale(bs.x, bs.y * (this.happyEyes ? 1 : this.blink));
    });
    const m = Math.max(0, S.mouth.value);
    const mb = baseScale(this.mouth);
    this.mouth.setVisible(m > 0.12).setScale(mb.x * (0.85 + m * 0.15), mb.y * Math.max(0.15, m));
    this.smile.setVisible(m <= 0.12);
    if (this.licking) this.tongue.setX(Math.sin(t * 14) * 16).setAngle(Math.sin(t * 14) * 18);
  }

  // --- helpers ------------------------------------------------------------------------------

  private setEyes(): void {
    const key: BearPart = this.happyEyes ? 'eye-happy' : 'eye';
    for (const e of this.eyes) e.setTexture(`bear.${key}`).setOrigin(RIG[key].ox, RIG[key].oy);
  }

  private restArms(): void {
    this.s.armL.target = -REST_ARM;
    this.s.armR.target = REST_ARM;
  }

  private scheduleBlink(): void {
    this.after(Phaser.Math.Between(2200, 4500), () => {
      this.blinkNow();
      this.scheduleBlink();
    });
  }

  private scheduleEarTwitch(): void {
    this.after(Phaser.Math.Between(2500, 6000), () => {
      if (Math.random() < 0.5) this.s.earL.v += 160;
      else this.s.earR.v -= 160;
      this.scheduleEarTwitch();
    });
  }

  private after(ms: number, fn: () => void): void {
    const ev = this.scene.time.delayedCall(ms, () => {
      this.timers = this.timers.filter((x) => x !== ev);
      if (this.container.active) fn();
    });
    this.timers.push(ev);
  }

  destroy(): void {
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    for (const t of this.timers) t.remove();
    this.timers = [];
  }
}
