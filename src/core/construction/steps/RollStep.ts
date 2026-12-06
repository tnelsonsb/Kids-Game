import Phaser from 'phaser';
import { app } from '../../../app/context';
import { squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { RoadVehicle } from '../RoadVehicle';
import { OFF_STAGE } from '../Site';
import type { RollStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

/** How fast the vehicle follows the finger (stage px per ms): quick, but you see it roll. */
const SPEED = 1.1;
/** How wide its tool works (stage px each side of the tool's middle). */
const TOOL_HALF = 70;
/** Where the tool stops coming in by itself (it has laid the first stretch, so the child sees what happens). */
const AUTO_TO = 380;

/**
 * ROLL ALONG THE ROAD: Bear drives a road vehicle (the steamroller, the line painter)
 * in from the left. It follows the finger along the road (slide, or just tap where to
 * go: it rolls there), and the road changes wherever its tool passes: bumpy gravel turns
 * smooth, yellow lines appear. Coming in, it already does the first stretch by itself.
 * It can't go wrong: anywhere on the screen counts, only left/right matters.
 */
export class RollStep extends ConstructionStep<RollStepConfig> {
  private vehicle!: RoadVehicle;
  private busy = true;
  private target?: number;
  private lastSound = 0;
  private lastDust = 0;

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const road = site.road;
    if (!road) throw new Error('A roll step needs a road (site.road in the recipe)');
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // The gravel the dump truck tipped out spreads along the road, from left to right.
    if (cfg.spread) this.spreadGravel(cfg.spread);

    this.vehicle = new RoadVehicle(scene, cfg.vehicle, OFF_STAGE.left, cfg.groundY, 70);
    this.vehicle.seat(site.bear);
    scene.time.delayedCall(cfg.spread ? 1200 : 300, () => {
      app.audio.playSfx('vroom');
      this.vehicle.driveTo(AUTO_TO - cfg.toolX, 2200, () => {
        squash(scene, this.vehicle.container, 0.05);
        this.busy = false;
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.target = this.stagePoint(p).x;
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding || !p.isDown) return;
      this.target = this.stagePoint(p).x;
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      // Slide from the vehicle towards the part of the road that isn't done yet.
      const missing = road.firstMissing(cfg.layer);
      const [a, b] = road.range(missing < 0 ? road.count - 1 : missing);
      const to = Math.min(DESIGN.width - 120, Math.max(this.tool + 300, (a + b) / 2 + 200));
      this.ctx.hand.showDrag({ x: this.tool, y: cfg.groundY - 60 }, { x: to, y: cfg.groundY - 60 });
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where the tool (drum, paint nozzle) is now, across the stage. */
  private get tool(): number {
    return this.vehicle.x + this.cfg.toolX;
  }

  private spreadGravel(key: string): void {
    const { scene } = this;
    const road = this.site.road!;
    const heap = this.site.heap;
    if (heap) scene.tweens.add({ targets: heap, scaleY: 0, scaleX: heap.scaleX * 1.6, alpha: 0, duration: 700, ease: 'Quad.easeIn', onComplete: () => heap.setVisible(false) });
    app.audio.playSfx('scrape');
    for (let i = 0; i < road.count; i++) {
      scene.time.delayedCall(150 + i * 80, () => {
        road.lay(key, i);
        const [a, b] = road.range(i);
        puff(scene, (a + b) / 2, this.cfg.groundY - 40, this.cfg.dust, 4);
      });
    }
  }

  private update(time: number, delta: number): void {
    if (this.isEnding) return;
    const { cfg, scene } = this;
    const road = this.site.road!;
    const v = this.vehicle;
    // Follow the finger (its tool goes to where the finger is), at a steady speed.
    if (!this.busy && this.target !== undefined) {
      const want = Phaser.Math.Clamp(this.target - cfg.toolX, 140 - cfg.toolX, DESIGN.width - 140 - cfg.toolX);
      const step = Phaser.Math.Clamp(want - v.x, -SPEED * delta, SPEED * delta);
      if (Math.abs(step) > 0.5) {
        v.moveTo(v.x + step);
        if (time - this.lastSound > 300) {
          this.lastSound = time;
          app.audio.playSfx(cfg.sound, { volume: 0.5, pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
        }
        if (time - this.lastDust > 160) {
          this.lastDust = time;
          puff(scene, this.tool, cfg.groundY - 10, cfg.dust, 3);
        }
      }
    }
    // Lay the road under the tool (also while it drives in by itself).
    if (!v.container.visible) return;
    for (const i of road.under(this.tool, TOOL_HALF)) {
      if (road.lay(cfg.layer, i)) {
        const [a, b] = road.range(i);
        sparkleBurst(scene, (a + b) / 2, cfg.groundY - 50, 5);
        app.audio.playSfx('pop', { volume: 0.4, pitch: 0.9 + (i / road.count) * 0.5 });
      }
    }
    if (!this.busy && road.laid(cfg.layer) >= road.count) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const road = this.site.road!;
    this.ctx.hand.hide();
    road.layAll(cfg.layer);
    for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 120, () => sparkleBurst(scene, 200 + i * 300, cfg.groundY - 60, 10));
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    // Off it goes, out to the right (Bear climbs into the next vehicle off screen).
    scene.time.delayedCall(1300, () => {
      app.audio.playSfx('vroom');
      // (It stays, hidden off stage: destroying it would take Bear with it.)
      this.vehicle.driveTo(OFF_STAGE.right, 1800, () => this.finish());
    });
  }
}
