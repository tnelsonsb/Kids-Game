import type Phaser from 'phaser';
import { addArt } from '../art';
import { PuppetBear } from '../ui/PuppetBear';
import { Crane } from './Crane';
import { DumpTruck } from './DumpTruck';
import { Excavator } from './Excavator';
import { House } from './House';
import { Mixer } from './Mixer';
import type { JobRecipe } from './types';

/**
 * THE BUILDING LOT: what stays on screen from one step to the next. The plot in the
 * middle (a mound → dug out → the cement floor → the house), the dirt pile beside it,
 * and the vehicles that come and go. Steps change it; the next step finds it the way
 * the last one left it.
 *
 * There is ONE Bear (in his hard hat): he climbs from vehicle to vehicle (always
 * while nobody can see, off the edge of the screen).
 */
export class Site {
  readonly plot: Phaser.GameObjects.Image;
  readonly excavator: Excavator;
  readonly bear: PuppetBear;
  pile?: Phaser.GameObjects.Image;
  /** The dirt the dump truck tipped out, in the corner of the lot. */
  heap?: Phaser.GameObjects.Image;
  truck?: DumpTruck;
  mixer?: Mixer;
  crane?: Crane;
  /** The house being built (empty until the crane puts blocks on). */
  readonly house: House;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: JobRecipe,
  ) {
    const s = recipe.site;
    const first = recipe.steps.find((st) => st.type === 'dig');
    this.plot = addArt(scene, s.plot.x, s.plot.y, first ? first.stages[0] : 'construction.pit').setDepth(50);
    this.excavator = new Excavator(scene, s.excavator.x, s.excavator.y);
    this.bear = new PuppetBear(scene, 0, 0);
    this.bear.wear(recipe.hardHat).setPosition(0, -196).setAngle(-4);
    this.excavator.seat(this.bear);
    this.house = new House(scene, recipe.house);
  }

  /** Show the dirt pile (a picture key), making it the first time. */
  setPile(key: string): Phaser.GameObjects.Image {
    const at = this.recipe.site.pile;
    if (!this.pile) this.pile = addArt(this.scene, at.x, at.y, key).setDepth(60);
    else this.pile.setTexture(key).setVisible(true).setAlpha(1);
    return this.pile;
  }

  /** The dump truck (made the first time it's needed, off screen to the right). */
  getTruck(): DumpTruck {
    if (!this.truck) this.truck = new DumpTruck(this.scene, 2000, this.recipe.site.truckPark.y);
    return this.truck;
  }

  /** The tower crane (made the first time, standing where the layout says). */
  getCrane(): Crane {
    if (!this.crane) this.crane = new Crane(this.scene, this.recipe.site.crane);
    return this.crane;
  }

  /**
   * The cement mixer (made the first time, off screen to the right). It parks BEHIND
   * the plot (lower depth), so its chute reaches over the hole.
   */
  getMixer(): Mixer {
    if (!this.mixer) this.mixer = new Mixer(this.scene, 2150, this.recipe.site.mixerPark.y, 45);
    return this.mixer;
  }
}
