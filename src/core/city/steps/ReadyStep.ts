import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { hopBear, jumpBear } from '../../construction/bearMoves';
import { bob, popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { OFF_STAGE } from '../City';
import type { ReadyStepConfig } from '../types';
import { CityStep } from './CityStep';

type P = { x: number; y: number };

/**
 * GET READY: Bear stands in front of the fire station. His helmet goes on his head, then the
 * hose and the ladder go on the truck, one at a time. Drag them, or just tap: they fly there
 * by themselves. Then Bear hops in and off they go.
 */
export class ReadyStep extends CityStep<ReadyStepConfig> {
  private item?: Phaser.GameObjects.Image;
  private drag?: DragHandle;
  private target: P = { x: 0, y: 0 };
  private packed = -1; // (-1 = the helmet comes first)

  start(): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    fireTruck.carry('hose', false);
    fireTruck.carry('ladder', false);
    fireTruck.setLadder(0, 0);
    fireTruck.container.setX(cfg.parkX);
    this.city.bearOnFoot(cfg.bear.x, cfg.bear.y, cfg.bear.scale);
    this.city.hat?.setVisible(false);
    scene.time.delayedCall(700, () => bear.wave(1100));
    scene.time.delayedCall(500, () => this.offer(cfg.helmet.key, cfg.helmet.at));

    this.onCleanup(() => {
      if (this.item) scene.tweens.killTweensOf(this.item);
      this.item?.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.item) return;
      this.ctx.hand.showDrag({ x: this.item.x, y: this.item.y }, this.target);
      if (count === 1 || count % 2 === 0) app.voice.say(this.packed < 0 ? cfg.voice.hint : cfg.voice.packHint);
    });
  }

  /** The next thing hops in and waits to be dragged (or tapped). */
  private offer(key: string, at: P): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    const helmet = this.packed < 0;
    const part = helmet ? undefined : cfg.pack[this.packed].part;
    const c = bear.container;
    this.target = part ? fireTruck.spotFor(part) : { x: c.x, y: c.y - 225 * cfg.bear.scale };
    const img = (this.item = addArt(scene, at.x, at.y, key).setDepth(150));
    popIn(scene, img, 0, 450);
    bob(scene, img, 14, 1100);
    app.audio.playSfx('pop');
    let gone = false;
    const go = (ms: number) => {
      if (gone) return;
      gone = true;
      this.drag?.disable();
      this.ctx.hand.hide();
      this.land(img, ms);
    };
    // The whole truck (or all of Bear) is the place to drop it.
    const zone = part ? { id: 'truck', x: fireTruck.container.x, y: fireTruck.container.y, radius: 400 } : { id: 'bear', x: c.x, y: c.y - 120, radius: 330 };
    this.drag = makeDraggable(scene, img, {
      zones: [{ ...zone, snapPoint: () => this.target }],
      grabRadius: 170,
      onPickup: () => this.ctx.hand.hide(),
      onDrop: () => go(200),
    });
    let from: P | undefined;
    img.on('pointerdown', (p: Phaser.Input.Pointer) => (from = this.stagePoint(p)));
    img.on('pointerup', (p: Phaser.Input.Pointer) => {
      const to = this.stagePoint(p);
      if (from && !this.drag?.dragging && Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) < 40) go(520);
    });
  }

  /** It flies to its place and becomes the real thing there. */
  private land(img: Phaser.GameObjects.Image, ms: number): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    const b = baseScale(img);
    scene.tweens.killTweensOf(img);
    app.audio.playSfx('whoosh', { volume: 0.6 });
    scene.tweens.add({
      targets: img,
      x: this.target.x,
      y: this.target.y,
      angle: 0,
      scaleX: b.x,
      scaleY: b.y,
      duration: ms,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.item = undefined;
        img.destroy();
        app.audio.playSfx(this.packed < 0 ? 'boing' : 'ratchet');
        app.audio.playSfx('ding', { volume: 0.7 });
        app.haptics.play('success');
        sparkleBurst(scene, this.target.x, this.target.y, 18);
        bear.happy();
        if (this.packed < 0) {
          this.city.hat?.setVisible(true);
          squash(scene, bear.container, 0.08);
          app.voice.say(cfg.voice.helmet);
          scene.time.delayedCall(1700, () => {
            app.voice.say(cfg.voice.pack);
            this.next();
          });
        } else {
          const p = cfg.pack[this.packed];
          fireTruck.carry(p.part, true);
          fireTruck.bump();
          app.voice.say(p.voice);
          scene.time.delayedCall(1100, () => this.next());
        }
      },
    });
  }

  private next(): void {
    const p = this.cfg.pack[++this.packed];
    if (p) this.offer(p.key, p.at);
    else this.done();
  }

  /** Bear hops over to the truck, jumps in, and they drive off with the siren on. */
  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    const c = bear.container;
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(700, () => {
      hopBear(scene, bear, { x: fireTruck.x - 400, y: c.y }, () => {
        app.audio.playSfx('boing');
        c.setDepth(99); // (behind the truck: he comes in on the other side)
        const cab = { x: fireTruck.x + 190, y: fireTruck.container.y - 40 };
        jumpBear(scene, bear, { x: c.x, y: c.y }, cab, 800, 0.3, () => {
          fireTruck.seat(bear);
          fireTruck.bump();
          app.audio.playSfx('siren', { volume: 0.6 });
          fireTruck.flash(14);
          scene.time.delayedCall(700, () => {
            app.audio.playSfx('vroom');
            fireTruck.driveTo(OFF_STAGE.right, 1500, () => this.finish());
          });
        }, { height: 330, dust: 0xffffff, sfx: 'clunk' });
      });
    });
  }
}
