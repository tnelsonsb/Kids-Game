import Phaser from 'phaser';
import { app } from '../../../app/context';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { doneButton } from '../../ui/DoneButton';
import { RoadVehicle } from '../RoadVehicle';
import type { TrafficStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/** How fast cars drive (stage px per ms). */
const SPEED = 0.55;
/** Cars start and end this far past the edges of the screen (so a tap shows a car right away). */
const OUT = 260;
/** A new car can't follow the last one closer than this (ms), so they never bump. */
const GAP_MS = 700;
/** At most this many other cars at once. */
const MAX_CARS = 4;

/**
 * THE ROAD IS OPEN: Bear drives his little car along the new road, round and round
 * (off one side, back in from the other). Every tap sends another car along the other
 * lane, in any color; tapping a car (Bear's too) makes it honk and hop. After a few
 * cars the green check appears; tapping it ends with a cheer and the sticker.
 */
export class TrafficStep extends ConstructionStep<TrafficStepConfig> {
  private bearCar!: RoadVehicle;
  private cars: RoadVehicle[] = [];
  private busy = true;
  private sent = 0;
  private lastSent = -GAP_MS;
  private lastColor = -1;
  private button?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // Bear's car, in the front lane, going right. He's red (a car the child sends is any color).
    this.bearCar = new RoadVehicle(scene, cfg.car, this.edge(-1), cfg.lanes[0], 76).tint(cfg.colors[0]);
    this.bearCar.seat(this.site.bear);
    scene.time.delayedCall(500, () => {
      app.audio.playSfx('vroom');
      this.bearCar.driveTo(DESIGN.cx - 200, 2200, () => {
        this.honk(this.bearCar);
        this.site.bear.wave(1200);
        this.busy = false;
        scene.time.delayedCall(900, () => this.loopBear());
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy) return;
      const pt = this.stagePoint(p);
      const hit = [this.bearCar, ...this.cars].find((c) => Math.abs(pt.x - c.x) < 180 && pt.y > c.container.y - 200 && pt.y < c.container.y + 30);
      this.ctx.hand.hide();
      if (hit) this.honk(hit);
      else this.sendCar();
    });

    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      if (this.button && count % 2 === 0) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say('common.doneHint');
        return;
      }
      this.ctx.hand.showTap(DESIGN.cx + 250, cfg.lanes[1] - 60);
      if (cfg.voice.hint) app.voice.say(cfg.voice.hint);
    });
  }

  /** Bear drives off to the right and comes back in from the left, again and again. */
  private loopBear(): void {
    const car = this.bearCar;
    const end = this.edge(1);
    car.driveTo(end, (end - car.x) / SPEED, () => {
      car.container.setX(this.edge(-1));
      this.loopBear();
    });
  }

  /** Another car drives along the back lane, right to left. */
  private sendCar(): void {
    const { scene, cfg } = this;
    const now = scene.time.now;
    if (now - this.lastSent < GAP_MS || this.cars.length >= MAX_CARS) {
      // Too soon: the last car honks instead, so the tap still does something.
      const last = this.cars[this.cars.length - 1];
      if (last) this.honk(last);
      return;
    }
    this.lastSent = now;
    let c = Phaser.Math.Between(1, cfg.colors.length - 1);
    if (c === this.lastColor) c = (c % (cfg.colors.length - 1)) + 1;
    this.lastColor = c;
    const car = new RoadVehicle(scene, cfg.car, this.edge(1), cfg.lanes[1], 72).tint(cfg.colors[c]).faceLeft();
    this.cars.push(car);
    app.audio.playSfx('vroom', { volume: 0.6, pitch: 1.1 });
    const end = this.edge(-1);
    car.driveTo(end, (car.x - end) / SPEED, () => {
      this.cars = this.cars.filter((k) => k !== car);
      car.destroy();
    });
    // A friendly honk as it passes the middle.
    scene.time.delayedCall(((car.x - DESIGN.cx) / SPEED) * 0.9, () => car.container.active && this.honk(car));
    this.sent++;
    if (this.sent >= cfg.carsForCheck && !this.button && !this.isEnding) {
      this.button = doneButton(scene, () => this.end());
    }
  }

  /** Just past the left (-1) or right (1) edge of what this screen shows. */
  private edge(side: -1 | 1): number {
    const view = this.scene.cameras.main.worldView;
    return side < 0 ? view.left - OUT : view.right + OUT;
  }

  private honk(car: RoadVehicle): void {
    car.hop();
    app.audio.playSfx(this.cfg.honk, { pitch: 0.9 + Math.random() * 0.3 });
    app.haptics.play('light');
    puff(this.scene, car.x - 120 * car.container.scaleX, car.container.y - 30, 0xffffff, 4);
  }

  /** The road is open! A big cheer, every car honks, then the sticker. */
  private end(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    if (this.button) scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    this.site.bear.happy();
    [this.bearCar, ...this.cars].forEach((c, i) => scene.time.delayedCall(i * 180, () => c.container.active && this.honk(c)));
    sparkleBurst(scene, DESIGN.cx, cfg.lanes[0] - 200, 30);
    confettiBurst(scene, DESIGN.cx, 400);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    scene.time.delayedCall(3400, () => this.finish());
  }
}
