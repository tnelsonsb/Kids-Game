import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { layerFor } from '../three/mode';
import type { Bear } from '../ui/Bear';
import { CRANE as RIG } from './rigs';

const K = 'construction.';
type P = { x: number; y: number };
/** Bear's size in the crane's cab. */
const BEAR_SCALE = 0.3;
/** How quickly the hook catches up with where it should be (per frame, 0..1). */
const FOLLOW = 0.22;
/** The hook picture: its top hangs from the cable; a block hangs this far below that. */
const HOOK_H = 90;

/**
 * THE TOWER CRANE: a tall tower with Bear in the cab at the top, a long arm (jib) with
 * a trolley that runs along it, and a hook on a cable. You say where the HOOK should be
 * and it glides there (the trolley follows along the arm, the cable gets longer or
 * shorter). A block can hang from the hook: it sways a little as it moves, but it
 * never falls.
 */
export class Crane {
  readonly container: Phaser.GameObjects.Container;
  private interiorIndex: number;
  private solid: boolean;
  private trolley: Phaser.GameObjects.Image;
  private hook: Phaser.GameObjects.Image;
  private cable: Phaser.GameObjects.Graphics;
  private goal: P;
  private pos: P;
  private sway = 0;
  private swayV = 0;
  private load?: { img: Phaser.GameObjects.Image | Phaser.GameObjects.Container; below: number };

  constructor(
    private scene: Phaser.Scene,
    readonly base: P,
  ) {
    this.container = scene.add.container(base.x, base.y).setDepth(40);
    setBaseScale(this.container, 1);
    this.solid = !!layerFor(scene);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    const tower = at(RIG.tower, 'crane-tower');
    const jib = at(RIG.jib, 'crane-jib');
    const interior = at(RIG.interior, 'crane-interior');
    const cab = at(RIG.cab, 'crane-cab');
    const glass = at(RIG.glass, 'crane-glass');
    this.container.add([tower, jib, interior, cab, glass]);
    this.interiorIndex = this.container.getIndex(interior);

    this.cable = scene.add.graphics().setDepth(41);
    this.trolley = addArt(scene, 0, this.trolleyY, K + 'trolley').setDepth(42);
    this.hook = addArt(scene, 0, 0, K + 'hook').setOrigin(0.5, 0).setDepth(125);
    this.goal = this.rest;
    this.pos = { ...this.goal };
    this.update(0, 16);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  /** The trolley's line along the jib (stage y). */
  private get trolleyY(): number {
    return this.container.y + RIG.trolleyY;
  }

  /** Where the hook waits: up near the arm, about halfway along. */
  get rest(): P {
    return { x: this.base.x + 700, y: this.base.y + RIG.trolleyY + 40 };
  }

  /** Bear climbs into the cab at the top. */
  seat(bear: Bear): void {
    this.container.addAt(bear.container, this.interiorIndex + 1);
    bear.pose('drive');
    // (In 3D he is a bit smaller: his hat fits under the roof, his feet stay inside.)
    const scale = this.solid ? 0.2 : BEAR_SCALE;
    bear.container.setPosition(RIG.driver.x, RIG.driver.y).setScale(scale).setAlpha(1);
    setBaseScale(bear.container, scale);
  }

  /** Where Bear is on the stage right now (for jumping out). */
  bearSpot(bear: Bear): P {
    const m = bear.container.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty };
  }

  /** Send the hook (its top) towards a stage point; it glides there. */
  hookTo(p: P): void {
    this.goal = this.clamp(p);
  }

  /** Send the hook so the hanging block's MIDDLE goes to a stage point. */
  loadTo(p: P): void {
    this.hookTo({ x: p.x, y: p.y - (this.load?.below ?? 0) - HOOK_H });
  }

  /** Glide the hook to a stage point in `ms`, then call `done`. */
  swingHook(p: P, ms: number, done?: () => void): void {
    const from = { ...this.goal };
    const to = this.clamp(p);
    const t = { v: 0 };
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => (this.goal = { x: Phaser.Math.Linear(from.x, to.x, t.v), y: Phaser.Math.Linear(from.y, to.y, t.v) }),
      onComplete: () => done?.(),
    });
  }

  /** The same, aiming the hanging block's middle at `p`. */
  swingLoad(p: P, ms: number, done?: () => void): void {
    this.swingHook({ x: p.x, y: p.y - (this.load?.below ?? 0) - HOOK_H }, ms, done);
  }

  /** Hang something from the hook: its middle sits `below` px under the hook. */
  attach(img: Phaser.GameObjects.Image | Phaser.GameObjects.Container, below: number): void {
    this.load = { img, below };
  }

  /** Let go of what's hanging (it stays where it is). */
  detach(): void {
    this.load = undefined;
  }

  /** Where the hanging block's middle is right now. */
  get loadMiddle(): P {
    return { x: this.pos.x, y: this.pos.y + HOOK_H + (this.load?.below ?? 0) };
  }

  private clamp(p: P): P {
    const minX = this.base.x + RIG.trolleyFrom;
    const maxX = this.base.x + RIG.trolleyTo;
    const minY = this.trolleyY + 40;
    const maxY = 1080 - HOOK_H - (this.load?.below ?? 0);
    return { x: Phaser.Math.Clamp(p.x, minX, maxX), y: Phaser.Math.Clamp(p.y, minY, maxY) };
  }

  private update(_t: number, delta: number): void {
    const k = Math.min(1, FOLLOW * (delta / 16));
    const dx = (this.goal.x - this.pos.x) * k;
    this.pos.x += dx;
    this.pos.y += (this.goal.y - this.pos.y) * k;
    // The load swings a little behind when it moves sideways, then settles (a spring).
    this.swayV += (-dx * 0.25 - this.sway) * 0.12;
    this.swayV *= 0.86;
    this.sway += this.swayV;
    const angle = Phaser.Math.Clamp(this.sway, -10, 10);

    this.trolley.setPosition(this.pos.x, this.trolleyY);
    this.hook.setPosition(this.pos.x, this.pos.y).setAngle(angle * 0.5);
    this.cable.clear().lineStyle(5, this.solid ? 0x66717f : 0x4a2c1d, 1).lineBetween(this.pos.x, this.trolleyY + 16, this.pos.x, this.pos.y + 4);
    const l = this.load;
    if (l) {
      const r = Phaser.Math.DegToRad(angle);
      const h = HOOK_H + l.below;
      l.img.setPosition(this.pos.x - Math.sin(r) * h, this.pos.y + Math.cos(r) * h).setAngle(angle);
    }
  }
}
