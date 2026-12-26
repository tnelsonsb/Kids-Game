import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import type { HoldButton } from '../../ui/HoldButton';
import { sized } from '../sized';
import type { BridgeStepConfig } from '../types';
import { StrongStep } from './StrongStep';

/** How far the middle sags without him (radians), how far the ducks keep apart on the bridge and in the queue. */
const SAG = 0.12;
const APART = 200;
const QUEUE = 72;

interface Duck {
  img: Phaser.GameObjects.Image;
  x: number;
  over: boolean;
}

/**
 * HOLD THE BRIDGE: its middle is broken. While the button is held, Tug holds it up, and the ducks waddle over, one after
 * another, counted aloud. Let go, and it sags a little: the ducks sit down and wait. Nobody ever falls in.
 */
export class BridgeStep extends StrongStep<BridgeStepConfig> {
  private halves: Phaser.GameObjects.Image[] = [];
  private ducks: Duck[] = [];
  private button!: HoldButton;
  /** 0 = sagging, 1 = straight. */
  private level = 0;
  private t = 0;
  private over = 0;
  private was = false;
  private quietUntil = 0;

  start(): void {
    const { scene, cfg, ground } = this;
    const { left, right, y } = cfg.banks;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    ground.stand(cfg.stand);
    ground.hero.pose('lift');
    this.halves = [addArt(scene, left, y, cfg.half).setOrigin(0.018, 0.587), addArt(scene, right, y, cfg.half).setOrigin(0.982, 0.587).setFlipX(true)];
    this.halves.forEach((h) => h.setDepth(110));
    this.ducks = Array.from({ length: cfg.ducks }, (_, i) => ({ img: sized(addArt(scene, 0, y, cfg.duck.key).setOrigin(0.5, 1).setDepth(125 - i), cfg.duck.scale), x: left - 60 - i * QUEUE - 420, over: false }));
    this.button = this.holdButton(cfg.button, 1e9, 1000);
    app.audio.playSfx('quack');
    this.onCleanup(() => [...this.halves, ...this.ducks.map((d) => d.img)].forEach((o) => o.destroy()));
    this.everyFrame((dt, delta) => this.tick(dt, delta));
    this.layOut();
    this.ctx.setHint((count) => {
      if (this.isEnding || this.was) return;
      this.ctx.hand.showTap(cfg.button.x + 30, cfg.button.y + 30);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private tick(dt: number, delta: number): void {
    const { cfg, ground, scene } = this;
    this.t += dt;
    const on = this.isEnding || this.button.tick(delta);
    this.level = Phaser.Math.Clamp(this.level + (on ? 3.2 : -0.9) * dt, 0, 1);
    if (on !== this.was && !this.isEnding) {
      this.was = on;
      app.audio.playSfx(on ? 'rise' : 'clunk', { volume: 0.5 });
      if (on) for (const dx of [-90, 90]) puff(scene, cfg.stand.x + dx, cfg.stand.y, 0xbfeaff, 5);
      else if (this.t > this.quietUntil && this.ducks.some((d) => !d.over && d.x > cfg.banks.left)) {
        this.quietUntil = this.t + 6;
        app.voice.say(cfg.voice.wait);
        app.audio.playSfx('quack', { pitch: 0.9 });
      }
    }
    ground.hero.crouch(0.34 * (1 - this.level) + (on ? 0.02 * Math.sin(this.t * 40) : 0));
    ground.hero.happy(this.level > 0.8);

    const walk = on && this.level > 0.8;
    this.ducks.forEach((d, i) => {
      const ahead = this.ducks[i - 1];
      // Before the bridge they queue up by themselves; on it they need him.
      const wait = cfg.banks.left - 60 - (i - this.ducks.findIndex((q) => q.x <= cfg.banks.left - 50)) * QUEUE;
      const end = cfg.banks.right + 250 - i * 48;
      let to = d.x;
      if (d.x < wait - 1) to = Math.min(wait, d.x + 260 * dt);
      else if (d.over || (walk && (!ahead || ahead.over || ahead.x - d.x > APART))) to = Math.min(end, d.x + cfg.speed * dt);
      const moves = to > d.x + 0.01;
      d.x = Math.max(d.x, to);
      d.img.setAngle(moves ? 7 * Math.sin(this.t * 13 + i) : 0);
      d.img.setData('hop', moves ? Math.abs(Math.sin(this.t * 13 + i)) * 12 : 0);
      if (!d.over && d.x > cfg.banks.right + 10) this.across(d);
    });
    this.layOut();
  }

  /** The bridge and everyone on it, where they are now. */
  private layOut(): void {
    const { left, right, y } = this.cfg.banks;
    const a = SAG * (1 - this.level);
    this.halves[0].setRotation(a);
    this.halves[1].setRotation(-a);
    for (const { img, x } of this.ducks) {
      const out = Math.max(0, Math.min(x - left, right - x));
      img.setPosition(x, y + 6 + out * Math.tan(a) - ((img.getData('hop') as number) ?? 0) - ((img.getData('joy') as number) ?? 0));
    }
  }

  private across(d: Duck): void {
    const { scene, cfg } = this;
    d.over = true;
    this.over++;
    app.voice.say(`${cfg.voice.count}.${this.over}`);
    app.audio.playSfx('ding', { pitch: 0.85 + this.over * 0.1 });
    app.audio.playSfx('quack', { pitch: 1.1 + this.over * 0.04, volume: 0.6 });
    app.haptics.play('light');
    sparkleBurst(scene, d.x, d.img.y - 60, 10);
    if (this.over === cfg.ducks) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground } = this;
    this.putAway(this.button);
    scene.time.delayedCall(1100, () => {
      app.voice.say(cfg.voice.done);
      app.audio.playSfx('cheer');
      confettiBurst(scene, 800, 560);
      ground.hero.happy(true);
      this.ducks.forEach((d, i) => {
        scene.time.addEvent({ delay: 430, repeat: 4, startAt: i * 80, callback: () => scene.tweens.addCounter({ from: 0, to: 1, duration: 340, onUpdate: (tw) => d.img.setData('joy', 60 * Math.sin((tw.getValue() ?? 1) * Math.PI)) }) });
        scene.time.delayedCall(200 + i * 160, () => app.audio.playSfx('quack', { pitch: 1 + i * 0.07, volume: 0.5 }));
      });
    });
    scene.time.delayedCall(4000, () => {
      ground.hero.crouch(0);
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
