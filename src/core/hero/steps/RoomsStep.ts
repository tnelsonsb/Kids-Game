import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import type { Point, RoomsStepConfig } from '../types';
import { sized } from '../sized';
import { StrongStep } from './StrongStep';

/** How big the things are, waiting and in the house. */
const WAIT = 0.85;
const IN = 0.98;
/** How big Tug is in the house (he has to fit under the ceiling). */
const SMALL = 0.62;
const QUACKS = 3;

interface Thing {
  name: string;
  img: Phaser.GameObjects.Image;
  home: Point;
  drag: DragHandle;
  used: boolean;
}

/** THE NEW HOUSE: the bed into the bedroom, the bathtub into the bathroom... Then Tug sits down on the sofa. Quack! */
export class RoomsStep extends StrongStep<RoomsStepConfig> {
  private house!: Phaser.GameObjects.Image;
  private things: Thing[] = [];
  private carried?: Thing;
  private state: 'rest' | 'rooms' | 'sofa' = 'rest';
  private quacks = 0;
  private toldAt = 0;

  start(): void {
    const { scene, cfg, ground } = this;
    const names = Phaser.Utils.Array.Shuffle(Object.keys(cfg.rooms));
    ground.look(undefined, 0);
    this.house = addArt(scene, cfg.house.x, cfg.house.y, cfg.house.key).setDepth(20);
    popIn(scene, this.house, 0, 600);
    names.forEach((name, i) => this.lay(name, { x: 800 + (i - (names.length - 1) / 2) * 340, y: cfg.trayY }, 500 + i * 130));
    app.voice.say(cfg.voice.intro, { interrupt: false });
    scene.time.delayedCall(900, () => (this.state = 'rooms'));
    this.ctx.setHint((count) => {
      if (this.state === 'sofa') {
        app.voice.say(cfg.voice.sofaHint);
        if (count > 3) this.quack();
        else this.ctx.hand.showTap(ground.at.x, ground.at.roofY - 90);
        return;
      }
      const t = this.things.find((o) => !o.used);
      if (!t || this.carried || this.state !== 'rooms') return;
      app.voice.say(cfg.voice.hint);
      const r = cfg.rooms[t.name];
      if (count > 1) this.ctx.hand.showDrag(t.home, { x: r.x, y: r.y - 80 });
      else wobble(scene, t.img, 6);
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      const at = this.stagePoint(p);
      if (this.state === 'sofa' && Phaser.Math.Distance.Between(at.x, at.y, ground.at.x, ground.at.roofY - 90) < 260) this.quack();
    });
    this.everyFrame((dt) => {
      if (this.carried) ground.at.x += (Phaser.Math.Clamp(this.carried.img.x, 160, 330) - ground.at.x) * (1 - Math.exp(-dt * 6));
    });
    this.onCleanup(() => {
      for (const o of [this.house, ...this.things.map((t) => t.img)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private lay(name: string, home: Point, delay: number): void {
    const { scene, cfg, ground } = this;
    const img = sized(addArt(scene, home.x, home.y, cfg.picture + name).setDepth(110), WAIT);
    popIn(scene, img, delay);
    const t: Thing = { name, img, home, used: false, drag: undefined! };
    let held = false;
    const down = () => {
      this.carried = undefined;
      ground.hero.pose('stand');
    };
    t.drag = makeDraggable(scene, img, {
      grabRadius: 150,
      zones: () => this.state !== 'rooms' ? [] : Object.entries(cfg.rooms).map(([id, r]) => ({ id, x: r.x, y: r.y - 130, radius: 230, snapPoint: () => ({ x: r.x, y: r.y - 75 * IN }) })),
      onPickup: () => {
        held = true;
        this.ctx.hand.hide();
        this.carried = t;
        ground.hero.pose('lift');
      },
      onMiss: down,
      onDrop: (_o, zone) => {
        down();
        t.drag.disable();
        if (zone.id === name) {
          t.used = true;
          return void scene.time.delayedCall(230, () => this.fits(t));
        }
        scene.time.delayedCall(240, () => {
          app.audio.playSfx('boing', { pitch: 0.8 });
          wobble(scene, img, 12);
          if (scene.time.now - this.toldAt > 1500) app.voice.say(cfg.voice.other);
          this.toldAt = scene.time.now;
        });
        scene.time.delayedCall(950, () => {
          if (!img.active) return;
          scene.tweens.killTweensOf(img);
          const s = baseScale(img);
          scene.tweens.add({ targets: img, ...home, scaleX: s.x, scaleY: s.y, angle: 0, duration: 420, ease: 'Sine.easeInOut', onComplete: () => {
            img.setDepth(110);
            t.drag.enable();
          } });
        });
      },
    });
    img.on('pointerdown', () => (held = false));
    // (Only a tap: it flies home by itself.)
    img.on('pointerup', () => {
      if (held || t.used || this.state !== 'rooms') return;
      t.used = true;
      t.drag.disable();
      const r = cfg.rooms[name];
      app.audio.playSfx('whoosh');
      ground.hero.jump();
      scene.tweens.killTweensOf(img);
      scene.tweens.add({ targets: img, x: r.x, y: r.y - 75 * IN, duration: 650, ease: 'Sine.easeInOut', onComplete: () => this.fits(t) });
    });
    this.things.push(t);
  }

  private fits(t: Thing): void {
    const { scene, cfg, ground } = this;
    if (!t.img.active) return;
    const r = cfg.rooms[t.name];
    scene.tweens.killTweensOf(t.img);
    const s = baseScale(t.img);
    t.img.setPosition(r.x, r.y - 75 * IN).setAngle(0).setDepth(30).setScale((s.x * IN) / WAIT, (s.y * IN) / WAIT);
    app.audio.playSfx('thud', { volume: 0.5 });
    app.audio.playSfx('ding');
    app.haptics.play('success');
    app.voice.say(`${cfg.voice.in}.${t.name}`);
    for (const x of [-90, 90]) puff(scene, r.x + x, r.y, 0xffffff, 5);
    sparkleBurst(scene, r.x, r.y - 80, 14);
    ground.hero.jump();
    if (this.things.some((o) => !o.used)) return;
    this.state = 'rest';
    scene.time.delayedCall(1900, () => this.sit());
  }

  // --- the sofa ------------------------------------------------------------------------------------------------------------------

  private get sofa(): Thing {
    return this.things.find((t) => t.name === this.cfg.sofa)!;
  }
  private sit(): void {
    const { scene, cfg, ground } = this;
    const r = cfg.rooms[cfg.sofa];
    app.voice.say(cfg.voice.sit);
    app.audio.playSfx('boing', { pitch: 0.8 });
    ground.hero.jump();
    ground.look({ zoom: SMALL, x: r.x, roofY: r.y - 20 }, 800);
    scene.time.delayedCall(850, () => {
      ground.hero.crouch(0.55);
      this.state = 'sofa';
      this.quack();
    });
  }
  /** Quack! (He bounces up, and sits down again.) */
  private quack(): void {
    if (this.state !== 'sofa' || this.isEnding) return;
    const { scene, cfg, ground } = this;
    this.state = 'rest';
    const { img } = this.sofa;
    app.audio.playSfx('quack', { pitch: 0.9 + this.quacks * 0.12 });
    app.audio.playSfx('squish', { volume: 0.5 });
    app.haptics.play('medium');
    squash(scene, img, 0.25);
    puff(scene, img.x, img.y, 0xffe9a0, 9);
    ground.hero.happy(true);
    const y = ground.at.roofY;
    scene.tweens.add({ targets: ground.at, roofY: y - 70, duration: 230, yoyo: true, ease: 'Quad.easeOut', onComplete: () => ground.hero.crouch(0.55) });
    ground.hero.crouch(0);
    if (this.quacks++ < QUACKS) {
      app.voice.say(cfg.voice.quack);
      return void scene.time.delayedCall(620, () => (this.state = 'sofa'));
    }
    if (!this.beginEnding()) return;
    app.audio.playSfx('cheer', { volume: 0.6 });
    app.voice.say(cfg.voice.done);
    ground.hero.pose('cheer');
    confettiBurst(scene, 800, 480, 55);
    scene.time.delayedCall(3300, () => {
      ground.hero.happy(false);
      ground.hero.pose('stand');
      ground.hero.crouch(0);
      this.finish();
    });
  }
}
