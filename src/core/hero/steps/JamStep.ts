import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, popIn } from '../../fx/juice';
import { confettiRain, puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import { sized } from '../sized';
import type { JamStepConfig, Point } from '../types';
import { StrongStep } from './StrongStep';

const TRIES = 3;

/**
 * THE JAM JAR: Tug lifts buses, but this lid won't budge. Tap: he pulls and shakes. After three tries a tiny duck waddles in;
 * tap it, and pop! Off goes the lid. Then there's toast with jam for everybody, and the whole squad cheers.
 */
export class JamStep extends StrongStep<JamStepConfig> {
  private jar!: Phaser.GameObjects.Container;
  private lid!: Phaser.GameObjects.Image;
  private duck?: Phaser.GameObjects.Image;
  private tries = 0;
  private phase: 'jar' | 'wait' | 'duck' | 'done' = 'wait';
  private top = 0;

  start(): void {
    const { scene, cfg, ground } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    ground.hero.happy(false);
    ground.stand({ x: cfg.hero.x - 700, y: cfg.hero.y });
    ground.walk(cfg.hero.x, 1300);
    const stump = addArt(scene, cfg.stump.x, cfg.stump.y, cfg.stump.key).setOrigin(0.5, 1).setDepth(104);
    this.top = cfg.stump.y - stump.displayHeight + 42;
    const jar = addArt(scene, 0, 0, cfg.jar).setOrigin(0.5, 1);
    this.lid = addArt(scene, 0, -jar.displayHeight + 22, cfg.lid);
    this.jar = scene.add.container(cfg.stump.x, this.top, [jar, this.lid]).setDepth(106);
    popIn(scene, stump, 100);
    this.jar.setScale(0);
    scene.tweens.add({ targets: this.jar, scale: 1, duration: 420, delay: 500, ease: 'Back.easeOut', onComplete: () => (this.phase = 'jar') });
    this.onCleanup(() => [stump, this.jar, this.lid, this.duck].forEach((o) => o?.destroy()));

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.stagePoint(p);
      if (this.phase === 'jar' && Phaser.Math.Distance.Between(at.x, at.y, cfg.stump.x, this.top - 110) < 340) this.pull();
      else if (this.phase === 'duck' && Phaser.Math.Distance.Between(at.x, at.y, cfg.stump.x + 100, this.top - 40) < 480) this.help();
    });
    this.ctx.setHint((count) => {
      if (this.phase === 'jar') this.ctx.hand.showTap(cfg.stump.x + 20, this.top - 90);
      else if (this.phase === 'duck' && this.duck) this.ctx.hand.showTap(this.duck.x + 10, this.duck.y - 40);
      else return;
      if (count === 1 || count % 2 === 0) app.voice.say(this.phase === 'jar' ? cfg.voice.hint : cfg.voice.duck);
    });
  }

  /** Mmmf! He holds it over his head and shakes it. */
  private pull(): void {
    const { scene, cfg, ground } = this;
    const { hero } = ground;
    const last = ++this.tries === TRIES;
    this.phase = 'wait';
    this.ctx.hand.hide();
    app.haptics.play('medium');
    hero.pose('heave');
    hero.crouch(0.3 + 0.12 * this.tries);
    app.audio.playSfx('rise', { pitch: 0.8 + 0.15 * this.tries });
    scene.tweens.add({ targets: this.jar, y: this.top - 26 * this.tries, duration: 200, yoyo: true, hold: 420 });
    scene.tweens.add({ targets: this.jar, angle: { from: -4 - 3 * this.tries, to: 4 + 3 * this.tries }, duration: 70, yoyo: true, repeat: 5, onComplete: () => {
      this.jar.setAngle(0);
      app.audio.playSfx('boing', { pitch: 0.7 + 0.1 * this.tries });
      app.audio.playSfx('clunk');
      hero.pose('stand');
      hero.land();
      puff(scene, cfg.stump.x, this.top - 200, 0xffffff, 7);
      if (this.tries !== 2) app.voice.say(cfg.voice.stuck);
      if (last) scene.time.delayedCall(1700, () => this.tiny());
      else scene.time.delayedCall(250, () => (this.phase = 'jar'));
    } });
  }

  private tiny(): void {
    const { scene, cfg } = this;
    const y = cfg.stump.y + 12;
    const d = (this.duck = sized(addArt(scene, VIEW_EDGE.right + 80, y, cfg.duck.key).setOrigin(0.5, 1).setDepth(108), cfg.duck.scale));
    app.voice.say(cfg.voice.duck);
    app.audio.playSfx('quack', { pitch: 1.4 });
    // (From the edge of this screen, not of the widest one.)
    const x = Math.min(VIEW_EDGE.right + 80, scene.cameras.main.worldView.right + 80);
    scene.tweens.addCounter({ from: x, to: cfg.stump.x + 250, duration: 1500, onUpdate: (tw) => {
      const v = tw.getValue() ?? 0;
      if (d.active) d.setPosition(v, y - 14 * Math.abs(Math.sin(v / 26))).setAngle(8 * Math.sin(v / 26));
    }, onComplete: () => {
      d.setAngle(0).setY(y);
      this.phase = 'duck';
      this.ctx.hand.showTap(d.x + 10, d.y - 40);
    } });
  }

  private help(): void {
    const { scene, cfg, ground, lid } = this;
    const d = this.duck!;
    if (!this.beginEnding()) return;
    this.phase = 'done';
    this.ctx.hand.hide();
    const lidAt: Point = { x: cfg.stump.x, y: this.top + lid.y };
    const from = { x: d.x, y: d.y };
    app.audio.playSfx('quack', { pitch: 1.5 });
    const hop = (a: Point, b: Point, high: number, then: () => void) => scene.tweens.addCounter({ from: 0, to: 1, duration: 520, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (d.active) d.setPosition(Phaser.Math.Linear(a.x, b.x, k), Phaser.Math.Linear(a.y, b.y, k) - 4 * k * (1 - k) * high);
    }, onComplete: then });
    hop(from, { x: lidAt.x, y: lidAt.y - 14 }, 150, () => {
      // Tap, tap... pop!
      app.audio.playSfx('tick');
      scene.time.delayedCall(260, () => app.audio.playSfx('tick', { pitch: 1.2 }));
      scene.tweens.add({ targets: d, scaleY: d.scaleY * 0.86, duration: 110, yoyo: true, repeat: 1 });
      scene.time.delayedCall(620, () => {
        this.jar.remove(lid);
        lid.setPosition(lidAt.x, lidAt.y).setDepth(130);
        app.audio.playSfx('pop');
        app.audio.playSfx('boing', { pitch: 1.4 });
        app.haptics.play('success');
        app.voice.say(cfg.voice.pop);
        sparkleBurst(scene, lidAt.x, lidAt.y, 26, [0xe0344f, 0xffffff, 0xffc93d]);
        scene.tweens.add({ targets: lid, y: -200, x: lidAt.x + 260, angle: 900, duration: 900, ease: 'Quad.easeOut' });
        hop({ x: d.x, y: d.y }, from, 260, () => bob(scene, d, 26, 330));
        ground.hero.land();
        ground.hero.happy(true);
        scene.time.delayedCall(1500, () => this.feast());
      });
    });
  }

  private feast(): void {
    const { scene, cfg, ground } = this;
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('cheer');
    confettiRain(scene, 2600);
    ground.hero.pose('cheer');
    const guests: Point[] = [{ x: cfg.hero.x + 150, y: cfg.hero.y - 90 }, { x: this.duck!.x + 5, y: cfg.stump.y - 10 }];
    cfg.friends.forEach((f, i) => {
      const o = sized(addArt(scene, f.x, f.y, f.key).setOrigin(0.5, 1).setDepth(60), f.scale);
      popIn(scene, o, i * 200, 480);
      scene.time.delayedCall(650 + i * 200, () => bob(scene, o, 16, 420 + i * 40));
      guests.push({ x: f.x, y: f.y - 45 });
    });
    guests.forEach((g, i) => {
      const t = addArt(scene, cfg.stump.x, this.top - 170, cfg.toast).setDepth(140 + i);
      const s = baseScale(t);
      const k = i === 1 ? 0.5 : 0.8;
      t.setScale(0);
      scene.tweens.addCounter({ from: 0, to: 1, duration: 620, delay: 500 + i * 230, onStart: () => app.audio.playSfx('whoosh', { pitch: 1.2, volume: 0.5 }), onUpdate: (tw) => {
        const q = tw.getValue() ?? 1;
        if (t.active) t.setScale(s.x * k * Math.min(1, q * 2), s.y * k * Math.min(1, q * 2)).setPosition(Phaser.Math.Linear(cfg.stump.x, g.x, q), Phaser.Math.Linear(this.top - 170, g.y, q) - 4 * q * (1 - q) * 150).setAngle(360 * q);
      }, onComplete: () => {
        app.audio.playSfx('yum', { volume: 0.5, pitch: 0.9 + 0.08 * i });
        sparkleBurst(scene, g.x, g.y, 8);
      } });
    });
    scene.time.delayedCall(3700, () => this.finish());
  }
}
