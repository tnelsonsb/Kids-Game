import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { BlendStep } from './steps/BlendStep';
import { DecorateStep } from './steps/DecorateStep';
import type { DrinkContext } from './steps/DrinkStep';
import { FruitStep } from './steps/FruitStep';
import { MilkStep } from './steps/MilkStep';
import { PourGlassStep } from './steps/PourGlassStep';
import { SipStep } from './steps/SipStep';
import type { DrinkRecipe, Fruit } from './types';
import { Vessel } from './Vessel';

/** The steps, in order. */
const STEPS: Array<new (ctx: DrinkContext) => GameStep<DrinkContext>> = [FruitStep, MilkStep, BlendStep, PourGlassStep, DecorateStep, SipStep];

/**
 * THE DRINK ENGINE: plays a DrinkRecipe (smoothies...): fruits → milk → blend →
 * pour → decorate → Bear sips it. The shared ActivityScene does the tracker, chef,
 * hints and sticker; this adds the blender, the glass and the drink steps.
 *
 * An activity is just: `class SmoothieScene extends DrinkScene { constructor() { super(SMOOTHIE) } }`
 */
export abstract class DrinkScene extends ActivityScene<DrinkContext> {
  private parts!: Pick<DrinkContext, 'jar' | 'glass' | 'base' | 'button' | 'fruits'>;

  constructor(protected recipe: DrinkRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    const r = this.recipe;
    const b = r.blender;
    const base = addArt(this, b.x + b.baseAt.x, b.y + b.baseAt.y, b.base).setDepth(95);
    const button = addArt(this, b.x + b.buttonAt.x, b.y + b.buttonAt.y, b.button).setDepth(96);
    const jar = new Vessel(this, b.x, b.y, b.jar);
    jar.container.setDepth(100);
    const glass = new Vessel(this, r.glass.pourAt.x, r.glass.pourAt.y, r.glass);
    glass.container.setDepth(110).setVisible(false);
    [base, button, jar.container].forEach((o, i) => popIn(this, o, 150 + i * 120, 500));
    this.parts = { jar, glass, base, button, fruits: [] as Fruit[] };
  }

  protected steps(): StepInfo[] {
    const r = this.recipe;
    const i = r.icons;
    return [{ icon: i.fruit }, { icon: i.milk }, { icon: i.blend }, { icon: i.pour }, { icon: i.decorate }, { icon: i.serve, backdrop: r.serve.backdrop, hideChef: true }];
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<DrinkContext> {
    return new STEPS[i]({ ...base, ...this.parts, recipe: this.recipe });
  }
}
