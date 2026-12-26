import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { layerFor } from '../three/mode';
import { HEROES, joints } from './heroRigs';

export type PlayableHero = 'zip' | 'scoot' | 'kite' | 'tug';
export type HeroPose = 'stand' | 'hang' | 'hangUp' | 'fly' | 'cheer' | 'show' | 'skate' | 'blow' | 'soar' | 'push' | 'heave' | 'lift' | 'shove' | 'cover';
/** What a hero puts on at the start of a game. */
export type HeroGear = 'goggles' | 'cape' | 'reel' | 'helmet' | 'wand' | 'mask' | 'wings' | 'ribbon' | 'mitts' | 'boots';
/** Without 3D: the picture of each hero. */
const FLAT: Record<PlayableHero, string> = { zip: 'swing.zip', scoot: 'gang.scoot', kite: 'sky.kite', tug: 'strong.tug' };
/** (Where ducklings sit on the flat picture.) */
const SEATS = [[-130, -130], [130, -130], [0, -300], [60, -170]] as const;
export interface HeroOptions {
  scale: number;
  cape: number;
}

/**
 * ONE OF THE WHOOSH SQUAD, whatever draws them: the 3D model (Hero3D), or one flat picture on a device
 * without 3D. `container` is the handle the game moves; its middle is the hero's hips. The rope belongs to
 * the hero: `grab(x, y)` shoots it to that spot on the stage, and it stays in the hand until `letGo()`.
 */
export interface Hero {
  readonly container: Phaser.GameObjects.Container;
  /** While the world slides past and the hero stays in place: how fast they really go (stage px a second). */
  readonly wind: { x: number };
  pose(pose: HeroPose): void;
  /** A big happy face. */
  happy(on: boolean): void;
  grab(x: number, y: number): void;
  letGo(): void;
  /** The rope has reached the hook. */
  readonly holding: boolean;
  /** `deep` = how low (0 to 1). */
  crouch(deep?: number): void;
  jump(): void;
  /** Once all the way around, in the air. */
  loop(): void;
  /** Where a duckling can sit on her, on the stage: 0 and 1 = her wings, 2 = her head, 3 = closer by on the right wing. */
  seat(i: number): { x: number; y: number };
  /** A soft landing: a squish, a little dizzy. */
  land(): void;
  /** Leaning with the rope, or while flying (radians, + = the feet swing ahead to the right). */
  lean(angle: number): void;
  wear(what: HeroGear, on: boolean): void;
  cape(color: number): void;
  /** Kite's ribbon in another color. */
  ribbon(color: number): void;
}

/** The cape color picked last time (0 = never picked: the first one). */
export function lastCape(r: { hero: PlayableHero; capes: Array<{ color: number }> }): number {
  return (r.capes[app.save.count(`hero.${r.hero}.cape`) - 1] ?? r.capes[0]).color;
}

/** From the hips down to the ground (stage px at size 1). */
export const heroFeet = (name: PlayableHero): number => joints(HEROES[name]).hips * 100;

export function createHero(scene: Phaser.Scene, x: number, y: number, name: PlayableHero, options: HeroOptions): Hero {
  return layerFor(scene)?.makeHero(scene, x, y, name, options) ?? new FlatHero(scene, x, y, name, options);
}

/** Without 3D: one picture that leans and squashes, and a drawn rope. */
class FlatHero implements Hero {
  readonly container: Phaser.GameObjects.Container;
  readonly wind = { x: 0 };
  private body: Phaser.GameObjects.Image;
  private rope: Phaser.GameObjects.Graphics;
  private hook?: { x: number; y: number };
  private since = 0;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    name: PlayableHero,
    options: HeroOptions,
  ) {
    this.body = addArt(scene, 0, 0, FLAT[name]);
    this.container = scene.add.container(x, y, [this.body]).setScale(options.scale);
    setBaseScale(this.container, options.scale);
    this.rope = scene.add.graphics();
    const draw = () => {
      this.rope.clear().setDepth(this.container.depth - 0.5);
      if (this.hook) this.rope.lineStyle(12, 0xff8a4c).lineBetween(this.container.x, this.container.y - 60, this.hook.x, this.hook.y);
    };
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, draw);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, draw));
  }
  pose(pose: HeroPose): void {
    if (pose !== 'hang' && pose !== 'hangUp') this.lean(0);
  }
  happy(): void {}
  grab(x: number, y: number): void {
    if (!this.hook) this.since = this.scene.time.now;
    this.hook = { x, y };
  }
  letGo(): void {
    this.hook = undefined;
  }
  get holding(): boolean {
    return !!this.hook && this.scene.time.now - this.since > 160;
  }
  crouch(deep = 0.4): void {
    this.body.y = deep * 40;
  }
  loop(): void {
    this.scene.tweens.add({ targets: this.body, angle: -360, duration: 800, ease: 'Sine.easeInOut', onComplete: () => this.body.setAngle(0) });
  }
  seat(i: number): { x: number; y: number } {
    const [x, y] = SEATS[i];
    return { x: this.container.x + x * this.container.scaleX, y: this.container.y + y * this.container.scaleY };
  }
  jump(): void {
    this.body.y = 0;
  }
  land(): void {
    const s = this.body.scaleY;
    this.scene.tweens.add({ targets: this.body, scaleY: s * 0.85, duration: 90, yoyo: true });
  }
  lean(angle: number): void {
    this.body.setRotation(-angle);
  }
  wear(): void {}
  cape(): void {}
  ribbon(): void {}
}
