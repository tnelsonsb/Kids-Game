import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { confettiBurst, puff } from '../../fx/particles';
import { sized } from '../sized';
import type { MudStepConfig, Point } from '../types';
import { StrongStep } from './StrongStep';

const MUD = [0x8f6040, 0x74492e, 0xa5744f];
/** Where the friends jump to, from the middle of the mud. */
const FRIENDS = [{ x: -350, y: -16 }, { x: 500, y: -16 }, { x: -510, y: -10 }];
const MOLES = [{ x: -185, y: 34 }, { x: 190, y: 30 }, { x: 350, y: 12 }];
/** The mud gets so much wider: there has to be room for everybody. */
const WIDE = 2.2;

/** IN THE MUD: everybody jumps in, the winners too. Every tap: splat! */
export class MudStep extends StrongStep<MudStepConfig> {
  private splats: Array<{ img: Phaser.GameObjects.Image; on: Phaser.GameObjects.Image | Phaser.GameObjects.Container; dx: number; dy: number }> = [];
  private n = 0;
  private busy = true;

  start(): void {
    const { scene, cfg, ground } = this;
    const rope = ground.rope!;
    const { middle, y } = rope.spec;
    if (!rope.loose) rope.drop();
    rope.front.setVisible(true);
    for (const m of [rope.mud, rope.front]) scene.tweens.add({ targets: m, scaleX: m.scaleX * WIDE, duration: 900, ease: 'Sine.easeInOut' });
    app.voice.say(cfg.voice.intro, { interrupt: false });
    rope.friends.forEach((f, i) => this.leap(f, { x: middle + FRIENDS[i].x, y: y + FRIENDS[i].y }, 500 + i * 250));
    rope.moles.forEach((m, i) => scene.tweens.add({ targets: m.container, x: middle + MOLES[i].x, y: y + MOLES[i].y, duration: 600, ease: 'Sine.easeInOut' }));
    rope.moles.forEach((m, i) => m.container.setDepth(104 + i));
    ground.hero.lean(0);
    ground.hero.pose('lift');
    ground.hero.jump();
    scene.tweens.add({ targets: ground.at, roofY: y - 190, duration: 420, yoyo: true, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: ground.at, x: middle, duration: 840, onComplete: () => {
      ground.hero.land();
      ground.hero.pose('cheer');
      ground.hero.happy(true);
      this.splash({ x: middle, y: y - 40 });
    } });
    scene.time.delayedCall(1700, () => (this.busy = false));
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      if (!this.isEnding) this.splat(this.stagePoint(p));
    });
    this.everyFrame(() => this.splats.forEach((s) => s.on.active && s.img.setPosition(s.on.x + s.dx, s.on.y + s.dy)));
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      app.voice.say(cfg.voice.hint);
      if (count > 2) this.splat({ x: middle, y });
      else this.ctx.hand.showTap(middle, y);
    });
    this.onCleanup(() => this.splats.forEach((s) => s.img.destroy()));
  }

  private leap(o: Phaser.GameObjects.Image, to: Point, delay: number): void {
    const from = { x: o.x, y: o.y };
    this.scene.tweens.addCounter({ from: 0, to: 1, duration: 700, delay, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (o.active) o.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - 260 * Math.sin(Math.PI * k)).setAngle(360 * k);
    }, onComplete: () => {
      if (!o.active) return;
      o.setAngle(0).setDepth(96);
      this.splash(to);
    } });
  }
  private splash(at: Point): void {
    app.audio.playSfx('splash', { pitch: 0.75 + Math.random() * 0.3 });
    app.audio.playSfx('squish', { volume: 0.6 });
    app.haptics.play('medium');
    MUD.forEach((c, i) => puff(this.scene, at.x + (i - 1) * 60, at.y, c, 9));
  }

  private splat(p: Point): void {
    const { scene, cfg, ground } = this;
    const rope = ground.rope!;
    this.splash(p);
    this.n++;
    // It lands on somebody: whoever is nearest to the finger.
    const all = [ground.hero.container, ...rope.friends, ...rope.moles.map((m) => m.container)];
    const on = all.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    const mole = rope.moles.find((m) => m.container === on);
    const tall = on === ground.hero.container ? 40 : mole ? 130 : 150;
    if (this.splats.length < 14) {
      const img = sized(addArt(scene, 0, 0, cfg.splat).setDepth(on.depth + 0.5), 0.45 + Math.random() * 0.3).setAngle(Math.random() * 360);
      this.splats.push({ img, on, dx: Phaser.Math.Between(-45, 45), dy: -tall + Phaser.Math.Between(-50, 50) });
      img.setPosition(on.x, on.y - tall);
      popIn(scene, img, 0, 250);
    }
    if (mole) mole.jump();
    else if (on === ground.hero.container) ground.hero.jump();
    else squash(scene, on as Phaser.GameObjects.Image, 0.15);
    rope.moles.forEach((m) => m.laugh(1200));
    if (this.n % 2) app.audio.playSfx('giggle', { pitch: 0.9 + Math.random() * 0.3, volume: 0.6 });
    if (this.n < cfg.splats || this.busy) {
      if (this.n % 3 === 1) app.voice.say(cfg.voice.splat);
      return;
    }
    if (!this.beginEnding()) return;
    scene.time.delayedCall(600, () => {
      app.voice.say(cfg.voice.done);
      app.audio.playSfx('cheer');
      confettiBurst(scene, rope.spec.middle, 460, 60);
      ground.hero.jump();
      rope.moles.forEach((m) => {
        m.jump();
        m.waving = true;
        m.laugh(3000);
      });
    });
    scene.time.delayedCall(3800, () => {
      ground.hero.happy(false);
      this.finish();
    });
  }
}
