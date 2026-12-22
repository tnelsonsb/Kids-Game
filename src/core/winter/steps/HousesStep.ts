import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { layerFor } from '../../three/mode';
import { AS_3D } from '../../three/Model3D';
import type { HousesStepConfig, Point } from '../types';
import { addGlow } from '../Lights';
import { DEPTH, type House } from '../Winter';
import { WinterStep } from './WinterStep';

/** Lights along a roof: this far apart (stage px), popping on this fast (ms each). */
const GAP = 34;
const POP_MS = 45;
/** The house drawings are this wide (their roof and windows are given in its px). */
const HOUSE_WIDTH = 300;

/**
 * LIGHT UP THE HOUSES: a snowy street at night, every house dark. Tap a house: lights run
 * along its roof one by one (with rising notes), its windows glow warm yellow and a
 * wreath pops onto the door. Every house lit = done.
 */
export class HousesStep extends WinterStep<HousesStepConfig> {
  private houses: House[] = [];

  start(): void {
    const { cfg } = this;
    this.houses = this.winter.street(cfg.houses).houses;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const h = this.houses.find((x) => !x.lit && x.img.getBounds().contains(pt.x, pt.y));
      if (h) this.light(h);
      else {
        const lit = this.houses.find((x) => x.img.getBounds().contains(pt.x, pt.y));
        if (lit) {
          squash(this.scene, lit.img, 0.1);
          app.audio.playSfx('jingle', { volume: 0.5 });
        }
      }
    });
    this.ctx.setHint((count) => {
      const h = this.houses.find((x) => !x.lit);
      if (!h) return;
      this.ctx.hand.showTap(h.img.x, h.img.y);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  /** A point of the house drawing (its own px from the middle; the drawing is 300 wide) on the stage. */
  private at(h: House, p: Point): Point {
    const s = h.img.displayWidth / HOUSE_WIDTH;
    return { x: h.img.x + p.x * s, y: h.img.y + p.y * s };
  }

  private light(h: House): void {
    const { scene, cfg } = this;
    h.lit = true;
    this.ctx.hand.hide();
    const street = this.winter.street(cfg.houses);
    squash(scene, h.img, 0.12);
    app.haptics.play('medium');
    // Lights along the roof edge, evenly spaced.
    const pts: Point[] = [];
    const roof = h.spec.roof.map((p) => this.at(h, p));
    for (let i = 1; i < roof.length; i++) {
      const a = roof[i - 1];
      const b = roof[i];
      const n = Math.max(1, Math.round(Phaser.Math.Distance.BetweenPoints(a, b) / GAP));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) pts.push({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n });
    }
    pts.forEach((p, i) =>
      scene.time.delayedCall(i * POP_MS, () => {
        street.lights.add(p.x, p.y + 4, Phaser.Math.Between(-10, 10), undefined, 0.8);
        if (i % 2 === 0) app.audio.playSfx('note', { pitch: Math.pow(2, (i % 13) / 12), volume: 0.5 });
      }),
    );
    // The windows glow.
    const after = pts.length * POP_MS;
    scene.time.delayedCall(after, () => {
      // (In 3D the house has real windows: it changes to the same house with its lamps on.)
      const solid = !!layerFor(scene);
      if (solid) h.img.setData(AS_3D, `${h.spec.key}-lit`);
      h.spec.windows.forEach((w) => {
        const tl = this.at(h, { x: w.x, y: w.y });
        const br = this.at(h, { x: w.x + w.w, y: w.y + w.h });
        const glowW = scene.add
          .rectangle((tl.x + br.x) / 2, (tl.y + br.y) / 2, br.x - tl.x, br.y - tl.y, 0xffd66b)
          .setDepth(DEPTH.street + 1)
          .setAlpha(0)
          .setVisible(!solid);
        const halo = addGlow(scene, glowW.x, glowW.y, (br.x - tl.x) * 3, 0xffc24d).setDepth(DEPTH.street + 2).setAlpha(0);
        scene.tweens.add({ targets: glowW, alpha: 0.95, duration: 500 });
        scene.tweens.add({ targets: halo, alpha: 0.35, duration: 500 });
      });
      const door = this.at(h, h.spec.door);
      const wreath = addArt(scene, door.x, door.y, cfg.wreath).setDepth(DEPTH.street + 3);
      wreath.setScale(wreath.scaleX * h.spec.scale);
      setBaseScale(wreath, wreath.scaleX);
      popIn(scene, wreath, 100);
      app.audio.playSfx('jingle');
      sparkleBurst(scene, h.img.x, h.img.y - h.img.displayHeight * 0.3, 14);
      this.winter.cheerBear();
      if (this.houses.every((x) => x.lit)) this.done();
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    scene.time.delayedCall(500, () => app.voice.say(cfg.voice.done));
    scene.time.delayedCall(2400, () => this.finish());
  }
}
