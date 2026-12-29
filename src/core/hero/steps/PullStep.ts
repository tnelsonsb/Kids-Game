import Phaser from 'phaser';
import { app } from '../../../app/context';
import { confettiBurst, puff } from '../../fx/particles';
import { TeamRope } from '../TeamRope';
import type { PullStepConfig } from '../types';
import { StrongStep } from './StrongStep';

/** A tap pulls so far (stage px), a finger that slides back so much of its way, a finger that only holds so fast. */
const TAP = 13;
const SLIDE = 0.11;
const HOLD = 22;
/** The moles pull back (stage px a second), but never far. */
const BACK = 9;
const LOST = 12;

/**
 * PULL! Slide the finger back, hold, or tap: every third pull is a big one ("one, two, three!"). Alone, Tug can't win:
 * the moles pull back, and he needs friends. With friends he sneezes in the middle of it, and the rope flies back;
 * then the moles fly into the mud.
 */
export class PullStep extends StrongStep<PullStepConfig> {
  private rope!: TeamRope;
  private state: 'rest' | 'pull' = 'rest';
  private n = 0;
  private best = 0;
  private finger?: { x: number; gone: number };
  private sneezed = false;
  private toldAt = 0;

  start(): void {
    const { scene, cfg, ground } = this;
    this.rope = ground.rope ??= new TeamRope(scene, cfg.rope, ground);
    ground.hero.pose('shove');
    this.best = this.rope.to;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    app.audio.playSfx('whistle');
    scene.time.delayedCall(600, () => (this.state = 'pull'));
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      if (this.state !== 'pull') return void app.audio.playSfx('tick');
      this.finger = { x: this.stagePoint(p).x, gone: 0 };
      this.heave();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      const f = this.finger;
      if (!f || !p.isDown) return;
      const { x } = this.stagePoint(p);
      // (Only backwards counts; going forward again is catching your breath.)
      if (x < f.x) {
        f.gone += f.x - x;
        this.pull((f.x - x) * SLIDE);
        if (f.gone > 260) {
          f.gone = 0;
          this.heave();
        }
      }
      f.x = x;
    });
    this.onInput('pointerup', () => (this.finger = undefined));
    this.everyFrame((dt) => {
      if (this.state !== 'pull') return;
      if (this.finger) this.pull(HOLD * dt);
      else this.rope.to = Math.min(this.best + LOST, this.rope.to + BACK * dt);
    });
    this.ctx.setHint((count) => {
      if (this.state !== 'pull' || this.finger) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 450, () => this.heave());
      else {
        const x = cfg.rope.hero + this.rope.s;
        this.ctx.hand.showDrag({ x: x + 150, y: cfg.rope.y - 100 }, { x: x - 250, y: cfg.rope.y - 60 });
      }
    });
  }

  private heave(): void {
    if (this.state !== 'pull') return;
    const { scene, cfg, rope } = this;
    const big = ++this.n % 3 === 0;
    app.audio.playSfx('rope', { pitch: big ? 0.8 : 1 });
    app.audio.playSfx('note', { pitch: 2 ** ([0, 4, 7][(this.n - 1) % 3] / 12), volume: 0.5 });
    app.haptics.play(big ? 'medium' : 'light');
    puff(scene, cfg.rope.hero + rope.s + 60, cfg.rope.y, 0xe8dcc0, big ? 8 : 3);
    if (big) {
      this.ground.hero.jump();
      if (scene.time.now - this.toldAt > 2600) {
        this.toldAt = scene.time.now;
        app.voice.say(cfg.voice.heave);
      }
    }
    this.pull(big ? TAP * 1.8 : TAP);
  }
  private pull(by: number): void {
    if (this.state !== 'pull') return;
    const { rope, cfg } = this;
    rope.strain = Math.min(1, rope.strain + 0.02 + by / 30);
    rope.to = Math.max(-cfg.goal - 10, rope.to - by);
    this.best = Math.min(this.best, rope.to);
    if (cfg.sneezeAt && !this.sneezed && rope.to < -cfg.sneezeAt) return this.sneeze();
    if (rope.to <= -cfg.goal) cfg.alone ? this.stuck() : this.win();
  }

  /** Alone: whoa! The moles are three. */
  private stuck(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, rope, ground } = this;
    this.state = 'rest';
    scene.time.delayedCall(700, () => {
      rope.to = 55;
      rope.moles.forEach((m) => m.laugh(2600));
      app.audio.playSfx('whoosh', { pitch: 0.8 });
      app.audio.playSfx('giggle');
      ground.hero.jump();
      app.voice.say(cfg.voice.end);
    });
    scene.time.delayedCall(3600, () => {
      rope.to = 0;
      this.finish();
    });
  }

  private sneeze(): void {
    const { scene, cfg, rope, ground } = this;
    this.sneezed = true;
    this.state = 'rest';
    this.finger = undefined;
    app.audio.playSfx('rise', { pitch: 0.8 });
    app.voice.say(cfg.voice.ah!);
    ground.hero.crouch(0.6);
    scene.time.delayedCall(1700, () => {
      ground.hero.jump();
      app.voice.say(cfg.voice.choo!);
      app.audio.playSfx('spray');
      app.audio.playSfx('whoosh', { pitch: 0.7 });
      app.haptics.play('medium');
      for (let i = 0; i < 6; i++) puff(scene, cfg.rope.hero + rope.s + 120 + i * 60, cfg.rope.y - 260 + (i % 3) * 40, 0xffffff, 6);
      rope.to = 60;
      rope.moles.forEach((m) => {
        m.jump();
        m.laugh(2400);
      });
      app.audio.playSfx('giggle');
    });
    scene.time.delayedCall(3700, () => {
      app.voice.say(cfg.voice.again!);
      this.best = rope.to = 0;
      this.state = 'pull';
    });
  }

  /** The moles fly off their feet: splash! */
  private win(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, rope, ground } = this;
    this.state = 'rest';
    app.audio.playSfx('whoosh');
    scene.time.delayedCall(350, () => {
      rope.drop();
      ground.hero.lean(0);
      ground.hero.pose('cheer');
      ground.hero.happy(true);
      rope.moles.forEach((m, i) => {
        const from = { x: m.container.x, y: m.container.y };
        const to = { x: cfg.rope.middle + (i - 1) * 130, y: cfg.rope.y + 24 };
        scene.tweens.addCounter({ from: 0, to: 1, duration: 720, delay: i * 130, onUpdate: (tw) => {
          const k = tw.getValue() ?? 1;
          m.container.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - 230 * Math.sin(Math.PI * k)).setAngle(-360 * k);
        }, onComplete: () => {
          m.container.setAngle(0);
          rope.front.setVisible(true);
          app.audio.playSfx('splash', { pitch: 0.8 + i * 0.1 });
          app.audio.playSfx('splat');
          for (const dx of [-70, 0, 70]) puff(scene, to.x + dx, to.y - 20, 0x8f6040, 9);
          m.laugh(4000);
        } });
      });
      app.voice.say(cfg.voice.end);
    });
    scene.time.delayedCall(1700, () => {
      app.audio.playSfx('cheer');
      confettiBurst(scene, 700, 480, 50);
    });
    scene.time.delayedCall(3900, () => this.finish());
  }
}
