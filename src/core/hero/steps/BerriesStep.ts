import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { breathe, popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import type { BabyBird } from '../NestTree';
import type { BerriesStepConfig, Point } from '../types';
import { SkyStep } from './SkyStep';

interface Berry {
  img: Phaser.GameObjects.Image;
  drag: DragHandle;
  home: Point;
  gone: boolean;
}

/** BEDTIME BERRIES: drag a berry to an open beak (or tap a berry or a bird). A full tummy, and the bird falls asleep. */
export class BerriesStep extends SkyStep<BerriesStepConfig> {
  private birds: BabyBird[] = [];
  private berries: Berry[] = [];
  private tray!: Phaser.GameObjects.Image;
  private ate = 0;

  start(): void {
    const { scene, cfg, sky } = this;
    const tree = sky.tree!;
    this.birds = [...tree.nests.map((n) => n.bird!), tree.big!];
    Object.assign(sky.room, { left: 260, right: 640, top: 420, bottom: 800 });
    sky.steer({ x: 430, y: 640 });
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.tray = addArt(scene, cfg.tray.x, cfg.tray.y, cfg.tray.key).setDepth(105);
    popIn(scene, this.tray, 200);
    this.birds.forEach((b, i) => scene.time.delayedCall(700 + i * 150, () => b.show('open')));
    for (let i = 0; i < 3; i++) this.grow(i, 500 + i * 160);
    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => {
      const p = this.stagePoint(e);
      this.ctx.hand.hide();
      if (this.isEnding || this.berries.some((b) => this.over(b, p))) return;
      const bird = this.at(p);
      if (bird?.look === 'sleep') {
        squash(scene, bird.img, 0.06);
        return void app.audio.playSfx('whistle', { pitch: 1.4, volume: 0.25 });
      }
      const berry = this.berries.find((b) => !b.gone);
      if (bird && berry) this.fly(berry, bird);
      else if (sky.hits(p)) this.poke();
      else sky.steer(p);
    });
    this.ctx.setHint((count) => {
      const berry = this.berries.find((b) => !b.gone && !b.drag.dragging);
      const bird = this.hungry[0];
      if (!berry || !bird || this.isEnding) return;
      app.voice.say(cfg.voice.hint);
      if (count > 3) this.fly(berry, bird);
      else this.ctx.hand.showDrag(berry.home, { x: bird.img.x, y: bird.img.y });
    });
    this.onCleanup(() => {
      for (const o of [this.tray, ...this.berries.map((b) => b.img)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private needs(b: BabyBird): number {
    return b === this.sky.tree!.big ? this.cfg.big : this.cfg.each;
  }
  private get hungry(): BabyBird[] {
    return this.birds.filter((b) => b.fed < this.needs(b));
  }
  private at(p: Point): BabyBird | undefined {
    const d = (b: BabyBird) => Phaser.Math.Distance.BetweenPoints(b.img, p) - b.img.displayWidth / 2;
    const near = [...this.birds].sort((a, b) => d(a) - d(b))[0];
    return d(near) < 60 ? near : undefined;
  }
  private over(b: Berry, p: Point): boolean {
    return !b.gone && Phaser.Math.Distance.BetweenPoints(b.img, p) < 80;
  }

  /** A berry on the tray. */
  private grow(i: number, delay = 0): void {
    const { scene, cfg } = this;
    const home = { x: cfg.tray.x + (i - 1) * 165, y: cfg.tray.y - 52 };
    const img = addArt(scene, home.x, home.y, cfg.berry).setDepth(110);
    popIn(scene, img, delay);
    const b: Berry = { img, home, gone: false, drag: undefined! };
    let held = false;
    b.drag = makeDraggable(scene, img, {
      grabRadius: 95,
      zones: () => this.hungry.map((q, n) => ({ id: String(n), x: q.img.x, y: q.img.y, radius: 90 + q.img.displayWidth / 2, snapPoint: () => ({ x: q.img.x, y: q.img.y + 10 * q.scale }) })),
      onPickup: () => {
        held = true;
        this.ctx.hand.hide();
      },
      onDrop: (_o, _z, x, y) => {
        const bird = this.hungry.find((q) => Math.abs(q.img.x - x) < 6 && Math.abs(q.img.y - y) < 40) ?? this.hungry[0];
        b.gone = true;
        b.drag.disable();
        scene.time.delayedCall(170, () => this.eat(b, bird));
      },
    });
    // (A tap on a berry: off it goes to a hungry bird.)
    img.on('pointerdown', () => (held = false));
    img.on('pointerup', () => !held && !this.isEnding && this.hungry[0] && this.fly(b, Phaser.Utils.Array.GetRandom(this.hungry)));
    this.berries.push(b);
  }
  private fly(b: Berry, bird: BabyBird): void {
    if (b.gone) return;
    const { scene } = this;
    b.gone = true;
    b.drag.disable();
    b.img.setDepth(140);
    const from = { x: b.img.x, y: b.img.y };
    app.audio.playSfx('whoosh', { pitch: 1.4, volume: 0.5 });
    scene.tweens.addCounter({ from: 0, to: 1, duration: 560, ease: 'Sine.easeInOut', onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (b.img.active) b.img.setPosition(Phaser.Math.Linear(from.x, bird.img.x, k), Phaser.Math.Linear(from.y, bird.img.y, k) - 160 * Math.sin(Math.PI * k)).setAngle(k * 300);
    }, onComplete: () => this.eat(b, bird) });
  }

  private eat(b: Berry, bird: BabyBird): void {
    const { scene, cfg } = this;
    const i = Math.round((b.home.x - cfg.tray.x) / 165) + 1;
    this.berries.splice(this.berries.indexOf(b), 1);
    scene.tweens.killTweensOf(b.img);
    b.img.destroy();
    this.ate++;
    app.audio.playSfx('chomp', { pitch: bird.scale > 1.4 ? 0.8 : 1.3 });
    app.haptics.play('light');
    puff(scene, bird.img.x, bird.img.y + 10, 0xff7a8c, 7);
    // (Two berries at once: a bird that sleeps already just smiles.)
    if (bird.fed >= this.needs(bird)) return this.grow(i);
    bird.fed++;
    bird.show('sit');
    squash(scene, bird.img, 0.2);
    if (bird.fed < this.needs(bird)) {
      if (this.ate % 2) app.voice.say(cfg.voice.yum);
      scene.time.delayedCall(650, () => bird.look === 'sit' && bird.show('open'));
    } else scene.time.delayedCall(700, () => this.sleep(bird));
    if (this.hungry.length) this.grow(i, 150);
  }
  private sleep(bird: BabyBird): void {
    const { scene, cfg } = this;
    bird.show('sleep');
    app.audio.playSfx('yum', { pitch: 0.8 });
    breathe(scene, bird.img, 0.03, 1500);
    puff(scene, bird.img.x + 40, bird.img.y - 60, 0xdfe6ff, 5);
    if (this.birds.some((b) => b.look !== 'sleep')) return void app.voice.say(cfg.voice.sleep);
    if (!this.beginEnding()) return;
    const { sky } = this;
    for (const b of this.berries) b.drag.disable();
    sky.hero.happy(true);
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('sparkle');
    for (const b of this.birds) sparkleBurst(scene, b.img.x, b.img.y - 80, 10);
    scene.time.delayedCall(3300, () => {
      sky.hero.happy(false);
      this.finish();
    });
  }
}
