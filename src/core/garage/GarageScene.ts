import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { AccessoryStep } from '../decorate/AccessoryStep';
import { PaintStep } from '../decorate/PaintStep';
import { AssembleStep } from './steps/AssembleStep';
import { DriveStep } from './steps/DriveStep';
import type { GarageContext } from './steps/GarageStep';
import type { VehicleRecipe } from './types';
import { Vehicle } from './Vehicle';

/** The steps, in order. */
const STEPS: Array<(ctx: GarageContext) => GameStep<GarageContext>> = [
  (ctx) => new AssembleStep(ctx),
  // (Painting and stickers are the shared decorating steps, working on the vehicle.)
  (ctx) => new PaintStep(ctx, ctx.recipe.paint, ctx.vehicle),
  (ctx) => new AccessoryStep(ctx, ctx.recipe.accessories, ctx.vehicle),
  (ctx) => new DriveStep(ctx),
];

/**
 * THE GARAGE ENGINE (vehicle builder): plays a VehicleRecipe (fire truck, monster
 * truck...): assemble on the lift → paint → accessories → Bear drives it. The shared
 * ActivityScene does the tracker, hints, hold-to-quit and sticker; this adds the lift,
 * the vehicle and the garage steps.
 *
 * An activity is just: `class FireTruckScene extends GarageScene { constructor() { super(FIRE_TRUCK) } }`
 */
export abstract class GarageScene extends ActivityScene<GarageContext> {
  private parts!: Pick<GarageContext, 'vehicle' | 'lift'>;

  constructor(protected recipe: VehicleRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    const b = this.recipe.build;
    // The lift's top sits right under the wheels.
    const lift = addArt(this, b.at.x + 10, b.at.y + Vehicle.groundOffset(this.recipe) - 4, b.lift).setOrigin(0.5, 0).setDepth(90);
    const vehicle = new Vehicle(this, this.recipe);
    popIn(this, lift, 100, 500);
    popIn(this, vehicle.container, 250, 500);
    this.parts = { vehicle, lift };
  }

  protected steps(): StepInfo[] {
    const r = this.recipe;
    const i = r.icons;
    return [{ icon: i.assemble }, { icon: i.paint }, { icon: i.accessories }, { icon: i.drive, backdrop: r.drive.backdrop, music: r.drive.music }];
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<GarageContext> {
    return STEPS[i]({ ...base, ...this.parts, recipe: this.recipe });
  }
}
