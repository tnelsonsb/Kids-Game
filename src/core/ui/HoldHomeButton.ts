import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale, setBaseScale } from '../art';
import { popIn, squash } from '../fx/juice';
import { screenTouches } from '../../platform/touchFilter';

/** How long the button has to be held to leave (ms). */
const HOLD_MS = 1000;
/** Where it sits: the top-left corner, small, away from everything a child plays with. */
const SPOT = { x: 86, y: 86 };
const SIZE = 0.42;
/** How far from the button the finger may wander while holding (stage px). */
const RADIUS = 95;

/**
 * The little "go home" house in the top-left corner while playing a food. A quick
 * tap does nothing but wiggle (so a bump never ends the game by accident); HOLDING it
 * for one second fills a ring around it and goes back to the kitchen hub. Letting go
 * early just empties the ring again. It looks at EVERY finger on the screen (not only
 * the one the game is following), so a thumb resting somewhere else can't block it.
 */
export class HoldHomeButton {
  private btn: Phaser.GameObjects.Image;
  private ring: Phaser.GameObjects.Graphics;
  private held?: Phaser.Input.Pointer;
  private progress = 0;
  private gone = false;

  constructor(
    private scene: Phaser.Scene,
    private onHome: () => void,
  ) {
    this.btn = addArt(scene, SPOT.x, SPOT.y, 'ui.home-button').setDepth(900).setAlpha(0.9);
    const b = baseScale(this.btn);
    this.btn.setScale(b.x * SIZE);
    setBaseScale(this.btn, b.x * SIZE);
    popIn(scene, this.btn, 400);
    this.ring = scene.add.graphics().setDepth(901);

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.up, this);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Is this stage point on the button? (Steps can use it to ignore that touch.) */
  hits(x: number, y: number): boolean {
    return this.btn.visible && Phaser.Math.Distance.Between(x, y, SPOT.x, SPOT.y) < RADIUS * 0.8;
  }

  /** Tuck it away (for the sticker finale, which has its own home button). */
  hide(): void {
    this.held = undefined;
    this.progress = 0;
    this.ring.clear();
    this.scene.tweens.add({ targets: this.btn, alpha: 0, scale: 0, duration: 250, onComplete: () => this.btn.setVisible(false) });
  }

  private point(p: Phaser.Input.Pointer): { x: number; y: number } {
    return p.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
  }

  private down(p: Phaser.Input.Pointer): void {
    if (this.gone || !this.btn.visible) return;
    const pt = this.point(p);
    if (!this.hits(pt.x, pt.y)) return;
    this.held = p;
    squash(this.scene, this.btn, 0.15);
    app.audio.playSfx('tick');
  }

  private up(): void {
    this.held = undefined;
  }

  private update(_time: number, delta: number): void {
    if (this.gone) return;
    const p = this.held;
    let holding = false;
    if (p && p.isDown) {
      const pt = this.point(p);
      holding = Phaser.Math.Distance.Between(pt.x, pt.y, SPOT.x, SPOT.y) < RADIUS * 1.6;
    }
    if (!holding) this.held = undefined;
    if (!holding) holding = this.fingerOnButton();
    if (holding && this.progress === 0 && !this.held) {
      squash(this.scene, this.btn, 0.15);
      app.audio.playSfx('tick');
    }
    const before = this.progress;
    this.progress = Phaser.Math.Clamp(this.progress + (holding ? delta / HOLD_MS : -delta / 300), 0, 1);
    if (this.progress !== before || this.progress > 0) this.drawRing();
    if (this.progress >= 1) {
      this.gone = true;
      app.audio.playSfx('whoosh');
      app.haptics.play('medium');
      this.onHome();
    }
  }

  /** Is any finger on the screen (followed by the game or not) on the button? */
  private fingerOnButton(): boolean {
    if (!this.btn.visible) return false;
    const scale = this.scene.scale;
    const cam = this.scene.cameras.main;
    return screenTouches().some((t) => {
      const pt = cam.getWorldPoint(scale.transformX(t.x), scale.transformY(t.y));
      return this.hits(pt.x, pt.y);
    });
  }

  private drawRing(): void {
    const g = this.ring;
    g.clear();
    if (this.progress <= 0) return;
    const r = 62;
    g.lineStyle(14, 0xffffff, 0.55);
    g.strokeCircle(SPOT.x, SPOT.y, r);
    g.lineStyle(14, 0xffb400, 1);
    g.beginPath();
    g.arc(SPOT.x, SPOT.y, r, -Math.PI / 2, -Math.PI / 2 + this.progress * Math.PI * 2, false);
    g.strokePath();
  }

  private destroy(): void {
    this.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.up, this);
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
  }
}
