import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { Passenger } from '../Passenger';
import type { StairsStepConfig } from '../types';
import { CityStep } from './CityStep';

type P = { x: number; y: number };
/** How many steps they hop up. */
const HOPS = 3;

interface Guest {
  p: Passenger;
  home: P;
  /** Tapped: they're on their way, or waiting for their turn. */
  called: boolean;
  /** They've finished hopping in. */
  here: boolean;
}

/**
 * UP THE STAIRS: the plane rolls in, the door opens, the stairs come. Tap a friend, and they hop up
 * the stairs, through the door... and look out of a window! One at a time, in the child's order.
 */
export class StairsStep extends CityStep<StairsStepConfig> {
  private guests: Guest[] = [];
  private line: Guest[] = [];
  private open = false;
  private busy = false;
  private stairs!: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    const ground = this.ctx.recipe.plane!.groundY;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    plane.seat(bear); // (he walked away with the bags)
    plane.ground = ground;
    plane.place(VIEW_EDGE.left - 480 * cfg.size, ground, cfg.size);

    this.stairs = addArt(scene, 0, ground + 78, cfg.stairs).setOrigin(0.5, 1).setDepth(120).setVisible(false);
    this.stairs.setScale(this.stairs.scaleX * cfg.size);
    app.audio.playSfx('engine', { volume: 0.5 });
    plane.driveTo(cfg.planeX, 2300, () => {
      plane.openDoor(true);
      app.audio.playSfx('clunk', { volume: 0.7 });
      bear.wave(1200);
      const x = plane.doorway.x;
      this.stairs.setVisible(true).setX(VIEW_EDGE.right + 200);
      scene.tweens.add({
        targets: this.stairs,
        x,
        duration: 800,
        ease: 'Sine.easeOut',
        onComplete: () => {
          app.audio.playSfx('thud', { volume: 0.6 });
          this.open = true;
          this.go();
        },
      });
    }, 'Quad.easeOut');

    this.city.passengers.forEach((p, i, all) => {
      const g: Guest = { p, home: { x: cfg.row.x[i], y: cfg.row.y }, called: false, here: false };
      this.guests.push(g);
      const left = i < all.length / 2;
      p.container.setPosition(left ? VIEW_EDGE.left - 200 : VIEW_EDGE.right + 200, cfg.row.y).setDepth(150 + i);
      scene.time.delayedCall(500 + i * 280, () => this.hopIn(g));
    });

    this.onInput('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(ptr);
      const near = this.guests
        .filter((g) => !g.called)
        .map((g) => ({ g, d: Phaser.Math.Distance.Between(pt.x, pt.y, g.p.middle.x, g.p.middle.y) }))
        .sort((a, b) => a.d - b.d)[0];
      if (near && near.d < 170) this.call(near.g);
      else if (plane.hits(pt)) plane.poke();
    });
    this.onCleanup(() => this.stairs.destroy());
    this.ctx.setHint((count) => {
      const next = this.guests.find((g) => !g.called);
      if (this.isEnding || this.busy || !next) return;
      const m = next.p.middle;
      this.ctx.hand.showTap(m.x, m.y);
      next.p.hop();
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** They come hopping to their place in front of the plane. */
  private hopIn(g: Guest): void {
    const from = g.p.container.x;
    let n = 0;
    const next = () => {
      if (!g.p.container.active) return;
      n++;
      g.p.jump({ x: Phaser.Math.Linear(from, g.home.x, n / 3), y: g.home.y }, 300, 70, () => {
        g.p.land();
        if (n < 3) next();
        else {
          g.here = true;
          this.go();
        }
      });
    };
    next();
  }

  /** Tapped: they're next (or they line up, with a hop: "me too!"). */
  private call(g: Guest): void {
    g.called = true;
    this.ctx.hand.hide();
    app.haptics.play('light');
    app.audio.playSfx('pop');
    this.line.push(g);
    if (g.here) g.p.hop();
    this.go();
  }

  private go(): void {
    const g = this.line[0];
    if (!g || this.busy || !this.open || !g.here) return;
    this.line.shift();
    this.busy = true;
    const { cfg } = this;
    const { plane } = this.city;
    const { p } = g;
    const c = p.container;
    const door = plane.doorway;
    const foot = { x: door.x, y: this.stairs.y - 30 };
    const inside = 0.62; // (they get smaller as they go up, away from us)
    app.voice.say(cfg.voice.up);
    c.setDepth(130);
    app.audio.playSfx('boing', { volume: 0.6 });
    let n = 0;
    const up = () => {
      if (!c.active) return;
      const k = n / HOPS;
      p.jump({ x: door.x, y: Phaser.Math.Linear(foot.y, door.y, k) }, n ? 260 : 560, n ? 40 : 130, () => {
        app.audio.playSfx('note', { pitch: Math.pow(2, (n * 2) / 12), volume: 0.6 });
        if (n++ < HOPS) up();
        else this.inside(g);
      }, p.spec.scale * Phaser.Math.Linear(1, inside, k));
    };
    up();
  }

  /** Through the door... and there they are at the window! */
  private inside(g: Guest): void {
    const { scene } = this;
    const { plane, bear } = this.city;
    const c = g.p.container;
    const s = c.scaleX;
    const t = { v: 1 };
    scene.tweens.add({
      targets: t,
      v: 0.02,
      duration: 200,
      onUpdate: () => c.setScale(s * t.v),
      onComplete: () => {
        plane.board(g.p);
        const m = c.getWorldTransformMatrix();
        sparkleBurst(scene, m.tx, plane.middle.y - 20 * plane.size, 12);
        app.audio.playSfx('pop', { pitch: 1.2 });
        app.haptics.play('success');
        g.p.hop(9);
        g.p.speak();
        bear.happy();
        scene.time.delayedCall(700, () => {
          this.busy = false;
          if (this.guests.every((q) => plane.riders.includes(q.p))) this.done();
          else this.go();
        });
      },
    });
  }

  /** Door shut, stairs away, seat belts on: bing, bong! */
  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { plane } = this.city;
    this.ctx.hand.hide();
    app.voice.say(cfg.voice.done);
    scene.tweens.add({ targets: this.stairs, x: VIEW_EDGE.right + 260, delay: 300, duration: 900, ease: 'Sine.easeIn' });
    scene.time.delayedCall(500, () => {
      plane.openDoor(false);
      app.audio.playSfx('clunk', { volume: 0.7 });
    });
    scene.time.delayedCall(1500, () => {
      app.audio.playSfx('belt');
      plane.cheer();
    });
    scene.time.delayedCall(3000, () => {
      app.audio.playSfx('jet', { volume: 0.6 });
      plane.driveTo(VIEW_EDGE.right + 500 * cfg.size, 2300, () => this.finish(), 'Quad.easeIn');
    });
  }
}
