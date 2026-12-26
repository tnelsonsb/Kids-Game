import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { groundShadow } from '../three/groundShadow';
import { createHero, type Hero, heroFeet } from './Hero';
import { sized } from './sized';
import type { GapSpec, HeroRecipe, Point } from './types';

/** No more teddies than this sit on his roof (the others have gone in for a snack). */
export const MOST_TEDDIES = 7;

/**
 * TWO ROOFS WITH THE WIDE SKY BETWEEN THEM (what stays there all game long): Zip on his roof on the left, the
 * post each zip line begins and ends at, and the teddies who are safe at home already.
 */
export class Gap {
  readonly hero: Hero;
  /** Where a line begins and ends (the rings of the posts). */
  readonly start: Point;
  readonly goal: Point;
  /** The teddies who are safe. */
  readonly home: Phaser.GameObjects.Image[] = [];
  private g: GapSpec;
  private onRoof = true;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    const g = (this.g = r.gap!);
    addArt(scene, 0, g.far.bottom, g.far.key).setOrigin(0, 1).setDepth(-90).setX(-560);
    addArt(scene, 0, g.far.bottom, g.far.key).setOrigin(0, 1).setDepth(-90).setX(839);
    for (const [x, key] of [[g.houses.left, g.houses.keys[0]], [g.houses.right, g.houses.keys[1]]] as const) addArt(scene, x, g.roofY, key).setOrigin(0.5, 0).setDepth(20);
    [this.start, this.goal] = [g.start, g.goal].map((x) => {
      addArt(scene, x, g.roofY + 14, g.post.key).setOrigin(0.5, 1).setDepth(18);
      return { x, y: g.roofY + 14 - g.post.ring };
    });
    const at = this.stand(g.heroX);
    // (He arrives dressed, in the cape color picked last time; 0 = never picked.)
    const cape = r.capes[app.save.count(`hero.${r.hero}.cape`) - 1] ?? r.capes[0];
    this.hero = createHero(scene, at.x, at.y, r.hero, { scale: r.scale, cape: cape.color });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 190, height: 44, feet: heroFeet(r.hero) }, () => (this.onRoof ? g.roofY + 22 : null));
  }

  /** Where his hips are when he stands on a roof. */
  stand(x: number): Point {
    return { x, y: this.g.roofY + 18 - heroFeet(this.r.hero) * this.r.scale };
  }
  get homeSpot(): Point {
    return this.stand(this.g.heroX);
  }
  /** (His shadow stays on the roof only while he stands there.) */
  standing(on: boolean): void {
    this.onRoof = on;
  }
  look(): void {}

  addTeddy(x: number, y: number, size = 1): Phaser.GameObjects.Image {
    return sized(addArt(this.scene, x, y, this.g.teddy).setDepth(99), size);
  }
  /** Where the next teddy sits down, beside Zip: two in front, one on their heads, and so on. */
  private seat(i: number): Point {
    const [x, up] = [[36, 0], [112, 0], [74, 82], [36, 164], [112, 164], [74, 246], [74, 320]][i];
    return { x, y: this.g.roofY - 46 - up };
  }
  /** Home at last: it hops onto the roof and sits down. */
  welcome(teddy: Phaser.GameObjects.Image): void {
    if (this.home.length >= MOST_TEDDIES) {
      this.scene.tweens.add({ targets: teddy, scale: 0, duration: 300, onComplete: () => teddy.destroy() });
      return;
    }
    const to = this.seat(this.home.length);
    this.home.push(teddy);
    teddy.setDepth(90 + this.home.length);
    this.scene.tweens.add({ targets: teddy, x: to.x, duration: 420, ease: 'Linear' });
    this.scene.tweens.add({ targets: teddy, angle: 0, duration: 420 });
    this.scene.tweens.add({ targets: teddy, y: to.y, duration: 420, ease: 'Back.easeIn', onComplete: () => popIn(this.scene, teddy, 0, 260) });
  }
}
