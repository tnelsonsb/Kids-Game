import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { bob, breathe, popIn, stretch } from '../fx/juice';
import { confettiRain, sparkleBurst, twinkle } from '../fx/particles';
import { DESIGN, RENDER_SCALE } from '../layout';
import { BaseScene } from '../scenes/BaseScene';
import { addBackdrop, switchBackdrop } from '../ui/Backdrop';
import { createChef, type Chef } from '../ui/Chef';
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

  // --- the end: sticker + "again" / "home" -------------------------------------

  private async finale(): Promise<void> {
    const r = this.recipe;
    const made = await app.save.increment(r.counter);
    const stickerKey = r.stickers[(made - 1) % r.stickers.length];
    await app.save.addSticker(stickerKey);

    app.audio.playMusic(r.finaleMusic ?? r.music);
    app.audio.playSfx('rise');
    // A sunburst behind the sticker.
    const glow = this.add
      .image(DESIGN.cx, 520, 'fx.dot')
      .setTint(0xfff3b0)
      .setAlpha(0)
      .setScale(0.1)
      .setDepth(800);
    this.tweens.add({ targets: glow, alpha: 0.9, scale: 9 / RENDER_SCALE, duration: 500, ease: 'Cubic.easeOut' });
    const sticker = addArt(this, DESIGN.cx, 520, stickerKey).setDepth(801);
    popIn(this, sticker, 150, 600);
    this.time.delayedCall(250, () => {
      app.audio.playSfx('sparkle');
      app.audio.playSfx('cheer', { volume: 0.7 });
      sparkleBurst(this, DESIGN.cx, 520, 30);
      confettiRain(this, 1500);
    });
    app.voice.say(r.voice.sticker);

    // Then it shrinks into the corner (off to the sticker book).
    this.time.delayedCall(2600, () => {
      const b = baseScale(sticker);
      this.tweens.add({ targets: glow, alpha: 0, duration: 400, onComplete: () => glow.destroy() });
      this.tweens.add({
        targets: sticker,
        x: DESIGN.width - 120,
        y: 150,
        scaleX: b.x * 0.4,
        scaleY: b.y * 0.4,
        angle: -12,
        duration: 700,
        ease: 'Cubic.easeInOut',
      });
      this.showEndButtons();
    });
  }

  private showEndButtons(): void {
    const again = addArt(this, DESIGN.cx - 170, 1040, 'ui.again-button').setDepth(810);
    const home = addArt(this, DESIGN.cx + 170, 1040, 'ui.home-button').setDepth(810);
    [again, home].forEach((btn, i) => {
      popIn(this, btn, 200 + i * 150);
      this.time.delayedCall(800 + i * 150, () => {
        breathe(this, btn, 0.05, 800 + i * 100);
        bob(this, btn, 8, 1200);
      });
      btn.setInteractive({
        hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.2),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
      });
    });
    let chosen = false;
    const choose = (btn: Phaser.GameObjects.Image, go: () => void) => {
      if (chosen) return;
      chosen = true;
      stretch(this, btn, 0.25);
      app.audio.playSfx('pop');
      sparkleBurst(this, btn.x, btn.y, 14);
      this.time.delayedCall(350, go);
    };
    again.on('pointerup', () => choose(again, () => this.goTo(this.recipe.sceneKey)));
    home.on('pointerup', () => choose(home, () => this.goTo('Hub')));

    app.voice.say(this.recipe.voice.again, { interrupt: false });
    this.hintFn = (count) => {
      this.hand.showTap(again.x, again.y);
      if (count % 2 === 1) app.voice.say(this.recipe.voice.again);
    };
  }
}
