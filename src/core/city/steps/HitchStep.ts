import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash, wobble } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { Rails } from '../Rails';
import { TrainCar } from '../Train';
import type { HitchStepConfig } from '../types';
import { CityStep } from './CityStep';

type P = { x: number; y: number };
/** It lands this far behind its place, then rolls up: click! */
const ROLL_UP = 80;
/** A press that moves less than this (stage px) is a tap. */
const TAP_MOVE = 40;

interface Waiting {
  car: TrainCar;
  drag: DragHandle;
  gone: boolean;
}

/**
 * HOOK THEM ON: the engine waits on the main line, three colored cars on the siding in front.
 * Drag them behind the engine in any order (or tap: they hop over by themselves). Each one
 * rolls up and clicks on: this one goes first, one more, and this one is last.
 */
export class HitchStep extends CityStep<HitchStepConfig> {
  private waiting: Waiting[] = [];
  private busy = false;
  private queue: Waiting[] = [];
  private hooked = 0;
  private siding?: Rails;

  start(): void {
    const { scene, cfg } = this;
    const spec = this.ctx.recipe.train!;
    const { train, bear } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    train.setSize(1);
    train.moveTo(spec.x);
    this.siding = new Rails(scene, spec.rail, cfg.siding.y, 32);
    scene.time.delayedCall(900, () => {
      train.whistle(0.6);
      bear.wave(1200);
    });

    spec.cars.forEach((c, i) => {
      const car = new TrainCar(scene, c.color, c.voice, cfg.siding.x[i], cfg.siding.y, 140 + i);
      const drag = makeDraggable(scene, car.container, {
        // (Anywhere near the train is right: the magnet brings it to its place.)
        zones: () => [0, 1, 2].map((k) => ({ id: `rail-${k}`, x: train.slotX(k), y: spec.railY - 80, radius: 300, snapPoint: () => this.landing() })),
        grabRadius: 190,
        lift: 20,
        holdScale: 1.06,
        onPickup: () => {
          this.ctx.hand.hide();
          app.voice.say(c.voice);
        },
        onDrop: () => this.send(item, 220),
      });
      const item: Waiting = { car, drag, gone: false };
      this.waiting.push(item);
      const down: P = { x: 0, y: 0 };
      car.container.on('pointerdown', (p: Phaser.Input.Pointer) => Object.assign(down, this.stagePoint(p)));
      car.container.on('pointerup', (p: Phaser.Input.Pointer) => {
        const pt = this.stagePoint(p);
        if (item.gone || drag.dragging || Phaser.Math.Distance.Between(pt.x, pt.y, down.x, down.y) > TAP_MOVE) return;
        app.voice.say(c.voice);
        this.send(item, 700);
      });
      // They give a little wiggle now and then: pick me!
      const w = scene.time.addEvent({ delay: 3200 + i * 900, loop: true, callback: () => !item.gone && !drag.dragging && car.bump(12) });
      this.onCleanup(() => w.remove());
    });

    // A tap on the engine: choo, choo!
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding || !train.onEngine(this.stagePoint(p))) return;
      train.whistle();
      bear.nod();
    });
    this.onCleanup(() => {
      this.siding?.destroy();
      for (const w of this.waiting) if (!train.cars.includes(w.car)) w.car.container.destroy();
    });
    this.ctx.setHint((count) => {
      const next = this.waiting.find((w) => !w.gone);
      if (this.isEnding || this.busy || !next) return;
      const c = next.car.container;
      this.ctx.hand.showDrag({ x: c.x, y: c.y - 90 }, { x: train.slotX(this.hooked), y: spec.railY - 90 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where the next car comes down on the rails: a little behind its place. */
  private landing(): P {
    return { x: this.city.train.slotX(this.hooked) - ROLL_UP, y: this.ctx.recipe.train!.railY };
  }

  /** This one goes next (two at once: they take turns). */
  private send(item: Waiting, ms: number): void {
    if (item.gone) return;
    item.gone = true;
    item.drag.disable();
    this.ctx.hand.hide();
    const { scene } = this;
    if (this.busy) {
      this.queue.push(item);
      scene.tweens.killTweensOf(item.car.container);
      wobble(scene, item.car.container, 3);
      return;
    }
    this.busy = true;
    const c = item.car.container;
    const from = { x: c.x, y: c.y, s: c.scaleX };
    const to = this.landing();
    const t = { v: 0 };
    scene.tweens.killTweensOf(c);
    c.setDepth(300);
    app.audio.playSfx('whoosh', { volume: 0.6 });
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        c.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * (ms > 400 ? 170 : 20));
        c.setScale(Phaser.Math.Linear(from.s, 1, t.v)).setAngle(c.angle * (1 - t.v));
      },
      onComplete: () => {
        c.setDepth(90);
        app.audio.playSfx('thud', { volume: 0.6 });
        item.car.railY = to.y;
        this.rollUp(item.car);
      },
    });
  }

  /** The last little bit it rolls by itself, and clicks onto the train. */
  private rollUp(car: TrainCar): void {
    const { scene, cfg } = this;
    const { train, bear } = this.city;
    const c = car.container;
    let last = c.x;
    scene.tweens.add({
      targets: c,
      x: train.slotX(this.hooked),
      duration: 420,
      ease: 'Quad.easeIn',
      onUpdate: () => {
        car.roll(c.x - last);
        last = c.x;
      },
      onComplete: () => {
        train.hook(car);
        this.hooked++;
        const n = this.hooked;
        const all = this.waiting.length;
        app.audio.playSfx('clunk');
        app.audio.playSfx('ding', { volume: 0.6, pitch: 1 + n * 0.12 });
        app.haptics.play('success');
        sparkleBurst(scene, c.x + 170, c.y - 60, 14);
        squash(scene, c, 0.04);
        train.bump();
        bear.happy();
        if (n === all) this.done();
        else {
          app.voice.say(n === 1 ? cfg.voice.first : cfg.voice.next);
          scene.time.delayedCall(500, () => {
            this.busy = false;
            const next = this.queue.shift();
            if (!next) return;
            next.gone = false;
            this.send(next, 700);
          });
        }
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.voice.say(cfg.voice.last);
    scene.time.delayedCall(1700, () => {
      app.audio.playSfx('cheer');
      this.city.train.whistle();
      app.voice.say(cfg.voice.done);
    });
    scene.time.delayedCall(4000, () => this.finish());
  }
}
