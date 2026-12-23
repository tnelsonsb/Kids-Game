import Phaser from 'phaser';
import { app } from '../../../app/context';
import { sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { VIEW_EDGE } from '../../layout';
import type { Passenger } from '../Passenger';
import type { TrainCar } from '../Train';
import type { BoardStepConfig } from '../types';
import { CityStep } from './CityStep';

type P = { x: number; y: number };
const TAP_MOVE = 40;

interface Guest {
  p: Passenger;
  drag: DragHandle;
  /** Waiting for their turn, flying, or on board: not to be touched. */
  away: boolean;
  /** Still hopping onto the platform; tapped already = goes straight on into the train. */
  coming: boolean;
  eager?: boolean;
  /** The car they were dropped on. */
  car?: TrainCar;
}

/**
 * ALL ABOARD: the animals and a box of apples wait on the platform. Drag them to any car (or
 * tap: they hop to one with room). They board one at a time, however fast the child is, so the
 * number that is said is always how many are on the train.
 */
export class BoardStep extends CityStep<BoardStepConfig> {
  private guests: Guest[] = [];
  private line: Guest[] = [];
  private boarding = false;
  private count = 0;

  start(): void {
    const { scene, cfg } = this;
    const spec = this.ctx.recipe.train!;
    const { train, bear } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.city.completeTrain();

    const list = this.city.passengers;
    list.forEach((p, i) => {
      const home = { x: cfg.row.x[i], y: cfg.row.y };
      const left = i < list.length / 2;
      p.container.setPosition(left ? VIEW_EDGE.left - 200 : VIEW_EDGE.right + 200, home.y).setDepth(150 + i);
      const g = this.addGuest(p, home);
      this.hopIn(g, home, 300 + i * 260);
    });

    this.onInput('pointerdown', (ptr: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(ptr);
      if (this.isEnding) return;
      if (train.onEngine(pt)) {
        train.whistle(0.6);
        bear.nod();
        return;
      }
      // Whoever sits in the car that's tapped says hello with a hop.
      const car = train.carAt(pt);
      if (!car) return;
      car.bump();
      car.list.forEach((p) => p.hop());
      app.audio.playSfx('boing', { volume: 0.5 });
    });
    const look = () => {
      const held = this.guests.find((g) => g.drag.dragging);
      if (held) bear.watch(held.p.container.x, held.p.container.y);
      else bear.stopWatching();
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, look);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, look);
      for (const g of this.guests) g.drag.disable();
    });
    this.ctx.setHint((count) => {
      const next = this.guests.find((g) => !g.away);
      if (this.isEnding || this.boarding || !next) return;
      const car = train.cars.find((c) => c.freeSeat() >= 0);
      if (!car) return;
      const from = next.p.middle;
      this.ctx.hand.showDrag(from, { x: car.container.x, y: spec.railY - 130 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private addGuest(p: Passenger, home: P): Guest {
    const { scene } = this;
    const spec = this.ctx.recipe.train!;
    const { train } = this.city;
    const drag = makeDraggable(scene, p.container, {
      zones: () => train.cars.filter((c) => c.freeSeat() >= 0).map((c) => ({ id: String(train.cars.indexOf(c)), x: c.container.x, y: spec.railY - 110, radius: 300, snapPoint: () => ({ x: p.container.x, y: p.container.y }) })),
      grabRadius: 135,
      lift: -50, // (held around the middle, not by the feet)
      holdScale: 1.08,
      onPickup: () => {
        this.ctx.hand.hide();
        app.voice.say(p.spec.voice);
      },
      onDrop: (_i, zone) => this.call(g, train.cars[Number(zone.id)]),
    });
    drag.setHome(home.x, home.y);
    // (Held and grabbed around the middle: that's above their feet.)
    const hit = p.container.input!.hitArea as Phaser.Geom.Circle;
    hit.y = -(p.high / 2) / p.spec.scale;
    const g: Guest = { p, drag, away: true, coming: true };
    scene.input.setDraggable(p.container, false); // (not while it hops in)
    this.guests.push(g);
    const down: P = { x: 0, y: 0 };
    p.container.on('pointerdown', (ptr: Phaser.Input.Pointer) => Object.assign(down, this.stagePoint(ptr)));
    p.container.on('pointerup', (ptr: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(ptr);
      if ((g.away && !g.coming) || g.eager || drag.dragging || Phaser.Math.Distance.Between(pt.x, pt.y, down.x, down.y) > TAP_MOVE) return;
      app.voice.say(p.spec.voice);
      if (g.coming) g.eager = true;
      else this.call(g);
    });
    return g;
  }

  /** They come hopping onto the platform. */
  private hopIn(g: Guest, home: P, delay: number): void {
    const c = g.p.container;
    const hops = 3;
    const from = c.x;
    let n = 0;
    const next = () => {
      if (!c.active || this.isEnding) return;
      n++;
      g.p.jump({ x: Phaser.Math.Linear(from, home.x, n / hops), y: home.y }, 300, 70, () => {
        g.p.land();
        if (n < hops) next();
        else {
          g.away = g.coming = false;
          g.drag.enable();
          if (g.eager) this.call(g);
        }
      });
    };
    this.scene.time.delayedCall(delay, next);
  }

  /** Their turn (or they line up: a little hop says "me too!"). */
  private call(g: Guest, car?: TrainCar): void {
    if (g.away) return;
    g.away = true;
    g.car = car;
    g.drag.disable();
    this.scene.tweens.killTweensOf(g.p.container);
    this.ctx.hand.hide();
    this.line.push(g);
    if (this.boarding) g.p.hop();
    else this.board();
  }

  private board(): void {
    const g = this.line.shift();
    if (!g) return;
    const { scene } = this;
    const { train, bear } = this.city;
    const c = g.p.container;
    // (The car they were dropped on, or the nearest one with room.)
    const car = g.car && g.car.freeSeat() >= 0 ? g.car : train.cars.find((q) => q.freeSeat() >= 0);
    if (!car) return;
    this.boarding = true;
    const seat = car.freeSeat(c.x);
    const to = car.seatAt(seat);
    c.setDepth(400);
    app.audio.playSfx('boing', { volume: 0.7 });
    app.haptics.play('light');
    const far = Phaser.Math.Distance.Between(c.x, c.y, to.x, to.y);
    g.p.jump(to, far < 200 ? 380 : 650, far < 200 ? 90 : 230, () => {
      car.board(g.p, seat);
      car.bump(-8);
      this.count++;
      app.audio.playSfx('clunk', { volume: 0.7 });
      app.audio.playSfx('note', { pitch: Math.pow(2, [0, 2, 4, 7, 12][Math.min(4, this.count - 1)] / 12) });
      app.haptics.play('success');
      app.voice.say(`common.count.${this.count}`);
      sparkleBurst(scene, to.x, to.y - 130, 12);
      g.p.chatter(600);
      bear.happy();
      // (The number is heard to the end before the next one hops on.)
      scene.time.delayedCall(850, () => {
        this.boarding = false;
        if (this.count >= this.guests.length) this.done();
        else this.board();
      });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { train } = this.city;
    this.ctx.hand.hide();
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    train.riders.forEach((p, i) => scene.time.delayedCall(i * 130, () => p.hop()));
    scene.time.delayedCall(2300, () => train.whistle());
    scene.time.delayedCall(3000, () => train.driveTo(VIEW_EDGE.right + train.length + 80, 2600, () => this.finish(), 'Quad.easeIn'));
  }
}
