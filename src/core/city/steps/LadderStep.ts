import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { bob, popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { groundShadow } from '../../three/groundShadow';
import { OFF_STAGE } from '../City';
import type { LadderStepConfig } from '../types';
import { CityStep } from './CityStep';

/** Sliding a finger up this far (stage px) raises the ladder all the way. */
const PULL = 430;
/** A tap raises it this much of the way. */
const TAP = 0.26;
/** First it rises, then it grows (the two overlap): where each part starts and ends, 0..1. */
const RISE: [number, number] = [0, 0.62];
const GROW: [number, number] = [0.3, 1];
/** Halfway it is steeper than it ends up (degrees): a real rise, also to a low branch. */
const SWING = 11;
/** Close enough: the ladder does the last bit by itself. */
const THERE = 0.93;

type P = { x: number; y: number };

/**
 * THE LADDER RESCUE: slide a finger up (anywhere) and the ladder rises and grows, up to the
 * kitten on the low branch. She hops into the basket and rides down. Then the kite, way up
 * at the top. The ladder stays where it is when the finger lets go; taps lift it too.
 */
export class LadderStep extends CityStep<LadderStepConfig> {
  private tree!: Phaser.GameObjects.Image;
  private stuck: Phaser.GameObjects.Image[] = [];
  private state: 'arriving' | 'ready' | 'busy' = 'arriving';
  private n = 0;
  private up = 0;
  private want = 0;
  private from?: { y: number; up: number; moved: boolean };
  private goal = { angle: 0, out: 0 };
  /** Who is riding in the basket. */
  private rider?: Phaser.GameObjects.Image;
  private lastSound = 0;

  start(): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.tree = addArt(scene, cfg.tree.x, cfg.tree.y, cfg.tree.key).setOrigin(0.5, 1).setDepth(60);
    this.stuck = cfg.rescues.map((r) => {
      const img = addArt(scene, r.at.x, r.at.y, r.key).setOrigin(0.5, 1).setDepth(70);
      setBaseScale(img, img.scaleX * (r.size ?? 1));
      img.setScale(img.scaleX * (r.size ?? 1));
      scene.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: r.flies ? 700 : 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return img;
    });
    scene.time.delayedCall(500, () => app.audio.playSfx(cfg.rescues[0].sfx));

    fireTruck.container.setX(OFF_STAGE.left);
    app.audio.playSfx('vroom');
    fireTruck.driveTo(cfg.parkX, 1800, () => {
      fireTruck.bump();
      this.aim();
      bear.wave(800);
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      // Tickle whoever is stuck: they answer.
      const who = this.stuck.findIndex((s) => s.active && Math.abs(pt.x - s.x) < 100 && Math.abs(pt.y - (s.y - 80)) < 110);
      if (who >= 0) app.audio.playSfx(cfg.rescues[who].sfx);
      if (this.state !== 'ready') return;
      this.ctx.hand.hide();
      this.from = { y: pt.y, up: this.want, moved: false };
      app.haptics.play('light');
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown || !this.from || this.state !== 'ready') return;
      const by = this.from.y - this.stagePoint(p).y;
      if (Math.abs(by) > 16) this.from.moved = true;
      if (!this.from.moved) return;
      this.want = Phaser.Math.Clamp(this.from.up + by / PULL, 0, 1);
      // (At the bottom or the top the finger starts afresh, so turning round works at once.)
      if (this.want === 0 || this.want === 1) this.from = { y: this.stagePoint(p).y, up: this.want, moved: true };
    });
    this.onInput('pointerup', () => {
      if (this.from && !this.from.moved && this.state === 'ready') this.want = Math.min(1, this.want + TAP);
      this.from = undefined;
    });

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      for (const o of [this.tree, ...this.stuck]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.state !== 'ready') return;
      const t = fireTruck.tip;
      this.ctx.hand.showDrag({ x: t.x + 60, y: 820 }, { x: t.x + 60, y: 400 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.rescues[this.n].voice.hint);
    });
  }

  /** The next one to reach. */
  private aim(): void {
    const r = this.cfg.rescues[this.n];
    this.goal = this.city.fireTruck.aim({ x: r.at.x, y: r.at.y });
    this.up = this.want = 0;
    this.state = 'ready';
  }

  private show(): void {
    const part = ([a, b]: [number, number]) => Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp((this.up - a) / (b - a), 0, 1));
    this.city.fireTruck.setLadder(this.goal.angle * part(RISE) + Math.sin(this.up * Math.PI) * SWING, this.goal.out * part(GROW));
    if (this.rider) {
      const t = this.city.fireTruck.tip;
      this.rider.setPosition(t.x, t.y + 22);
    }
  }

  private update(time: number, delta: number): void {
    if (this.state !== 'ready' || this.isEnding) return;
    const before = this.up;
    if (this.want > THERE) this.want = 1;
    // (Never faster than a real ladder, so it can be seen growing.)
    const max = delta / 900;
    this.up += Phaser.Math.Clamp((this.want - this.up) * Math.min(1, delta / 90), -max, max);
    if (this.want === 1 && this.up > 0.985) this.up = 1;
    if (Math.abs(this.up - before) > 0.0005) {
      this.show();
      if (time - this.lastSound > 200) {
        this.lastSound = time;
        app.audio.playSfx('lift', { pitch: 0.8 + this.up * 0.9, volume: 0.8 });
        app.haptics.play('light');
        const t = this.city.fireTruck.tip;
        this.city.bear.watch(t.x, t.y);
      }
    }
    if (this.up >= 1) this.reach();
  }

  /** Got it: into the basket, and the ladder brings it down. */
  private reach(): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    const r = cfg.rescues[this.n];
    const img = this.stuck[this.n];
    this.state = 'busy';
    this.from = undefined;
    this.ctx.hand.hide();
    scene.tweens.killTweensOf(img);
    img.setAngle(0);
    app.audio.playSfx('ding');
    app.audio.playSfx(r.sfx);
    app.haptics.play('success');
    sparkleBurst(scene, img.x, img.y - 80, 20);
    const t = fireTruck.tip;
    scene.tweens.add({ targets: img, y: { value: img.y - 70, ease: 'Quad.easeOut', yoyo: true, duration: 200 }, x: { value: t.x, duration: 400 } });
    scene.time.delayedCall(440, () => {
      img.setDepth(99); // (behind the basket's front: sitting in it)
      this.rider = img;
      squash(scene, img, 0.14);
      this.show();
      scene.tweens.add({
        targets: this,
        up: 0,
        delay: 350,
        duration: 2000,
        ease: 'Sine.easeInOut',
        onUpdate: (tw) => {
          this.show();
          if (scene.time.now - this.lastSound > 240) {
            this.lastSound = scene.time.now;
            app.audio.playSfx('lift', { pitch: 1.5 - tw.progress * 0.7, volume: 0.6 });
          }
        },
        onComplete: () => this.hopOut(img),
      });
    });
    scene.time.delayedCall(200, () => bear.happy());
  }

  /** Down again: the kitten hops onto the grass; the kite sails out by itself. */
  private hopOut(img: Phaser.GameObjects.Image): void {
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    const r = cfg.rescues[this.n];
    this.rider = undefined;
    fireTruck.bump();
    img.setDepth(130);
    const a: P = { x: img.x, y: img.y };
    const p = { t: 0 };
    app.audio.playSfx('boing');
    scene.tweens.add({
      targets: p,
      t: 1,
      duration: 800,
      ease: 'Sine.easeInOut',
      onUpdate: () => img.setPosition(Phaser.Math.Linear(a.x, r.land.x, p.t), Phaser.Math.Linear(a.y, r.land.y, p.t) - Math.sin(p.t * Math.PI) * 150),
      onComplete: () => {
        app.voice.say(r.voice.saved);
        app.audio.playSfx('cheer', { volume: 0.7 });
        app.audio.playSfx(r.sfx, { pitch: 1.15 });
        bear.happy();
        sparkleBurst(scene, img.x, img.y - 90, 22);
        if (r.flies) {
          // It dances in the wind, and the kitten jumps for it.
          bob(scene, img, 46, 900);
          scene.tweens.add({ targets: img, angle: { from: -12, to: 12 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.jump(this.stuck[0], 5);
        } else {
          groundShadow(scene, img, { width: 130, height: 30, feet: 0 }, () => r.land.y);
          this.jump(img, 2);
        }
        scene.time.delayedCall(2300, () => this.next());
      },
    });
  }

  private jump(img: Phaser.GameObjects.Image, times: number): void {
    const b = baseScale(img);
    img.setScale(b.x, b.y);
    this.scene.tweens.add({ targets: img, y: img.y - 60, duration: 210, yoyo: true, repeat: times, ease: 'Quad.easeOut' });
  }

  private next(): void {
    const { scene, cfg } = this;
    this.n++;
    const r = cfg.rescues[this.n];
    if (r) {
      if (r.voice.intro) app.voice.say(r.voice.intro);
      popIn(scene, this.stuck[this.n], 0, 500);
      this.aim();
      return;
    }
    if (!this.beginEnding()) return;
    // Off to the campfires: the park rolls past, and the tree and the kitten wave goodbye.
    const { fireTruck } = this.city;
    app.audio.playSfx('vroom');
    const roll = { d: 0 };
    let last = 0;
    const things = [this.tree, ...this.stuck];
    scene.tweens.add({
      targets: roll,
      d: 1900,
      duration: 2300,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const dx = roll.d - last;
        last = roll.d;
        fireTruck.roll(dx);
        for (const o of things) o.x -= dx;
      },
      onComplete: () => this.finish(),
    });
  }
}
