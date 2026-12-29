import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { squash } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { Blower, BUBBLE_PX } from '../Blower';
import { sized } from '../sized';
import type { BlowStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/** From the smallest to the biggest bubble (stage px). */
const SIZE = { from: 130, to: 360 };
/** Where the bubbles float, and where the toys land. */
const FLOAT = [{ x: 560, y: 430 }, { x: 1340, y: 400 }, { x: 940, y: 350 }, { x: 740, y: 650 }, { x: 1180, y: 680 }];
const GROUND = 1090;

interface Bubble {
  all: Phaser.GameObjects.Container;
  toy: Phaser.GameObjects.Image;
  wide: number;
  sfx: string;
  popped: boolean;
}

/**
 * BLOW BUBBLES: hold the button, and the bubble grows; let go, and off it floats, with a toy inside. A short touch makes a
 * tiny one, a long one makes it huge. Tap the bubbles: pop, and the toy falls out.
 */
export class BlowStep extends HeroStep<BlowStepConfig> {
  private blower!: Blower;
  private bubbles: Bubble[] = [];
  private held = 0;
  private made = 0;

  start(): void {
    const { scene, cfg, lane } = this;
    lane.hero.pose('stand');
    lane.hero.wear('wand', true);
    this.blower = new Blower(scene, lane, cfg.bubble, cfg.button);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.stagePoint(p);
      this.ctx.hand.hide();
      const b = this.bubbles.find((q) => !q.popped && Phaser.Math.Distance.Between(at.x, at.y, q.all.x, q.all.y) < Math.max(105, q.wide / 2 + 25));
      if (b) return this.pop(b);
      if (this.made < cfg.toys.length && this.blower.hits(at)) this.blower.press();
      else lane.hero.jump();
    });
    for (const e of ['pointerup', 'pointerupoutside']) this.onInput(e, () => this.blower.release());
    const tick = (_t: number, ms: number) => this.tick(Math.min(ms, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      this.blower.destroy();
      for (const b of this.bubbles) {
        scene.tweens.killTweensOf([b.all, b.toy]);
        b.all.destroy();
        b.toy.destroy();
      }
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || this.held) return;
      if (this.made < cfg.toys.length) {
        app.voice.say(cfg.voice.hint);
        this.ctx.hand.showTap(cfg.button.x, cfg.button.y);
        return;
      }
      const b = this.bubbles.find((q) => !q.popped);
      if (!b) return;
      app.voice.say(cfg.voice.tap);
      if (count > 3) this.pop(b);
      else this.ctx.hand.showTap(b.all.x, b.all.y);
    });
  }

  private tick(ms: number): void {
    const { cfg, lane } = this;
    if (this.made >= cfg.toys.length) return;
    if (this.blower.tick(ms)) {
      if (!this.held) lane.hero.pose('blow');
      this.held += ms;
      this.blower.grow(SIZE.from + (SIZE.to - SIZE.from) * Math.min(1, this.held / cfg.fullMs));
      // (A finger that never lets go: it comes loose by itself.)
      if (this.held > cfg.fullMs + 900) {
        this.blower.release();
        this.loose();
      }
    } else if (this.held) this.loose();
  }

  /** Off it floats, and look: something is inside. */
  private loose(): void {
    const { scene, cfg, lane } = this;
    const size = Math.min(1, this.held / cfg.fullMs);
    this.held = 0;
    const img = this.blower.take();
    if (!img) return;
    const wide = SIZE.from + (SIZE.to - SIZE.from) * size;
    const t = cfg.toys[this.made];
    const to = FLOAT[this.made % FLOAT.length];
    const toy = sized(addArt(scene, 0, 0, t.key), (t.scale * wide) / BUBBLE_PX);
    const all = scene.add.container(img.x, img.y, [toy, img.setPosition(0, 0)]).setDepth(130 + this.made);
    setBaseScale(all, 1);
    const [sx, sy] = [toy.scaleX, toy.scaleY];
    toy.setScale(0);
    scene.tweens.add({ targets: toy, scaleX: sx, scaleY: sy, duration: 420, delay: 250, ease: 'Back.easeOut' });
    const b: Bubble = { all, toy, wide, sfx: t.sfx, popped: false };
    this.bubbles.push(b);
    this.made++;
    app.audio.playSfx('pop', { pitch: 1.5 - size * 0.7 });
    app.voice.say(size < 0.3 ? cfg.voice.small : size < 0.8 ? cfg.voice.middle : cfg.voice.big);
    scene.tweens.add({ targets: all, x: to.x, y: to.y, duration: 1500, ease: 'Sine.easeInOut', onComplete: () => !b.popped && scene.tweens.add({ targets: all, y: to.y + 30, angle: 5, duration: 1500 + 130 * this.made, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) });
    lane.hero.pose(size > 0.8 ? 'cheer' : 'stand');
    lane.hero.happy(size > 0.8);
    scene.time.delayedCall(900, () => {
      if (this.isEnding || this.held) return;
      lane.hero.pose('stand');
      lane.hero.happy(false);
    });
    if (this.made < cfg.toys.length) return;
    this.blower.hide();
    if (this.bubbles.some((q) => !q.popped)) app.voice.say(cfg.voice.pop, { interrupt: false });
  }

  private pop(b: Bubble): void {
    const { scene, cfg, lane } = this;
    b.popped = true;
    const { all, toy } = b;
    scene.tweens.killTweensOf([all, toy]);
    app.audio.playSfx('pop', { pitch: 1.6 - b.wide / 400 });
    app.audio.playSfx('bubble', { pitch: 1.4 });
    app.haptics.play('light');
    sparkleBurst(scene, all.x, all.y, 16);
    // The toy falls out, and bounces.
    const t = cfg.toys[this.bubbles.indexOf(b)];
    const [x, y] = [all.x, all.y];
    all.remove(toy);
    scene.add.existing(toy);
    all.setVisible(false);
    toy.setPosition(x, y).setAngle(0).setDepth(100);
    const own = sized(addArt(scene, 0, -999, t.key), t.scale * 0.8);
    toy.setScale(own.scaleX, own.scaleY);
    own.destroy();
    setBaseScale(toy, toy.scaleX, toy.scaleY);
    scene.tweens.add({ targets: toy, y: GROUND - toy.displayHeight / 2, duration: 800, ease: 'Bounce.easeOut', onComplete: () => squash(scene, toy) });
    scene.time.delayedCall(330, () => app.audio.playSfx(t.sfx, { volume: 0.8 }));
    app.voice.say(cfg.voice.free, { interrupt: false });
    lane.hero.jump();
    if (this.made < cfg.toys.length || this.bubbles.some((q) => !q.popped) || !this.beginEnding()) return;
    scene.time.delayedCall(900, () => {
      lane.hero.pose('cheer');
      lane.hero.happy(true);
      app.audio.playSfx('cheer', { volume: 0.7 });
      app.voice.say(cfg.voice.done, { interrupt: false });
      confettiBurst(scene, 900, 480, 45);
    });
    scene.time.delayedCall(3300, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      this.finish();
    });
  }
}
