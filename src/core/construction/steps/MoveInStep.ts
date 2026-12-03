import Phaser from 'phaser';
import { app } from '../../../app/context';
import { setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import type { MoveInStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

type P = { x: number; y: number };
/** How far Bear gets with each hop. */
const HOP = 110;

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
      this.jump(from, cfg.land, 900, cfg.walkScale, () => this.hopTo(doorFoot, () => this.goIn(door!)));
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

  /** A jump along an arc, growing or shrinking to `scale`. */
  private jump(from: P, to: P, ms: number, scale: number, done: () => void): void {
    const { scene } = this;
    const c = this.site.bear.container;
    const s0 = c.scaleX;
    const t = { v: 0 };
    const height = Math.max(120, (from.y - to.y) * -0.3 + 160);
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        c.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * height);
        c.setScale(Phaser.Math.Linear(s0, scale, t.v));
      },
      onComplete: () => {
        setBaseScale(c, scale);
        squash(scene, c, 0.15);
        puff(scene, to.x, to.y + 60 * scale, 0xd9c6a8, 6);
        app.audio.playSfx('thud', { volume: 0.6 });
        done();
      },
    });
  }

  /** Little hops along the ground to a spot. */
  private hopTo(to: P, done: () => void): void {
    const { scene } = this;
    const c = this.site.bear.container;
    const from = { x: c.x, y: c.y };
    const n = Math.max(1, Math.ceil(Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) / HOP));
    let i = 0;
    const hop = () => {
      const a = { x: Phaser.Math.Linear(from.x, to.x, i / n), y: Phaser.Math.Linear(from.y, to.y, i / n) };
      const b = { x: Phaser.Math.Linear(from.x, to.x, (i + 1) / n), y: Phaser.Math.Linear(from.y, to.y, (i + 1) / n) };
      const t = { v: 0 };
      app.audio.playSfx('tick', { pitch: 1 + (i % 2) * 0.2 });
      scene.tweens.add({
        targets: t,
        v: 1,
        duration: 260,
        onUpdate: () => c.setPosition(Phaser.Math.Linear(a.x, b.x, t.v), Phaser.Math.Linear(a.y, b.y, t.v) - Math.sin(t.v * Math.PI) * 40),
        onComplete: () => {
          if (++i < n) hop();
          else done();
        },
      });
    };
    hop();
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
