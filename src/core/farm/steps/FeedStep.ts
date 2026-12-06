import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { squash } from '../../fx/juice';
import { puff, sparkleBurst, trailSparkle } from '../../fx/particles';
import type { Animal } from '../Animal';
import type { FeedStepConfig, FoodSpec } from '../types';
import { FarmStep } from './FarmStep';

/** A press that moves less than this (stage px) is a tap: the food flies to the animal by itself. */
const TAP_MOVE = 40;

/**
 * FEED ONE ANIMAL: it comes out of the barn and says hello. The child drags food from a
 * basket to it (or just taps a basket: the food flies over by itself). It munches every
 * food happily (nothing is wrong); its favorite gets hearts and a big cheer. After
 * `bites` foods it's full: it hops, says thank you and walks back into the barn.
 */
export class FeedStep extends FarmStep<FeedStepConfig> {
  private animal!: Animal;
  private busy = true;
  private bites = 0;
  private held?: { img: Phaser.GameObjects.Image; food: FoodSpec; from: { x: number; y: number } };
  private lastTrail = 0;

  start(): void {
    const { scene, cfg } = this;
    const f = this.farm.recipe.farm;
    this.farm.pantry; // (the baskets appear with the first animal)
    this.animal = this.farm.animal(cfg.animal);
    setBaseScale(this.animal.container, cfg.scale ?? f.animalScale);
    this.animal.comeOut(f.barnDoor, f.stand.x, f.stand.y, 1500, () => {
      this.animal.speak();
      app.audio.playSfx('pop');
      scene.time.delayedCall(1000, () => {
        app.voice.say(cfg.voice.intro);
        this.busy = false;
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.img.setPosition(pt.x, pt.y - 60);
      this.animal.watch(this.held.img);
      this.farm.bear.watch(pt.x, pt.y);
      this.animal.open(this.near(this.held.img));
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, pt.x, pt.y - 60);
      }
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => this.drop(this.stagePoint(p)));
    this.onCleanup(() => this.held?.img.destroy());

    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      const fav = this.farm.recipe.foods!.find((x) => x.id === cfg.favorite)!;
      this.ctx.hand.showDrag(fav.bin, this.animal.mouthPoint(), fav.key);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
      else this.animal.speak();
    });
  }

  /** Is a picture near enough to the animal's mouth to be eaten? (Very generous.) */
  private near(img: { x: number; y: number }): boolean {
    const m = this.animal.mouthPoint();
    return Phaser.Math.Distance.Between(img.x, img.y, m.x, m.y) < 260 || this.animal.hits(img.x, img.y, 40);
  }

  private press(pt: { x: number; y: number }): void {
    if (this.held || this.isEnding) return;
    if (this.busy) return;
    // Tapping the animal itself: it says hello.
    if (this.animal.hits(pt.x, pt.y, 0)) {
      this.animal.speak();
      this.animal.hop(24);
      return;
    }
    const food = this.farm.pantry.pick(pt.x, pt.y);
    if (!food) return;
    const img = addArt(this.scene, pt.x, pt.y - 60, food.key).setDepth(500);
    const b = baseScale(img);
    img.setScale(b.x * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: b.x * 1.15, scaleY: b.y * 1.15, duration: 160, ease: 'Back.easeOut' });
    this.held = { img, food, from: pt };
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    app.voice.say(food.voice);
    this.ctx.hand.hide();
  }

  private drop(pt: { x: number; y: number }): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    this.animal.watch(undefined);
    this.farm.bear.stopWatching();
    this.animal.open(false);
    const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, held.from.x, held.from.y) < TAP_MOVE;
    if (!this.isEnding && (tapped || this.near(held.img))) {
      this.feed(held.img, held.food);
      return;
    }
    // Let go far away: it goes back into its basket.
    app.audio.playSfx('dropBack');
    const b = baseScale(held.img);
    this.scene.tweens.add({ targets: held.img, x: held.food.bin.x, y: held.food.bin.y - 20, scale: b.x * 0.4, alpha: 0, duration: 420, onComplete: () => held.img.destroy() });
  }

  /** The food flies into the animal's mouth; it munches. */
  private feed(img: Phaser.GameObjects.Image, food: FoodSpec): void {
    const { scene, cfg } = this;
    const m = this.animal.mouthPoint();
    this.animal.open(true);
    scene.tweens.add({
      targets: img,
      x: m.x,
      y: m.y,
      scale: img.scaleX * 0.35,
      duration: 360,
      ease: 'Sine.easeIn',
      onComplete: () => {
        img.destroy();
        puff(scene, m.x, m.y, 0xffe9a8, 5);
        this.bites++;
        const fav = food.id === cfg.favorite;
        const full = this.bites >= cfg.bites;
        app.haptics.play('medium');
        this.animal.chew(3, () => {
          if (full) this.done();
        });
        if (fav) {
          this.animal.hearts(4);
          sparkleBurst(scene, m.x, m.y - 40, 14);
          app.audio.playSfx('cheer', { volume: 0.6 });
          this.farm.cheerBear();
          if (!full) app.voice.say(cfg.voice.favorite);
        } else {
          this.animal.hearts(1);
          app.audio.playSfx('yum', { volume: 0.7 });
          if (!full) app.voice.say(cfg.voice.other);
        }
        if (full) this.busy = true;
      },
    });
  }

  /** Full! A hop, hearts, thank you, and back into the barn. */
  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const a = this.animal;
    this.ctx.hand.hide();
    a.hop(50);
    a.hearts(5);
    sparkleBurst(scene, a.facePoint().x, a.facePoint().y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.cheerBear();
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(1800, () => {
      a.speak();
      scene.time.delayedCall(700, () => {
        squash(scene, a.container, 0.08);
        a.goIn(this.farm.recipe.farm.barnDoor, 1500, () => this.finish());
      });
    });
  }
}
