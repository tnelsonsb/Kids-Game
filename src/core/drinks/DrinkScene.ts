import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { StepTracker } from '../cooking/StepTracker';
import { popIn } from '../fx/juice';
import { BaseScene } from '../scenes/BaseScene';
import type { GameStep } from '../scenes/GameStep';
import { addBackdrop, switchBackdrop } from '../ui/Backdrop';
import { createChef, type Chef } from '../ui/Chef';
import { runFinale } from '../ui/Finale';
import { BlendStep, DecorateStep, type DrinkContext, FruitStep, MilkStep, PourGlassStep, SipStep } from './steps';
import type { DrinkRecipe, Fruit } from './types';
import { Vessel } from './Vessel';

const STEPS: Array<{ make: new (ctx: DrinkContext) => GameStep<DrinkContext>; icon: keyof DrinkRecipe['icons']; serve?: boolean }> = [
  { make: FruitStep, icon: 'fruit' },
  { make: MilkStep, icon: 'milk' },
  { make: BlendStep, icon: 'blend' },
  { make: PourGlassStep, icon: 'pour' },
  { make: DecorateStep, icon: 'decorate' },
  { make: SipStep, icon: 'serve', serve: true },
];

/**
 * Plays a DrinkRecipe (smoothies...): fruits → milk → blend → pour → decorate →
 * Bear sips it. Same feel as the other engines: step tracker, chef, hints, sticker.
 *
 * An activity is just: `class SmoothieScene extends DrinkScene { constructor() { super(SMOOTHIE) } }`
 */
export abstract class DrinkScene extends BaseScene {
  private tracker!: StepTracker;
  private current?: GameStep<DrinkContext>;
  private index = 0;
  private hintFn?: (count: number) => void;
  private backdrop!: Phaser.GameObjects.Image;
  private chef?: Chef;
  private parts!: Omit<DrinkContext, 'scene' | 'hand' | 'chef' | 'setHint' | 'complete' | 'recipe'>;

  constructor(protected recipe: DrinkRecipe) {
    super(recipe.sceneKey);
  }

  create(): void {
    const r = this.recipe;
    this.setupScene({ music: r.music });
    this.backdrop = addBackdrop(this, r.backdrop);
    this.index = 0;
    this.current = undefined;
    this.hintFn = undefined;

    const b = r.blender;
    const base = addArt(this, b.x + b.baseAt.x, b.y + b.baseAt.y, b.base).setDepth(95);
    const button = addArt(this, b.x + b.buttonAt.x, b.y + b.buttonAt.y, b.button).setDepth(96);
    const jar = new Vessel(this, b.x, b.y, b.jar);
    jar.container.setDepth(100);
    const glass = new Vessel(this, r.glass.pourAt.x, r.glass.pourAt.y, r.glass);
    glass.container.setDepth(110).setVisible(false);
    [base, button, jar.container].forEach((o, i) => popIn(this, o, 150 + i * 120, 500));
    this.parts = { jar, glass, base, button, fruits: [] as Fruit[] };

    this.tracker = new StepTracker(
      this,
      STEPS.map((s) => r.icons[s.icon]),
      'ui.step-check',
    );
    this.useIdleHint({ firstDelayMs: 6000, repeatMs: 9000, onHint: (n) => this.hintFn?.(n) });
    if (r.chef) {
      this.chef = createChef(this, r.chef.x, r.chef.y, r.chef.scale).setDepth(60);
      popIn(this, this.chef.container, 200, 600);
      this.time.delayedCall(800, () => this.chef?.wave());
      this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
        const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        if (this.chef?.hitTest(p.x, p.y)) this.chef.tickle();
      });
    }
    app.voice.say(r.voice.intro, { interrupt: false });
    this.time.delayedCall(700, () => this.runStep(0));
  }

  private runStep(i: number): void {
    const r = this.recipe;
    const s = STEPS[i];
    this.index = i;
    this.tracker.setCurrent(i);
    if (s.serve) {
      this.backdrop = switchBackdrop(this, this.backdrop, r.serve.backdrop);
      this.chef?.container.setVisible(false);
    }
    this.hinter?.poke();
    this.hintFn = undefined;
    this.current = new s.make({
      ...this.parts,
      scene: this,
      recipe: r,
      hand: this.hand,
      chef: this.chef,
      setHint: (fn) => (this.hintFn = fn),
      complete: () => this.stepComplete(),
    });
    this.current.start();
  }

  private stepComplete(): void {
    this.tracker.markDone(this.index);
    this.chef?.cheer();
    this.hand.hide();
    if (this.index === STEPS.length - 1) {
      this.hintFn = undefined;
      this.time.delayedCall(400, () =>
        runFinale(this, {
          counter: this.recipe.counter,
          stickers: this.recipe.stickers,
          music: this.recipe.finaleMusic ?? this.recipe.music,
          voice: this.recipe.voice,
          hand: this.hand,
          setHint: (fn) => (this.hintFn = fn),
          againScene: this.recipe.sceneKey,
          goTo: (key) => this.goTo(key),
        }),
      );
      return;
    }
    this.current?.destroy();
    this.current = undefined;
    this.time.delayedCall(500, () => this.runStep(this.index + 1));
  }
}
