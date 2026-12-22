import type Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { Road } from '../construction/Road';
import { popIn } from '../fx/juice';
import { VIEW_EDGE } from '../layout';
import { Bins } from '../ui/Bins';
import { type Bear, createBear } from '../ui/Bear';
import { Animal } from './Animal';
import { Basket } from './Basket';
import { Garden } from './Garden';
import { Tractor } from './Tractor';
import type { AnimalKind } from './animalRigs';
import type { FarmRecipe, FoodSpec } from './types';

/** Animals wait here, past the right edge of the widest screen, before they walk in. */
export const OFF_RIGHT = VIEW_EDGE.right + 300;

/**
 * THE FARMYARD: what stays on screen from one step to the next. Bear the farmer (in his
 * straw hat) behind his hay bale (or in his tractor), the animals (each made the first time
 * a step needs it), the food baskets, the garden, the harvest basket, the field, and the
 * hay bales the baler leaves on the field.
 */
export class Farm {
  readonly bear: Bear;
  readonly bale?: Phaser.GameObjects.Image;
  /** Hay bales lying on the field (the baler drops them; the trailer picks them up). */
  readonly bales: Phaser.GameObjects.Image[] = [];
  private animals = new Map<AnimalKind, Animal>();
  private _pantry?: Bins<FoodSpec>;
  private _garden?: Garden;
  private _harvest?: Basket;
  private _tractor?: Tractor;
  private _field?: Road;
  private bearTimer?: Phaser.Time.TimerEvent;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: FarmRecipe,
  ) {
    const f = recipe.farm;
    this.bear = createBear(scene, f.bear.x, f.bear.y, { small: true });
    this.bear.container.setScale(f.bear.scale).setDepth(70);
    setBaseScale(this.bear.container, f.bear.scale);
    this.bear.wear(recipe.hat).setPosition(0, -196).setAngle(-4);
    if (recipe.tractor) {
      // Bear drives the tractor today: he sits in it (off screen until a step drives it in).
      this._tractor = new Tractor(scene, recipe.tractor, this.bear);
      return;
    }
    if (f.bale) {
      this.bale = addArt(scene, f.bale.x, f.bale.y, f.bale.key).setDepth(75);
      this.bale.setScale(this.bale.scaleX * f.bale.scale);
      setBaseScale(this.bale, this.bale.scaleX);
      popIn(scene, this.bale, 100);
    }
    popIn(scene, this.bear.container, 200);
    scene.time.delayedCall(700, () => this.bear.wave(1200));
  }

  /** Bear claps and smiles, then looks normal again. */
  cheerBear(): void {
    this.bear.happy();
    this.bearTimer?.remove();
    this.bearTimer = this.scene.time.delayedCall(2600, () => this.bear.normal());
  }

  /** An animal (made the first time, waiting off the right edge, hidden). */
  animal(kind: AnimalKind): Animal {
    let a = this.animals.get(kind);
    if (!a) {
      a = new Animal(this.scene, kind, OFF_RIGHT, this.recipe.farm.stand.y, 60, this.recipe.farm.animalScale);
      a.container.setVisible(false);
      this.animals.set(kind, a);
    }
    return a;
  }

  /** The food baskets along the bottom (made the first time, then they stay). */
  get pantry(): Bins<FoodSpec> {
    if (!this._pantry) {
      const r = this.recipe;
      if (!r.foods || !r.basket) throw new Error('This farm game has no foods (foods + basket in the recipe)');
      // (They live as long as the game: the scene tidies them away at the end.)
      this._pantry = new Bins(this.scene, r.foods, r.basket, () => {}, { samples: 3, sampleScale: 0.9 });
    }
    return this._pantry;
  }

  get hasPantry(): boolean {
    return !!this._pantry;
  }

  /** The vegetable bed (made the first time a step needs it, then it stays). */
  get garden(): Garden {
    if (!this._garden) {
      if (!this.recipe.garden) throw new Error('This farm game has no garden (garden in the recipe)');
      this._garden = new Garden(this.scene, this.recipe.garden);
    }
    return this._garden;
  }

  /** The harvest basket in front of Bear (made the first time, then it stays). */
  get harvest(): Basket {
    if (!this._harvest) {
      if (!this.recipe.harvest) throw new Error('This farm game has no basket (harvest in the recipe)');
      this._harvest = new Basket(this.scene, this.recipe.harvest);
    }
    return this._harvest;
  }

  /** Bear's tractor (tractor games). */
  get tractor(): Tractor {
    if (!this._tractor) throw new Error('This farm game has no tractor (tractor in the recipe)');
    return this._tractor;
  }

  /** The field the tractor works, in layers (made the first time, then it stays). */
  get field(): Road {
    if (!this._field) {
      if (!this.recipe.field) throw new Error('This farm game has no field (field in the recipe)');
      this._field = new Road(this.scene, this.recipe.field);
    }
    return this._field;
  }
}
