import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, stretch } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import type { Mole } from '../Mole';
import type { PeekStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

/** Where a mole in its bubble floats to: up over the street, side by side. */
export const FLOAT = { xs: [480, 760, 1040], y: 470 };

/**
 * PEEKABOO: the moles hide in three holes. One pops up, giggles, and ducks again. Tap it (or close to it), and she blows
 * a bubble around it: up it floats. One that got away comes back and stays longer, until it's caught.
 */
export class PeekStep extends HeroStep<PeekStepConfig> {
  private holes: Array<Point & { front: Phaser.GameObjects.Image }> = [];
  private caught = 0;
  private missed = 0;
  private last = -1;
  /** The one that's up now. */
  private up?: { mole: Mole; hole: Point; timer?: Phaser.Time.TimerEvent };
  private flying = false;

  start(): void {
    const { scene, cfg, lane } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    lane.hero.pose('stand');
    lane.look({ zoom: 1, x: 210, roofY: lane.at.roofY }, 700);
    cfg.holes.forEach((h, i) => {
      const back = addArt(scene, h.x, h.y, cfg.hole.back).setDepth(60);
      const front = addArt(scene, h.x, h.y, cfg.hole.front).setDepth(88);
      [back, front].forEach((o) => popIn(scene, o, 200 + i * 160));
      this.holes.push({ ...h, front });
      this.onCleanup(() => [back, front].forEach((o) => scene.tweens.add({ targets: o, scaleX: 0, scaleY: 0, duration: 260, onComplete: () => o.destroy() })));
    });
    for (const m of lane.moles) {
      m.running = false;
      m.hold();
      m.container.setVisible(false).setDepth(80);
    }
    scene.time.delayedCall(1500, () => this.pop());
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.tap(this.stagePoint(p)));
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.up || this.flying) return;
      this.ctx.hand.showTap(this.up.hole.x + 20, this.up.hole.y - 130);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** The next mole pops up out of another hole. */
  private pop(): void {
    if (this.isEnding) return;
    const { scene, cfg, lane } = this;
    const mole = lane.moles[this.caught];
    let i = this.last;
    while (i === this.last) i = Phaser.Math.Between(0, this.holes.length - 1);
    this.last = i;
    const hole = this.holes[i];
    const k = this.ctx.recipe.lane!.mole.scale;
    const sock = this.caught === lane.moles.length - 1;
    mole.wear(sock ? cfg.sock.key : undefined, cfg.sock.scale);
    mole.waving = true;
    mole.container.setVisible(true).setPosition(hole.x, hole.y + 44).setScale(k, 0);
    scene.tweens.add({ targets: mole.container, scaleY: k, duration: 380, ease: 'Back.easeOut' });
    mole.laugh(1400);
    app.audio.playSfx('pop', { pitch: 0.8 + i * 0.15 });
    app.audio.playSfx('giggle', { pitch: 1.1 + this.caught * 0.12 });
    const up: NonNullable<PeekStep['up']> = { mole, hole };
    this.up = up;
    if (sock && !this.missed) app.voice.say(cfg.voice.sock);
    // (After two that got away it just stays and waves.)
    if (this.missed < 2) up.timer = scene.time.delayedCall(cfg.stayMs * (1 + 0.6 * this.missed) + (sock ? 1500 : 0), () => this.duck());
  }

  private duck(): void {
    const { up, scene, cfg } = this;
    if (!up || this.flying) return;
    this.up = undefined;
    this.ctx.hand.hide();
    this.missed++;
    app.audio.playSfx('whoosh', { pitch: 1.4, volume: 0.6 });
    app.voice.say(cfg.voice.away, { interrupt: false });
    scene.tweens.add({ targets: up.mole.container, scaleY: 0, duration: 220, ease: 'Back.easeIn', onComplete: () => up.mole.container.setVisible(false) });
    scene.time.delayedCall(1100, () => this.pop());
  }

  private tap(at: Point): void {
    if (this.isEnding || this.flying) return;
    const { up, scene, lane } = this;
    if (up && Math.abs(at.x - up.hole.x) < 210 && at.y > up.hole.y - 420 && at.y < up.hole.y + 170) {
      this.blow(up);
      return;
    }
    // Any other tap: the hole says "boop", and nobody is home.
    const hole = this.holes.find((h) => Math.abs(at.x - h.x) < 190 && Math.abs(at.y - h.y) < 150);
    if (hole) {
      stretch(scene, hole.front, 0.1);
      app.audio.playSfx('boing', { pitch: 1.3, volume: 0.5 });
      puff(scene, hole.x, hole.y - 20, 0xffffff, 5);
    } else lane.hero.jump();
  }

  private blow(up: NonNullable<PeekStep['up']>): void {
    const { scene, cfg, lane } = this;
    const { mole } = up;
    this.flying = true;
    up.timer?.remove();
    this.ctx.hand.hide();
    lane.hero.pose('blow');
    app.audio.playSfx('bubble');
    app.haptics.play('medium');
    const k = this.ctx.recipe.lane!.mole.scale;
    scene.tweens.killTweensOf(mole.container);
    mole.container.setScale(k);
    const c = lane.hero.container;
    const ball = addArt(scene, c.x + 90, c.y - 190 * c.scaleY, cfg.bubble).setDepth(120);
    const s = ball.scaleX;
    ball.setScale(s * 0.08);
    // (A few small ones drift along.)
    for (let i = 0; i < 4; i++) {
      const b = addArt(scene, ball.x, ball.y, cfg.bubble).setDepth(119).setScale(s * (0.06 + 0.03 * i));
      scene.tweens.add({ targets: b, x: up.hole.x - 180 + i * 90, y: 300 + 70 * (i % 3), duration: 1100 + i * 220, delay: i * 60, ease: 'Sine.easeOut', onComplete: () => b.destroy() });
    }
    scene.tweens.add({
      targets: ball,
      x: up.hole.x,
      y: up.hole.y - 130,
      scaleX: s * k,
      scaleY: s * k,
      duration: 480,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        ball.destroy();
        this.catch(mole);
      },
    });
  }

  private catch(mole: Mole): void {
    const { scene, cfg, lane } = this;
    const n = this.caught++;
    this.missed = 0;
    this.up = undefined;
    mole.waving = false;
    mole.bubble(cfg.bubble);
    mole.laugh(2600);
    app.audio.playSfx('pop', { pitch: 1.2 });
    app.audio.playSfx('giggle', { pitch: 1.2 });
    app.haptics.play('success');
    const c = mole.container;
    sparkleBurst(scene, c.x, c.y - 140, 18);
    c.setDepth(92 + n);
    app.voice.say(`hero.count.${n + 1}`);
    scene.time.delayedCall(750, () => n + 1 < lane.moles.length && app.voice.say(cfg.voice.catch, { interrupt: false }));
    // Up it goes, and there it bobs.
    scene.tweens.add({
      targets: c,
      x: FLOAT.xs[n],
      y: FLOAT.y,
      duration: 1500,
      ease: 'Sine.easeInOut',
      onComplete: () => scene.tweens.add({ targets: c, y: FLOAT.y + 26, duration: 1500 + n * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }),
    });
    scene.time.delayedCall(700, () => {
      lane.hero.pose('cheer');
      lane.hero.happy(true);
    });
    scene.time.delayedCall(1700, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      this.flying = false;
      if (this.caught < lane.moles.length) this.pop();
      else this.done();
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    lane.hero.pose('cheer');
    lane.hero.happy(true);
    app.audio.playSfx('cheer');
    confettiBurst(scene, 800, 520);
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(2100, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      this.finish();
    });
  }
}
