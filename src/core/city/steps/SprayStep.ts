import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { jumpBear } from '../../construction/bearMoves';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import type { SprayStepConfig } from '../types';
import { CityStep } from './CityStep';

type P = { x: number; y: number };

/** Water this near a fire is on it (stage px): very generous. */
const NEAR = 300;
/** A quick tap still sprays this long (ms). */
const BURST = 850;
/** Where the nozzle is, from Bear's middle (his own px). */
const PAWS: P = { x: 70, y: 28 };
/** From where it turns to where the water comes out (stage px). */
const NOZZLE = 118;
const WATER = [0x5cb8ff, 0x8fd2ff, 0xd8f1ff];

interface Fire {
  logs: Phaser.GameObjects.Image;
  flame: Phaser.GameObjects.Image;
  at: P;
  /** How wet it is (1 = out). */
  wet: number;
  out: boolean;
}

/**
 * SPLASH THE CAMPFIRES OUT: Bear holds the hose; the water goes wherever the finger is. A
 * campfire under the water shrinks and goes out in a big puff of steam (it never comes back,
 * however long it takes). At the end the hose has one last splash left: right on Bear.
 */
export class SprayStep extends CityStep<SprayStepConfig> {
  private fires: Fire[] = [];
  private holder!: Phaser.GameObjects.Container;
  private line!: Phaser.GameObjects.Image;
  private ready = false;
  private finger?: P;
  private target: P = { x: 1000, y: 800 };
  private sprayUntil = 0;
  private nextDrop = 0;
  private lastSound = 0;
  private time = 0;

  start(): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.fires = cfg.fires.map((at, i) => {
      // (The ones nearer to us than Bear's feet stand in front of him.)
      const depth = (at.y > cfg.bear.y + 200 * cfg.bear.scale ? 114 : 104) + i * 2;
      const logs = addArt(scene, at.x, at.y, cfg.logs).setOrigin(0.5, 1).setDepth(depth);
      const flame = addArt(scene, at.x, at.y - 42, cfg.flame).setOrigin(0.5, 1).setDepth(depth + 1);
      popIn(scene, logs, i * 180, 420);
      popIn(scene, flame, 200 + i * 180, 420);
      return { logs, flame, at, wet: 0, out: false };
    });

    // Bear climbs out and picks up the hose.
    const k = cfg.bear.scale;
    this.line = addArt(scene, cfg.bear.x + PAWS.x * k + 14, cfg.bear.y + PAWS.y * k - 14, cfg.line).setOrigin(0.98, 0.07).setDepth(108).setVisible(false);
    this.holder = scene.add.container(cfg.bear.x + PAWS.x * k, cfg.bear.y + PAWS.y * k, [addArt(scene, 30, 0, cfg.nozzle)]).setDepth(112).setVisible(false);
    // (Beep, beep: the truck backs up a little to make room.)
    app.audio.playSfx('beep');
    scene.time.delayedCall(450, () => app.audio.playSfx('beep'));
    fireTruck.driveTo(cfg.parkX, 1100, () => {
      const from = { x: fireTruck.x + 190, y: fireTruck.container.y - 40 };
      this.city.bearOnFoot(from.x, from.y, 0.3).container.setDepth(110);
      app.audio.playSfx('boing');
      jumpBear(scene, bear, from, { x: cfg.bear.x, y: cfg.bear.y }, 850, k, () => {
        this.holder.setVisible(true);
        this.line.setVisible(true);
        bear.hold?.(this.holder, 34);
        app.audio.playSfx('clunk');
        this.ready = true;
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.ready || this.isEnding) return;
      this.finger = this.stagePoint(p);
      this.sprayUntil = scene.time.now + BURST;
      this.ctx.hand.hide();
      app.haptics.play('light');
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown && this.finger) this.finger = this.stagePoint(p);
    });
    this.onInput('pointerup', () => (this.finger = undefined));

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
    this.ctx.setHint((count) => {
      const f = this.fires.find((q) => !q.out);
      if (this.isEnding || !this.ready || !f) return;
      this.ctx.hand.showDrag({ x: f.at.x - 170, y: f.at.y - 60 }, { x: f.at.x, y: f.at.y - 90 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private update(time: number, delta: number): void {
    this.time += delta;
    this.flicker();
    if (!this.ready || this.isEnding) return;
    const on = !!this.finger || time < this.sprayUntil;
    if (this.finger) {
      // The water goes to the finger, but a fire close by pulls it in.
      const f = this.nearest(this.finger);
      const to = f ? { x: Phaser.Math.Linear(this.finger.x, f.at.x, 0.7), y: Phaser.Math.Linear(this.finger.y, f.at.y - 70, 0.7) } : this.finger;
      // (Never behind Bear: that way only a grown-up would look.)
      const x = Math.max(to.x, this.holder.x + 190);
      const e = Math.min(1, delta / 110);
      this.target = { x: this.target.x + (x - this.target.x) * e, y: this.target.y + (Math.min(to.y, 1120) - this.target.y) * e };
    }
    this.point(this.target);
    if (!on) return;
    this.pour(time, this.target);
    this.city.bear.watch(this.target.x, this.target.y);
    if (time - this.lastSound > 480) {
      this.lastSound = time;
      app.audio.playSfx('spray', { volume: 0.55, pitch: 0.95 + Math.random() * 0.1 });
    }
    const f = this.nearest(this.target);
    if (!f) return;
    f.wet += delta / this.cfg.soakMs;
    if (Math.random() < delta / 160) puff(this.scene, f.at.x + Phaser.Math.Between(-50, 50), f.at.y - 110, 0xffffff, 2);
    if (f.wet >= 1) this.putOut(f);
  }

  /** The burning fire near this spot, if there is one. */
  private nearest(p: P): Fire | undefined {
    let best: Fire | undefined;
    let d = NEAR;
    for (const f of this.fires) {
      const q = Phaser.Math.Distance.Between(p.x, p.y, f.at.x, f.at.y - 80);
      if (!f.out && q < d) [best, d] = [f, q];
    }
    return best;
  }

  /** The flames dance, smaller and smaller as they get wet. */
  private flicker(): void {
    this.fires.forEach((f, i) => {
      if (f.out || this.time < 1100 + i * 180) return;
      const b = baseScale(f.flame);
      const s = 1 - 0.68 * f.wet;
      const w = Math.sin(this.time / 85 + i * 2);
      f.flame.setScale(b.x * s * (1 - w * 0.05), b.y * s * (1 + w * 0.09)).setAngle(Math.sin(this.time / 130 + i) * 4);
    });
  }

  /** Turn the nozzle so the arc of water would come down there. */
  private point(to: P): void {
    const angle = Phaser.Math.RadToDeg(Math.atan2(to.y - this.holder.y - 260, to.x - this.holder.x));
    this.holder.setAngle(Phaser.Math.Clamp(angle, -62, 12));
  }

  private get mouth(): P {
    const a = this.holder.rotation;
    return { x: this.holder.x + Math.cos(a) * NOZZLE, y: this.holder.y + Math.sin(a) * NOZZLE };
  }

  /** Drops along an arc to this spot. */
  private pour(time: number, to: P, high = 190, ms = 430): void {
    if (time < this.nextDrop) return;
    this.nextDrop = time + 26;
    const { scene } = this;
    for (let i = 0; i < 3; i++) {
      const a = this.mouth;
      const b = { x: to.x + Phaser.Math.Between(-34, 34), y: to.y + Phaser.Math.Between(-26, 26) };
      const drop = scene.add.image(a.x, a.y, 'fx.dot').setTint(Phaser.Utils.Array.GetRandom(WATER)).setDepth(220);
      const size = Phaser.Math.FloatBetween(0.24, 0.5) / RENDER_SCALE;
      drop.setScale(size * 0.8);
      const p = { t: 0 };
      scene.tweens.add({
        targets: p,
        t: 1,
        delay: i * 9,
        duration: ms,
        onUpdate: () => {
          drop.setPosition(Phaser.Math.Linear(a.x, b.x, p.t), Phaser.Math.Linear(a.y, b.y, p.t) - Math.sin(p.t * Math.PI) * high);
          drop.setScale(size * (0.8 + p.t * 0.7));
        },
        onComplete: () => {
          if (Math.random() < 0.12) puff(scene, drop.x, drop.y, 0xbfe6ff, 2);
          drop.destroy();
        },
      });
    }
  }

  private putOut(f: Fire): void {
    const { scene, cfg } = this;
    f.out = true;
    app.audio.playSfx('splash');
    app.audio.playSfx('sizzle', { volume: 0.7 });
    app.haptics.play('success');
    const n = this.fires.filter((q) => q.out).length;
    app.audio.playSfx('note', { pitch: Math.pow(2, [0, 4, 7, 12][n - 1] / 12) });
    puff(scene, f.at.x, f.at.y - 90, 0xffffff, 16);
    scene.time.delayedCall(180, () => puff(scene, f.at.x, f.at.y - 150, 0xf2f6fa, 12));
    scene.tweens.add({
      targets: f.flame,
      scaleX: 0,
      scaleY: 0,
      duration: 260,
      onComplete: () => {
        f.flame.setVisible(false);
        sparkleBurst(scene, f.at.x, f.at.y - 90, 18);
        squash(scene, f.logs, 0.12);
      },
    });
    this.city.bear.happy();
    if (n < this.fires.length) app.voice.say(cfg.voice.out);
    else this.shower();
  }

  /** One last splash: the hose jumps up, and it all comes down on Bear. He giggles and shakes himself dry. */
  private shower(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { bear } = this.city;
    const c = bear.container;
    this.ctx.hand.hide();
    const head = { x: c.x, y: c.y - 250 * cfg.bear.scale };
    const tilt = { a: this.holder.angle };
    scene.tweens.add({ targets: tilt, a: -84, delay: 700, duration: 260, ease: 'Back.easeOut', onUpdate: () => this.holder.setAngle(tilt.a) });
    let over = false;
    const water = scene.time.addEvent({ delay: 26, startAt: 0, loop: true, paused: true, callback: () => this.pour(scene.time.now, head, 330, 620) });
    scene.time.delayedCall(900, () => {
      water.paused = false;
      app.audio.playSfx('spray');
      bear.watch(c.x, c.y - 700);
    });
    scene.time.delayedCall(1500, () => {
      app.audio.playSfx('splash');
      app.haptics.play('medium');
      app.voice.say(cfg.voice.bear);
      squash(scene, c, 0.1);
      puff(scene, head.x, head.y, 0xbfe6ff, 14);
    });
    scene.time.delayedCall(2100, () => {
      water.remove();
      over = true;
      bear.stopWatching();
      bear.letGo?.();
      this.holder.setVisible(false);
      this.line.setVisible(false);
      bear.happy();
      // Shake, shake, shake: drops fly everywhere.
      app.audio.playSfx('whoosh');
      app.audio.playSfx('giggle');
      scene.time.delayedCall(900, () => app.audio.playSfx('giggle', { pitch: 1.1 }));
      scene.tweens.add({
        targets: c,
        angle: { from: -7, to: 7 },
        duration: 75,
        yoyo: true,
        repeat: 8,
        onRepeat: () => {
          for (let i = 0; i < 4; i++) this.fling(c.x, c.y - 60 * cfg.bear.scale);
        },
        onComplete: () => c.setAngle(0),
      });
    });
    scene.time.delayedCall(4300, () => {
      app.voice.say(cfg.voice.done);
      app.audio.playSfx('cheer');
      confettiBurst(scene, 900, 500, 60);
      bear.wave(1600);
      this.finish();
    });
    this.onCleanup(() => {
      if (!over) water.remove();
    });
  }

  /** A drop flies off his fur. */
  private fling(x: number, y: number): void {
    const { scene } = this;
    const a = Math.random() * Math.PI * 2;
    const far = Phaser.Math.Between(160, 320);
    const drop = scene.add.image(x + Math.cos(a) * 90, y + Math.sin(a) * 120, 'fx.dot').setTint(WATER[1]).setDepth(220);
    drop.setScale(0.4 / RENDER_SCALE);
    scene.tweens.add({ targets: drop, x: x + Math.cos(a) * far, y: y + Math.sin(a) * far + 90, scale: 0, duration: 480, ease: 'Quad.easeOut', onComplete: () => drop.destroy() });
  }
}
