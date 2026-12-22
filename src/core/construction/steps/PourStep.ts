import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { squash, stretch } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { layerFor } from '../../three/mode';
import { HoldButton } from '../../ui/HoldButton';
import type { PourStepConfig } from '../types';
import { OFF_STAGE } from '../Site';
import { ConstructionStep } from './ConstructionStep';

/** Never more splats than this on screen (older ones go; the plot picture fills in anyway). */
const MAX_BLOBS = 36;
const CEMENT = 0xb8bec6;
const INK = 0x4a2c1d;
/** How long the cement pours by itself at the start (ms), sweeping across the hole. */
const AUTO_MS = 1300;

type P = { x: number; y: number };

/**
 * POUR THE CEMENT: touch anywhere and grey cement gloops out of the mixer's chute,
 * landing in the hole right under the finger (it can only land IN the hole, so it's
 * never wrong). Sliding moves the stream along; tapping pours a little. The hole fills
 * up, picture by picture, into a smooth flat floor for the house.
 * The pour STARTS BY ITSELF (straight after the mixing), sweeping across the hole, so
 * the child sees what happens; then the hand says "your turn: touch the hole".
 */
export class PourStep extends ConstructionStep<PourStepConfig> {
  private hold!: HoldButton;
  private stream!: Phaser.GameObjects.Graphics;
  private blobs: Phaser.GameObjects.Image[] = [];
  private target!: P;
  private aiming = false;
  private stage = 0;
  private lastBlob = 0;
  private lastSound = 0;
  private busy = false;
  /** Time left of the pour-by-itself at the start (ms). */
  private auto = 0;

  start(): void {
    const { scene, cfg } = this;
    const mixer = this.site.getMixer();
    const park = this.ctx.recipe.site.mixerPark;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    this.hold = new HoldButton(scene, undefined, cfg.pourMs, 600);
    this.stream = scene.add.graphics().setDepth(52);
    this.target = this.floor;
    // (A job without a mix step: the mixer still has to arrive first.)
    if (Math.abs(mixer.x - park.x) > 5) {
      this.busy = true;
      mixer.seat(this.site.bear);
      mixer.driveTo(park.x, 2000, () => {
        this.busy = false;
        this.startAuto();
      });
    } else this.startAuto();

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      this.target = this.landing(this.stagePoint(p));
      this.aiming = true;
      this.hold.press();
      this.ctx.hand.hide();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.aiming && p.isDown) this.target = this.landing(this.stagePoint(p));
    });
    this.onInput('pointerup', () => {
      this.aiming = false;
      if (this.auto <= 0) this.hold.release(); // (still pouring by itself: keep going)
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.stream.destroy();
      this.blobs.forEach((b) => b.destroy());
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.auto > 0) return;
      const f = this.floor;
      this.ctx.hand.showTap(f.x, f.y);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  /** The cement starts pouring by itself (the hold counts it like a press). */
  private startAuto(): void {
    this.auto = AUTO_MS;
    this.hold.press();
  }

  /** The middle of the bottom of the hole (on the stage). */
  private get floor(): P {
    const p = this.ctx.recipe.site.plot;
    return { x: p.x, y: p.y + this.cfg.floor.dy };
  }

  /** Where cement lands for a touch here: the nearest spot inside the hole. */
  private landing(pt: P): P {
    const f = this.floor;
    const { halfWidth: w, halfDepth: h } = this.cfg.floor;
    return { x: Phaser.Math.Clamp(pt.x, f.x - w, f.x + w), y: f.y + Phaser.Math.Clamp(pt.y - f.y, -h, h) };
  }

  private update(time: number, delta: number): void {
    if (this.busy || this.isEnding) return;
    const mixer = this.site.getMixer();
    if (this.auto > 0) {
      // Pouring by itself: the stream sweeps from one end of the hole to the other
      // (unless the child has already taken over with a finger).
      this.auto -= delta;
      if (!this.aiming) {
        const f = this.floor;
        const w = this.cfg.floor.halfWidth * 0.85;
        this.target = { x: f.x - w + (1 - Math.max(0, this.auto) / AUTO_MS) * 2 * w, y: f.y };
      }
      if (this.auto <= 0 && !this.aiming) {
        this.hold.release();
        // Your turn! Show where to touch.
        const f = this.floor;
        this.ctx.hand.showTap(f.x, f.y);
        if (this.cfg.voice.hint) app.voice.say(this.cfg.voice.hint, { interrupt: false });
      }
    }
    const on = this.hold.tick(delta);
    mixer.aimChute(on ? this.target : undefined);
    this.stream.clear();
    if (!on) return;
    mixer.spin(delta * 0.3);
    this.drawStream(mixer.chuteTip, this.target, time);
    if (time - this.lastBlob > 140) {
      this.lastBlob = time;
      this.splat(this.target);
    }
    if (time - this.lastSound > 260) {
      this.lastSound = time;
      app.audio.playSfx('glop', { pitch: 0.85 + Math.random() * 0.3 });
      app.haptics.play('light');
    }
    const { cfg } = this;
    const p = this.hold.progress;
    const stage = Math.min(cfg.stages.length - 2, Math.floor(p * (cfg.stages.length - 1) + 0.35));
    if (stage !== this.stage) {
      this.stage = stage;
      this.site.plot.setTexture(cfg.stages[stage]);
      squash(this.scene, this.site.plot, 0.06);
    }
    if (p >= 1) this.done();
  }

  /** A thick, wobbly grey stream from the chute down to where it lands. */
  private drawStream(from: P, to: P, time: number): void {
    const wob = Math.sin(time / 90) * 10;
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(from.x, from.y),
      new Phaser.Math.Vector2((from.x + to.x) / 2 + wob, from.y + 10),
      new Phaser.Math.Vector2(to.x, to.y),
    );
    const pts = curve.getPoints(18);
    if (layerFor(this.scene)) {
      // 3D has no ink outlines: a darker edge and a light streak make it look round.
      this.stream.lineStyle(28, 0x98a0ab, 1).strokePoints(pts);
      this.stream.lineStyle(20, CEMENT, 1).strokePoints(pts);
      this.stream.lineStyle(6, 0xdfe4ea, 1).strokePoints(pts.map((p) => new Phaser.Math.Vector2(p.x - 4, p.y - 3)));
    } else {
      this.stream.lineStyle(34, INK, 1).strokePoints(pts);
      this.stream.lineStyle(22, CEMENT, 1).strokePoints(pts);
    }
    this.stream.fillStyle(CEMENT, 1).fillEllipse(to.x, to.y, 60, 22);
  }

  /** A splat of cement where the stream lands. */
  private splat(at: P): void {
    const { scene } = this;
    const b = addArt(scene, at.x + Phaser.Math.Between(-30, 30), at.y + Phaser.Math.Between(-8, 8), this.cfg.blob).setDepth(51);
    const s = b.scale * Phaser.Math.FloatBetween(0.6, 1);
    b.setScale(s * 0.3);
    scene.tweens.add({ targets: b, scale: s, duration: 260, ease: 'Back.easeOut' });
    this.blobs.push(b);
    if (this.blobs.length > MAX_BLOBS) {
      const old = this.blobs.shift()!;
      scene.tweens.add({ targets: old, alpha: 0, duration: 300, onComplete: () => old.destroy() });
    }
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const site = this.site;
    const mixer = site.getMixer();
    this.ctx.hand.hide();
    this.stream.clear();
    site.plot.setTexture(cfg.stages[cfg.stages.length - 1]);
    stretch(scene, site.plot, 0.1);
    for (const b of this.blobs) scene.tweens.add({ targets: b, alpha: 0, duration: 400 });
    const f = this.floor;
    sparkleBurst(scene, f.x, f.y - 30, 28);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    site.bear.happy();
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    // The chute swings back up while the mixer is still here, then it drives away.
    const back = scene.time.addEvent({ delay: 16, repeat: 60, callback: () => mixer.aimChute() });
    scene.time.delayedCall(1600, () => {
      back.remove();
      app.audio.playSfx('vroom');
      mixer.driveTo(OFF_STAGE.right, 1800, () => this.finish());
    });
  }
}
