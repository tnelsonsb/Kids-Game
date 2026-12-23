import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { HoldButton } from '../../ui/HoldButton';
import { GarbageTruck } from '../GarbageTruck';
import { StreetBin } from '../StreetBin';
import type { CollectStepConfig } from '../types';
import { CityStep } from './CityStep';

/** How fast the street rolls past (stage px per second), from a finger near the truck to one far ahead. */
const SLOW = 380;
const FAST = 680;
/** How far before a stop the truck starts to brake. */
const BRAKE = 420;
/** Bins wait this far up from the road, on the sidewalk. */
const SIDEWALK = 150;

/**
 * COLLECT THE BINS: slide a finger (or just hold it anywhere) and Bear drives the truck
 * down the street. It stops by itself at every house, the bin hops down in front of it, and
 * a big button pops up: hold it and the arm swings the bin over the cab and tips it in.
 * Every bin is counted aloud. Letting go only pauses; there is nothing to miss.
 */
export class CollectStep extends CityStep<CollectStepConfig> {
  private state: 'arriving' | 'driving' | 'waiting' | 'lifting' | 'busy' = 'arriving';
  private finger?: number;
  private speed = 0;
  private bins: StreetBin[] = [];
  private count = 0;
  private button!: Phaser.GameObjects.Image;
  private hold?: HoldButton;
  private lastSound = 0;
  private baseY = 0;

  start(): void {
    const { scene, cfg } = this;
    const { truck, street } = this.city;
    const at = this.ctx.recipe.truck;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    cfg.bins.forEach((color, i) => {
      const bin = new StreetBin(scene, color, 0, at.groundY - SIDEWALK);
      this.bins.push(bin);
      street.add(bin.container, street.stopAt(i) + street.distance + this.binX);
    });
    street.scroll(0);

    this.button = addArt(scene, cfg.buttonAt.x, cfg.buttonAt.y, cfg.button).setDepth(120).setVisible(false);

    // The truck drives in from the left with Bear at the wheel.
    app.audio.playSfx('vroom');
    truck.driveTo(at.x, 1900, () => {
      this.baseY = truck.container.y;
      this.state = 'driving';
      app.audio.playSfx('honk');
      this.city.bear.wave(900);
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      if (this.state === 'driving') {
        this.finger = pt.x;
        this.ctx.hand.hide();
        // A tap on the truck itself: honk honk!
        if (truck.hits(pt)) {
          app.audio.playSfx('honk');
          app.haptics.play('light');
          this.city.bear.nod();
        }
      } else if (this.state === 'lifting' && (this.hold?.hits(pt, 170) || truck.hits(pt) || this.onBin(pt))) {
        this.hold?.press();
        this.ctx.hand.hide();
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown && this.finger !== undefined) this.finger = this.stagePoint(p).x;
    });
    this.onInput('pointerup', () => {
      this.finger = undefined;
      this.hold?.release();
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.hold?.reset();
      this.button.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      const talk = count === 1 || count % 2 === 0;
      if (this.state === 'driving') {
        const y = truck.container.y - 20;
        this.ctx.hand.showDrag({ x: truck.x + 160, y }, { x: truck.x + 760, y });
        if (talk) app.voice.say(cfg.voice.hint);
      } else if (this.state === 'lifting') {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        if (talk) app.voice.say(cfg.voice.liftHint);
      }
    });
  }

  /** Stage x of the bin at a stop, in front of the truck. */
  private get binX(): number {
    return this.ctx.recipe.truck.x + GarbageTruck.BIN_X;
  }
  private onBin(pt: { x: number; y: number }): boolean {
    return Math.abs(pt.x - this.binX) < 130 && Math.abs(pt.y - this.city.truck.container.y) < 260;
  }

  private update(time: number, delta: number): void {
    if (this.isEnding) return;
    if (this.state === 'driving') this.drive(time, delta);
    else if (this.state === 'lifting') this.lift(time, delta);
  }

  private drive(time: number, delta: number): void {
    const { truck, street } = this.city;
    const left = street.stopAt(this.count) - street.distance;
    // A finger anywhere drives; further ahead of the truck = faster.
    let want = 0;
    if (this.finger !== undefined) want = Phaser.Math.Linear(SLOW, FAST, Phaser.Math.Clamp((this.finger - truck.x) / 900, 0, 1));
    // (Close to the stop it rolls on by itself, so nobody gets stuck a few steps short.)
    if (left < BRAKE) want = Math.min(Math.max(want, SLOW), 90 + (FAST * left) / BRAKE);
    this.speed += (want - this.speed) * Math.min(1, delta / 180);
    const dx = Math.min(left, (this.speed * delta) / 1000);
    if (dx > 0.05) {
      street.scroll(dx);
      truck.roll(dx);
      truck.container.y = this.baseY + Math.sin(street.distance / 26) * 2;
      if (time - this.lastSound > 420) {
        this.lastSound = time;
        app.audio.playSfx('rumble', { volume: 0.35, pitch: 0.9 + Math.random() * 0.2 });
      }
    }
    if (left <= 0.5) this.arrive();
  }

  /** At a house: the bin hops off the sidewalk, right in front of the arm. */
  private arrive(): void {
    const { scene, cfg } = this;
    const bin = this.bins[this.count];
    this.state = 'waiting';
    this.speed = 0;
    this.finger = undefined;
    this.city.truck.container.y = this.baseY;
    this.city.truck.bump();
    bin.clap(3);
    app.audio.playSfx('beep');
    scene.time.delayedCall(350, () => {
      app.audio.playSfx('boing');
      bin.container.setDepth(99);
      bin.hopTo(this.binX, this.ctx.recipe.truck.groundY, 520, () => {
        app.audio.playSfx('clunk');
        // The arm has it now: the truck's own bin takes the place of this one.
        bin.container.setVisible(false);
        this.city.truck.hold(bin.color);
        this.showButton();
        app.voice.say(cfg.voice.lift);
      });
    });
  }

  private showButton(): void {
    this.hold?.reset();
    this.hold = new HoldButton(this.scene, this.button, this.cfg.holdMs, 600);
    this.button.setVisible(true).setAlpha(1);
    popIn(this.scene, this.button, 0, 400);
    app.audio.playSfx('pop');
    this.state = 'lifting';
  }

  private lift(time: number, delta: number): void {
    if (!this.hold?.tick(delta)) return;
    const p = this.hold.progress;
    this.city.truck.setArm(Phaser.Math.Easing.Sine.InOut(p));
    if (time - this.lastSound > 330) {
      this.lastSound = time;
      app.audio.playSfx('lift', { pitch: 0.85 + p * 0.5 });
      app.haptics.play('light');
    }
    if (p >= 1) this.tipIn();
  }

  /** Upside down: everything tumbles in, and the bin is counted. */
  private tipIn(): void {
    const { scene, cfg } = this;
    const { truck } = this.city;
    this.state = 'busy';
    this.ctx.hand.hide();
    this.count++;
    const n = this.count;
    scene.tweens.killTweensOf(this.button);
    scene.tweens.add({ targets: this.button, scale: 0, duration: 220, ease: 'Back.easeIn', onComplete: () => this.button.setVisible(false) });

    const to = truck.funnel;
    for (let i = 0; i < 5; i++) {
      const thing = addArt(scene, to.x + Phaser.Math.Between(-60, 30), to.y - 90, cfg.trash[(n * 2 + i) % cfg.trash.length]).setDepth(98);
      thing.setScale(thing.scaleX * 0.5).setVisible(false);
      scene.tweens.add({
        targets: thing,
        x: to.x + Phaser.Math.Between(-24, 24),
        y: to.y + 60,
        angle: Phaser.Math.Between(-160, 160),
        delay: i * 110,
        duration: 340,
        ease: 'Quad.easeIn',
        onStart: () => thing.setVisible(true),
        onComplete: () => {
          thing.destroy();
          app.audio.playSfx(i % 2 ? 'thud' : 'clunk', { volume: 0.5, pitch: 1 + i * 0.08 });
          truck.setFull((n - 1 + (i + 1) / 5) / cfg.bins.length);
        },
      });
    }
    scene.time.delayedCall(620, () => {
      truck.bump();
      sparkleBurst(scene, to.x, to.y - 40, 14);
      app.audio.playSfx('note', { pitch: Math.pow(2, [0, 4, 7, 12, 16][n - 1] / 12) });
      app.haptics.play('success');
      app.voice.say(`common.count.${n}`);
      this.city.bear.happy();
    });
    // The arm comes back down by itself, and the empty bin hops home.
    const arm = { p: 1 };
    scene.tweens.add({
      targets: arm,
      p: 0,
      delay: 1150,
      duration: 900,
      ease: 'Sine.easeInOut',
      onUpdate: () => truck.setArm(arm.p),
      onComplete: () => this.binHome(n - 1),
    });
  }

  private binHome(i: number): void {
    const { scene } = this;
    const { truck, street } = this.city;
    const bin = this.bins[i];
    truck.hold(undefined);
    bin.container.setVisible(true).setPosition(this.binX, StreetBin.middle(this.ctx.recipe.truck.groundY));
    app.audio.playSfx('boing', { pitch: 1.2 });
    bin.hopTo(this.binX + 60, this.ctx.recipe.truck.groundY - SIDEWALK, 480, () => {
      bin.container.setDepth(90);
      street.settle(bin.container);
      bin.clap(2);
      if (this.count >= this.bins.length) this.done();
      else {
        this.state = 'driving';
        app.audio.playSfx('honk', { volume: 0.7 });
      }
    });
    scene.time.delayedCall(200, () => squash(scene, truck.container, 0.04));
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.ctx.hand.hide();
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.city.bear.happy();
    app.voice.say(this.cfg.voice.done);
    this.scene.time.delayedCall(1900, () => this.finish());
  }
}
