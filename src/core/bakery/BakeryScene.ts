import Phaser from 'phaser';
import { app } from '../../app/context';
import { popIn } from '../fx/juice';
import { StepTracker } from '../cooking/StepTracker';
import { BaseScene } from '../scenes/BaseScene';
import { addBackdrop, switchBackdrop } from '../ui/Backdrop';
import { createChef, type Chef } from '../ui/Chef';
import { runFinale } from '../ui/Finale';
import type { BakeryStep, BakeryContext } from './BakeryStep';
import { BakeryServeStep, FrostStep, SprinkleStep, TreatsStep } from './decorateSteps';
import { Pan } from './Pan';
import { BakeStep, MixStep, PourStep } from './prepSteps';
import type { BakeryRecipe } from './types';

/** The steps, in order, with which room and music each one uses. */
const STEPS: Array<{
  make: new (ctx: BakeryContext) => BakeryStep;
  icon: keyof BakeryRecipe['icons'];
  room?: (r: BakeryRecipe) => string | undefined;
  music?: (r: BakeryRecipe) => string | undefined;
}> = [
  { make: MixStep, icon: 'mix' },
  { make: PourStep, icon: 'pour' },
  { make: BakeStep, icon: 'bake', room: (r) => r.bake.backdrop, music: (r) => r.bake.music },
  { make: FrostStep, icon: 'frost' },
  { make: SprinkleStep, icon: 'sprinkles' },
  { make: TreatsStep, icon: 'treats' },
  { make: BakeryServeStep, icon: 'serve', room: (r) => r.serve.backdrop },
];

/**
 * Plays a BakeryRecipe (several treats made together in a pan): mix, pour, bake,
 * decorate each one, serve. Same feel as the cooking scenes: step tracker on top,
 * the chef keeping company, idle hints, a sticker at the end.
 *
 * An activity is just: `class CupcakeScene extends BakeryScene { constructor() { super(CUPCAKE) } }`
 */
export abstract class BakeryScene extends BaseScene {
  private pan!: Pan;
  private tracker!: StepTracker;
  private current?: BakeryStep;
  private index = 0;
  private hintFn?: (count: number) => void;
  private backdrop!: Phaser.GameObjects.Image;
  private chef?: Chef;

  constructor(protected recipe: BakeryRecipe) {
    super(recipe.sceneKey);
  }

  create(): void {
    const r = this.recipe;
    this.setupScene({ music: r.music });
    this.backdrop = addBackdrop(this, r.backdrop);
    this.index = 0;
    this.current = undefined;
    this.hintFn = undefined;
    this.pan = new Pan(this, r.pan, `bakery.${r.id}`);
    this.pan.container.setVisible(false);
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
    app.audio.playMusic(s.music?.(r) ?? r.music);
    this.backdrop = switchBackdrop(this, this.backdrop, s.room?.(r) ?? r.backdrop);
    this.hinter?.poke();
    this.hintFn = undefined;
    this.current = new s.make({
      scene: this,
      recipe: r,
      pan: this.pan,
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
      // Serving stays alive (keep feeding Bear) while the sticker shows.
      this.hintFn = undefined;
      this.time.delayedCall(600, () =>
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
