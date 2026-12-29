import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { popIn, wobble } from '../fx/juice';
import { groundShadow } from '../three/groundShadow';
import { createHero, type Hero, heroFeet, lastCape } from './Hero';
import { sized } from './sized';
import type { DoorLook, DoorsSpec, HeroRecipe, Point } from './types';

/** One door on the house: its frame, the white leaf in its color, the sign on it, and who comes out. */
export interface Door extends Point {
  look: DoorLook;
  frame: Phaser.GameObjects.Image;
  leaf: Phaser.GameObjects.Image;
  sign?: Phaser.GameObjects.Image;
  friend?: Phaser.GameObjects.Image;
}

/** How high the middle of a door is above its floor (stage px). */
export const DOOR_MIDDLE = 140;

/**
 * A HOUSE FULL OF DOORS (what stays there all game long): Zip on his own roof on the left, and across from it a tall
 * house with a door or a window at every spot. Each round hangs up new doors.
 */
export class Doors {
  readonly hero: Hero;
  doors: Door[] = [];
  private d: DoorsSpec;
  private shutters: Phaser.GameObjects.Image[];
  private nextFriend = 0;
  /** His shadow lies on this floor (undefined = he is in the air). */
  floor?: number;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    const d = (this.d = r.doors!);
    for (const x of [-560, 839]) addArt(scene, x, d.far.bottom, d.far.key).setOrigin(0, 1).setDepth(-90);
    addArt(scene, d.home.x, d.home.roofY, d.home.key).setOrigin(0.5, 0).setDepth(20);
    addArt(scene, d.block.x, d.block.top, d.block.key).setOrigin(0.5, 0).setDepth(10);
    this.shutters = d.spots.map((p) => addArt(scene, p.x, p.y - DOOR_MIDDLE - 10, d.shutter).setDepth(12));
    this.nextFriend = Phaser.Math.Between(0, d.friends.length - 1);
    const at = this.homeSpot;
    this.floor = d.home.roofY;
    this.hero = createHero(scene, at.x, at.y, r.hero, { scale: r.scale, cape: lastCape(r) });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 180, height: 42, feet: heroFeet(r.hero) }, () => (this.floor === undefined ? null : this.floor + 20));
  }

  /** Where his hips are when he stands at x on this floor. */
  stand(x: number, floorY: number): Point {
    return { x, y: floorY + 16 - heroFeet(this.r.hero) * this.r.scale };
  }
  get homeSpot(): Point {
    return this.stand(this.d.heroX, this.d.home.roofY);
  }
  look(): void {}

  /** New doors, one after the other, each at a spot of its own. */
  hang(looks: DoorLook[]): void {
    const { scene, d } = this;
    const spots = Phaser.Utils.Array.Shuffle(d.spots.map((_, i) => i)).slice(0, looks.length);
    this.shutters.forEach((s, i) => {
      s.setVisible(!spots.includes(i));
      if (s.visible) s.setScale(baseScale(s).x, baseScale(s).y);
    });
    this.doors = looks.map((look, n) => {
      const { x, y } = d.spots[spots[n]];
      const frame = addArt(scene, x, y + 4, d.door.frame).setOrigin(0.5, 1).setDepth(14);
      const leaf = addArt(scene, x - 86, y - 2, d.door.leaf).setOrigin(0, 1).setDepth(17).setTint(d.colors[look.color]);
      const sign = look.sign ? addArt(scene, x, y - 172, d.signs[look.sign]).setDepth(18) : undefined;
      for (const o of [frame, leaf, sign]) if (o) popIn(scene, o, 100 + n * 110, 420);
      scene.time.delayedCall(100 + n * 110, () => app.audio.playSfx('pop', { pitch: 0.8 + n * 0.08, volume: 0.6 }));
      return { x, y, look, frame, leaf, sign };
    });
  }
  /** Away with all doors. */
  clear(): void {
    for (const q of this.doors) for (const o of [q.frame, q.leaf, q.sign, q.friend]) {
      if (!o) continue;
      this.scene.tweens.killTweensOf(o);
      o.destroy();
    }
    this.doors = [];
  }

  /** The door at this spot of the stage (generous: all the wall around it counts). */
  at(p: Point): Door | undefined {
    return this.doors.find((q) => Math.abs(p.x - q.x) < 155 && p.y > q.y - 370 && p.y < q.y + 90);
  }
  /** Knock, knock: it rattles. */
  knock(q: Door): void {
    wobble(this.scene, q.leaf, 3);
    if (q.sign) wobble(this.scene, q.sign, 10);
  }
  /** It swings open, and somebody comes out. */
  open(q: Door): void {
    if (q.friend) return;
    const { scene, d } = this;
    app.audio.playSfx('clunk', { pitch: 1.3, volume: 0.7 });
    const s = baseScale(q.leaf);
    scene.tweens.killTweensOf(q.leaf);
    q.leaf.setAngle(0);
    scene.tweens.add({ targets: q.leaf, scaleX: s.x * 0.16, duration: 320, ease: 'Sine.easeInOut' });
    if (q.sign) scene.tweens.add({ targets: q.sign, x: q.x - 74, scaleX: 0, duration: 300, ease: 'Sine.easeInOut' });
    const who = d.friends[this.nextFriend++ % d.friends.length];
    q.friend = sized(addArt(scene, q.x + 6, q.y + 2, who.key).setOrigin(0.5, 1).setDepth(16), who.scale);
    popIn(scene, q.friend, 160, 420);
  }
  /** Whoever is at this door jumps for joy. */
  cheer(q: Door): void {
    if (q.friend) this.scene.tweens.add({ targets: q.friend, y: q.y - 34, duration: 210, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }
}
