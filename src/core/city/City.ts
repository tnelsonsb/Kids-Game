import type Phaser from 'phaser';
import { setBaseScale } from '../art';
import { bearShadow } from '../construction/bearMoves';
import { VIEW_EDGE } from '../layout';
import { type Bear, createBear } from '../ui/Bear';
import { GarbageTruck } from './GarbageTruck';
import { Passenger } from './Passenger';
import { Rails } from './Rails';
import { Plane } from './Plane';
import { RescueTruck } from './RescueTruck';
import { Street } from './Street';
import { Train, TrainCar } from './Train';
import type { CityRecipe } from './types';

/** Just past the edges of the widest screen, where vehicles wait and go. */
export const OFF_STAGE = { left: VIEW_EDGE.left - 700, right: VIEW_EDGE.right + 600 };

/**
 * THE CITY: what stays on screen from one step to the next: Bear in his hat, the garbage
 * truck or the fire truck, the street, the heap at the recycling center. Steps change it; the next step finds
 * it the way the last one left it. Everything is only made when a step first needs it.
 */
export class City {
  /** What the truck tipped out. */
  heap?: Phaser.GameObjects.Image;
  private _bear?: Bear;
  private _truck?: GarbageTruck;
  private _fireTruck?: RescueTruck;
  /** Bear's hat (hide it until he puts it on). */
  hat?: Phaser.GameObjects.Image;
  private _street?: Street;
  private _rails?: Rails;
  private _train?: Train;
  private _plane?: Plane;
  private _passengers?: Passenger[];

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: CityRecipe,
  ) {}

  get bear(): Bear {
    if (!this._bear) {
      this._bear = createBear(this.scene, 0, 0, { small: true });
      this.hat = this._bear.wear(this.recipe.hat).setPosition(0, -196).setAngle(-4);
    }
    return this._bear;
  }

  /** The truck, with Bear at the wheel (made just off the left edge). */
  get truck(): GarbageTruck {
    if (!this._truck) {
      this._truck = new GarbageTruck(this.scene, OFF_STAGE.left, this.recipe.truck.groundY, 100);
      this._truck.seat(this.bear);
    }
    return this._truck;
  }

  /** The fire truck (made just off the left edge). Bear gets in when a step says so. */
  get fireTruck(): RescueTruck {
    this._fireTruck ??= new RescueTruck(this.scene, OFF_STAGE.left, this.recipe.truck.groundY, 100);
    return this._fireTruck;
  }

  get street(): Street {
    if (!this._street) this._street = new Street(this.scene, this.recipe.street!, this.recipe.truck.x + GarbageTruck.BIN_X);
    return this._street;
  }

  get rails(): Rails {
    this._rails ??= new Rails(this.scene, this.recipe.train!.rail, this.recipe.train!.railY);
    return this._rails;
  }

  /** Bear's train (only the engine, until the child hooks the cars on). */
  get train(): Train {
    if (!this._train) {
      const t = this.recipe.train!;
      this._train = new Train(this.scene, t.x, t.railY, 100);
      this._train.engine.seat(this.bear);
    }
    return this._train;
  }

  /** Bear's plane, with Bear at the controls (made just off the left edge). */
  get plane(): Plane {
    if (!this._plane) {
      this._plane = new Plane(this.scene, OFF_STAGE.left, this.recipe.plane!.groundY, 100);
      this._plane.seat(this.bear);
    }
    return this._plane;
  }

  /** A step that needs everyone in the plane gets it, whatever came before. */
  completePlane(): void {
    for (const p of this.passengers) if (!this.plane.riders.includes(p)) this.plane.board(p);
    this.plane.openDoor(false, 0);
  }

  /** Everyone who wants to take the train or the plane (made just off the left edge). */
  get passengers(): Passenger[] {
    this._passengers ??= (this.recipe.train ?? this.recipe.plane)!.passengers.map((p, i) => new Passenger(this.scene, p, OFF_STAGE.left, 1100, 150 + i));
    return this._passengers;
  }

  /** A step that needs the whole train (and everyone on board) gets it, whatever came before. */
  completeTrain(boarded = false): void {
    const { train, passengers } = this;
    const spec = this.recipe.train!;
    spec.cars.slice(train.cars.length).forEach((c) => train.hook(new TrainCar(this.scene, c.color, c.voice, 0, spec.railY, 90)));
    if (!boarded) return;
    for (const p of passengers) {
      if (train.riders.includes(p)) continue;
      const car = train.cars.find((c) => c.freeSeat() >= 0);
      car?.board(p, car.freeSeat());
    }
  }

  /** Off to another place: the houses and trees stay behind. */
  leaveStreet(): void {
    this._street?.destroy();
    this._street = undefined;
  }

  /** Bear climbs out of the truck (while nobody can see) and stands on his own feet. */
  bearOnFoot(x: number, y: number, scale: number): Bear {
    const bear = this.bear;
    bear.container.parentContainer?.remove(bear.container);
    this.scene.add.existing(bear.container);
    bear.pose('stand');
    bear.container.setPosition(x, y).setScale(scale).setDepth(80);
    setBaseScale(bear.container, scale);
    bearShadow(this.scene, bear, -9999);
    return bear;
  }
}
