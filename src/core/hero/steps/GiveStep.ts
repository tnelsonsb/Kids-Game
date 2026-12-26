import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { squash, wobble } from '../../fx/juice';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { VIEW_EDGE } from '../../layout';
import { groundShadow } from '../../three/groundShadow';
import { sized } from '../sized';
import type { GiveStepConfig } from '../types';
import { HeroStep } from './HeroStep';

interface Owner {
  img: Phaser.GameObjects.Image;
  thought: Phaser.GameObjects.Container;
  x: number;
}
interface Item {
  img: Phaser.GameObjects.Image;
  drag: DragHandle;
  taps: number;
  home: { x: number; y: number };
  away: boolean;
}

/**
 * GIVE IT BACK: everything falls out of the bubbles. Three friends each think of what they are missing (the picture in
 * their thought). Drag each thing to its owner. The others only shake their head and hand it back.
 */
export class GiveStep extends HeroStep<GiveStepConfig> {
  private owners: Owner[] = [];
  private items: Item[] = [];
  private given = 0;

  start(): void {
    const { scene, cfg, lane } = this;
    const { took } = this.ctx.recipe.lane!;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    lane.look({ zoom: 1, x: 150, roofY: lane.at.roofY }, 600);
    lane.moles[lane.moles.length - 1].wear();

    cfg.friends.forEach((f, i) => {
      const img = sized(addArt(scene, VIEW_EDGE.right + 300, cfg.y, f.key).setOrigin(0.5, 1).setDepth(75), f.scale);
      groundShadow(scene, img, { width: 190, height: 40, feet: 0 }, () => cfg.y + 4);
      lane.friends.push(img);
      const cloud = addArt(scene, 0, 0, cfg.thought);
      const wish = sized(addArt(scene, 5, -20, took[i].key), 0.78 * Math.min(1, 130 / addArtHigh(took[i].key, scene)));
      const thought = scene.add.container(f.x + 46, cfg.y - img.displayHeight - 105, [cloud, wish]).setDepth(76);
      this.owners.push({ img, thought, x: f.x });
      thought.setScale(0);
      // Hop, hop, hop: here they come.
      this.hopTo(img, f.x, 900, 3, 200 + i * 260);
      scene.time.delayedCall(1250 + i * 260, () => {
        if (!thought.active) return;
        app.audio.playSfx('pop', { pitch: 1 + i * 0.12 });
        scene.tweens.add({ targets: thought, scale: 1, duration: 380, ease: 'Back.easeOut' });
      });
    });

    cfg.things.forEach((t, i) => {
      const from = lane.moles[i].container;
      const home = { x: t.x, y: cfg.y - 60 };
      const img = sized(addArt(scene, from.x, from.y - 60, took[i].key).setDepth(130 + i), 1);
      const drag = makeDraggable(scene, img, {
        zones: () => this.owners.map((o, n) => ({ id: String(n), x: o.x, y: cfg.y - 170, radius: 270 })),
        grabRadius: 135,
        lift: 40,
        onPickup: () => {
          this.ctx.hand.hide();
          app.voice.say(t.voice);
        },
        onDrop: (_o, zone) => this.dropped(i, Number(zone.id)),
      });
      drag.setHome(home.x, home.y);
      drag.disable();
      const item: Item = { img, drag, taps: 0, home, away: true };
      this.items.push(item);
      const down = { x: 0, y: 0 };
      img.on('pointerdown', (p: Phaser.Input.Pointer) => Object.assign(down, this.stagePoint(p)));
      img.on('pointerup', (p: Phaser.Input.Pointer) => {
        const at = this.stagePoint(p);
        if (Phaser.Math.Distance.Between(at.x, at.y, down.x, down.y) < 40) this.tapped(i);
      });
      const s = baseScale(img);
      img.setScale(0);
      scene.time.delayedCall(700 + i * 260, () => {
        img.setScale(s.x, s.y);
        app.audio.playSfx('pop', { pitch: 0.8 + i * 0.1 });
        scene.tweens.add({
          targets: img, ...home, duration: 620, ease: 'Bounce.easeOut',
          onComplete: () => {
            item.away = false;
            drag.enable();
          },
        });
      });
    });

    this.onCleanup(() => {
      this.items.forEach((q) => q.img.destroy());
      this.owners.forEach((o) => o.thought.destroy());
    });
    this.ctx.setHint((count) => {
      const i = this.items.findIndex((q) => !q.away);
      if (i < 0 || this.isEnding) return;
      this.ctx.hand.showDrag(this.items[i].img, { x: this.owners[i].x, y: cfg.y - 170 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** A picture hops along the ground. */
  private hopTo(img: Phaser.GameObjects.Image, x: number, ms: number, hops: number, delay = 0): void {
    const { scene } = this;
    const { y } = this.cfg;
    const from = img.x;
    scene.tweens.addCounter({ from: 0, to: 1, duration: ms, delay, onUpdate: (tw) => {
      const t = tw.getValue() ?? 1;
      if (img.active) img.setPosition(Phaser.Math.Linear(from, x, t), y - 70 * Math.abs(Math.sin(t * Math.PI * hops)));
    } });
  }

  /** The first tap: its name, and its owner jumps ("mine!"). The second: it flies there. */
  private tapped(i: number): void {
    const item = this.items[i];
    if (item.away || item.drag.dragging || this.isEnding) return;
    this.ctx.hand.hide();
    app.voice.say(this.cfg.things[i].voice);
    if (++item.taps > 1) return this.dropped(i, i);
    app.audio.playSfx('pop');
    squash(this.scene, item.img);
    wobble(this.scene, this.owners[i].img, 6);
    this.scene.tweens.add({ targets: this.owners[i].thought, scale: 1.25, duration: 200, yoyo: true, repeat: 1 });
  }

  private dropped(i: number, to: number): void {
    const { scene, cfg } = this;
    const item = this.items[i];
    if (item.away) return;
    item.away = true;
    item.drag.disable();
    scene.tweens.killTweensOf(item.img);
    const owner = this.owners[to];
    const s = baseScale(item.img);
    scene.tweens.add({
      targets: item.img, x: owner.x, y: cfg.y - 105, angle: 0, scaleX: s.x * 0.8, scaleY: s.y * 0.8, duration: 300, ease: 'Sine.easeInOut',
      onComplete: () => (i === to ? this.thanks(i) : this.other(i, to)),
    });
  }

  /** Right: a big jump, thank you! */
  private thanks(i: number): void {
    const { scene, cfg, lane } = this;
    const { img, thought, x } = this.owners[i];
    this.given++;
    app.audio.playSfx('ding', { pitch: 0.9 + this.given * 0.12 });
    app.audio.playSfx('yum');
    app.haptics.play('success');
    sparkleBurst(scene, x, cfg.y - 200, 22);
    app.voice.say(cfg.voice.thanks);
    scene.tweens.add({ targets: thought, scale: 0, duration: 260, ease: 'Back.easeIn' });
    // (It holds its thing now: they jump together.)
    scene.tweens.killTweensOf(img);
    img.setAngle(0);
    scene.tweens.add({ targets: [img, this.items[i].img], y: '-=110', duration: 230, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
    lane.hero.jump();
    lane.moles[i].laugh(1500);
    if (this.given === this.items.length) scene.time.delayedCall(1500, () => this.done());
  }

  /** Not mine! Back it goes, gently. */
  private other(i: number, to: number): void {
    const { scene, cfg } = this;
    const item = this.items[i];
    const s = baseScale(item.img);
    wobble(scene, this.owners[to].img, 7);
    app.audio.playSfx('boing', { pitch: 0.8 });
    app.voice.say(cfg.voice.other);
    scene.time.delayedCall(380, () => {
      if (!item.img.active) return;
      scene.tweens.add({ targets: item.img, ...item.home, scaleX: s.x, scaleY: s.y, duration: 520, ease: 'Sine.easeInOut', onComplete: () => {
        item.away = false;
        item.taps = 0;
        item.drag.enable();
      } });
      // (And the one who misses it waves with the thought: "here!")
      scene.tweens.add({ targets: this.owners[i].thought, scale: 1.25, duration: 220, yoyo: true, repeat: 1 });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    lane.hero.pose('cheer');
    lane.hero.happy(true);
    app.audio.playSfx('cheer');
    confettiBurst(scene, 1150, 600);
    app.voice.say(cfg.voice.done);
    scene.time.delayedCall(2300, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      this.finish();
    });
  }
}

/** How high a picture is on the stage. */
function addArtHigh(key: string, scene: Phaser.Scene): number {
  const img = addArt(scene, 0, 0, key);
  const h = img.displayHeight;
  img.destroy();
  return h;
}
