import Phaser from 'phaser';
import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { twinkle } from '../fx/particles';
import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { Dish } from './Dish';
import { CookStep } from './steps/CookStep';
import { CoverStep } from './steps/CoverStep';
import { CutStep } from './steps/CutStep';
import { FlipStep } from './steps/FlipStep';
import { LidStep } from './steps/LidStep';
import { CookingIngredientsStep, CookingStirStep } from './steps/MixSteps';
import { PlaceStep } from './steps/PlaceStep';
import { ServeStep } from './steps/ServeStep';
import type { StepContext } from './steps/Step';
import { StretchStep } from './steps/StretchStep';
import type { Recipe, StepConfig } from './types';

/** Which mechanic runs each kind of step. */
const STEP_TYPES: Record<StepConfig['type'], new (ctx: StepContext, cfg: any) => GameStep<StepContext>> = {
  ingredients: CookingIngredientsStep,
  stir: CookingStirStep,
  stretch: StretchStep,
  cover: CoverStep,
  place: PlaceStep,
  cook: CookStep,
  flip: FlipStep,
  lid: LidStep,
  cut: CutStep,
  serve: ServeStep,
};

/**
 * THE COOKING ENGINE: plays any Recipe (one big dish built in layers: pizza...).
 * The shared ActivityScene does the tracker, chef, hints and sticker; this adds
 * the dish, its board, and the recipe's steps.
 *
 * A cooking activity is just: `class PizzaScene extends CookingScene { constructor() { super(PIZZA) } }`
 */
export class CookingScene extends ActivityScene<StepContext> {
  private dish!: Dish;
  private board?: Phaser.GameObjects.Image;
  private shared: StepContext['shared'] = {};

  constructor(protected recipe: Recipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    const r = this.recipe;
    this.shared = {};
    this.board = undefined;
    // A recipe that starts in the mixing bowl shows its dish (and board) only later.
    const bowlFirst = r.steps[0].type === 'ingredients' || r.steps[0].type === 'stir';
    if (r.dish.board) {
      this.board = addArt(this, r.dish.board.x, r.dish.board.y, r.dish.board.key).setDepth(80);
      if (bowlFirst) this.board.setVisible(false);
      else popIn(this, this.board, 0, 500);
    }
    this.dish = new Dish(this, r.dish, r.id);
    if (bowlFirst) this.dish.setVisible(false);

    // Sparkly food twinkles while it's being made.
    if (r.twinkle) {
      const colors = r.twinkle;
      this.time.addEvent({
        delay: 230,
        loop: true,
        callback: () => {
          if (!this.dish.baseImage.visible || this.dish.radius < 60) return;
          const a = Math.random() * Math.PI * 2;
          const d = this.dish.radius * 0.92 * Math.sqrt(Math.random());
          twinkle(this, this.dish.x + Math.cos(a) * d, this.dish.y + Math.sin(a) * d, colors);
        },
      });
    }
  }

  protected steps(): StepInfo[] {
    return this.recipe.steps.map((s) => ({ icon: s.icon, backdrop: s.backdrop, music: s.music }));
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<StepContext> {
    const cfg = this.recipe.steps[i];
    if (cfg.board) this.swapBoard(cfg.board);
    const ctx: StepContext = {
      ...base,
      dish: this.dish,
      hinter: this.hinter!,
      shared: this.shared,
      dishHome: () => ({ x: this.recipe.dish.x, y: this.recipe.dish.y }),
      setBoardVisible: (visible) => {
        if (!this.board || this.board.visible === visible) return;
        if (visible) {
          this.board.setVisible(true);
          popIn(this, this.board, 0, 400);
        } else {
          this.tweens.add({ targets: this.board, alpha: 0, duration: 300, onComplete: () => this.board?.setVisible(false).setAlpha(1) });
        }
      },
    };
    return new STEP_TYPES[cfg.type](ctx, cfg);
  }

  /** A step asked for a different board (the pancake moves from the griddle to a plate). */
  private swapBoard(key: string): void {
    const spot = this.recipe.dish.board ?? { x: this.recipe.dish.x, y: this.recipe.dish.y };
    const old = this.board;
    if (old?.texture.key === key) return;
    if (old) this.tweens.add({ targets: old, alpha: 0, duration: 250, onComplete: () => old.destroy() });
    this.board = addArt(this, spot.x, spot.y, key).setDepth(80);
    popIn(this, this.board, 150, 450);
  }
}
