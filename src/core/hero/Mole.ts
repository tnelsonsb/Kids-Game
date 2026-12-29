import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { groundShadow } from '../three/groundShadow';
import { Spring } from '../ui/spring';
import { MOLE } from './heroRigs';

/** Where the middles of its pictures are (scripts/models/gang.ts): stage px from the ground, the neck, the shoulder. */
const BODY_UP = 90;
const HEAD = { x: 15, y: -105 };
/** The shoulder in the arm's picture (part of its height). */
const JOINT = 35 / 140;

/**
 * ONE OF THE GIGGLE GANG: a mole put together from pictures (body, two arms, a head that grins or laughs), moved by
 * springs. `container` = the ground between its feet. It can hold something, wear something, and sit in a bubble.
 */
export class Mole {
  readonly container: Phaser.GameObjects.Container;
  running = false;
  /** Waving with one paw. */
  waving = false;
  /** Both paws on a rope. */
  pulling = false;
  /** Looking down, a little ashamed. */
  sorry = false;
  private all: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Container;
  private faces: Phaser.GameObjects.Image[];
  private arms: Phaser.GameObjects.Image[];
  private held?: Phaser.GameObjects.Image;
  private hat?: Phaser.GameObjects.Image;
  private ball?: Phaser.GameObjects.Image;
  private laughUntil = 0;
  private hop = new Spring(0, 160, 0.4);
  private tilt = new Spring(0, 90, 0.4);
  private armUp = new Spring(0.45, 120, 0.5);
  private t = Math.random() * 9;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    color: number,
    scale: number,
  ) {
    this.arms = [-1, 1].map((s) => addArt(scene, s * MOLE.arm.x * 100, -MOLE.arm.y * 100, 'gang.mole-arm').setOrigin(0.5, JOINT).setFlipX(s > 0));
    const body = addArt(scene, 0, -BODY_UP, 'gang.mole-body');
    this.faces = ['head', 'laugh'].map((k) => addArt(scene, HEAD.x, HEAD.y, `gang.mole-${k}-${color + 1}`));
    this.head = scene.add.container(0, -MOLE.neck * 100, this.faces);
    this.all = scene.add.container(0, 0, [body, ...this.arms, this.head]);
    this.container = scene.add.container(x, y, [this.all]).setScale(scale).setDepth(80);
    setBaseScale(this.container, scale);
    groundShadow(scene, this.container, { width: 230, height: 50, feet: 0 }, () => (this.ball || this.container.scaleY < scale * 0.9 ? null : undefined));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.stop, this);
    this.container.once(Phaser.GameObjects.Events.DESTROY, this.stop, this);
    this.update(0, 16);
  }
  private stop(): void {
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.stop, this);
  }

  laugh(ms = 1200): void {
    this.laughUntil = Math.max(this.laughUntil, this.t + ms / 1000);
  }
  jump(): void {
    this.hop.v = 420;
  }
  /** Something in its paws (undefined = nothing). */
  hold(key?: string, scale = 1): void {
    this.held?.destroy();
    this.held = undefined;
    if (!key) return;
    this.held = addArt(this.scene, 0, -78, key);
    this.held.setScale(this.held.scaleX * scale, this.held.scaleY * scale);
    this.all.add(this.held);
  }
  /** Something funny on its head, over the cap. */
  wear(key?: string, scale = 1, angle = 168): void {
    this.hat?.destroy();
    this.hat = undefined;
    if (!key) return;
    this.hat = addArt(this.scene, -6, -212, key).setAngle(angle);
    this.hat.setScale(this.hat.scaleX * scale, this.hat.scaleY * scale);
    this.head.add(this.hat);
  }
  /** In a bubble, or out of it again. */
  bubble(key?: string): void {
    this.ball?.destroy();
    this.ball = undefined;
    if (!key) return;
    this.ball = addArt(this.scene, 5, -165, key);
    const [w, h] = [this.ball.scaleX, this.ball.scaleY];
    this.ball.setScale(w * 0.3, h * 0.3);
    this.scene.tweens.add({ targets: this.ball, scaleX: w * 1.02, scaleY: h * 1.02, duration: 460, ease: 'Back.easeOut' });
    this.container.add(this.ball);
  }
  get floating(): boolean {
    return !!this.ball;
  }

  private update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    this.t += dt;
    const { t } = this;
    const laughing = t < this.laughUntil;
    const step = t * 12;
    this.hop.target = 0;
    this.tilt.target = this.sorry ? 7 : laughing ? 5 * Math.sin(t * 17) : this.floating ? 9 * Math.sin(t * 1.7) : 3 * Math.sin(t * 1.9);
    this.armUp.target = this.held || this.pulling ? -0.75 : this.floating ? 1.5 + 0.35 * Math.sin(t * 3) : laughing ? 1.0 + 0.3 * Math.sin(t * 20) : this.running ? 1.2 : this.sorry ? 0.1 : 0.45;
    for (const s of [this.hop, this.tilt, this.armUp]) for (let i = 0; i < 2; i++) s.step(dt / 2);
    if (this.hop.value < 0) {
      this.hop.value = 0;
      this.hop.v = 0;
    }
    this.all.y = -this.hop.value - (this.running ? 34 * Math.abs(Math.sin(step)) : 0);
    this.all.angle = this.running ? 7 + 8 * Math.sin(step) : this.floating ? 6 * Math.sin(t * 1.3) : 0;
    this.all.scaleY = 1 + (laughing ? 0.025 * Math.sin(t * 20) : 0.012 * Math.sin(t * 2.6));
    this.head.angle = this.tilt.value;
    this.head.y = -MOLE.neck * 100 + (this.sorry ? 12 : laughing ? 4 * Math.sin(t * 20) : 0);
    this.arms.forEach((a, i) => {
      const s = i ? 1 : -1;
      const up = this.waving && i ? 2.3 + 0.4 * Math.sin(t * 11) : this.armUp.value + (this.running ? 0.5 * s * Math.sin(step) : 0);
      a.setRotation(-s * up);
    });
    this.faces[0].setVisible(!laughing);
    this.faces[1].setVisible(laughing);
  }
}
