import type Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { puff } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { type Bear, createBear } from '../ui/Bear';
import { Crane } from './Crane';
import { DumpTruck } from './DumpTruck';
import { Excavator } from './Excavator';
import { House } from './House';
import { Mixer } from './Mixer';
import { Road } from './Road';
import type { JobRecipe } from './types';

/**
 * Just past the edges of the widest screen (layout.ts VIEW_EDGE), where vehicles wait before driving in and go when
 * they leave (far enough that even the excavator's long arm is out of sight).
 */
export const OFF_STAGE = { left: VIEW_EDGE.left - 1000, right: VIEW_EDGE.right + 700 };

/**
 * THE BUILDING LOT: what stays on screen from one step to the next. The plot in the
 * middle (a mound → dug out → the cement floor → the house), the dirt pile beside it,
 * and the vehicles that come and go. Steps change it; the next step finds it the way
 * the last one left it.
 *
 * Each vehicle is only made when a step first needs it (a job that doesn't dig never
 * shows the excavator). There is ONE Bear (in his hard hat): he climbs from vehicle to
 * vehicle (always while nobody can see, off the edge of the screen), and sits in the
 * first one that's made.
 */
export class Site {
  readonly plot: Phaser.GameObjects.Image;
  /** The house being built (empty until the crane puts blocks on). */
  readonly house: House;
  pile?: Phaser.GameObjects.Image;
  /** The dirt the dump truck tipped out, in the corner of the lot. */
  heap?: Phaser.GameObjects.Image;
  excavator?: Excavator;
  truck?: DumpTruck;
  mixer?: Mixer;
  crane?: Crane;
  /** The road across the lot (a road job). */
  road?: Road;
  private _bear?: Bear;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: JobRecipe,
  ) {
    const s = recipe.site;
    const first = recipe.steps.find((st) => st.type === 'dig');
    this.plot = addArt(scene, s.plot.x, s.plot.y, first ? first.stages[0] : 'construction.pit').setDepth(50);
    // A job that neither digs nor pours (the road) has no hole in the middle.
    if (!recipe.steps.some((st) => st.type === 'dig' || st.type === 'pour')) this.plot.setVisible(false);
    if (s.road) this.road = new Road(scene, s.road);
    this.house = new House(scene, recipe.house);
  }

  /** Bear, in his hard hat (made the first time he's needed: he's always put in a seat right away). */
  get bear(): Bear {
    if (!this._bear) {
      this._bear = createBear(this.scene, 0, 0, { small: true });
      this._bear.wear(this.recipe.hardHat).setPosition(0, -196).setAngle(-4);
    }
    return this._bear;
  }

  /** Is Bear already sitting somewhere? (If not, the first vehicle made gets him.) */
  private get bearSeated(): boolean {
    return !!this._bear?.container.parentContainer;
  }

  /** Show the dirt pile (a picture key), making it the first time. */
  setPile(key: string): Phaser.GameObjects.Image {
    const at = this.recipe.site.pile;
    if (!this.pile) this.pile = addArt(this.scene, at.x, at.y, key).setDepth(60);
    else this.pile.setTexture(key).setVisible(true).setAlpha(1);
    return this.pile;
  }

  /** The excavator, standing where the layout says. */
  getExcavator(): Excavator {
    if (!this.excavator) {
      const at = this.recipe.site.excavator ?? { x: 245, y: 900 };
      this.excavator = new Excavator(this.scene, at.x, at.y);
      if (!this.bearSeated) this.excavator.seat(this.bear);
    }
    return this.excavator;
  }

  /**
   * The digger's job is done (in a job without the dump truck): its bucket scoops up the
   * leftover dirt pile, and it trundles off to the left. `done` once it's out of sight.
   */
  sendDiggerAway(done: () => void): void {
    const ex = this.excavator;
    if (!ex) return done();
    const scene = this.scene;
    const leave = () => {
      ex.goRest();
      app.audio.playSfx('rumble');
      ex.driveTo(OFF_STAGE.left, 2600, done);
    };
    const pile = this.pile;
    if (!pile?.visible) return leave();
    ex.swingTo({ x: pile.x, y: pile.y }, 700, () => {
      ex.setFull(true);
      app.audio.playSfx('scrape');
      puff(scene, pile.x, pile.y + 40, 0xb9773f, 8);
      const sy = pile.scaleY;
      scene.tweens.add({
        targets: pile,
        scaleY: 0,
        alpha: 0,
        duration: 350,
        onComplete: () => pile.setVisible(false).setScale(pile.scaleX, sy).setAlpha(1),
      });
      scene.time.delayedCall(300, leave);
    });
  }

  /**
   * The lot turns into a garden (a step with its own backdrop): any dirt left lying
   * about (the dump truck's heap, the pile) puffs away, so it isn't sitting on the grass.
   */
  tidyUp(): void {
    for (const dirt of [this.heap, this.pile]) {
      if (!dirt?.visible) continue;
      puff(this.scene, dirt.x, dirt.y + 30, 0x8fd16a, 10);
      this.scene.tweens.add({ targets: dirt, scaleY: 0, alpha: 0, duration: 500, onComplete: () => dirt.setVisible(false) });
    }
  }

  /** The dump truck (off the right edge until it drives in). */
  getTruck(): DumpTruck {
    if (!this.truck) {
      this.truck = new DumpTruck(this.scene, OFF_STAGE.right, this.recipe.site.truckPark.y);
      if (!this.bearSeated) this.truck.seat(this.bear);
    }
    return this.truck;
  }

  /** The tower crane, standing where the layout says. */
  getCrane(): Crane {
    if (!this.crane) {
      this.crane = new Crane(this.scene, this.recipe.site.crane);
      if (!this.bearSeated) this.crane.seat(this.bear);
    }
    return this.crane;
  }

  /**
   * The cement mixer (off the right edge until it backs in). It parks BEHIND the plot
   * (lower depth), so its chute reaches over the hole.
   */
  getMixer(): Mixer {
    if (!this.mixer) {
      this.mixer = new Mixer(this.scene, OFF_STAGE.right, this.recipe.site.mixerPark.y, 45);
      if (!this.bearSeated) this.mixer.seat(this.bear);
    }
    return this.mixer;
  }
}
