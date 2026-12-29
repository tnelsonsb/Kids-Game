import Phaser from 'phaser';
import { addArt } from '../art';
import type { Ground } from './Ground';
import { Mole } from './Mole';
import type { Point, TeamRopeSpec } from './types';

/** The moles stand a little further back, so that the rope runs along their bellies and not across their faces. */
const BACK = 62;

/** THE ROPE between Tug (and his friends) and the three moles, with the mud in the middle. It stays all game long. */
export class TeamRope {
  /** How far everybody has been pulled to the right (+) or left (-), and where that is going (stage px). */
  s = 0;
  to = 0;
  /** How hard they pull just now (0 to 1): they lean back. */
  strain = 0;
  readonly moles: Mole[];
  readonly friends: Phaser.GameObjects.Image[] = [];
  /** From here on everybody stands where the step says. */
  loose = false;
  readonly mud: Phaser.GameObjects.Image;
  readonly front: Phaser.GameObjects.Image;
  private rope: Phaser.GameObjects.Image;
  private flag: Phaser.GameObjects.Image;
  private t = 0;

  constructor(
    scene: Phaser.Scene,
    readonly spec: TeamRopeSpec,
    private ground: Ground,
  ) {
    this.mud = addArt(scene, spec.middle, spec.y + 16, spec.mud).setDepth(20);
    this.front = addArt(scene, spec.middle, spec.y + 62, spec.front).setDepth(130).setVisible(false);
    this.moles = spec.moles.map((x, i) => new Mole(scene, x, spec.y - BACK + (i % 2) * 12, i % 3, 0.8));
    this.moles.forEach((m) => (m.pulling = true));
    this.moles.forEach((m, i) => m.container.setDepth(92 - i));
    this.rope = addArt(scene, 0, 0, spec.key).setOrigin(0, 0.5).setDepth(118);
    this.flag = addArt(scene, 0, 0, spec.flag).setOrigin(0.5, 0.18).setDepth(119);
    const tick = (_t: number, ms: number) => this.tick(Math.min(ms, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    this.tick(0);
  }

  /** Where friend number i holds on. */
  place(i: number): Point {
    return { x: this.spec.friends[i] + this.s, y: this.spec.y - 6 };
  }
  /** The game is over: nobody holds the rope any more. */
  drop(): void {
    this.loose = true;
    this.moles.forEach((m) => (m.pulling = false));
    this.rope.setVisible(false);
    this.flag.setVisible(false);
  }

  private tick(dt: number): void {
    if (this.loose) return;
    const { spec, ground } = this;
    this.t += dt;
    this.s += (this.to - this.s) * (1 - Math.exp(-dt * 7));
    this.strain = Math.max(0, this.strain - dt * 1.6);
    const { s, t, strain } = this;
    const shake = 3 * strain * Math.sin(t * 38);
    ground.at.x = spec.hero + s + shake;
    ground.hero.lean(0.06 + 0.2 * strain);
    this.moles.forEach((m, i) => m.container.setPosition(spec.moles[i] + s + 3 * Math.sin(t * 9 + i * 2), m.container.y).setAngle(6 + 9 * strain + 2 * Math.sin(t * 7 + i)));
    this.friends.forEach((f, i) => f.setPosition(this.place(i).x + 3 * strain * Math.sin(t * 33 + i), this.place(i).y).setAngle(-4 - 9 * strain + 1.5 * Math.sin(t * 6 + i * 2)));
    const y = spec.y - spec.high;
    const left = (this.friends.length ? this.place(this.friends.length - 1).x - 50 : spec.hero + s - 60);
    const right = spec.moles[spec.moles.length - 1] + s + 40;
    this.rope.setPosition(left, y + 2 * Math.sin(t * 30) * strain);
    this.rope.setScale((this.rope.scaleX * (right - left)) / this.rope.displayWidth, this.rope.scaleY);
    this.flag.setPosition(spec.middle + s, y).setAngle(5 * Math.sin(t * 4));
  }
}
