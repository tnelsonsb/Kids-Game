import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, puff } from '../../fx/particles';
import type { FrogsStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

interface Frog {
  img: Phaser.GameObjects.Image;
  busy: boolean;
}

/**
 * THE HOPPING PARCEL: the last one can't keep still. Tap it and it hops away to a floor of the house; the third time it
 * bursts open: frogs, everywhere, and one on Zip's head. Tap the frogs too.
 */
export class FrogsStep extends HeroStep<FrogsStepConfig> {
  private parcel!: Phaser.GameObjects.Image;
  private taps = 0;
  private moving = true;
  private frogs: Frog[] = [];
  private spots: Point[] = [];

  start(): void {
    const { scene, cfg, doors } = this;
    const d = this.ctx.recipe.doors!;
    doors.clear();
    const colors = Phaser.Utils.Array.Shuffle(Object.keys(d.colors));
    const signs = Phaser.Utils.Array.Shuffle(Object.keys(d.signs));
    doors.hang(d.spots.slice(0, 4).map((_, i) => ({ color: colors[i % colors.length], sign: signs[i % signs.length] })));
    this.spots = Phaser.Utils.Array.Shuffle(doors.doors.map((q) => ({ x: q.x, y: q.y - 58 })));

    this.parcel = addArt(scene, cfg.parcel.x, d.home.roofY - 58, cfg.parcel.key).setDepth(105);
    popIn(scene, this.parcel);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    scene.time.delayedCall(700, () => {
      this.moving = false;
      this.jitter();
    });
    this.onCleanup(() => {
      for (const o of [this.parcel, ...this.frogs.map((f) => f.img)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.ctx.setHint((count) => {
      if (this.isEnding || this.moving) return;
      app.voice.say(cfg.voice.hint);
      // (After a while it gets out by itself.)
      if (count > 2) this.next();
      else this.ctx.hand.showTap(this.parcel.x, this.parcel.y);
    });
  }

  /** Little hops on the spot: something is in there. */
  private jitter(): void {
    const { scene, parcel } = this;
    const y = parcel.y;
    scene.tweens.add({ targets: parcel, y: y - 46, duration: 190, yoyo: true, repeat: -1, repeatDelay: 330, ease: 'Quad.easeOut', onRepeat: () => app.audio.playSfx('boing', { pitch: 1.3, volume: 0.25 }) });
    scene.tweens.add({ targets: parcel, angle: { from: -6, to: 6 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private press(p: Point): void {
    this.ctx.hand.hide();
    const near = this.frogs.filter((f) => !f.busy && Phaser.Math.Distance.BetweenPoints(f.img, p) < 105).sort((a, b) => Phaser.Math.Distance.BetweenPoints(a.img, p) - Phaser.Math.Distance.BetweenPoints(b.img, p))[0];
    if (near) return this.leap(near, { x: Phaser.Math.Clamp(near.img.x + Phaser.Math.Between(-190, 190), 120, 1480), y: near.img.y });
    if (this.isEnding || this.moving || Phaser.Math.Distance.BetweenPoints(this.parcel, p) > 165) return;
    this.next();
  }

  private next(): void {
    const { scene, cfg, parcel } = this;
    this.moving = true;
    scene.tweens.killTweensOf(parcel);
    parcel.setAngle(0);
    app.haptics.play('light');
    if (this.taps++ >= cfg.hops) return this.burst();
    app.voice.say(cfg.voice.hop);
    this.fly(parcel, this.spots[(this.taps - 1) % this.spots.length], 620, () => {
      squash(scene, parcel);
      this.moving = false;
      this.jitter();
    });
  }
  /** A high hop from here to there. */
  private fly(img: Phaser.GameObjects.Image, to: Point, ms: number, done?: () => void): void {
    const from = { x: img.x, y: img.y };
    const high = 170 + Math.abs(to.x - from.x) * 0.18;
    app.audio.playSfx('boing', { pitch: Phaser.Math.FloatBetween(0.9, 1.3) });
    this.scene.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: (tw) => {
      const t = tw.getValue() ?? 1;
      if (img.active) img.setPosition(Phaser.Math.Linear(from.x, to.x, t), Phaser.Math.Linear(from.y, to.y, t) - high * 4 * t * (1 - t)).setAngle(Math.sin(t * Math.PI * 2) * 14);
    }, onComplete: () => {
      if (!img.active) return;
      img.setPosition(to.x, to.y).setAngle(0);
      done?.();
    } });
  }

  private burst(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, doors, parcel } = this;
    const { x, y } = parcel;
    const s = baseScale(parcel);
    app.voice.say(cfg.voice.pop);
    scene.tweens.add({ targets: parcel, scaleX: s.x * 1.4, scaleY: s.y * 1.4, duration: 260, ease: 'Back.easeIn', onComplete: () => {
      parcel.setVisible(false);
      puff(scene, x, y, 0xffe0a8, 16);
      confettiBurst(scene, x, y, 40);
      app.audio.playSfx('pop', { pitch: 0.6 });
      app.audio.playSfx('cheer', { volume: 0.7 });
      app.haptics.play('success');
      doors.doors.forEach((q, i) => scene.time.delayedCall(500 + i * 200, () => {
        doors.open(q);
        scene.time.delayedCall(500, () => doors.cheer(q));
      }));
      const { hero } = doors;
      hero.pose('cheer');
      hero.happy(true);
      const roof = this.ctx.recipe.doors!.home.roofY;
      const places: Point[] = [{ x: hero.container.x, y: hero.container.y - 205 }, ...doors.doors.map((q) => ({ x: q.x + 105, y: q.y - 34 })), { x: 330, y: roof - 34 }, { x: 60, y: roof - 34 }];
      for (let i = 0; i < cfg.frogs; i++) {
        const f: Frog = { img: addArt(scene, x, y, cfg.frog).setDepth(120 + i), busy: true };
        this.frogs.push(f);
        scene.time.delayedCall(i * 90, () => this.leap(f, places[i % places.length]));
      }
    } });
    scene.time.delayedCall(2900, () => {
      app.voice.say(cfg.voice.done, { interrupt: false });
      app.audio.playSfx('giggle');
    });
    scene.time.delayedCall(6200, () => {
      doors.hero.pose('stand');
      doors.hero.happy(false);
      this.finish();
    });
  }
  private leap(f: Frog, to: Point): void {
    f.busy = true;
    app.audio.playSfx('burp', { pitch: Phaser.Math.FloatBetween(1.9, 2.5), volume: 0.35 });
    this.fly(f.img, to, 640, () => {
      squash(this.scene, f.img, 0.3);
      f.busy = false;
    });
  }
}
