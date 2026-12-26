import Phaser from 'phaser';
import { app } from '../../app/context';
import { StepTracker } from '../cooking/StepTracker';
import { popIn } from '../fx/juice';
import { addBackdrop, switchBackdrop } from '../ui/Backdrop';
import { createChef, type Chef } from '../ui/Chef';
import { HoldHomeButton } from '../ui/HoldHomeButton';
import { runFinale } from '../ui/Finale';
import { BaseScene } from './BaseScene';
import type { GameStep, GameStepContext } from './GameStep';

/** What every food's recipe has, whatever engine plays it. */
export interface ActivityBasics {
  id: string;
  /** Scene key, e.g. "Pizza". */
  sceneKey: string;
  music: string;
  /** Music for the sticker/celebration at the end. */
  finaleMusic?: string;
  backdrop: string;
  /** Where the chef stands (stage position + size). Leave out for no chef. */
  chef?: { x: number; y: number; scale: number };
  /** Save-data counter, e.g. "pizza.made". */
  counter: string;
  /** A puzzle: time to think before the first hint (ms); the other games' is 6000. */
  thinkMs?: number;
  /** Sticker image keys (a new one each time, see Finale.pickSticker). */
  stickers: string[];
  voice: { intro: string; sticker: string; again: string };
}

/** How one step looks in the scene: its tracker picture, and optionally its room and music. */
export interface StepInfo {
  icon: string;
  backdrop?: string;
  music?: string;
  /** Hide the chef during this step (e.g. at Bear's table). */
  hideChef?: boolean;
}

/**
 * THE SHARED PLAYER for every food (pizza, cupcakes, smoothies...). It sets up the
 * room, the step tracker along the top, the chef, idle hints; runs the steps in
 * order (switching room and music when a step asks); and finishes with a sticker
 * and the "again" / "home" buttons. Each engine (cooking, bakery, drinks) only says
 * what to build and which steps to run.
 */
export abstract class ActivityScene<C extends GameStepContext = GameStepContext> extends BaseScene {
  protected chef?: Chef;
  protected current?: GameStep<C>;
  protected index = 0;
  private tracker!: StepTracker;
  private hintFn?: (count: number) => void;
  private backdrop!: Phaser.GameObjects.Image;
  private home!: HoldHomeButton;

  constructor(protected basics: ActivityBasics) {
    super(basics.sceneKey);
  }

  /** Build the food's world (dish, pan, blender...). Called once at the start. */
  protected abstract buildWorld(): void;
  /** The steps, in order. */
  protected abstract steps(): StepInfo[];
  /** Make step `i`, given the shared step context (add the engine's own things). */
  protected abstract makeStep(i: number, base: GameStepContext): GameStep<C>;

  create(): void {
    const r = this.basics;
    this.setupScene({ music: r.music });
    this.backdrop = addBackdrop(this, r.backdrop);
    this.index = 0;
    this.current = undefined;
    this.hintFn = undefined;
    this.chef = undefined;

    // Leaving the game (again, home, a break): end the step that is still running. The
    // last step stays alive behind the sticker, and without this its per-frame work kept
    // going into the NEXT game (the drive's houses and trees rolled across the garage).
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.current?.destroy();
      this.current = undefined;
    });

    this.buildWorld();
    this.tracker = new StepTracker(
      this,
      this.steps().map((s) => s.icon),
      'ui.step-check',
    );
    // Hold the little house (top left) for a second to leave mid-game.
    this.home = new HoldHomeButton(this, () => this.goToWorld());
    this.useIdleHint({ firstDelayMs: r.thinkMs ?? 6000, repeatMs: r.thinkMs ?? 9000, onHint: (n) => this.hintFn?.(n) });

    // The chef keeps the child company (a tap makes him giggle; steps ignore taps up there).
    if (r.chef) {
      this.chef = createChef(this, r.chef.x, r.chef.y, r.chef.scale).setDepth(60);
      popIn(this, this.chef.container, 200, 600);
      this.time.delayedCall(800, () => this.chef?.wave());
      this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
        const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        if (this.chef?.container.visible && this.chef.hitTest(p.x, p.y)) this.chef.tickle();
      });
    }

    app.voice.say(r.voice.intro, { interrupt: false });
    this.time.delayedCall(700, () => this.runStep(0));
  }

  private runStep(i: number): void {
    const r = this.basics;
    const info = this.steps()[i];
    this.index = i;
    this.tracker.setCurrent(i);
    app.audio.playMusic(info.music ?? r.music);
    this.backdrop = switchBackdrop(this, this.backdrop, info.backdrop ?? r.backdrop);
    this.chef?.container.setVisible(!info.hideChef);
    this.hinter?.poke();
    this.hintFn = undefined;
    this.current = this.makeStep(i, {
      scene: this,
      hand: this.hand,
      chef: this.chef,
      setHint: (fn) => (this.hintFn = fn),
      complete: () => this.stepComplete(),
      ignoreTouch: (x, y) => this.home.hits(x, y),
    });
    this.current.start();
  }

  private stepComplete(): void {
    this.tracker.markDone(this.index);
    this.chef?.cheer();
    this.hand.hide();
    if (this.index === this.steps().length - 1) {
      // The last step (serving) stays alive so the child can keep playing, but
      // its hints stop: the sticker is the focus now.
      this.hintFn = undefined;
      const r = this.basics;
      this.time.delayedCall(600, () =>
        runFinale(this, {
          counter: r.counter,
          stickers: r.stickers,
          music: r.finaleMusic ?? r.music,
          voice: r.voice,
          hand: this.hand,
          setHint: (fn) => (this.hintFn = fn),
          againScene: r.sceneKey,
          goTo: (key) => this.goTo(key),
          goHome: () => this.goToWorld(),
          // The little house stays until the big home button is there, so there's
          // never a moment without a way home (it used to vanish ~6 s too early).
          onButtons: () => this.home.hide(),
        }),
      );
      return;
    }
    this.current?.destroy();
    this.current = undefined;
    this.time.delayedCall(500, () => this.runStep(this.index + 1));
  }
}
