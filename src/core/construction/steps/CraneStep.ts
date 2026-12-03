import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import type { CraneStepConfig, HouseBlock } from '../types';
import { ConstructionStep } from './ConstructionStep';

type P = { x: number; y: number };
/** How high a block is lifted off its pallet before the child takes over (stage y of its middle). */
const LIFT_Y = 520;

/**
 * BUILD WITH THE CRANE: the tower crane appears with Bear up in its cab. One block at a
 * time waits on a pallet; the crane lifts it, and it hangs from the hook. Touch and
 * move: the hook follows the finger (Bear watches it). Bring the block near its faint
 * outline on the house and it snaps on with a clunk. A plain tap sends the crane there
 * by itself. Nothing ever falls: let go anywhere and the block just hangs and sways.
 */
export class CraneStep extends ConstructionStep<CraneStepConfig> {
  private index = 0;
  private ready = false;
  private carrying = false;
  private downAt: P = { x: 0, y: 0 };
  private moved = 0;
  private block?: Phaser.GameObjects.Image;
  private ghost?: Phaser.GameObjects.Image;
  private pallet!: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const crane = site.getCrane();
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    crane.seat(site.bear);
    // The crane rises into view (it's tall: it was waiting just out of sight).
    const y = crane.container.y;
    crane.container.setY(y + 80).setAlpha(0);
    scene.tweens.add({ targets: crane.container, y, alpha: 1, duration: 700, ease: 'Back.easeOut' });
    app.audio.playSfx('ratchet');
    this.pallet = addArt(scene, cfg.pallet.x, cfg.pallet.y, 'construction.pallet').setDepth(110);
    popIn(scene, this.pallet, 300, 400);
    scene.time.delayedCall(800, () => this.offer());

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.ready || this.isEnding) return;
      const pt = this.stagePoint(p);
      this.carrying = true;
      this.downAt = pt;
      this.moved = 0;
      this.ctx.hand.hide();
      app.audio.playSfx('pickup');
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.carrying || !p.isDown || !this.ready) return;
      const pt = this.stagePoint(p);
      this.moved = Math.max(this.moved, Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y));
      if (this.moved < 12) return;
      crane.loadTo(pt);
      if (this.near(crane.loadMiddle, 1)) this.snap();
    });
    this.onInput('pointerup', () => {
      if (!this.carrying || !this.ready) return;
      this.carrying = false;
      // A tap: the crane takes it there by itself. Close enough: it snaps on.
      if (this.moved < 25) this.deliver();
      else if (this.near(crane.loadMiddle, 1.5)) this.deliver();
      // (Anywhere else: it just hangs there, swaying, until the next touch.)
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.ctx.setHint((count) => {
      if (!this.ready) return;
      this.ctx.hand.showDrag(crane.loadMiddle, this.target);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.site.bear.stopWatching();
      crane.detach();
      this.block?.destroy();
      this.ghost?.destroy();
      this.pallet.destroy();
    });
  }

  private get current(): HouseBlock {
    return this.cfg.blocks[this.index];
  }

  /** Where the current block's middle goes (stage). */
  private get target(): P {
    const b = this.current;
    return this.site.house.toWorld(b.at.x, b.at.y);
  }

  private near(p: P, k: number): boolean {
    const t = this.target;
    return Phaser.Math.Distance.Between(p.x, p.y, t.x, t.y) < this.cfg.snapDistance * k;
  }

  private update(): void {
    if (this.block && this.ready) this.site.bear.watch(this.block.x, this.block.y);
  }

  /** The next block: its outline on the house, the block on the pallet, the crane lifts it. */
  private offer(): void {
    const { scene, cfg } = this;
    const crane = this.site.getCrane();
    const b = this.current;
    const t = this.target;
    this.ghost = addArt(scene, t.x, t.y, b.key).setTint(0x9fb0c2).setDepth(56);
    scene.tweens.add({ targets: this.ghost, alpha: { from: 0.25, to: 0.6 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const block = addArt(scene, 0, 0, b.key).setDepth(120);
    const full = baseScale(block).x;
    const half = block.displayHeight / 2;
    block.setPosition(cfg.pallet.x, cfg.pallet.y - 20 - half * cfg.palletScale).setScale(0);
    scene.tweens.add({ targets: block, scale: full * cfg.palletScale, duration: 400, ease: 'Back.easeOut' });
    app.audio.playSfx('pop');
    this.block = block;
    // The hook comes down onto it, picks it up, and lifts it (growing to full size).
    crane.swingHook({ x: cfg.pallet.x, y: block.y - half * cfg.palletScale - 90 }, 900, () => {
      crane.attach(block, half);
      app.audio.playSfx('ratchet', { pitch: 1.2 });
      scene.tweens.add({ targets: block, scale: full, duration: 800, ease: 'Sine.easeOut' });
      crane.swingLoad({ x: cfg.pallet.x - 120, y: LIFT_Y }, 900, () => {
        this.ready = true;
      });
    });
  }

  /** The crane carries the block onto its outline by itself, then it snaps on. */
  private deliver(): void {
    this.ready = false;
    this.site.getCrane().swingLoad(this.target, 650, () => this.snap());
  }

  private snap(): void {
    const { scene } = this;
    const crane = this.site.getCrane();
    const block = this.block;
    if (!block || this.isEnding) return;
    this.ready = false;
    this.carrying = false;
    this.block = undefined;
    crane.detach();
    const b = this.current;
    const t = this.target;
    scene.tweens.add({
      targets: block,
      x: t.x,
      y: t.y,
      angle: 0,
      duration: 220,
      ease: 'Back.easeOut',
      onComplete: () => {
        block.destroy();
        const placed = this.site.house.place(b.key, b.at, b.paint);
        squash(scene, placed, 0.12);
        puff(scene, t.x, t.y + placed.displayHeight / 2, 0xd9c6a8, 8);
        app.audio.playSfx('clunk');
        app.audio.playSfx('note', { pitch: 1 + this.index * 0.125 });
        app.haptics.play('medium');
        if (b.voice) app.voice.say(b.voice);
        this.ghost?.destroy();
        this.ghost = undefined;
        this.site.bear.stopWatching();
        this.index++;
        // The empty hook goes back up; then the next block (or we're done).
        crane.swingHook({ x: t.x, y: crane.rest.y }, 700, () => {
          if (this.index < this.cfg.blocks.length) this.offer();
          else this.done();
        });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const house = this.site.house;
    this.ctx.hand.hide();
    stretch(scene, house.container, 0.06);
    sparkleBurst(scene, house.middle.x, house.middle.y, 30);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    this.site.getCrane().swingHook(this.site.getCrane().rest, 900);
    scene.tweens.add({ targets: this.pallet, alpha: 0, duration: 500 });
    scene.time.delayedCall(2200, () => this.finish());
  }
}
