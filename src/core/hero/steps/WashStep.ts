import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { breathe, squash, wobble } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { sized } from '../sized';
import type { Point, WashStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/** The sponge cleans this far around the finger, and a splat takes so much rubbing (stage px). */
const RUB = { radius: 118, need: 330, tap: 150 };
/** So much mud may be left: the last bits fall off by themselves. */
const LEFT = 0.16;
/** The windows come from this high up when Zip moves up a floor. */
const FLOOR = 1500;

interface Splat {
  img: Phaser.GameObjects.Image;
  /** How much of it is left (1 = all). */
  left: number;
}
interface Pane {
  x: number;
  y: number;
  all: Phaser.GameObjects.Image[];
  guest: Phaser.GameObjects.Image;
  mud: Splat[];
  count: number;
  voice: string;
  clean: boolean;
}

/**
 * WASH THE WINDOWS: rub the mud away with the finger (a tap cleans a spot too), and somebody waves from inside. Nothing
 * to get wrong. `bath` = the last window: a mole in his bathtub, who splashes Zip.
 */
export class WashStep extends HeroStep<WashStepConfig> {
  private panes: Pane[] = [];
  private sponge!: Phaser.GameObjects.Image;
  private at?: Point;
  private ready = false;
  private soundAt = 0;
  private sudsAt = 0;
  private rubbed = 0;
  private extras: Phaser.GameObjects.Image[] = [];

  start(): void {
    const { scene, cfg, wall } = this;
    const w = this.ctx.recipe.wall!;
    wall.hangAt(cfg.heroX);
    wall.rest();
    this.panes = cfg.windows.map((q) => this.makePane(q));
    this.sponge = addArt(scene, cfg.heroX + 150, 760, w.sponge).setDepth(130);
    breathe(scene, this.sponge, 0.06, 700);

    // Up we go: the windows slide down into view.
    const all = this.panes.flatMap((p) => p.all);
    all.forEach((o) => (o.y -= FLOOR));
    app.audio.playSfx('lift');
    scene.tweens.add({ targets: all, y: `+=${FLOOR}`, duration: 1150, ease: 'Cubic.easeOut', onComplete: () => (this.ready = true) });
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onCleanup(() => {
      for (const o of [this.sponge, ...this.extras, ...this.panes.flatMap((p) => p.all)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this.at && this.rub(this.stagePoint(p)));
    const up = () => (this.at = undefined);
    this.onInput('pointerup', up);
    this.onInput('pointerupoutside', up);
    this.ctx.setHint((count) => {
      const p = this.panes.find((q) => !q.clean);
      if (!p || this.isEnding || !this.ready) return;
      app.voice.say(cfg.voice.hint);
      const s = p.mud[0].img;
      // (After a while Zip does a bit himself.)
      if (count > 2) this.helpOut(p);
      else this.ctx.hand.showDrag({ x: p.x - 130, y: s.y }, { x: p.x + 130, y: s.y }, undefined, 1);
    });
  }

  /** The room, who is in it, mud all over, and the frame in front. */
  private makePane(q: WashStepConfig['windows'][number]): Pane {
    const { scene } = this;
    const w = this.ctx.recipe.wall!;
    const k = q.scale;
    const room = sized(addArt(scene, q.x, q.y, w.window.room).setDepth(30), k);
    const guest = sized(addArt(scene, q.x, q.y + q.guest.y * k, q.guest.key).setOrigin(0.5, 1).setDepth(32), q.guest.scale * k);
    const tub = this.cfg.bath && sized(addArt(scene, q.x, q.y + (w.window.h / 2 - 6) * k, this.cfg.bath.tub).setOrigin(0.5, 1).setDepth(33), 0.86 * k);
    const mud: Splat[] = [];
    const [cols, rows] = [4, 5];
    const [wide, high] = [w.window.w * k, w.window.h * k];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = q.x + ((c + 0.5) / cols - 0.5) * wide + Phaser.Math.Between(-10, 10);
      const y = q.y + ((r + 0.5) / rows - 0.5) * high * 0.88 + Phaser.Math.Between(-8, 8);
      const img = sized(addArt(scene, x, y, w.mud[(r + c) % w.mud.length]).setDepth(40).setAngle(Phaser.Math.Between(-25, 25)), k * Phaser.Math.FloatBetween(0.98, 1.12));
      mud.push({ img, left: 1 });
    }
    const frame = sized(addArt(scene, q.x, q.y + w.window.up * k, w.window.frame).setDepth(50), k);
    return { x: q.x, y: q.y, all: [room, guest, ...(tub ? [tub] : []), ...mud.map((m) => m.img), frame], guest, mud, count: mud.length, voice: q.voice, clean: false };
  }

  // --- rubbing ----------------------------------------------------------------------------------------------------------

  private press(p: Point): void {
    this.ctx.hand.hide();
    const { hero } = this.wall;
    if (Phaser.Math.Distance.Between(p.x, p.y, hero.container.x, hero.container.y) < 120) {
      app.audio.playSfx('giggle', { pitch: 1.1, volume: 0.6 });
      hero.loop();
    }
    // (Someone who is seen already waves again.)
    const seen = this.panes.find((q) => q.clean && Math.abs(p.x - q.x) < 230 && Math.abs(p.y - q.y) < 260);
    if (seen) {
      this.wave(seen);
      app.audio.playSfx('pop');
    }
    this.scene.tweens.killTweensOf(this.sponge);
    this.sponge.setScale(baseScale(this.sponge).x, baseScale(this.sponge).y);
    this.at = p;
    this.scrub(p, RUB.tap);
  }
  private rub(p: Point): void {
    const far = Phaser.Math.Distance.BetweenPoints(this.at!, p);
    if (far < 4) return;
    // (A quick finger skips a lot: the bits in between are cleaned too.)
    const from = this.at!;
    const steps = Math.max(1, Math.ceil(far / 70));
    for (let i = 1; i <= steps; i++) this.scrub({ x: from.x + ((p.x - from.x) * i) / steps, y: from.y + ((p.y - from.y) * i) / steps }, far / steps);
    this.at = p;
  }
  private scrub(p: Point, much: number): void {
    const { scene, wall } = this;
    this.sponge.setPosition(p.x, p.y).setAngle(8 * Math.sin(scene.time.now / 60));
    wall.watch(p);
    if (!this.ready) return;
    let hit = false;
    for (const pane of this.panes) {
      if (pane.clean) continue;
      for (const m of [...pane.mud]) {
        const d = Phaser.Math.Distance.BetweenPoints(m.img, p);
        if (d > RUB.radius) continue;
        hit = true;
        m.left -= (much / RUB.need) * (d < RUB.radius * 0.6 ? 1.35 : 0.8);
        if (m.left > 0) {
          const s = baseScale(m.img);
          const k = 0.55 + 0.45 * m.left;
          m.img.setScale(s.x * k, s.y * k).setAlpha(Math.min(1, 0.35 + m.left));
        } else {
          pane.mud.splice(pane.mud.indexOf(m), 1);
          m.img.setVisible(false);
        }
      }
      if (pane.mud.length <= pane.count * LEFT) this.shine(pane);
    }
    if (!hit) return;
    const now = scene.time.now;
    if (now - this.soundAt > 190) {
      this.soundAt = now;
      app.audio.playSfx('brush', { pitch: Phaser.Math.FloatBetween(1.2, 1.6), volume: 0.6 });
      if (++this.rubbed % 26 === 13) app.voice.say(this.cfg.voice.rub, { interrupt: false });
    }
    if (now - this.sudsAt > 90) {
      this.sudsAt = now;
      this.foam(p);
    }
  }
  /** A bit of foam that floats up and pops. */
  private foam(p: Point): void {
    const { scene } = this;
    const img = sized(addArt(scene, p.x + Phaser.Math.Between(-80, 80), p.y + Phaser.Math.Between(-50, 50), this.ctx.recipe.wall!.suds).setDepth(60), Phaser.Math.FloatBetween(0.5, 0.95));
    this.extras.push(img);
    scene.tweens.add({ targets: img, y: img.y + 70, scaleX: 0, scaleY: 0, duration: 900, ease: 'Sine.easeIn', onComplete: () => {
      this.extras.splice(this.extras.indexOf(img), 1);
      img.destroy();
    } });
  }
  private helpOut(pane: Pane): void {
    const { scene } = this;
    this.wall.hero.happy(true);
    pane.mud.slice(0, 5).forEach((m, i) => scene.time.delayedCall(i * 160, () => {
      if (!pane.clean && m.img.active) this.scrub({ x: m.img.x, y: m.img.y }, RUB.need);
    }));
  }

  // --- clean! -------------------------------------------------------------------------------------------------------------

  private shine(pane: Pane): void {
    const { scene, cfg, wall } = this;
    pane.clean = true;
    for (const m of pane.mud.splice(0)) scene.tweens.add({ targets: m.img, y: m.img.y + 160, scaleX: 0, scaleY: 0, duration: 320, onComplete: () => m.img.setVisible(false) });
    sparkleBurst(scene, pane.x, pane.y, 26);
    app.audio.playSfx('ding', { pitch: 1.2 });
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    app.voice.say(pane.voice);
    wall.hero.happy(true);
    if (cfg.bath) return this.bath(pane);
    this.wave(pane);
    if (this.panes.every((q) => q.clean)) scene.time.delayedCall(1900, () => this.done());
  }
  /** Hello! */
  private wave(pane: Pane): void {
    const { scene } = this;
    const { guest } = pane;
    if (this.isEnding) return;
    scene.tweens.killTweensOf(guest);
    const s = baseScale(guest);
    guest.setScale(s.x, s.y).setAngle(0);
    squash(scene, guest);
    scene.time.delayedCall(380, () => guest.active && wobble(scene, guest, 7));
  }
  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, wall } = this;
    app.voice.say(cfg.voice.done, { interrupt: false });
    app.audio.playSfx('cheer', { volume: 0.7 });
    confettiBurst(scene, cfg.heroX, 420, 50);
    wall.hero.loop();
    scene.time.delayedCall(2300, () => {
      wall.hero.happy(false);
      wall.rest();
      const all = this.panes.flatMap((p) => p.all);
      scene.tweens.killTweensOf(all);
      app.audio.playSfx('whoosh', { pitch: 0.8 });
      // (Not the sponge: a touch stops its movement, and would stop the windows with it.)
      scene.tweens.add({ targets: all, y: `+=${FLOOR}`, duration: 700, ease: 'Cubic.easeIn', onComplete: () => this.finish() });
    });
  }

  /** Eek! The mole laughs, bubbles fly, and splash: Zip is all wet. */
  private bath(pane: Pane): void {
    const { scene, wall } = this;
    const b = this.cfg.bath!;
    if (!this.beginEnding()) return;
    const { guest } = pane;
    const laugh = sized(addArt(scene, guest.x, guest.y, b.laugh).setOrigin(0.5, 1).setDepth(32), 1);
    laugh.setScale(guest.scaleX, guest.scaleY).setVisible(false);
    this.extras.push(laugh);
    scene.tweens.add({ targets: guest, y: guest.y - 34, duration: 170, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
    app.audio.playSfx('boing');
    scene.time.delayedCall(1300, () => {
      guest.setVisible(false);
      laugh.setVisible(true);
      app.audio.playSfx('giggle');
      scene.tweens.add({ targets: laugh, angle: { from: -6, to: 6 }, duration: 160, yoyo: true, repeat: 16 });
      for (let i = 0; i < 9; i++) {
        const o = sized(addArt(scene, pane.x + Phaser.Math.Between(-190, 190), pane.y + 90, b.bubble).setDepth(70 + i), Phaser.Math.FloatBetween(0.16, 0.34));
        this.extras.push(o);
        scene.tweens.add({ targets: o, y: -120, x: o.x + Phaser.Math.Between(-260, 260), duration: Phaser.Math.Between(2600, 4200), delay: i * 170, ease: 'Sine.easeIn' });
        scene.time.delayedCall(i * 170, () => app.audio.playSfx('bubble', { pitch: 0.9 + i * 0.05, volume: 0.6 }));
      }
    });
    scene.time.delayedCall(2300, () => {
      app.audio.playSfx('splash');
      const c = wall.hero.container;
      for (let i = 0; i < 16; i++) {
        const o = sized(addArt(scene, pane.x - 120, pane.y + 40, b.drop).setDepth(125), Phaser.Math.FloatBetween(0.8, 1.4));
        this.extras.push(o);
        const [x, y] = [c.x + Phaser.Math.Between(-110, 110), c.y + Phaser.Math.Between(-150, 90)];
        scene.tweens.add({ targets: o, x, duration: 420, delay: i * 26 });
        scene.tweens.add({ targets: o, y, duration: 420, delay: i * 26, ease: 'Back.easeIn', onComplete: () => scene.tweens.add({ targets: o, y: 1350, duration: 700, ease: 'Quad.easeIn' }) });
      }
      scene.time.delayedCall(480, () => {
        wall.hero.loop();
        app.haptics.play('medium');
      });
    });
    scene.time.delayedCall(3100, () => {
      app.voice.say(this.cfg.voice.done, { interrupt: false });
      app.audio.playSfx('cheer', { volume: 0.7 });
      confettiBurst(scene, pane.x, 420);
    });
    scene.time.delayedCall(6300, () => {
      wall.hero.happy(false);
      this.finish();
    });
  }
}
