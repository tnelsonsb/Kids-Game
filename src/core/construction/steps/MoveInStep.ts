import Phaser from 'phaser';
import { app } from '../../../app/context';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { bearShadow, hopBear, jumpBear } from '../bearMoves';
import type { MoveInStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/**
 * BEAR MOVES IN (the happy ending to watch): Bear jumps down from the crane's cab,
 * hops over to the door (if the child didn't stick a door on, one pops on now), knocks,
 * goes inside... and pops up in the window, waving. Tapping him makes him hop.
 */
export class MoveInStep extends ConstructionStep<MoveInStepConfig> {
  private atHome = false;

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const bear = site.bear;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // Out of the crane's cab, onto the stage (same spot, so nothing jumps).
    const crane = site.getCrane();
    const from = crane.bearSpot(bear);
    crane.container.remove(bear.container);
    scene.add.existing(bear.container);
    bear.container.setPosition(from.x, from.y).setDepth(130);
    bear.pose('stand');
    bearShadow(scene, bear, site.house.container.y - 75);

    // The door: the one the child stuck on, or a new one now.
    const house = site.house;
    let door = house.stuck.find((s) => s.key === cfg.door.key)?.img;
    if (!door) {
      door = house.stick(cfg.door.key, cfg.door.at.x, cfg.door.at.y, cfg.door.scale);
      popIn(scene, door, 300, 500);
      scene.time.delayedCall(300, () => app.audio.playSfx('pop'));
    }
    const d = house.toWorld(door.x, door.y);
    const doorFoot = { x: d.x, y: d.y + door.displayHeight / 2 - 70 };

    scene.time.delayedCall(400, () => {
      app.audio.playSfx('boing');
      jumpBear(scene, bear, from, cfg.land, 900, cfg.walkScale, () => hopBear(scene, bear, doorFoot, () => this.goIn(door!)));
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      if (!this.atHome || !house.hits(pt.x, pt.y, 40)) return;
      bear.hop();
      bear.wave(1200);
      app.audio.playSfx('boing', { pitch: 1.2 });
    });
    // Nothing to do but watch; the hand just points at Bear's window at the end.
    this.ctx.setHint(() => {
      if (!this.atHome) return;
      const w = house.toWorld(cfg.window.x, cfg.window.y - 40);
      this.ctx.hand.showTap(w.x, w.y);
    });
  }

  /** Knock, knock... in he goes, and up he pops in the window, waving. */
  private goIn(door: Phaser.GameObjects.Image): void {
    const { scene, cfg } = this;
    const bear = this.site.bear;
    const house = this.site.house;
    app.audio.playSfx('tick', { pitch: 0.6 });
    scene.time.delayedCall(220, () => app.audio.playSfx('tick', { pitch: 0.6 }));
    squash(scene, door, 0.12);
    scene.time.delayedCall(550, () => {
      scene.tweens.add({
        targets: bear.container,
        alpha: 0,
        scale: bear.container.scaleX * 0.7,
        duration: 300,
        onComplete: () => {
          house.takeIn(bear, cfg.window, cfg.windowScale);
          bear.container.setScale(0);
          scene.tweens.add({ targets: bear.container, scale: cfg.windowScale, duration: 450, ease: 'Back.easeOut', delay: 500 });
          scene.time.delayedCall(700, () => this.welcome());
        },
      });
    });
  }

  private welcome(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const bear = this.site.bear;
    const house = this.site.house;
    this.atHome = true;
    bear.wave(2400);
    bear.happy();
    const m = house.middle;
    sparkleBurst(scene, m.x, m.y, 30);
    confettiBurst(scene, m.x, m.y - 200);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    if (cfg.welcome) app.voice.say(cfg.welcome);
    scene.time.delayedCall(3400, () => this.finish());
  }
}
