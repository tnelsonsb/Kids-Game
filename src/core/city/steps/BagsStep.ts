import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { hopBear } from '../../construction/bearMoves';
import { popIn, squash, wobble } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { VIEW_EDGE } from '../../layout';
import type { BagsStepConfig } from '../types';
import { CityStep } from './CityStep';

/** A press that moves less than this (stage px) is a tap, not a drag. */
const TAP_MOVE = 40;
/** The top of the cart's deck and the middle of its wheels, above the ground. */
const DECK = 112;
const WHEEL_UP = 48;

/** How see-through the outlines on the cart are. */
const GHOST = 0.42;

interface Bag {
  spec: BagsStepConfig['bags'][number];
  img: Phaser.GameObjects.Image;
  /** Its pale outline on the cart. */
  ghost: Phaser.GameObjects.Image;
  duck?: Phaser.GameObjects.Image;
  drag: DragHandle;
  home: { x: number; y: number };
  taps: number;
  /** In the air, or on the cart: not to be touched. */
  away: boolean;
  on: boolean;
}

/**
 * THE BAGS: a little, a middle and a big one, and on the cart a spot for each size. Drag a bag to
 * its spot; on another spot it only wobbles and hops back. (Tapping works too: the first tap shows
 * where it belongs, the second sends it there.) And one of the bags... quacks!
 */
export class BagsStep extends CityStep<BagsStepConfig> {
  private bags: Bag[] = [];
  private cart!: Phaser.GameObjects.Container;
  private wheels: Phaser.GameObjects.Image[] = [];

  start(): void {
    const { scene, cfg } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    app.voice.say(cfg.bags[0].find, { interrupt: false });
    const bear = this.city.bearOnFoot(VIEW_EDGE.right + 200, cfg.bear.y, cfg.bear.scale);
    hopBear(scene, bear, { x: cfg.bear.x, y: cfg.bear.y }, () => bear.wave(1200));

    this.wheels = [-300, 290].map((x) => addArt(scene, x, -WHEEL_UP, cfg.cart.wheel));
    this.cart = scene.add.container(cfg.cart.at.x, cfg.cart.at.y, [addArt(scene, 0, -DECK + 22, cfg.cart.key), ...this.wheels]).setDepth(70);
    setBaseScale(this.cart, 1);

    cfg.bags.forEach((spec, i) => {
      const ghost = addArt(scene, spec.spot, -DECK, spec.key).setOrigin(0.5, 1).setAlpha(GHOST).setTint(0xb8d2ff);
      this.cart.add(ghost);
      const img = addArt(scene, spec.at.x, 0, spec.key).setDepth(130 + i);
      const home = { x: spec.at.x, y: spec.at.y - img.displayHeight / 2 };
      img.y = home.y;
      const drag = makeDraggable(scene, img, {
        zones: () => this.bags.filter((b) => !b.on).map((b) => ({ id: b.spec.key, ...this.middleOf(b), radius: 230, snapPoint: () => ({ x: img.x, y: img.y }) })),
        grabRadius: Math.max(125, img.displayWidth * 0.62),
        lift: 40,
        holdScale: 1.06,
        onPickup: () => this.ctx.hand.hide(),
        onDrop: (_i, zone) => this.dropped(bag, this.bags.find((b) => b.spec.key === zone.id)!),
      });
      drag.setHome(home.x, home.y);
      const bag: Bag = { spec, img, ghost, drag, home, taps: 0, away: false, on: false };
      this.bags.push(bag);
      const down = { x: 0, y: 0 };
      img.on('pointerdown', (p: Phaser.Input.Pointer) => Object.assign(down, this.stagePoint(p)));
      img.on('pointerup', (p: Phaser.Input.Pointer) => {
        const pt = this.stagePoint(p);
        if (!drag.dragging && Phaser.Math.Distance.Between(pt.x, pt.y, down.x, down.y) < TAP_MOVE) this.tapped(bag);
      });
      popIn(scene, img, 250 + i * 160);
    });

    const look = () => {
      const held = this.bags.find((b) => b.drag.dragging);
      if (held) bear.watch(held.img.x, held.img.y);
      else bear.stopWatching();
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, look);
    // A tap on a bag that's on the cart already: a little jump (and maybe a quack).
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      const bag = this.bags.find((b) => b.on && Math.abs(pt.x - this.middleOf(b).x) < b.img.displayWidth * 0.6 && Math.abs(pt.y - this.middleOf(b).y) < b.img.displayHeight * 0.6);
      if (!bag || this.isEnding) return;
      if (bag.duck) this.quack(bag);
      else app.audio.playSfx('boing', { volume: 0.5 });
      squash(scene, bag.img, 0.1);
    });
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, look);
      bear.stopWatching();
      for (const b of this.bags) b.img.destroy();
      this.cart.destroy();
    });
    this.ctx.setHint((count) => {
      const next = this.next;
      if (!next || next.away || this.isEnding || this.bags.some((b) => b.drag.dragging)) return;
      this.ctx.hand.showDrag(next.img, this.middleOf(next));
      this.glow(next);
      if (count === 1 || count % 2 === 0) app.voice.say(count % 4 === 0 ? next.spec.find : cfg.voice.hint);
    });
  }

  /** The one the voice asks for: the biggest that's still waiting. */
  private get next(): Bag | undefined {
    return this.bags.find((b) => !b.on);
  }

  /** The middle of a bag's spot, on the stage. */
  private middleOf(b: Bag): { x: number; y: number } {
    return { x: this.cart.x + b.spec.spot, y: this.cart.y - DECK - b.ghost.displayHeight / 2 };
  }

  /** "Here!": its outline lights up and bounces. */
  private glow(b: Bag): void {
    this.scene.tweens.add({ targets: b.ghost, alpha: 0.85, duration: 260, yoyo: true, repeat: 1, onComplete: () => b.ghost.active && b.ghost.setAlpha(GHOST) });
    squash(this.scene, b.ghost, 0.08);
  }

  private tapped(bag: Bag): void {
    if (bag.away || bag.on || this.isEnding) return;
    this.ctx.hand.hide();
    app.audio.playSfx('pop');
    if (++bag.taps > 1) {
      this.dropped(bag, bag);
      return;
    }
    squash(this.scene, bag.img, 0.12);
    this.glow(bag);
  }

  private dropped(bag: Bag, spot: Bag): void {
    if (bag.away || bag.on) return;
    bag.away = true;
    bag.drag.disable();
    const { scene } = this;
    const { img } = bag;
    const right = bag === spot;
    const bottom = this.cart.y - DECK;
    scene.tweens.killTweensOf(img);
    const s = baseScale(img);
    const from = { x: img.x, y: img.y, a: img.angle, sx: img.scaleX };
    const to = { x: this.middleOf(spot).x, y: bottom - (img.height * s.y) / 2 };
    const far = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const t = { v: 0 };
    img.setDepth(150);
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: far < 160 ? 200 : 520,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        img.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * Math.min(150, far * 0.4)).setAngle(from.a * (1 - t.v));
        img.setScale(Phaser.Math.Linear(from.sx, s.x, t.v));
      },
      onComplete: () => (right ? this.fits(bag) : this.back(bag)),
    });
  }

  /** The right size: it sits on the cart now. */
  private fits(bag: Bag): void {
    const { scene, cfg, cart } = this;
    const { img, spec } = bag;
    bag.on = true;
    bag.ghost.setVisible(false);
    img.disableInteractive();
    img.setPosition(img.x - cart.x, img.y - cart.y);
    if (spec.duck) {
      bag.duck = addArt(scene, img.x, img.y + 10, spec.duck).setVisible(false);
      cart.add(bag.duck);
    }
    cart.add(img);
    app.audio.playSfx('thud');
    app.audio.playSfx('note', { pitch: Math.pow(2, [0, 4, 7][this.bags.filter((b) => b.on).length - 1] / 12) });
    app.haptics.play('success');
    squash(scene, img, 0.12);
    const m = this.middleOf(bag);
    sparkleBurst(scene, m.x, m.y - 40, 14);
    this.city.bear.happy();
    const last = !this.next;
    if (last) this.beginEnding();
    // Quack? (Then on to the next bag, once that's been said.)
    const then = () => {
      if (last) scene.time.delayedCall(spec.duck ? 2500 : 1300, () => this.done());
      else if (this.next) app.voice.say(this.next.spec.find, { interrupt: false });
    };
    if (spec.duck) {
      scene.time.delayedCall(500, () => {
        this.quack(bag, true);
        then();
      });
    } else {
      app.voice.say(cfg.voice.fits);
      then();
    }
  }

  /** Too big or too small for this spot: it wobbles and hops back. */
  private back(bag: Bag): void {
    const { scene, cfg } = this;
    const { img, home } = bag;
    app.audio.playSfx('boing');
    app.haptics.play('light');
    wobble(scene, img, 8);
    app.voice.say(cfg.voice.other);
    scene.time.delayedCall(520, () => {
      if (!img.active) return;
      scene.tweens.killTweensOf(img);
      const from = { x: img.x, y: img.y, a: img.angle };
      const t = { v: 0 };
      scene.tweens.add({
        targets: t,
        v: 1,
        duration: 480,
        ease: 'Sine.easeInOut',
        onUpdate: () => img.setPosition(Phaser.Math.Linear(from.x, home.x, t.v), Phaser.Math.Linear(from.y, home.y, t.v) - Math.sin(t.v * Math.PI) * 120).setAngle(from.a * (1 - t.v)),
        onComplete: () => {
          bag.away = false;
          bag.taps = 0;
          bag.drag.enable();
          squash(scene, img);
          this.glow(bag);
        },
      });
    });
  }

  /** The bag wiggles, and a duck looks out of the top. */
  private quack(bag: Bag, say = false): void {
    const { scene, cfg } = this;
    const { duck, img } = bag;
    if (!duck?.active) return;
    app.audio.playSfx('quack');
    wobble(scene, img, 6);
    if (say) app.voice.say(cfg.voice.quack);
    if (duck.getData('up')) return;
    duck.setData('up', true).setVisible(true);
    const low = img.y + 10;
    scene.tweens.add({
      targets: duck,
      y: img.y - img.displayHeight / 2 - duck.displayHeight * 0.16,
      duration: 260,
      ease: 'Back.easeOut',
      hold: 1500,
      yoyo: true,
      onComplete: () => duck.active && duck.setVisible(false).setPosition(img.x, low).setData('up', false),
    });
  }

  /** All on: the cart rolls off to the plane, and Bear hops after it. */
  private done(): void {
    const { scene, cfg, cart } = this;
    const { bear } = this.city;
    this.ctx.hand.hide();
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    bear.happy();
    this.bags.forEach((b, i) => scene.time.delayedCall(i * 150, () => b.img.active && squash(scene, b.img, 0.1)));
    scene.time.delayedCall(1700, () => {
      const quacky = this.bags.find((b) => b.duck);
      if (quacky) this.quack(quacky);
      app.audio.playSfx('honk', { volume: 0.5 });
      // (Bear has to be all the way out before he can take his seat in the plane.)
      let out = 0;
      const gone = () => ++out === 2 && this.finish();
      hopBear(scene, bear, { x: VIEW_EDGE.right + 260, y: cfg.bear.y }, gone);
      let last = cart.x;
      scene.tweens.add({
        targets: cart,
        x: VIEW_EDGE.right + 600,
        duration: 2300,
        ease: 'Quad.easeIn',
        onUpdate: () => {
          for (const w of this.wheels) w.angle += ((cart.x - last) / 48) * (180 / Math.PI);
          last = cart.x;
        },
        onComplete: gone,
      });
    });
  }
}
