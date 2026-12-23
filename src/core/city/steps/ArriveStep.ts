import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { Passenger } from '../Passenger';
import type { ArriveStepConfig } from '../types';
import { CityStep } from './CityStep';

/**
 * AT THE STATION: tap a train car, and whoever sits in it hops off onto the platform and says
 * goodbye. The hen comes down from the roof. When the train is empty everybody cheers.
 */
export class ArriveStep extends CityStep<ArriveStepConfig> {
  private busy = true;
  private off: Passenger[] = [];
  private flying = 0;

  start(): void {
    const { cfg } = this;
    const spec = this.ctx.recipe.train!;
    const { train, rails, bear } = this.city;
    this.city.completeTrain(true);
    rails.clear();
    train.setSize(1);
    train.moveTo(VIEW_EDGE.left - 260);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    train.driveTo(spec.x, 2800, () => {
      this.busy = false;
      app.audio.playSfx('steam');
      train.whistle(0.6);
      train.bump();
      bear.wave(1000);
    }, 'Cubic.easeOut');

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.ctx.hand.hide();
      this.tap(this.stagePoint(p));
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const next = train.riders[0];
      if (!next) return;
      const at = next.middle;
      this.ctx.hand.showTap(at.x, at.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private tap(pt: { x: number; y: number }): void {
    const { train, bear } = this.city;
    // The hen up on the roof, or whoever is in this car.
    const roof = train.onRoof;
    if (roof && (train.onEngine(pt) || Math.hypot(pt.x - roof.middle.x, pt.y - roof.middle.y) < 170)) {
      this.getOff(roof);
      return;
    }
    const car = train.carAt(pt);
    if (car) {
      car.bump();
      const list = car.list.sort((a, b) => Math.abs(a.middle.x - pt.x) - Math.abs(b.middle.x - pt.x));
      if (list.length) this.getOff(list[0]);
      else app.audio.playSfx('clunk', { volume: 0.6 }); // (empty: a friendly clonk)
      return;
    }
    if (train.onEngine(pt)) {
      train.whistle();
      bear.nod();
      return;
    }
    // Somebody already on the platform says it again.
    const near = this.off.find((p) => !p.flying && Math.abs(p.middle.x - pt.x) < 110 && Math.abs(p.middle.y - pt.y) < 170);
    if (near) {
      near.hop();
      near.speak();
    } else app.audio.playSfx('pop', { volume: 0.5 });
  }

  /** Hop! Down to the platform. */
  private getOff(p: Passenger): void {
    const { scene, cfg } = this;
    const { train, bear } = this.city;
    const n = this.off.push(p) - 1;
    this.flying++;
    const last = !train.riders.some((r) => r !== p);
    train.unload(p);
    p.container.setDepth(150 + n);
    app.audio.playSfx('boing');
    app.haptics.play('light');
    p.jump({ x: cfg.row.x[n], y: cfg.row.y }, 780, 170, () => {
      p.land();
      p.speak();
      sparkleBurst(scene, p.middle.x, p.middle.y, 10);
      bear.nod();
      this.flying--;
      if (last) scene.time.delayedCall(1300, () => this.done());
      // (Between their own voices, now and then: "Hop! Watch your step!")
      else if (n === 1 || n === 3) scene.time.delayedCall(1200, () => !this.flying && !this.isEnding && app.voice.say(cfg.voice.off));
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { train, bear } = this.city;
    this.ctx.hand.hide();
    train.whistle();
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    bear.happy();
    confettiBurst(scene, 800, 520);
    this.off.forEach((p, i) => {
      for (let k = 0; k < 3; k++) scene.time.delayedCall(k * 620 + i * 110, () => p.hop(44));
    });
    scene.time.delayedCall(2500, () => this.finish());
  }
}
