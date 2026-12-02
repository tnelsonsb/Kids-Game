import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { bob, popIn, squash, stretch } from '../fx/juice';
import { puff, sparkleBurst, trailSparkle } from '../fx/particles';
import { GameStep, type GameStepContext } from '../scenes/GameStep';
import { INGREDIENT_SPOTS, type IngredientsSpec, type MixIngredient } from './types';

interface Waiting {
  item: MixIngredient;
  img: Phaser.GameObjects.Image;
  home: { x: number; y: number };
  used: boolean;
}

/**
 * INGREDIENTS: the big bowl in the middle, the ingredients waiting at the sides.
 * Drag one over the bowl (let go anywhere near it) or just TAP it: it flies over,
 * tips in with a puff and a plop, and the voice names it. When everything is in,
 * on to stirring. Order doesn't matter, and nothing can go wrong.
 */
export class IngredientsStep<C extends GameStepContext = GameStepContext> extends GameStep<C> {
  private bowl!: Phaser.GameObjects.Image;
  private waiting: Waiting[] = [];
  private inBowl: Phaser.GameObjects.Image[] = [];
  private held?: Waiting;
  private downAt = { x: 0, y: 0 };
  private grab = { x: 0, y: 0 };
  /** How many are on their way into the bowl right now (quick tappers can send several). */
  private pouring = 0;
  private lastTrail = 0;

  constructor(
    ctx: C,
    protected spec: IngredientsSpec,
  ) {
    super(ctx);
  }

  start(): void {
    const { scene, spec } = this;
    this.bowl = addArt(scene, spec.at.x, spec.at.y, spec.bowl).setDepth(90);
    popIn(scene, this.bowl, 0, 500);
    const spots = spec.spots ?? INGREDIENT_SPOTS;
    this.waiting = spec.items.map((item, i) => {
      const home = spots[i % spots.length];
      const img = addArt(scene, home.x, home.y, item.key).setDepth(200);
      popIn(scene, img, 250 + i * 150, 450);
      scene.time.delayedCall(800 + i * 150, () => img.active && !this.isUsed(img) && bob(scene, img, 8, 1000 + i * 130));
      return { item, img, home, used: false };
    });
    this.onCleanup(() => {
      this.bowl.destroy();
      for (const w of this.waiting) w.img.destroy();
      for (const b of this.inBowl) b.destroy();
    });
    if (spec.voice.intro) app.voice.say(spec.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = this.stagePoint(p);
      this.held.img.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      if (scene.time.now - this.lastTrail > 70) {
        this.lastTrail = scene.time.now;
        trailSparkle(scene, this.held.img.x, this.held.img.y);
      }
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => this.release(this.stagePoint(p)));

    this.ctx.setHint((count) => {
      const next = this.waiting.find((w) => !w.used);
      if (!next || this.held || this.pouring) return;
      this.ctx.hand.showDrag(next.home, spec.at);
      if (spec.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(spec.voice.hint);
    });
  }

  private isUsed(img: Phaser.GameObjects.Image): boolean {
    return !!this.waiting.find((w) => w.img === img)?.used;
  }

  private press(pt: { x: number; y: number }): void {
    if (this.isEnding || this.held) return;
    let best: Waiting | undefined;
    let bestD = 170;
    for (const w of this.waiting) {
      if (w.used) continue;
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, w.img.x, w.img.y);
      if (d < bestD) {
        best = w;
        bestD = d;
      }
    }
    if (!best) return;
    this.held = best;
    this.downAt = pt;
    this.grab = { x: best.img.x - pt.x, y: best.img.y - pt.y - 20 };
    this.scene.tweens.killTweensOf(best.img);
    best.img.setDepth(400);
    const b = baseScale(best.img);
    this.scene.tweens.add({ targets: best.img, scaleX: b.x * 1.12, scaleY: b.y * 1.12, duration: 140, ease: 'Back.easeOut' });
    this.ctx.hand.hide();
    app.audio.playSfx('pickup');
    app.haptics.play('light');
  }

  private release(pt: { x: number; y: number }): void {
    const w = this.held;
    if (!w) return;
    this.held = undefined;
    const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
    const near = Phaser.Math.Distance.Between(w.img.x, w.img.y, this.spec.at.x, this.spec.at.y) < 380;
    if (tapped || near) {
      this.pourIn(w);
      return;
    }
    const b = baseScale(w.img);
    app.audio.playSfx('dropBack');
    this.scene.tweens.add({ targets: w.img, x: w.home.x, y: w.home.y, scaleX: b.x, scaleY: b.y, angle: 0, duration: 420, ease: 'Sine.easeInOut', onComplete: () => w.img.setDepth(200) });
  }

  /** Over the bowl it goes, tips, and what's inside lands in the bowl. */
  private pourIn(w: Waiting): void {
    const { scene, spec } = this;
    w.used = true;
    this.pouring++;
    const side = w.home.x < spec.at.x ? -1 : 1;
    const over = { x: spec.at.x + side * 120, y: spec.at.y - 230 };
    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: w.img,
      x: over.x,
      y: over.y,
      angle: -side * 70,
      duration: 380,
      ease: 'Sine.easeOut',
      onComplete: () => {
        // The ingredient lands somewhere in the bowl, never on top of the last one.
        const n = this.inBowl.length;
        const a = n * 2.4 + 0.6;
        const r = n === 0 ? 0 : 95;
        const landed = addArt(scene, spec.at.x + Math.cos(a) * r, spec.at.y + Math.sin(a) * r, w.item.landed).setDepth(92);
        popIn(scene, landed, 0, 350);
        this.inBowl.push(landed);
        puff(scene, landed.x, landed.y, 0xffffff, 6);
        squash(scene, this.bowl, 0.08);
        app.audio.playSfx('splat');
        app.audio.playSfx('pop', { pitch: 1.2 });
        app.haptics.play('light');
        app.voice.say(w.item.voice);
        scene.tweens.add({
          targets: w.img,
          y: over.y - 80,
          alpha: 0,
          angle: 0,
          duration: 350,
          delay: 250,
          onComplete: () => {
            w.img.setVisible(false);
            this.pouring--;
            if (!this.pouring && this.waiting.every((x) => x.used)) this.allIn();
          },
        });
      },
    });
  }

  private allIn(): void {
    if (!this.beginEnding()) return;
    const { scene, spec } = this;
    this.ctx.hand.hide();
    stretch(scene, this.bowl, 0.12);
    sparkleBurst(scene, spec.at.x, spec.at.y, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    if (spec.voice.done) app.voice.say(spec.voice.done, { interrupt: false });
    scene.time.delayedCall(1500, () => this.finish());
  }
}
