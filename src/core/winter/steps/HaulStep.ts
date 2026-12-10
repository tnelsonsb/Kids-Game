import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { puff } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { HaulStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** The tree on the sled is smaller than standing (part of its size). */
const ON_SLED = 0.55;
/** Past here, the sled zooms home by itself. A tap pushes it this far. */
const HOME_X = 1250;
const TAP_PUSH = 170;

/**
 * TAKE IT HOME: the sled slides in and the tree hops onto it. Bear pushes from behind;
 * the child drags the sled along (or taps: a push each time). Near the edge it zooms off
 * home by itself.
 */
export class HaulStep extends WinterStep<HaulStepConfig> {
  private sled!: Phaser.GameObjects.Image;
  private x = 0;
  private ready = false;
  private lastX?: number;
  private nextHop = 0;

  start(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const t = this.ctx.recipe.tree!;
    this.sled = addArt(scene, VIEW_EDGE.left - 300, cfg.from.y, cfg.sled).setOrigin(0.5, 1).setDepth(DEPTH.thing - 2);
    setBaseScale(this.sled, this.sled.scaleX);
    this.onCleanup(() => this.sled.destroy());
    app.voice.say(cfg.voice.intro, { interrupt: false });
    app.audio.playSfx('whoosh');
    // The sled slides in, then the tree hops on (lying down, trunk at the back).
    scene.tweens.add({
      targets: this.sled,
      x: cfg.from.x,
      duration: 700,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.x = cfg.from.x;
        const spot = this.treeSpot(this.x);
        scene.tweens.add({
          targets: tree.container,
          x: spot.x,
          y: spot.y,
          angle: 90,
          scale: t.scale * ON_SLED,
          duration: 650,
          ease: 'Back.easeOut',
          onComplete: () => {
            app.audio.playSfx('thud');
            puff(scene, this.x, cfg.from.y - 30, 0xffffff, 10);
            // Bear comes round to push.
            const bear = this.winter.bear.container;
            scene.tweens.add({ targets: bear, x: this.bearX(this.x), duration: 500, ease: 'Sine.easeInOut', onComplete: () => (this.ready = true) });
          },
        });
      },
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.ready || this.isEnding) return;
      this.ctx.hand.hide();
      this.lastX = this.stagePoint(p).x;
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.ready || this.isEnding || !p.isDown || this.lastX === undefined) return;
      const x = this.stagePoint(p).x;
      const dx = x - this.lastX;
      this.lastX = x;
      if (dx > 0) this.moveTo(this.x + dx);
    });
    this.onInput('pointerup', (p: Phaser.Input.Pointer) => {
      this.lastX = undefined;
      if (!this.ready || this.isEnding || p.getDistance() > 20) return;
      // A tap: a push.
      const from = this.x;
      scene.tweens.addCounter({ from, to: from + TAP_PUSH, duration: 380, ease: 'Sine.easeOut', onUpdate: (tw) => this.moveTo(tw.getValue() ?? from) });
    });
    this.ctx.setHint((count) => {
      if (!this.ready) return;
      this.ctx.hand.showDrag({ x: this.x, y: cfg.from.y - 80 }, { x: this.x + 350, y: cfg.from.y - 80 });
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where the tree lies on the sled at sled position x. */
  private treeSpot(x: number): { x: number; y: number } {
    return { x: x - 160, y: this.cfg.from.y - 120 };
  }

  /** Where Bear stands, pushing, behind the sled at x. */
  private bearX(x: number): number {
    return x - 300;
  }

  private moveTo(x: number): void {
    if (this.isEnding) return;
    this.x = x;
    const tree = this.winter.tree;
    const spot = this.treeSpot(x);
    this.sled.x = x;
    tree.container.setPosition(spot.x, spot.y);
    this.winter.bear.container.x = this.bearX(x);
    if (x > this.nextHop) {
      this.nextHop = x + 130;
      this.winter.bear.hop(18);
      app.audio.playSfx('crunch', { pitch: 0.9 + Math.random() * 0.3 });
      puff(this.scene, x - 150, this.cfg.from.y - 10, 0xffffff, 4);
    }
    if (x >= HOME_X) this.home();
  }

  /** Off home it zooms (and the next step is inside Bear's house). */
  private home(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('jingle');
    app.voice.say(cfg.voice.done);
    const from = this.x;
    scene.tweens.addCounter({
      from,
      to: VIEW_EDGE.right + 700,
      duration: 1500,
      ease: 'Quad.easeIn',
      onUpdate: (tw) => {
        const x = tw.getValue() ?? from;
        this.sled.x = x;
        const spot = this.treeSpot(x);
        this.winter.tree.container.setPosition(spot.x, spot.y);
        this.winter.bear.container.x = this.bearX(x);
      },
      onComplete: () => scene.time.delayedCall(300, () => this.finish()),
    });
  }
}
