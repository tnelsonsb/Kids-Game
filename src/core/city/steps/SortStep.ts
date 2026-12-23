import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { hopBear } from '../../construction/bearMoves';
import { squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { VIEW_EDGE } from '../../layout';
import type { SortStepConfig } from '../types';
import { CityStep } from './CityStep';

/** A press that moves less than this (stage px) is a tap, not a drag. */
const TAP_MOVE = 40;
/** The mouth when it's shut (of its open height). */
const SHUT = 0.38;

interface Bin {
  id: string;
  color: number;
  box: Phaser.GameObjects.Container;
  mouth: Phaser.GameObjects.Image;
  /** Where its mouth is on the stage. */
  at: { x: number; y: number };
}
interface Item {
  img: Phaser.GameObjects.Image;
  drag: DragHandle;
  voice: string;
  bin: string;
  home: { x: number; y: number };
  taps: number;
  /** Flying somewhere, or eaten: not to be touched. */
  away: boolean;
}

/**
 * SORT IT: two hungry bins with faces, each with a picture of what it eats. Drag every
 * thing into its bin: chomp! The wrong bin burps, says excuse me, and gently hands it back.
 * Tapping a thing says its name and its bin opens wide (a second tap: it flies there).
 */
export class SortStep extends CityStep<SortStepConfig> {
  private bins: Bin[] = [];
  private items: Item[] = [];
  private eaten = 0;

  start(): void {
    const { scene, cfg } = this;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // Bear comes hopping in to help (cheer, mostly).
    const bear = this.city.bearOnFoot(VIEW_EDGE.right + 200, cfg.bear.y, cfg.bear.scale);
    hopBear(scene, bear, { x: cfg.bear.x, y: cfg.bear.y }, () => bear.wave(1200));

    cfg.bins.forEach((spec, i) => {
      const mouth = addArt(scene, 0, -cfg.mouth.up, cfg.mouth.key);
      mouth.setScale(mouth.scaleX, baseScale(mouth).y * SHUT);
      const box = scene.add.container(spec.at.x, spec.at.y - 900, [addArt(scene, 0, 0, spec.key).setOrigin(0.5, 1), mouth]).setDepth(85);
      setBaseScale(box, 1);
      this.bins.push({ id: spec.id, color: spec.color, box, mouth, at: { x: spec.at.x, y: spec.at.y - cfg.mouth.up } });
      scene.tweens.add({
        targets: box,
        y: spec.at.y,
        delay: 200 + i * 260,
        duration: 480,
        ease: 'Quad.easeIn',
        onComplete: () => {
          app.audio.playSfx('thud');
          puff(scene, spec.at.x, spec.at.y, 0xe4e8ee, 8);
          squash(scene, box, 0.16);
        },
      });
    });

    // Everything hops out of the heap into a row.
    const n = cfg.items.length;
    const heap = this.city.heap;
    cfg.items.forEach((spec, i) => {
      const home = { x: Phaser.Math.Linear(cfg.row.from, cfg.row.to, n > 1 ? i / (n - 1) : 0.5), y: cfg.row.y };
      const from = heap ? { x: heap.x, y: heap.y - 60 } : { x: home.x, y: home.y + 300 };
      const img = addArt(scene, from.x, from.y, spec.key).setDepth(130 + i);
      const drag = makeDraggable(scene, img, {
        // (Big magnets, but the two bins never overlap.)
        zones: () => this.bins.map((b) => ({ id: b.id, x: b.at.x, y: b.at.y + 40, radius: 300 })),
        grabRadius: 118,
        lift: 40,
        onPickup: () => this.picked(item),
        onDrop: (_i, zone) => this.dropped(item, this.bins.find((b) => b.id === zone.id)!),
      });
      drag.setHome(home.x, home.y);
      drag.disable();
      const item: Item = { img, drag, voice: spec.voice, bin: spec.bin, home, taps: 0, away: true };
      this.items.push(item);
      // (A drag only starts once the finger moves a little, so a tap is seen here.)
      const down = { x: 0, y: 0 };
      img.on('pointerdown', (p: Phaser.Input.Pointer) => Object.assign(down, this.stagePoint(p)));
      img.on('pointerup', (p: Phaser.Input.Pointer) => {
        const pt = this.stagePoint(p);
        if (Phaser.Math.Distance.Between(pt.x, pt.y, down.x, down.y) < TAP_MOVE) this.tapped(item);
      });
      const s = baseScale(img);
      img.setScale(0);
      scene.time.delayedCall(700 + i * 170, () => {
        app.audio.playSfx('pop', { pitch: 0.9 + i * 0.08 });
        img.setScale(s.x, s.y);
        this.fly(img, home, 520, () => this.ready(item));
        if (heap) {
          const left = 1 - (i + 1) / n;
          scene.tweens.add({ targets: heap, scaleX: baseScale(heap).x * (0.35 + 0.65 * left) * (left ? 1 : 0), scaleY: baseScale(heap).y * left, duration: 200 });
        }
      });
    });
    if (heap) this.city.heap = undefined;

    const look = () => {
      const held = this.items.find((q) => q.drag.dragging);
      if (held) bear.watch(held.img.x, held.img.y);
      // The bin a held thing is close to opens its mouth ("aaah!").
      for (const b of this.bins) {
        if (b.mouth.getData('busy')) continue;
        const near = !!held && Phaser.Math.Distance.Between(held.img.x, held.img.y, b.at.x, b.at.y) < 340;
        const want = baseScale(b.mouth).y * (near ? 1 : SHUT);
        b.mouth.scaleY += (want - b.mouth.scaleY) * 0.2;
      }
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, look);

    // A tap on a bin: it says hello.
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      if (this.items.some((q) => !q.away && Phaser.Math.Distance.Between(pt.x, pt.y, q.home.x, q.home.y) < 118)) return;
      const bin = this.bins.find((b) => Math.abs(pt.x - b.at.x) < 170 && Math.abs(pt.y - b.at.y) < 200);
      if (!bin || bin.mouth.getData('busy')) return;
      this.gape(bin, 500);
      bin.box.setAngle(0);
      squash(scene, bin.box, 0.08);
      app.audio.playSfx('boing');
    });

    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, look);
      bear.stopWatching();
      for (const q of this.items) q.img.destroy();
      for (const b of this.bins) b.box.destroy();
      heap?.destroy();
    });
    this.ctx.setHint((count) => {
      const next = this.items.find((q) => !q.away);
      if (!next || this.isEnding) return;
      this.ctx.hand.showDrag(next.img, this.binOf(next).at);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private binOf(item: Item): Bin {
    return this.bins.find((b) => b.id === item.bin)!;
  }

  /** It can be picked up now. */
  private ready(item: Item): void {
    if (this.isEnding || !item.img.active) return;
    item.away = false;
    item.img.setInteractive();
    item.drag.enable();
  }

  /** Something flies in an arc. */
  private fly(img: Phaser.GameObjects.Image, to: { x: number; y: number }, ms: number, done: () => void): void {
    const from = { x: img.x, y: img.y };
    const t = { v: 0 };
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => img.active && img.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * 170),
      onComplete: done,
    });
  }

  private picked(item: Item): void {
    this.ctx.hand.hide();
    app.voice.say(item.voice);
  }

  /** Only a tap: it says its name and its bin opens wide ("here!"). The next tap sends it there. */
  private tapped(item: Item): void {
    if (item.away || this.isEnding) return;
    this.ctx.hand.hide();
    item.taps++;
    const bin = this.binOf(item);
    if (item.taps > 1) {
      this.dropped(item, bin);
      return;
    }
    app.audio.playSfx('pop');
    app.voice.say(item.voice);
    squash(this.scene, item.img);
    this.gape(bin, 900);
    wobble(this.scene, bin.box, 4);
  }

  private dropped(item: Item, bin: Bin): void {
    if (item.away) return;
    item.away = true;
    item.drag.disable();
    const { scene } = this;
    const { img } = item;
    const right = item.bin === bin.id;
    const s = baseScale(img);
    // (The magnet's own glide to the bin makes way for the bin's gulp.)
    scene.tweens.killTweensOf(img);
    img.setDepth(140);
    this.gape(bin, right ? 420 : 1100);
    scene.tweens.add({
      targets: img,
      x: bin.at.x,
      y: bin.at.y,
      scaleX: s.x * 0.25,
      scaleY: s.y * 0.25,
      angle: 0,
      duration: 330,
      ease: 'Sine.easeIn',
      onComplete: () => {
        img.setVisible(false);
        if (right) this.eat(bin);
        else this.burp(item, bin);
      },
    });
  }

  /** Chomp, chomp: that's what it likes. */
  private eat(bin: Bin): void {
    const { scene, cfg } = this;
    this.eaten++;
    app.audio.playSfx('chomp');
    app.haptics.play('success');
    bin.box.setAngle(0);
    squash(scene, bin.box, 0.14);
    sparkleBurst(scene, bin.at.x, bin.at.y - 40, 16, [bin.color, 0xffffff, 0xffe066]);
    scene.time.delayedCall(260, () => app.audio.playSfx('note', { pitch: Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, this.eaten - 1)] / 12) }));
    if (Math.random() < 0.5) this.city.bear.nod();
    if (this.eaten >= this.items.length) this.done();
    else app.voice.say(cfg.voice.yum);
  }

  /** Burp! Excuse me! Back it comes, gently. */
  private burp(item: Item, bin: Bin): void {
    const { scene } = this;
    const s = baseScale(item.img);
    wobble(scene, bin.box);
    scene.time.delayedCall(420, () => {
      if (!item.img.active) return;
      app.audio.playSfx('burp');
      scene.time.delayedCall(350, () => app.voice.say(this.cfg.voice.burp));
      app.haptics.play('light');
      bin.box.setAngle(0); // (the squash stops the wobble wherever it is)
      squash(scene, bin.box, 0.2);
      puff(scene, bin.at.x, bin.at.y - 30, 0xd8f0b0, 9);
      item.img.setVisible(true);
      scene.tweens.add({ targets: item.img, scaleX: s.x, scaleY: s.y, duration: 500, ease: 'Back.easeOut' });
      this.fly(item.img, item.home, 720, () => {
        item.taps = 0;
        if (item.img.active) squash(scene, item.img);
        this.ready(item);
        // (And the bin that would love it opens wide: "here!")
        const likes = this.binOf(item);
        if (likes !== bin && likes.box.active) this.gape(likes, 700);
      });
    });
  }

  /** The mouth stays open for a moment. */
  private gape(bin: Bin, ms: number): void {
    const { scene } = this;
    const open = baseScale(bin.mouth).y;
    bin.mouth.setData('busy', true);
    scene.tweens.killTweensOf(bin.mouth);
    scene.tweens.add({
      targets: bin.mouth,
      scaleY: open * 1.15,
      duration: 120,
      hold: ms,
      yoyo: true,
      onComplete: () => bin.mouth.setData('busy', false),
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('cheer');
    this.city.bear.happy();
    confettiBurst(scene, cfg.bear.x, cfg.bear.y - 200);
    app.voice.say(cfg.voice.done);
    this.bins.forEach((b, i) => scene.time.delayedCall(500 + i * 250, () => {
      if (!b.box.active) return;
      this.gape(b, 300);
      squash(scene, b.box, 0.12);
    }));
    scene.time.delayedCall(1700, () => this.finish());
  }
}
