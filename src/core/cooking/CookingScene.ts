import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { twinkle } from '../fx/particles';
import { BaseScene } from '../scenes/BaseScene';
import { addBackdrop, switchBackdrop } from '../ui/Backdrop';
import { createChef, type Chef } from '../ui/Chef';
import { runFinale } from '../ui/Finale';
import { Dish } from './Dish';
import { StepTracker } from './StepTracker';
import { CookStep } from './steps/CookStep';
import { CoverStep } from './steps/CoverStep';
import { CutStep } from './steps/CutStep';
import { PlaceStep } from './steps/PlaceStep';
import { ServeStep } from './steps/ServeStep';
import type { Step, StepContext } from './steps/Step';
import { StretchStep } from './steps/StretchStep';
import type { Recipe, StepConfig } from './types';

/** Which mechanic runs each kind of step. */
const STEP_TYPES: Record<StepConfig['type'], new (ctx: StepContext, cfg: any) => Step> = {
  stretch: StretchStep,
  cover: CoverStep,
  place: PlaceStep,
  cook: CookStep,
  cut: CutStep,
  serve: ServeStep,
};

/**
 * Plays any Recipe from start to finish: shows the step tracker, runs each
 * step in order, then gives a sticker and offers "again" or "home".
 *
 * A cooking activity is just: `class PizzaScene extends CookingScene { constructor() { super(PIZZA) } }`
 */
export class CookingScene extends BaseScene {
  private dish!: Dish;
  private board?: Phaser.GameObjects.Image;
  private tracker!: StepTracker;
  private current?: Step;
  private index = 0;
  private hintFn?: (count: number) => void;
  private shared: StepContext['shared'] = {};
  private backdrop!: Phaser.GameObjects.Image;
  private chef?: Chef;

  constructor(protected recipe: Recipe) {
    super(recipe.sceneKey);
  }

  create(): void {
    const r = this.recipe;
    this.setupScene({ music: r.music });
    this.backdrop = addBackdrop(this, r.backdrop);
    this.index = 0;
    this.current = undefined;
    this.hintFn = undefined;
    this.shared = {};

    if (r.dish.board) {
      this.board = addArt(this, r.dish.board.x, r.dish.board.y, r.dish.board.key).setDepth(80);
      popIn(this, this.board, 0, 500);
    }
    this.dish = new Dish(this, r.dish, r.id);
    this.tracker = new StepTracker(
      this,
      r.steps.map((s) => s.icon),
      'ui.step-check',
    );
    this.useIdleHint({ firstDelayMs: 6000, repeatMs: 9000, onHint: (n) => this.hintFn?.(n) });

    // The chef keeps the child company (drawn behind the topping bins).
    if (r.chef) {
      this.chef = createChef(this, r.chef.x, r.chef.y, r.chef.scale).setDepth(60);
      popIn(this, this.chef.container, 200, 600);
      this.time.delayedCall(800, () => this.chef?.wave());
      // A tap on the chef makes him giggle (the steps ignore taps up there).
      this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
        const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        if (this.chef?.hitTest(p.x, p.y)) this.chef.tickle();
      });
    }

    // Sparkly food twinkles while it's being made.
    if (r.twinkle) {
      const colors = r.twinkle;
      this.time.addEvent({
        delay: 230,
        loop: true,
        callback: () => {
          const base = this.dish.baseImage;
          if (!base.visible || this.dish.radius < 60) return;
          const a = Math.random() * Math.PI * 2;
          const d = this.dish.radius * 0.92 * Math.sqrt(Math.random());
          twinkle(this, this.dish.x + Math.cos(a) * d, this.dish.y + Math.sin(a) * d, colors);
        },
      });
    }

    app.voice.say(r.voice.intro, { interrupt: false });
    this.time.delayedCall(700, () => this.runStep(0));
  }

  private context(): StepContext {
    return {
      scene: this,
      dish: this.dish,
      hand: this.hand,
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
      setHint: (fn) => (this.hintFn = fn),
      complete: () => this.stepComplete(),
    };
  }

  private runStep(i: number): void {
    this.index = i;
    const cfg = this.recipe.steps[i];
    this.tracker.setCurrent(i);
    app.audio.playMusic(cfg.music ?? this.recipe.music);
    this.backdrop = switchBackdrop(this, this.backdrop, cfg.backdrop ?? this.recipe.backdrop);
    this.hinter?.poke();
    this.hintFn = undefined;
    this.current = new STEP_TYPES[cfg.type](this.context(), cfg);
    this.current.start();
  }

  private stepComplete(): void {
    this.tracker.markDone(this.index);
    this.chef?.cheer();
    this.hand.hide();
    const last = this.index === this.recipe.steps.length - 1;
    if (last) {
      // The last step (serving) stays alive so the child can keep playing,
      // but its hints stop: the reward is the focus now.
      this.hintFn = undefined;
      this.time.delayedCall(600, () => this.finale());
      return;
    }
    this.current?.destroy();
    this.current = undefined;
    this.time.delayedCall(500, () => this.runStep(this.index + 1));
  }

  // --- the end: sticker + "again" / "home" (shared with the bakery: core/ui/Finale.ts) ---

  private finale(): void {
    const r = this.recipe;
    void runFinale(this, {
      counter: r.counter,
      stickers: r.stickers,
      music: r.finaleMusic ?? r.music,
      voice: r.voice,
      hand: this.hand,
      setHint: (fn) => (this.hintFn = fn),
      againScene: r.sceneKey,
      goTo: (key) => this.goTo(key),
    });
  }
}
