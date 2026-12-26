import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { idleWiggle, popIn } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import { sized } from '../sized';
import type { ClearStepConfig, Point } from '../types';
import { StrongStep } from './StrongStep';

interface Thing {
  cfg: ClearStepConfig['light'];
  img: Phaser.GameObjects.Image;
  gone: boolean;
  still?: () => void;
}

/**
 * CLEAR THE ROAD: touch a thing, and Tug stomps over and lifts it. While the finger stays down he walks along under it:
 * the tree is so heavy that it comes slowly, the pumpkin goes faster. Let go anywhere (or only tap), and he throws it
 * beside the road. The last thing is a feather.
 */
export class ClearStep extends StrongStep<ClearStepConfig> {
  private things: Thing[] = [];
  private bus!: Phaser.GameObjects.Image;
  private hand?: { thing: Thing; phase: 'go' | 'up' | 'held'; t: number; finger: Point; down: boolean; from: number };
  private t = 0;
  private left = 0;
  private busy = true;

  start(): void {
    const { scene, cfg, ground } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    ground.look(undefined, 700);
    this.bus = sized(addArt(scene, VIEW_EDGE.left - 400, cfg.bus.y, cfg.bus.key).setOrigin(0.5, 1).setDepth(112), cfg.bus.scale);
    scene.tweens.add({ targets: this.bus, x: cfg.bus.x, duration: 1100, ease: 'Quad.easeOut', onComplete: () => app.audio.playSfx('honk') });
    cfg.things.forEach((c, i) => {
      const th = this.put(c, 105 + i);
      popIn(scene, th.img, 200 + i * 150, 450);
      th.still = idleWiggle(scene, th.img, 2500, 6000);
    });
    this.left = cfg.things.length;
    scene.time.delayedCall(800, () => (this.busy = false));
    this.onCleanup(() => {
      this.things.forEach((t) => t.still?.());
      [this.bus, ...this.things.map((t) => t.img)].forEach((o) => o.destroy());
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.touch(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => this.hand && Object.assign(this.hand.finger, this.stagePoint(p)));
    this.onInput('pointerup', () => this.hand && (this.hand.down = false));
    this.everyFrame((dt) => this.tick(dt));
    this.ctx.setHint((count) => {
      const th = this.things.find((q) => !q.gone);
      if (!th || this.hand || this.busy || this.isEnding) return;
      this.ctx.hand.showDrag({ x: th.img.x, y: th.img.y - 90 }, { x: th.cfg.to.x, y: th.cfg.to.y - 40 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private put(c: ClearStepConfig['light'], depth: number): Thing {
    const img = sized(addArt(this.scene, c.x, c.y, c.key).setOrigin(0.5, 1).setDepth(depth), c.scale);
    const th: Thing = { cfg: c, img, gone: false };
    this.things.push(th);
    return th;
  }

  private touch(at: Point): void {
    if (this.busy || this.isEnding) return;
    if (this.hand) {
      this.ground.hero.jump();
      app.audio.playSfx('tick');
      return;
    }
    const far = (t: Thing) => Phaser.Math.Distance.Between(at.x, at.y, t.img.x, t.img.y - t.img.displayHeight / 2);
    const th = this.things.filter((t) => !t.gone && far(t) < 250).sort((a, b) => far(a) - far(b))[0];
    if (!th) {
      if (Math.abs(at.x - this.bus.x) < 260 && at.y > this.bus.y - 260) app.audio.playSfx('honk');
      return;
    }
    const { scene, ground } = this;
    this.ctx.hand.hide();
    th.still?.();
    scene.tweens.killTweensOf(th.img);
    th.img.setAngle(0);
    th.gone = true;
    app.voice.say(th.cfg.voice);
    app.haptics.play('light');
    this.hand = { thing: th, phase: 'go', t: 0, finger: { ...at }, down: true, from: th.img.y };
    const h = this.hand;
    ground.walk(th.img.x, 150 + 0.7 * Math.abs(ground.at.x - th.img.x), () => {
      h.phase = 'up';
      ground.hero.pose('heave');
      ground.hero.crouch(th.cfg === this.cfg.light ? 0.8 : 0.5);
      app.audio.playSfx('rise');
    });
  }

  private tick(dt: number): void {
    this.t += dt;
    const h = this.hand;
    if (!h) return;
    const { ground } = this;
    const { img, cfg } = h.thing;
    const light = cfg === this.cfg.light;
    if (h.phase === 'up') {
      // (The heavier, the longer it takes to come up.)
      h.t += dt * (0.45 + 0.17 * cfg.quick);
      const k = Math.max(0, Math.min(1, h.t * 1.5 - 0.5));
      if (k > 0.25) {
        ground.hero.pose('lift');
        ground.hero.crouch(0);
      }
      img.y = Phaser.Math.Linear(h.from, ground.overhead, Phaser.Math.Easing.Back.Out(k));
      if (!light) img.x = ground.at.x + 4 * Math.sin(this.t * 55) * (1 - k);
      if (k >= 1) {
        h.phase = 'held';
        h.t = 0;
        ground.hero.happy(true);
      }
    } else if (h.phase === 'held') {
      h.t += dt;
      if (h.down) {
        const to = Phaser.Math.Clamp(h.finger.x, 260, 1400);
        ground.at.x += (to - ground.at.x) * (1 - Math.exp(-dt * cfg.quick));
      } else if (h.t > 0.35) return this.throwIt(h.thing);
      img.setPosition(ground.at.x, ground.overhead + 4 * Math.sin(this.t * 10)).setAngle(2.5 * Math.sin(this.t * 5));
    }
  }

  private throwIt(th: Thing): void {
    const { scene, cfg, ground } = this;
    const { img } = th;
    const light = th.cfg === cfg.light;
    this.hand = undefined;
    this.busy = true;
    ground.hero.jump();
    app.audio.playSfx('whoosh', { pitch: light ? 1.4 : 0.8 });
    const from = { x: img.x, y: img.y, s: img.scaleX };
    const { to } = th.cfg;
    let behind = false;
    scene.tweens.addCounter({
      from: 0, to: 1, duration: light ? 1900 : 620, ease: light ? 'Sine.easeInOut' : 'Linear',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        if (!img.active) return;
        if (!behind && k > 0.45) {
          behind = true;
          img.setDepth(30 + to.x / 1000);
        }
        img.setPosition(Phaser.Math.Linear(from.x, to.x, k) + (light ? 90 * Math.sin(k * 11) * (1 - k) : 0), Phaser.Math.Linear(from.y, to.y, k) - 4 * k * (1 - k) * (light ? 170 : 130));
        img.setAngle(light ? 25 * Math.sin(k * 11) * (1 - k) : 10 * Math.sin(k * Math.PI)).setScale(from.s * (1 - 0.14 * k));
      },
      onComplete: () => {
        app.audio.playSfx(light ? 'sparkle' : 'thud', { pitch: 0.7 + 0.06 * th.cfg.quick });
        app.audio.playSfx('ding', { volume: 0.6, pitch: 1.3 - this.left * 0.1 });
        app.haptics.play(light ? 'light' : 'medium');
        if (light) sparkleBurst(scene, to.x, to.y - 50, 14);
        else for (const dx of [-90, 0, 90]) puff(scene, to.x + dx, to.y, 0xffffff, 6);
        ground.hero.pose('stand');
        ground.hero.happy(false);
        this.busy = false;
        this.left--;
        if (light) this.done();
        else if (!this.left) this.feather();
      },
    });
  }

  /** Is that all? No: one more, sailing down. */
  private feather(): void {
    const { scene, cfg } = this;
    this.busy = true;
    const th = this.put(cfg.light, 120);
    th.img.y = -80;
    app.audio.playSfx('whoosh', { pitch: 1.5, volume: 0.4 });
    scene.tweens.addCounter({ from: 0, to: 1, duration: 1700, delay: 300, ease: 'Sine.easeOut', onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (th.img.active) th.img.setPosition(cfg.light.x + 110 * Math.sin(k * 10) * (1 - k), Phaser.Math.Linear(-80, cfg.light.y, k)).setAngle(20 * Math.sin(k * 10) * (1 - k));
    }, onComplete: () => {
      this.busy = false;
      this.ctx.hand.showTap(th.img.x + 20, th.img.y - 20);
    } });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground, bus } = this;
    ground.hero.pose('cheer');
    ground.hero.happy(true);
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('honk');
    confettiBurst(scene, 800, 560);
    scene.tweens.add({ targets: bus, x: VIEW_EDGE.right + 420, duration: 2600, delay: 500, ease: 'Sine.easeIn' });
    scene.time.delayedCall(550, () => app.audio.playSfx('vroom', { volume: 0.6 }));
    scene.time.delayedCall(1800, () => app.audio.playSfx('honk', { pitch: 1.1 }));
    scene.time.delayedCall(3200, () => {
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
