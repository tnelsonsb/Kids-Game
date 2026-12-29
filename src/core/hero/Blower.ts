import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { HoldButton } from '../ui/HoldButton';
import type { Lane } from './Lane';
import { sized } from './sized';
import type { Point } from './types';

/** The bubble's picture is this wide at size 1 (stage px). */
export const BUBBLE_PX = 368;
/** The top of the wand from her hips (stage px at size 1). */
const WAND = { x: 78, y: -118 };

/**
 * SCOOT BLOWS A BUBBLE: a big button to hold; while it's held, she blows and the bubble at her wand grows. The step
 * says how fast (`size` 0 to 1), and what happens with the bubble.
 */
export class Blower {
  readonly button: Phaser.GameObjects.Image;
  private hold: HoldButton;
  private puffAt = 0;
  bubble?: Phaser.GameObjects.Image;

  constructor(
    private scene: Phaser.Scene,
    private lane: Lane,
    private key: string,
    at: { key: string; x: number; y: number; scale: number },
  ) {
    this.button = sized(addArt(scene, at.x, at.y, at.key).setDepth(300), at.scale);
    this.hold = new HoldButton(scene, this.button, 1, 320);
  }
  hits(p: Point): boolean {
    return this.hold.hits(p, 190);
  }
  press(): void {
    this.hold.press();
  }
  release(): void {
    this.hold.release();
  }
  /** Every frame. True = she is blowing now. */
  tick(ms: number): boolean {
    const on = this.hold.tick(ms);
    if (on && this.scene.time.now > this.puffAt) {
      this.puffAt = this.scene.time.now + 330;
      app.audio.playSfx('bubble', { pitch: 0.8 + Math.random() * 0.2, volume: 0.6 });
    }
    return on;
  }
  /** The bubble at her wand, so wide (stage px). */
  grow(wide: number): void {
    const c = this.lane.hero.container;
    this.bubble ??= addArt(this.scene, 0, 0, this.key).setDepth(120);
    const wob = 1 + 0.025 * Math.sin(this.scene.time.now / 70);
    const s = baseScale(this.bubble);
    const k = wide / BUBBLE_PX;
    this.bubble.setScale(s.x * k * wob, (s.y * k) / wob);
    this.bubble.setPosition(c.x + WAND.x * c.scaleX + wide * 0.42, c.y + WAND.y * c.scaleY - wide * 0.3);
  }
  /** It comes loose: the step has it now. */
  take(): Phaser.GameObjects.Image | undefined {
    const b = this.bubble;
    this.bubble = undefined;
    return b;
  }
  hide(): void {
    this.hold.release();
    this.hold.reset();
    this.scene.tweens.add({ targets: this.button, scaleX: 0, scaleY: 0, duration: 260, ease: 'Back.easeIn', onComplete: () => this.button.setVisible(false) });
  }
  destroy(): void {
    this.scene.tweens.killTweensOf(this.button);
    this.button.destroy();
    this.bubble?.destroy();
  }
}
