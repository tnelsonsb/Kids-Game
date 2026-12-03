import type Phaser from 'phaser';
import { addArt } from '../art';
import { DumpTruck } from './DumpTruck';
import { Excavator } from './Excavator';
import type { JobRecipe } from './types';

/**
 * THE BUILDING LOT: what stays on screen from one step to the next. The plot in the
 * middle (a mound → dug out → later the foundation and the house), the dirt pile
 * beside it, and the vehicles that come and go. Steps change it; the next step
 * finds it the way the last one left it.
 */
export class Site {
  readonly plot: Phaser.GameObjects.Image;
  readonly excavator: Excavator;
  pile?: Phaser.GameObjects.Image;
  truck?: DumpTruck;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: JobRecipe,
  ) {
    const s = recipe.site;
    const first = recipe.steps.find((st) => st.type === 'dig');
    this.plot = addArt(scene, s.plot.x, s.plot.y, first ? first.stages[0] : 'construction.pit').setDepth(50);
    this.excavator = new Excavator(scene, s.excavator.x, s.excavator.y, recipe.hardHat);
  }

  /** Show the dirt pile (a picture key), making it the first time. */
  setPile(key: string): Phaser.GameObjects.Image {
    const at = this.recipe.site.pile;
    if (!this.pile) this.pile = addArt(this.scene, at.x, at.y, key).setDepth(60);
    else this.pile.setTexture(key).setVisible(true);
    return this.pile;
  }

  /** The dump truck (made the first time it's needed, off screen to the right). */
  getTruck(): DumpTruck {
    if (!this.truck) this.truck = new DumpTruck(this.scene, 2000, this.recipe.site.truckPark.y);
    return this.truck;
  }
}
