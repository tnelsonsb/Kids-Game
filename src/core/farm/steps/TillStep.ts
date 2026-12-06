import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { DESIGN } from '../../layout';
import { TRACTOR_OFF_LEFT, TRACTOR_OFF_RIGHT } from '../Tractor';
import type { TillStepConfig } from '../types';
import { FarmStep } from './FarmStep';

/** How fast the tractor follows the finger (stage px per ms): quick, but you see it roll. */
const SPEED = 1.0;
/** How wide the tool works (stage px each side of its middle). */
const TOOL_HALF = 80;
/** Coming in, the tool does the field up to here by itself (so the child sees what happens). */
const AUTO_TO = 360;

/**
 * WORK THE FIELD: Bear drives the tractor in from the left, pulling today's tool (plow,
 * seeder, baler). It follows the finger along the field (slide, or tap where to go) and
 * the field changes wherever the tool passes: grass -> plowed -> seeds in; the baler cuts
 * the wheat and drops hay bales. Can't go wrong: only left/right matters. When the whole
 * field is done (and, after sowing, the wheat has grown) it drives off to the right.
 */
export class TillStep extends FarmStep<TillStepConfig> {
  private busy = true;
  private target?: number;
  private lastSound = 0;
  private lastDust = 0;
  private laidCount = 0;

  start(): void {
    const { scene, cfg } = this;
    const spec = this.farm.recipe.tractor!;
    const tractor = this.farm.tractor;
    this.farm.field;
    tractor.hitch(cfg.tool);
    tractor.park(TRACTOR_OFF_LEFT, spec.fieldY);
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    scene.time.delayedCall(300, () => {
      app.audio.playSfx('vroom');
      tractor.vehicle.driveTo(AUTO_TO - cfg.toolX, 2400, () => {
        squash(scene, tractor.container, 0.05);
        this.busy = false;
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.target = this.stagePoint(p).x;
      this.ctx.hand.hide();
      // A tap on the tractor itself: beep beep!
      if (tractor.container.getBounds().contains(this.stagePoint(p).x, this.stagePoint(p).y)) {
        app.audio.playSfx('honk');
        tractor.vehicle.hop(16);
      }
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding || !p.isDown) return;
      this.target = this.stagePoint(p).x;
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));

    this.ctx.setHint((count) => {
      if (this.isEnding || this.busy) return;
      const field = this.farm.field;
      const missing = field.firstMissing(cfg.layer);
      const [a, b] = field.range(missing < 0 ? field.count - 1 : missing);
      const to = Math.min(DESIGN.width - 120, Math.max(this.tool + 300, (a + b) / 2 + 200));
      this.ctx.hand.showDrag({ x: this.tool, y: spec.fieldY - 80 }, { x: to, y: spec.fieldY - 80 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Where the tool is now, across the stage. */
  private get tool(): number {
    return this.farm.tractor.x + this.cfg.toolX;
  }

  private update(time: number, delta: number): void {
    if (this.isEnding) return;
    const { cfg, scene } = this;
    const field = this.farm.field;
    const v = this.farm.tractor.vehicle;
    const groundY = this.farm.recipe.tractor!.fieldY;
    // Follow the finger (the tool goes to where the finger is), at a steady speed.
    if (!this.busy && this.target !== undefined) {
      const want = Phaser.Math.Clamp(this.target - cfg.toolX, 120 - cfg.toolX, DESIGN.width - 120 - cfg.toolX);
      const step = Phaser.Math.Clamp(want - v.x, -SPEED * delta, SPEED * delta);
      if (Math.abs(step) > 0.5) {
        v.moveTo(v.x + step);
        if (time - this.lastSound > 320) {
          this.lastSound = time;
          app.audio.playSfx(cfg.sound, { volume: 0.45, pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
        }
        if (time - this.lastDust > 150) {
          this.lastDust = time;
          puff(scene, this.tool, groundY - 20, cfg.dust, 3);
        }
      }
    }
    // Change the field under the tool (also while it drives in by itself).
    if (!v.container.visible) return;
    for (const i of field.under(this.tool, TOOL_HALF)) {
      if (cfg.clear) field.unlay(cfg.clear, i);
      if (field.lay(cfg.layer, i)) {
        const [a, b] = field.range(i);
        sparkleBurst(scene, (a + b) / 2, groundY - 40, 5);
        app.audio.playSfx('pop', { volume: 0.4, pitch: 0.9 + (i / field.count) * 0.5 });
        this.laidCount++;
        if (cfg.bales && this.laidCount % cfg.bales.every === 0) this.dropBale((a + b) / 2);
      }
    }
    if (!this.busy && field.laid(cfg.layer) >= field.count) this.done();
  }

  /** The baler drops a hay bale where it just cut; it stays on the field. */
  private dropBale(at: number): void {
    const { scene, cfg } = this;
    const b = cfg.bales!;
    const groundY = this.farm.recipe.tractor!.fieldY;
    const x = Phaser.Math.Clamp(at, 140, DESIGN.width - 140);
    const bale = addArt(scene, x, groundY - 60, b.key).setDepth(75);
    bale.setScale(bale.scaleX * b.scale);
    setBaseScale(bale, bale.scaleX);
    popIn(scene, bale);
    scene.tweens.add({ targets: bale, y: groundY - 40, duration: 300, ease: 'Bounce.easeOut' });
    app.audio.playSfx('thud', { volume: 0.6 });
    this.farm.bales.push(bale);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const field = this.farm.field;
    const groundY = this.farm.recipe.tractor!.fieldY;
    this.ctx.hand.hide();
    field.layAll(cfg.layer);
    if (cfg.clear) for (let i = 0; i < field.count; i++) field.unlay(cfg.clear, i);
    for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 120, () => sparkleBurst(scene, 200 + i * 300, groundY - 60, 10));
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.farm.bear.happy();
    scene.time.delayedCall(2600, () => this.farm.bear.normal());
    app.voice.say(cfg.voice.done);
    // Off it drives, out to the right.
    scene.time.delayedCall(1300, () => {
      app.audio.playSfx('vroom');
      this.farm.tractor.vehicle.driveTo(TRACTOR_OFF_RIGHT - cfg.toolX, 2000, () => (cfg.after ? this.grow(cfg.after) : this.finish()));
    });
  }

  /** After sowing: the whole field grows into wheat, piece by piece. */
  private grow(key: string): void {
    const { scene, cfg } = this;
    const field = this.farm.field;
    const groundY = this.farm.recipe.tractor!.fieldY;
    if (cfg.voice.after) app.voice.say(cfg.voice.after);
    app.audio.playSfx('rise');
    for (let i = 0; i < field.count; i++) {
      scene.time.delayedCall(300 + i * 140, () => {
        field.lay(key, i);
        const [a, b] = field.range(i);
        sparkleBurst(scene, (a + b) / 2, groundY - 120, 6, [0xffffff, 0xffe066]);
        app.audio.playSfx('pop', { volume: 0.35, pitch: 0.9 + i * 0.05 });
      });
    }
    scene.time.delayedCall(600 + field.count * 140 + 1200, () => this.finish());
  }
}
