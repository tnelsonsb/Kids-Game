import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, idleWiggle, popIn, stretch } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { doneButton } from '../../ui/DoneButton';
import { sized } from '../sized';
import type { Point, SuitStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/**
 * SUIT UP: the hero stands on the first roof, close by. The things to put on hop in one at a time: drag them
 * onto the hero, or just tap. Then six little capes: tap one, and the cape turns that color (as often as the child
 * likes; the green check ends it). The color is remembered for next time.
 */
export class SuitStep extends HeroStep<SuitStepConfig> {
  private item?: Phaser.GameObjects.Image;
  private drag?: DragHandle;
  private i = -1;
  private capes: Phaser.GameObjects.Image[] = [];
  private button?: Phaser.GameObjects.Image;

  private get counter(): string {
    return `hero.${this.ctx.recipe.hero}.cape`;
  }

  start(): void {
    const { scene, cfg, place } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    // (Saved as 1, 2, 3...: 0 = never picked.)
    const cape = this.ctx.recipe.capes[app.save.count(this.counter) - 1] ?? this.ctx.recipe.capes[0];
    place.hero.cape(cape.color);
    for (const t of cfg.things) place.hero.wear(t.gear, false);
    place.look(cfg.view, 0);
    scene.time.delayedCall(600, () => this.next());
    this.onCleanup(() => {
      this.item?.destroy();
      this.capes.forEach((c) => c.destroy());
      this.button?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      const talk = count === 1 || count % 2 === 0;
      if (this.item) {
        this.ctx.hand.showDrag({ x: this.item.x, y: this.item.y }, this.target);
        if (talk) app.voice.say(cfg.voice.hint);
      } else if (this.button && count % 3 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say(cfg.doneHint);
      } else if (this.capes.length) {
        const c = this.capes[count % this.capes.length];
        this.ctx.hand.showTap(c.x + 30, c.y + 30);
        if (talk) app.voice.say(cfg.colors.voice);
      }
    });
  }

  /** Where the thing in hand belongs, on the screen. */
  private get target(): Point {
    const c = this.place.hero.container;
    const { on } = this.cfg.things[this.i];
    return { x: c.x + on.x * c.scaleX, y: c.y + on.y * c.scaleY };
  }

  private next(): void {
    const { scene, cfg } = this;
    const t = cfg.things[++this.i];
    if (!t) return this.offerColors();
    const img = (this.item = sized(addArt(scene, t.at.x, t.at.y, t.key).setDepth(150), t.scale));
    if (t.gear === 'cape' || t.gear === 'wings') img.setTint((this.ctx.recipe.capes[app.save.count(this.counter) - 1] ?? this.ctx.recipe.capes[0]).color);
    popIn(scene, img, 0, 450);
    bob(scene, img, 14, 1100);
    app.audio.playSfx('pop');
    let gone = false;
    const go = (ms: number) => {
      if (gone) return;
      gone = true;
      this.drag?.disable();
      this.ctx.hand.hide();
      this.putOn(img, ms);
    };
    const c = this.place.hero.container;
    this.drag = makeDraggable(scene, img, {
      zones: [{ id: 'hero', x: c.x, y: c.y - 140 * c.scaleY, radius: 400, snapPoint: () => this.target }],
      grabRadius: 190,
      onPickup: () => this.ctx.hand.hide(),
      onDrop: () => go(200),
    });
    let from: Point | undefined;
    img.on('pointerdown', (p: Phaser.Input.Pointer) => (from = this.stagePoint(p)));
    img.on('pointerup', (p: Phaser.Input.Pointer) => {
      const to = this.stagePoint(p);
      if (from && !this.drag?.dragging && Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) < 40) go(520);
    });
  }

  private putOn(img: Phaser.GameObjects.Image, ms: number): void {
    const { scene } = this;
    const { hero } = this.place;
    const t = this.cfg.things[this.i];
    const at = this.target;
    const b = baseScale(img);
    scene.tweens.killTweensOf(img);
    app.audio.playSfx('whoosh', { volume: 0.6 });
    scene.tweens.add({
      targets: img,
      ...at,
      angle: 0,
      scaleX: b.x * 0.8,
      scaleY: b.y * 0.8,
      duration: ms,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.item = undefined;
        img.destroy();
        hero.wear(t.gear, true);
        hero.jump();
        hero.happy(true);
        hero.pose('cheer');
        app.audio.playSfx(t.sfx);
        app.audio.playSfx('ding', { volume: 0.7 });
        app.haptics.play('success');
        sparkleBurst(scene, at.x, at.y, 18);
        app.voice.say(t.voice);
        scene.time.delayedCall(1500, () => {
          hero.pose('stand');
          hero.happy(false);
          this.next();
        });
      },
    });
  }

  private offerColors(): void {
    const { scene, cfg } = this;
    const k = cfg.colors;
    app.voice.say(k.voice);
    this.place.hero.pose('show');
    this.ctx.recipe.capes.forEach((cape, i) => {
      const img = sized(addArt(scene, k.xs[i % k.xs.length], k.ys[Math.floor(i / k.xs.length)], k.key).setTint(cape.color).setDepth(150), k.scale);
      popIn(scene, img, i * 80);
      this.onCleanup(idleWiggle(scene, img, 1800, 5000));
      this.capes.push(img);
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.stagePoint(p);
      const i = this.capes.findIndex((c) => Phaser.Math.Distance.Between(at.x, at.y, c.x, c.y) < 120);
      if (i >= 0) this.pick(i);
    });
    // (Happy with the one he has? The check is there right away.)
    this.button = doneButton(scene, () => this.done());
  }

  private pick(i: number): void {
    if (this.isEnding) return;
    const { hero } = this.place;
    const cape = this.ctx.recipe.capes[i];
    this.ctx.hand.hide();
    stretch(this.scene, this.capes[i], 0.25);
    hero.cape(cape.color);
    hero.jump();
    hero.happy(true);
    app.audio.playSfx('flap');
    app.haptics.play('light');
    const c = hero.container;
    sparkleBurst(this.scene, c.x, c.y - 60, 14, [cape.color, 0xffffff]);
    app.voice.say(cape.voice);
    void app.save.setCount(this.counter, i + 1);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, place } = this;
    app.audio.playSfx('cheer');
    app.voice.say(this.cfg.voice.done);
    place.hero.pose('cheer');
    place.hero.happy(true);
    [...this.capes, this.button!].forEach((o, i) => scene.tweens.add({ targets: o, scale: 0, duration: 260, delay: i * 30, ease: 'Back.easeIn' }));
    scene.time.delayedCall(1300, () => {
      place.hero.pose('stand');
      place.hero.happy(false);
      place.look(undefined, 900);
      scene.time.delayedCall(900, () => this.finish());
    });
  }
}
