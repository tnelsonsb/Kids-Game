import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { sparkleBurst } from '../fx/particles';
import type { Chef } from './Chef';
import { RIG, type RigPart } from './puppetChefRig';

/**
 * A "spring": a number that chases its target smoothly, overshoots a little and
 * settles, like a real wobbly thing. Every joint of the puppet chef is one, which
 * is what makes his movement fluid instead of jumping between poses.
 */
class Spring {
  v = 0;
  target: number;
  constructor(
    public value: number,
    /** higher = snappier */
    private stiffness = 170,
    /** lower = bouncier (1 = no overshoot) */
    private damping = 0.55,
  ) {
    this.target = value;
  }
  step(dt: number): void {
    const k = this.stiffness;
    const c = 2 * Math.sqrt(k) * this.damping;
    this.v += (k * (this.target - this.value) - c * this.v) * dt;
    this.value += this.v * dt;
  }
}

/** Resting arm angles (degrees): arms hang slightly out, elbows a little bent. */
const REST = { lu: 12, ll: -10, ru: -12, rl: 10 };
const SHOULDER_X = 98;
const SHOULDER_Y = -128;
const NECK_Y = -155;
const FEET_Y = 170;
const ELBOW = 60;
/** Toddler proportions: a big head. */
const HEAD_SIZE = 1.14;
/** The hat sits this much lower than drawn, snug on the hair. */
const HAT_DROP = 16;
/** Overall size: matches the height the scene layouts were designed for. */
const SIZE = 0.85;

/**
 * THE CHEF: drawn as separate shaded puppet pieces (scripts/draw-art.ts →
 * src/assets/images/chef/) and moved by springs every frame, so he breathes,
 * sways, looks around, blinks, talks with a smoothly moving mouth, and his hat
 * and apron flop a moment behind him.
 */
export class PuppetChef implements Chef {
  readonly container: Phaser.GameObjects.Container;
  private rig: Phaser.GameObjects.Container;
  private shadow: Phaser.GameObjects.Image;
  private torso: Phaser.GameObjects.Image;
  private apron: Phaser.GameObjects.Image;
  private armL: Phaser.GameObjects.Container;
  private armR: Phaser.GameObjects.Container;
  private elbowL: Phaser.GameObjects.Container;
  private elbowR: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Container;
  private hat: Phaser.GameObjects.Image;
  private eyes: Phaser.GameObjects.Image[];
  private brows: Phaser.GameObjects.Image[];
  private smile: Phaser.GameObjects.Image;
  private mouth: Phaser.GameObjects.Image;

  private s = {
    lu: new Spring(REST.lu),
    ll: new Spring(REST.ll, 220, 0.45),
    ru: new Spring(REST.ru),
    rl: new Spring(REST.rl, 220, 0.45),
    head: new Spring(0, 120, 0.5),
    hat: new Spring(0, 90, 0.25),
    apron: new Spring(0, 80, 0.3),
    lean: new Spring(0, 100, 0.5),
    squash: new Spring(1, 260, 0.35),
    mouth: new Spring(0, 700, 0.7),
    lookX: new Spring(0, 400, 0.8),
    lookY: new Spring(0, 400, 0.8),
    brow: new Spring(0, 300, 0.5),
  };
  private jumpY = 0;
  private blink = 1; // eye height, 1 = open
  private mouthWidth = 1;
  private headWiggle = 0;
  private time = 0;

  private talking = false;
  private busy = false;
  private asleep = false;
  private eyeMode: 'open' | 'happy' | 'shut' = 'open';
  private timers: Phaser.Time.TimerEvent[] = [];
  private unsubscribe: () => void;
  private base: Record<string, { x: number; y: number }> = {};

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    scale: number,
  ) {
    const part = (name: RigPart, px: number, py: number) => {
      const img = addArt(scene, px, py, `chef.${name}`).setOrigin(RIG[name].ox, RIG[name].oy);
      return img;
    };
    // Positions inside the "rig" (whose 0,0 is between the feet).
    const r = (name: RigPart) => part(name, RIG[name].px, RIG[name].py - FEET_Y);

    this.shadow = r('shadow');
    const legs = r('legs');
    this.torso = r('torso');
    this.apron = r('apron');

    const arm = (side: 'l' | 'r') => {
      const lower = part(`arm-lower-${side}`, 0, 0);
      const elbow = scene.add.container(0, ELBOW, [lower]);
      const upper = part(`arm-upper-${side}`, 0, 0);
      const sx = side === 'l' ? -SHOULDER_X : SHOULDER_X;
      return { c: scene.add.container(sx, SHOULDER_Y - FEET_Y, [upper, elbow]), elbow };
    };
    const al = arm('l');
    const ar = arm('r');
    this.armL = al.c;
    this.elbowL = al.elbow;
    this.armR = ar.c;
    this.elbowR = ar.elbow;

    // Head pieces, placed relative to the neck.
    const h = (name: RigPart, px: number, py: number) => part(name, px, py - NECK_Y);
    const headBase = h('head', 0, NECK_Y);
    this.eyes = [h('eye', -46, -258), h('eye', 46, -258)];
    this.brows = [h('brow', -46, -300), h('brow', 46, -300)];
    this.brows[0].setAngle(-6);
    this.brows[1].setAngle(6);
    this.smile = h('mouth-smile', 0, -202);
    this.mouth = h('mouth-open', 0, -214).setVisible(false);
    this.hat = h('hat', RIG['hat'].px, RIG['hat'].py + HAT_DROP);
    this.head = scene.add.container(0, NECK_Y - FEET_Y, [headBase, ...this.eyes, ...this.brows, this.smile, this.mouth, this.hat]).setScale(HEAD_SIZE);

    this.rig = scene.add.container(0, 0, [legs, this.torso, this.apron, this.armL, this.armR, this.head]);
    const body = scene.add.container(0, FEET_Y, [this.shadow, this.rig]).setScale(SIZE);
    this.container = scene.add.container(x, y, [body]).setScale(scale);
    setBaseScale(this.container, scale);

    for (const [k, o] of Object.entries({ head: this.head, armL: this.armL, armR: this.armR, eyeL: this.eyes[0], eyeR: this.eyes[1], browL: this.brows[0], browR: this.brows[1] }))
      this.base[k] = { x: o.x, y: o.y };

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.unsubscribe = app.voice.onSpeaking((on) => this.setTalking(on));
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this.scheduleBlink();
    this.scheduleLook();
    this.every(14000, () => !this.talking && this.wave());
  }

  setDepth(d: number): this {
    this.container.setDepth(d);
    return this;
  }

  hitTest(x: number, y: number): boolean {
    const c = this.container;
    const s = c.scaleX;
    return Math.abs(x - c.x) < 170 * s && y > c.y - 560 * s && y < c.y + 180 * s;
  }

  // --- moods ----------------------------------------------------------------------

  cheer(): void {
    if (this.busy || this.asleep) return;
    this.busy = true;
    this.setEyes('happy');
    this.s.mouth.target = 0.9;
    // Crouch first (anticipation), then jump with both arms up.
    this.s.squash.target = 0.86;
    this.after(120, () => {
      this.s.squash.target = 1;
      this.s.squash.v += 2.5;
      // Arms up and out to the sides (a "yay!"), so they stay clear of his big head.
      this.s.lu.target = 115;
      this.s.ru.target = -115;
      this.s.ll.target = 40;
      this.s.rl.target = -40;
      this.jump(70);
      sparkleBurst(this.scene, this.container.x, this.container.y - 300 * this.container.scaleY, 10);
    });
    this.after(1250, () => {
      this.restArms();
      this.setEyes('open');
      if (!this.talking) this.s.mouth.target = 0;
      this.busy = false;
    });
  }

  wave(): void {
    if (this.busy || this.asleep) return;
    this.busy = true;
    this.s.ru.target = -118;
    this.s.head.target = 5;
    let n = 0;
    const flap = () => {
      this.s.rl.target = n % 2 ? -45 : 15;
      if (++n < 7) this.after(170, flap);
      else
        this.after(200, () => {
          this.restArms();
          this.s.head.target = 0;
          this.busy = false;
        });
    };
    this.after(220, flap);
  }

  surprised(): void {
    if (this.asleep) return;
    this.s.brow.target = -12;
    this.s.squash.v -= 1.5;
    this.mouthWidth = 0.55;
    if (!this.talking) this.s.mouth.target = 0.75;
    this.after(750, () => {
      this.s.brow.target = 0;
      this.mouthWidth = 1;
      if (!this.talking && !this.busy) this.s.mouth.target = 0;
    });
  }

  tickle(): void {
    if (this.asleep) return;
    this.s.squash.v += 3;
    this.setEyes('happy');
    this.headWiggle = 1;
    this.s.lean.v += 40;
    this.after(700, () => {
      this.headWiggle = 0;
      if (!this.busy) this.setEyes('open');
    });
    app.audio.playSfx('boing', { pitch: 1.4, volume: 0.6 });
    app.voice.say('chef.giggle');
  }

  sleep(): void {
    this.asleep = true;
    this.busy = true;
    this.unsubscribe();
    this.setEyes('shut');
    this.s.head.target = 12;
    this.s.lu.target = 4;
    this.s.ru.target = -4;
    this.mouthWidth = 0.5;
    this.s.mouth.target = 0.3;
  }

  // --- the every-frame animation -------------------------------------------------------

  private update(_t: number, deltaMs: number): void {
    if (!this.container.active) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    this.time += dt;
    const t = this.time;
    const S = this.s;

    // Wiggling while giggling / nodding while talking.
    const headExtra = this.headWiggle * 9 * Math.sin(t * 22) + (this.talking ? 2 * Math.sin(t * 7.5) : 0);
    const restHead = S.head.target;
    S.head.target = restHead + headExtra;
    // Secondary motion: the hat and apron are "pulled" by how fast things move.
    S.hat.target = -S.head.v * 0.05 - S.lean.v * 0.12 - this.jumpVel * 0.012;
    S.apron.target = -S.lean.v * 0.1 + Math.sin(t * 1.3) * 1.2;
    for (const sp of Object.values(S)) sp.step(dt);
    S.head.target = restHead;
    this.lastJump = this.jumpY;

    // Breathing: the chest swells and the head and shoulders ride up with it.
    const slow = this.asleep ? 0.55 : 1;
    const breath = Math.sin(t * 3.4 * slow) * (this.asleep ? 1.8 : 1);
    const lift = breath * 4.5;
    this.torso.scaleY = baseScale(this.torso).y * (1 + breath * 0.018);
    this.head.y = this.base.head.y - lift;
    this.armL.y = this.base.armL.y - lift * 0.9;
    this.armR.y = this.base.armR.y - lift * 0.9;

    // Gentle idle sway layered on top of the springs.
    const sway = this.asleep ? 0 : 1;
    this.head.angle = S.head.value + sway * 2.2 * Math.sin(t * 0.9);
    this.hat.angle = S.hat.value + sway * 1.5 * Math.sin(t * 0.9 - 0.6);
    this.armL.angle = S.lu.value + sway * 2 * Math.sin(t * 1.1);
    this.armR.angle = S.ru.value - sway * 2 * Math.sin(t * 1.1 + 0.8);
    this.elbowL.angle = S.ll.value + sway * 2 * Math.sin(t * 1.1 - 0.5);
    this.elbowR.angle = S.rl.value - sway * 2 * Math.sin(t * 1.1 + 0.3);
    this.apron.angle = S.apron.value;
    this.rig.angle = S.lean.value + sway * 0.8 * Math.sin(t * 0.7);

    // Squash & stretch from the feet, and jumping.
    const q = S.squash.value;
    this.rig.setScale(1 / Math.sqrt(q), q);
    this.rig.y = this.jumpY;
    const shadowScale = baseScale(this.shadow);
    const air = Math.min(1, -this.jumpY / 120);
    this.shadow.setScale(shadowScale.x * (1 - air * 0.35), shadowScale.y * (1 - air * 0.35)).setAlpha(1 - air * 0.5);

    // Eyes look around, blink, and widen when surprised; brows lift.
    const surprise = Math.max(0, -S.brow.value / 12);
    this.eyes.forEach((e, i) => {
      const b = this.base[i ? 'eyeR' : 'eyeL'];
      const bs = baseScale(e);
      const open = this.eyeMode === 'open';
      e.setPosition(b.x + (open ? S.lookX.value : 0), b.y + (open ? S.lookY.value : 0));
      e.setScale(bs.x * (1 + surprise * 0.12), bs.y * (open ? this.blink : 1) * (1 + surprise * 0.12));
    });
    this.brows.forEach((br, i) => br.setY(this.base[i ? 'browR' : 'browL'].y + S.brow.value - (this.talking ? Math.max(0, S.mouth.value - 0.6) * 8 : 0)));

    // The mouth opens smoothly (no snapping between pictures).
    const m = Math.max(0, S.mouth.value);
    const mb = baseScale(this.mouth);
    this.mouth.setVisible(m > 0.12).setScale(mb.x * this.mouthWidth * (0.8 + m * 0.2), mb.y * Math.max(0.15, m));
    this.smile.setVisible(m <= 0.12);
  }

  private lastJump = 0;
  private get jumpVel(): number {
    return (this.jumpY - this.lastJump) * 60;
  }

  // --- helpers ---------------------------------------------------------------------------

  private jump(height: number): void {
    const s = this.scene;
    s.tweens.add({
      targets: this,
      jumpY: -height,
      duration: 260,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        this.jumpY = 0;
        this.s.squash.v -= 3.5; // land with a squish
      },
    });
  }

  private restArms(): void {
    this.s.lu.target = REST.lu;
    this.s.ll.target = REST.ll;
    this.s.ru.target = REST.ru;
    this.s.rl.target = REST.rl;
  }

  private setEyes(mode: 'open' | 'happy' | 'shut'): void {
    if (this.asleep && mode !== 'shut') return;
    this.eyeMode = mode;
    const key = mode === 'open' ? 'eye' : mode === 'happy' ? 'eye-happy' : 'eye-shut';
    for (const e of this.eyes) e.setTexture(`chef.${key}`).setOrigin(RIG[key].ox, RIG[key].oy);
  }

  private scheduleBlink(): void {
    this.after(Phaser.Math.Between(2000, 4500), () => {
      if (this.eyeMode === 'open' && !this.asleep) {
        const twice = Math.random() < 0.2;
        this.scene.tweens.add({ targets: this, blink: 0.08, duration: 70, yoyo: true, hold: 40, repeat: twice ? 1 : 0, ease: 'Sine.easeInOut' });
      }
      this.scheduleBlink();
    });
  }

  private scheduleLook(): void {
    this.after(Phaser.Math.Between(900, 2600), () => {
      if (!this.asleep) {
        const center = Math.random() < 0.4;
        this.s.lookX.target = center ? 0 : Phaser.Math.Between(-6, 6);
        this.s.lookY.target = center ? 0 : Phaser.Math.Between(-3, 4);
      }
      this.scheduleLook();
    });
  }

  private setTalking(on: boolean): void {
    if (!this.container.active || this.asleep) return;
    this.talking = on;
    if (!on) {
      if (!this.busy) this.s.mouth.target = 0;
      return;
    }
    const syllable = () => {
      if (!this.talking) return;
      // Mostly open by different amounts, sometimes closed between "words".
      this.s.mouth.target = Math.random() < 0.2 ? 0 : 0.35 + Math.random() * 0.65;
      this.after(Phaser.Math.Between(80, 150), syllable);
    };
    syllable();
  }

  private after(ms: number, fn: () => void): void {
    const ev = this.scene.time.delayedCall(ms, () => {
      this.timers = this.timers.filter((x) => x !== ev);
      if (this.container.active) fn();
    });
    this.timers.push(ev);
  }

  private every(ms: number, fn: () => void): void {
    this.timers.push(this.scene.time.addEvent({ delay: ms, loop: true, callback: () => this.container.active && fn() }));
  }

  destroy(): void {
    this.unsubscribe();
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    for (const t of this.timers) t.remove();
    this.timers = [];
  }
}
