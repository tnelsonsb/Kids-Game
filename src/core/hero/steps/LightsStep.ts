import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, stretch, wobble } from '../../fx/juice';
import { confettiRain, sparkleBurst, twinkle } from '../../fx/particles';
import { addGlow } from '../../winter/Lights';
import { sized } from '../sized';
import type { LightsStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

interface House extends Point {
  /** Half as wide, and how high up it goes. */
  half: number;
  top: number;
  lit: boolean;
  light(): void;
  wiggle(): void;
}

/**
 * LIGHTS: the sun goes down. One last swing carries the hero onto the tower; then we see the whole town, still
 * dark. Tap a house and its windows light up, and somebody pops up on its roof. When all are lit, everybody cheers.
 */
export class LightsStep extends HeroStep<LightsStepConfig> {
  private houses: House[] = [];
  private lit = 0;
  private pictures: Phaser.GameObjects.GameObject[] = [];

  start(): void {
    const { roofs, scene, cfg } = this;
    roofs.evening(1500);
    roofs.hang(undefined, 0);
    roofs.ready = true;
    roofs.on = {
      fly: () => (roofs.ready = false),
      land: () => scene.time.delayedCall(900, () => this.showTown()),
    };
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      this.ctx.hand.hide();
      if (this.houses.length) this.tap(this.stagePoint(p));
      else roofs.press();
    });
    this.onInput('pointerup', () => roofs.release());
    this.onCleanup(() => {
      roofs.ready = false;
      roofs.on = {};
      this.pictures.forEach((o) => o.destroy());
    });
    this.ctx.setHint((count) => {
      if (this.isEnding) return;
      const talk = count === 1 || count % 2 === 0;
      if (this.houses.length) {
        const dark = this.houses.filter((h) => !h.lit);
        const h = dark[count % dark.length];
        this.ctx.hand.showTap(h.x, (h.y + h.top) / 2);
        if (talk) app.voice.say(cfg.voice.hint);
      } else if (roofs.waiting && roofs.ready) {
        this.ctx.hand.showTap(roofs.nextHook.x, roofs.nextHook.y + 40);
        if (talk) app.voice.say(cfg.swingHint);
      }
    });
  }

  /** Further and further away, and houses rise up all around the tower. */
  private showTown(): void {
    const { roofs, scene, cfg } = this;
    app.audio.playSfx('rise');
    app.voice.say(cfg.voice.intro);
    roofs.look(cfg.view, 1300);
    roofs.clearRow(1000);
    const houses = cfg.houses.map((h, i): House => {
      const img = sized(addArt(scene, h.x, h.y + 900, h.key).setOrigin(0.5, 1).setTint(0xb9a2dc).setDepth(4), h.scale);
      this.pictures.push(img);
      const top = h.y - img.displayHeight;
      scene.tweens.add({ targets: img, y: h.y, delay: 500 + i * 110, duration: 700, ease: 'Back.easeOut' });
      return {
        x: h.x, y: h.y, half: img.displayWidth / 2, top, lit: false,
        wiggle: () => stretch(scene, img, 0.06),
        light: () => {
          img.setTint(0xe6d3f5);
          const glow = addGlow(scene, h.x, h.y - img.displayHeight * 0.6, 620 * h.scale, 0xffc75a).setAlpha(0).setDepth(3);
          const windows = sized(addArt(scene, h.x, h.y, cfg.lit).setOrigin(0.5, 1).setAlpha(0).setDepth(5), h.scale);
          this.pictures.push(glow, windows);
          scene.tweens.add({ targets: windows, alpha: 1, duration: 300 });
          scene.tweens.add({ targets: glow, alpha: 0.75, duration: 500 });
          this.guest({ x: h.x, y: top });
        },
      };
    });
    // The tower itself, in the middle.
    const c = roofs.hero.container;
    scene.time.delayedCall(1900, () => {
      const top = cfg.view.roofY;
      const tower: House = { x: c.x, y: cfg.houses[0].y, half: 140, top: top - 190, lit: false, wiggle: () => wobble(scene, c, 5), light: () => { roofs.lightTower(); roofs.hero.pose('cheer'); roofs.hero.happy(true); } };
      this.houses = [...houses, tower];
    });
  }

  /** Somebody pops up on the roof. */
  private guest(at: Point): void {
    const { scene, cfg } = this;
    const g = cfg.guests[this.lit - 1];
    if (!g) return;
    const img = sized(addArt(scene, at.x, at.y + 6, g.key).setOrigin(0.5, 1).setDepth(6), g.scale);
    this.pictures.push(img);
    popIn(scene, img, 300, 500);
    // (Hopping for joy, each a little differently.)
    scene.tweens.add({ targets: img, y: img.y - 22, duration: 260 + this.lit * 17, delay: 900, yoyo: true, repeat: -1, repeatDelay: 260, ease: 'Quad.easeOut' });
  }

  private tap(at: Point): void {
    const over = this.houses.find((h) => Math.abs(at.x - h.x) < h.half && at.y > h.top - 90);
    if (over?.lit) {
      over.wiggle();
      app.audio.playSfx('giggle', { volume: 0.5, pitch: 1.2 });
      twinkle(this.scene, at.x, at.y, [0xffe27a, 0xffffff]);
      return;
    }
    // Close by is good enough.
    const near = over ?? this.houses.filter((h) => !h.lit).sort((a, b) => Math.abs(a.x - at.x) - Math.abs(b.x - at.x)).find((h) => Math.abs(h.x - at.x) < 230 && at.y > h.top - 260);
    if (!near || this.isEnding) return;
    near.lit = true;
    this.lit++;
    near.wiggle();
    near.light();
    app.audio.playSfx('ding', { pitch: 0.9 + 0.09 * this.lit });
    app.haptics.play('medium');
    sparkleBurst(this.scene, near.x, (near.y + near.top) / 2, 18, [0xffe27a, 0xffffff]);
    if (this.lit >= this.houses.length) this.done();
    else if (this.lit % 2 === 1) app.voice.say(this.cfg.voice.on, { interrupt: false });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, roofs } = this;
    app.voice.say(cfg.voice.done);
    roofs.hero.pose('cheer');
    roofs.hero.happy(true);
    app.audio.playSfx('cheer');
    confettiRain(scene, 2600);
    [[330, 260], [1270, 230], [620, 150], [1010, 190]].forEach(([x, y], i) =>
      scene.time.delayedCall(300 + i * 480, () => {
        app.audio.playSfx('firework', { volume: 0.7 });
        sparkleBurst(scene, x, y, 34, [[0xff8fc7, 0xffe27a], [0x8fe9ff, 0xffffff], [0xffc75a, 0xff7f6b], [0xc4a4f0, 0xffffff]][i]);
      }),
    );
    scene.time.delayedCall(2600, () => app.voice.say(cfg.voice.friends, { interrupt: false }));
    scene.time.delayedCall(5200, () => this.finish());
  }
}
