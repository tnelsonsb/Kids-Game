import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { SkyFlyStepConfig } from '../types';
import { SkyStep } from './SkyStep';

/** Stars come in rows of so many, this far apart; then a pause; and this near is near enough. */
const ROW = 4;
const APART = 165;
const PAUSE = 780;
const NEAR = 165;

interface Drifter {
  img: Phaser.GameObjects.Image;
  y: number;
  star: boolean;
  row: number;
  gone?: boolean;
}

/**
 * FLYING: Kite goes wherever the finger goes. Stars come in little rows, up a wave and down again; a whole row
 * caught = she goes once all the way around. Clouds with faces drift by: right through is the most fun (they giggle and
 * puff up again). A row that's missed is no matter: the next one comes right where she is.
 */
export class FlyStep extends SkyStep<SkyFlyStepConfig> {
  private things: Drifter[] = [];
  private along = 0;
  private nextRow = 200;
  private nextCloud = 500;
  private rows = 0;
  private clouds = 0;
  private caught = 0;
  /** How many of each row are caught. */
  private inRow: number[] = [];

  start(): void {
    const { cfg, sky } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    sky.target = 520;
    this.steering();
    this.everyFrame((dt) => this.fly(dt));
    this.onCleanup(() => this.things.forEach((t) => t.img.destroy()));
    this.ctx.setHint((count) => {
      if (this.isEnding || this.held) return;
      const { x, y } = sky.at;
      const { top, bottom } = sky.room;
      this.ctx.hand.showDrag({ x: x + 40, y }, { x: x + 40, y: y > (top + bottom) / 2 ? top + 40 : bottom - 40 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private fly(dt: number): void {
    const { sky } = this;
    const dx = sky.speed * dt;
    this.along += dx;
    if (!this.isEnding) {
      if (this.along > this.nextRow) this.row();
      if (this.along > this.nextCloud) this.cloud();
    }
    const c = sky.hero.container;
    for (const t of this.things) {
      if (t.gone) continue;
      const { img } = t;
      img.x -= dx * (t.star ? 1 : 0.8);
      img.y = t.y + 10 * Math.sin(this.along / 110 + t.row + (t.star ? img.x / 200 : 0));
      if (t.star) img.angle = 9 * Math.sin(this.along / 90 + t.y);
      const near = Phaser.Math.Distance.Between(img.x, img.y, c.x, c.y - 70);
      if (t.star && near < NEAR) this.take(t);
      else if (!t.star && near < 200) this.hello(t);
      if (img.x < VIEW_EDGE.left - 260) {
        t.gone = true;
        img.destroy();
      }
    }
    this.things = this.things.filter((t) => t.img.active);
  }

  private row(): void {
    const { cfg, scene, sky } = this;
    const { top, bottom } = sky.room;
    const n = this.rows++;
    const missed = n > 0 && !this.inRow[n - 1];
    const idle = scene.time.now - this.touched;
    const help = missed && idle < 7000;
    // Nobody steers? Then the stars come where she isn't, just where the pointing hand shows.
    const away = n > 0 && idle >= 7000;
    // High, low, the middle... each a different wave.
    const mid = help ? sky.at.y - 70 : away ? (sky.at.y > (top + bottom) / 2 ? top - 40 : bottom - 30) : Phaser.Math.Linear(top, bottom, [0.45, 0.95, 0.1, 0.8, 0.25][n % 5]) - 60;
    const wave = help || away ? 0 : [90, -90, 70, -110][n % 4];
    for (let i = 0; i < ROW; i++) {
      const y = mid + wave * Math.sin((i / (ROW - 1)) * Math.PI);
      this.things.push({ img: addArt(scene, VIEW_EDGE.right + 100 + i * APART, y, cfg.star).setDepth(140), y, star: true, row: n });
    }
    this.inRow[n] = 0;
    this.nextRow = this.along + ROW * APART + PAUSE;
  }

  private cloud(): void {
    const { cfg, scene, sky } = this;
    const n = this.clouds++;
    this.nextCloud = this.along + 1350;
    const y = Phaser.Math.Linear(sky.room.top - 40, sky.room.bottom - 60, [0.7, 0.1, 0.45, 0.95][n % 4]);
    this.things.push({ img: addArt(scene, VIEW_EDGE.right + 260, y, cfg.clouds[n % cfg.clouds.length]).setDepth(n % 2 ? 130 : 60), y, star: false, row: n });
  }

  private take(t: Drifter): void {
    const { scene, cfg, sky } = this;
    const { img } = t;
    const c = sky.hero.container;
    t.gone = true;
    this.caught++;
    this.ctx.hand.hide();
    app.audio.playSfx('note', { pitch: 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][(this.caught - 1) % 8] / 12) });
    app.haptics.play('success');
    const from = { x: img.x, y: img.y };
    const s = baseScale(img);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 260,
      ease: 'Sine.easeIn',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        img.setPosition(Phaser.Math.Linear(from.x, c.x, k), Phaser.Math.Linear(from.y, c.y - 80, k)).setScale(s.x * (1 + 0.35 * Math.sin(k * Math.PI)) * (1 - k * 0.6)).setAngle(k * 200);
      },
      onComplete: () => {
        sparkleBurst(scene, c.x, c.y - 80, 14);
        img.destroy();
      },
    });
    if (this.caught >= cfg.stars) return this.done();
    this.speak(cfg.voice.star, 4200);
    if (++this.inRow[t.row] === ROW) {
      sky.hero.loop();
      app.audio.playSfx('whoosh', { pitch: 1.15 });
    }
  }

  /** Right through a cloud: puffs, a giggle, and it is round again. */
  private hello(t: Drifter): void {
    const { scene } = this;
    const { img } = t;
    if (img.getData('met')) return;
    img.setData('met', true);
    app.audio.playSfx('giggle', { pitch: 0.75, volume: 0.6 });
    for (const dx of [-110, 0, 110]) puff(scene, img.x + dx, img.y, 0xffffff, 6);
    const s = baseScale(img);
    scene.tweens.add({ targets: img, scaleX: s.x * 1.2, scaleY: s.y * 0.78, duration: 130, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
    this.speak(this.cfg.voice.cloud, 5500);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, sky } = this;
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    sky.hero.happy(true);
    sky.hero.loop();
    confettiBurst(scene, sky.at.x + 80, sky.at.y);
    for (const t of this.things) if (t.star && !t.gone) scene.tweens.add({ targets: t.img, scale: 0, duration: 400 });
    scene.time.delayedCall(2300, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
