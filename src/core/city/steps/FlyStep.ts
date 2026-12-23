import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { FlyStepConfig } from '../types';
import { CityStep } from './CityStep';

/** A star this close to the plane is caught (stage px, up and down; and along). */
const CATCH_Y = 165;
const CATCH_X = 300;
/** From one star to the next, and from cloud to cloud. */
const STAR_GAP = 620;
const CLOUD_GAP = 700;

interface Drifter {
  img: Phaser.GameObjects.Image;
  speed: number;
  y: number;
  kind: 'star' | 'cloud' | 'far' | 'balloon';
  gone?: boolean;
}

/**
 * FLYING: the plane goes up and down with the finger (hold, slide or tap: it flies to that height and
 * stays there). Clouds go poof, stars fly to the plane when it comes near. A star that's missed is no
 * matter: more come, and after two misses the next one comes right where the plane is (as long as
 * somebody is flying it).
 */
export class FlyStep extends CityStep<FlyStepConfig> {
  private going = false;
  private held = false;
  private want = 0;
  private y = 0;
  private vy = 0;
  private along = 0;
  private things: Drifter[] = [];
  private nextStar = 300;
  private nextCloud = 0;
  private nextBalloon = 900;
  private caught = 0;
  private missed = 0;
  private stars = 0;
  private clouds = 0;
  private spoke = 0;
  /** When the child last steered. */
  private touched = -99999;

  start(): void {
    const { scene, cfg } = this;
    const { plane } = this.city;
    this.city.completePlane();
    app.voice.say(cfg.voice.intro, { interrupt: false });
    plane.ground = undefined;
    plane.foldWheels(true, 0);
    this.y = this.want = (cfg.top + cfg.bottom) / 2;
    for (let x = VIEW_EDGE.left + 100, i = 0; x < VIEW_EDGE.right + 300; x += 520, i++) this.far(x, i);

    // It comes flying in from the left.
    const at = { x: VIEW_EDGE.left - 480 * cfg.size };
    this.show(at.x);
    scene.tweens.add({
      targets: at,
      x: cfg.x,
      duration: 1800,
      ease: 'Quad.easeOut',
      onUpdate: () => this.show(at.x),
      onComplete: () => (this.going = true),
    });

    const steer = (p: Phaser.Input.Pointer) => {
      this.want = Phaser.Math.Clamp(this.stagePoint(p).y, cfg.top, cfg.bottom);
      this.touched = scene.time.now;
    };
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      this.held = true;
      this.ctx.hand.hide();
      app.haptics.play('light');
      const pt = this.stagePoint(p);
      const balloon = this.things.find((t) => t.kind === 'balloon' && Phaser.Math.Distance.Between(pt.x, pt.y, t.img.x, t.img.y) < 170);
      if (balloon) {
        app.audio.playSfx('boing');
        sparkleBurst(scene, balloon.img.x, balloon.img.y, 14);
        scene.tweens.add({ targets: balloon.img, angle: { from: -10, to: 10 }, duration: 160, yoyo: true, repeat: 2, onComplete: () => balloon.img.active && balloon.img.setAngle(0) });
      } else if (plane.hits(pt)) plane.poke();
      else app.audio.playSfx('whoosh', { volume: 0.35 });
      steer(p);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this.held && !this.isEnding && steer(p));
    this.onInput('pointerup', () => (this.held = false));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      for (const t of this.things) t.img.destroy();
      this.things = [];
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.going || this.held) return;
      const x = cfg.x + 60;
      const up = this.y > (cfg.top + cfg.bottom) / 2;
      this.ctx.hand.showDrag({ x, y: this.y }, { x, y: up ? cfg.top + 40 : cfg.bottom - 40 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** `y` is the middle of the plane; it leans with its climb. */
  private show(x: number): void {
    const { cfg } = this;
    const lean = Phaser.Math.Clamp(this.vy * 0.022, -13, 13);
    this.city.plane.place(x, this.y + 195 * cfg.size + Math.sin(this.scene.time.now / 420) * 7, cfg.size, lean);
  }

  private update(_time: number, delta: number): void {
    const { cfg } = this;
    const dt = Math.min(50, delta) / 1000;
    if (this.going) {
      // Gently after the finger: never a jerk.
      const speed = Phaser.Math.Clamp((this.want - this.y) * 3.2, -620, 620);
      this.vy += (speed - this.vy) * Math.min(1, dt * 7);
      this.y += this.vy * dt;
      this.show(cfg.x);
    }
    const dx = cfg.speed * dt;
    this.along += dx;
    if (!this.isEnding) {
      if (this.along > this.nextStar) this.star();
      if (this.along > this.nextCloud) this.cloud();
      if (this.along > this.nextBalloon) this.balloon();
    }
    for (const t of this.things) {
      if (t.gone) continue;
      const { img } = t;
      img.x -= dx * t.speed;
      if (t.kind === 'star') {
        img.y = t.y + Math.sin((img.x + this.along * 0.3) / 90) * 10;
        img.angle = Math.sin(this.along / 160 + t.y) * 9;
        if (this.going && Math.abs(img.x - cfg.x) < CATCH_X * cfg.size + 60 && Math.abs(img.y - this.y) < CATCH_Y) this.take(t);
      } else if (t.kind === 'cloud') {
        if (this.going && Math.abs(img.x - cfg.x - 100) < 190 && Math.abs(img.y - this.y) < 150) this.poof(t);
      } else if (t.kind === 'balloon') img.y = t.y + Math.sin(this.along / 260) * 16;
      const edge = VIEW_EDGE.left - img.displayWidth / 2 - 30;
      if (img.x < edge && !t.gone) {
        if (t.kind === 'far') {
          img.x += VIEW_EDGE.right - VIEW_EDGE.left + 700;
          continue;
        }
        if (t.kind === 'star') this.missed++;
        t.gone = true;
        img.destroy();
      }
    }
    this.things = this.things.filter((t) => t.img.active);
  }

  private far(x: number, i: number): void {
    const { cfg, scene } = this;
    const y = 250 + ((i * 397) % 620);
    const img = addArt(scene, x, y, cfg.clouds[i % cfg.clouds.length]).setDepth(15).setAlpha(0.75);
    img.setScale(img.scaleX * (0.42 + (i % 3) * 0.09));
    this.things.push({ img, y, speed: 0.3, kind: 'far' });
  }

  private star(): void {
    const { cfg, scene } = this;
    this.nextStar = this.along + STAR_GAP;
    // High, middle, low, in turn (but where the plane is, if some were missed).
    const lane = [0.2, 0.8, 0.45, 0.95, 0.1, 0.65][this.stars++ % 6];
    const help = this.missed >= 2 && scene.time.now - this.touched < 9000;
    const y = help ? this.y : Phaser.Math.Linear(cfg.top, cfg.bottom, lane);
    if (help) this.missed = 0;
    this.things.push({ img: addArt(scene, VIEW_EDGE.right + 120, y, cfg.star).setDepth(140), y, speed: 1, kind: 'star' });
  }

  private cloud(): void {
    const { cfg, scene } = this;
    this.nextCloud = this.along + CLOUD_GAP * Phaser.Math.FloatBetween(0.85, 1.2);
    const y = Phaser.Math.Linear(cfg.top, cfg.bottom, Phaser.Math.FloatBetween(0, 1));
    this.things.push({ img: addArt(scene, VIEW_EDGE.right + 260, y, cfg.clouds[this.clouds++ % cfg.clouds.length]).setDepth(this.clouds % 2 ? 130 : 60), y, speed: 1, kind: 'cloud' });
  }

  private balloon(): void {
    this.nextBalloon = this.along + 3600;
    const y = 470;
    const img = addArt(this.scene, VIEW_EDGE.right + 200, y, this.cfg.balloon).setDepth(40);
    img.setScale(img.scaleX * 0.8);
    this.things.push({ img, y, speed: 0.6, kind: 'balloon' });
  }

  /** Something nice to say, but not all the time. */
  private speak(id: string, gap: number): void {
    const now = this.scene.time.now;
    if (now - this.spoke < gap) return;
    this.spoke = now;
    app.voice.say(id);
  }

  /** Caught! It flies to the plane and twinkles out. */
  private take(t: Drifter): void {
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    const { img } = t;
    t.gone = true;
    this.missed = 0;
    this.caught++;
    this.ctx.hand.hide();
    app.audio.playSfx('note', { pitch: Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, this.caught - 1)] / 12) });
    app.haptics.play('success');
    const last = this.caught >= cfg.stars;
    if (!last) this.speak(cfg.voice.star, 3800);
    const from = { x: img.x, y: img.y };
    const s = baseScale(img);
    const k = { v: 0 };
    scene.tweens.add({
      targets: k,
      v: 1,
      duration: 260,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        const m = plane.middle;
        img.setPosition(Phaser.Math.Linear(from.x, m.x + 60, k.v), Phaser.Math.Linear(from.y, m.y, k.v));
        img.setScale(s.x * (1 + Math.sin(k.v * Math.PI) * 0.35) * (1 - k.v * 0.6)).setAngle(k.v * 200);
      },
      onComplete: () => {
        const m = plane.middle;
        sparkleBurst(scene, m.x + 60, m.y, 18);
        img.destroy();
      },
    });
    if (this.caught % 2) bear.happy();
    plane.cheer();
    if (last) this.done();
  }

  /** Right through a cloud: it bursts into little puffs. */
  private poof(t: Drifter): void {
    const { scene } = this;
    const { img } = t;
    t.gone = true;
    app.audio.playSfx('whoosh', { volume: 0.6 });
    for (const dx of [-110, 0, 110]) puff(scene, img.x + dx, img.y, 0xffffff, 6);
    this.speak(this.cfg.voice.cloud, 5200);
    scene.tweens.add({ targets: img, scaleX: img.scaleX * 1.35, scaleY: img.scaleY * 1.35, alpha: 0, x: img.x - 160, duration: 380, onComplete: () => img.destroy() });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { plane, bear } = this.city;
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    bear.happy();
    this.want = (cfg.top + cfg.bottom) / 2;
    confettiBurst(scene, cfg.x + 200, this.y);
    scene.time.delayedCall(2600, () => {
      this.going = false;
      app.audio.playSfx('jet', { volume: 0.6 });
      const at = { x: cfg.x };
      scene.tweens.add({ targets: at, x: VIEW_EDGE.right + 500 * cfg.size, duration: 1500, ease: 'Quad.easeIn', onUpdate: () => plane.place(at.x, this.y + 195 * cfg.size, cfg.size), onComplete: () => this.finish() });
    });
  }
}
