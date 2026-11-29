import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { DESIGN, RENDER_SCALE } from '../layout';
import { openParentPanel } from './ParentPanel';

const HOLD_MS = 3000;

/**
 * Always-on layer above every scene with the small, faint parent button in the
 * top-right corner. It only reacts to a 3-second press-and-hold (a faint ring
 * fills up meanwhile), then shows the grown-ups-only puzzle.
 *
 * Deliberately boring for kids: no sound, no bounce, no sparkle.
 */
export class ParentLayer extends Phaser.Scene {
  private button!: Phaser.GameObjects.Image;
  private ring!: Phaser.GameObjects.Graphics;
  private holdStart = 0;
  private holding = false;
  private open = false;

  constructor() {
    super('ParentLayer');
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setZoom(RENDER_SCALE);
    // By default Phaser lets the top scene "swallow" an event whenever anything
    // on it reacts, even just the finger leaving the gear, and then the game
    // underneath misses that tap. This layer only cares about its own gear, so
    // let every touch reach the game scenes too.
    this.input.manager.globalTopOnly = false;
    this.button = addArt(this, 0, 0, 'ui.parent-button').setAlpha(0.35);
    this.ring = this.add.graphics();
    this.place();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.place());

    // A small hit area (just a bit bigger than the gear) so kids rarely find it.
    this.button.setInteractive({
      hitArea: new Phaser.Geom.Circle(this.button.width / 2, this.button.height / 2, this.button.width * 0.7),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
    });
    this.button.on('pointerdown', () => {
      if (this.open) return;
      this.holding = true;
      this.holdStart = this.time.now;
    });
    const cancel = () => {
      this.holding = false;
      this.ring.clear();
    };
    this.button.on('pointerup', cancel);
    this.button.on('pointerout', cancel);
    this.input.on('pointerup', cancel);

    // The play-time limit can end play from any screen.
    app.playTimer.setOnLimit(() => this.showBreak());
  }

  /** Top-right corner of the actual screen (not the stage), inside the safe area. */
  private place(): void {
    const cam = this.cameras.main;
    cam.setZoom(RENDER_SCALE);
    cam.centerOn(DESIGN.cx, DESIGN.cy);
    // The visible area in stage units (computed directly; the camera's own
    // numbers aren't ready until after the first frame).
    const viewW = this.scale.width / RENDER_SCALE;
    const viewH = this.scale.height / RENDER_SCALE;
    const right = DESIGN.cx + viewW / 2;
    const top = DESIGN.cy - viewH / 2;
    const stagePerCssPx = viewW / Math.max(1, window.innerWidth);
    const margin = 52;
    this.button.setPosition(
      right - margin - app.safeArea.right * stagePerCssPx,
      top + margin + app.safeArea.top * stagePerCssPx,
    );
  }

  update(): void {
    if (!this.holding) return;
    const t = Math.min(1, (this.time.now - this.holdStart) / HOLD_MS);
    this.ring.clear();
    this.ring.lineStyle(5, 0x4a2c1d, 0.45);
    this.ring.beginPath();
    this.ring.arc(this.button.x, this.button.y, 46, -Math.PI / 2, -Math.PI / 2 + t * Math.PI * 2);
    this.ring.strokePath();
    if (t >= 1) {
      this.holding = false;
      this.ring.clear();
      void this.openPanel();
    }
  }

  private async openPanel(): Promise<void> {
    this.open = true;
    const others = this.game.scene.getScenes(true).filter((s) => s !== this);
    for (const s of others) s.scene.pause();
    app.voice.stop();
    app.audio.duckMusic(true);
    app.playTimer.setPaused(true);

    const result = await openParentPanel();

    app.playTimer.setPaused(false);
    app.audio.duckMusic(false);
    for (const s of others) if (s.scene.isPaused()) s.scene.resume();
    this.open = false;
    if (result === 'endBreak') {
      this.endBreak();
    }
  }

  /** Stop the game and show the "time for a break" scene. */
  private showBreak(): void {
    for (const s of this.game.scene.getScenes(true)) {
      if (s !== this && s.scene.key !== 'Break') s.scene.stop();
    }
    this.scene.launch('Break');
    this.scene.bringToTop();
  }

  private endBreak(): void {
    // (It may still count as "paused" here: resuming happens on the next frame.)
    if (!this.scene.isActive('Break') && !this.scene.isPaused('Break')) return;
    this.scene.stop('Break');
    this.scene.launch('Start');
    this.scene.bringToTop();
  }
}
