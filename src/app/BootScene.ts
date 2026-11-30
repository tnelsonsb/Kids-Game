import Phaser from 'phaser';
import { makeFxTextures } from '../core/fx/particles';
import { DESIGN, RENDER_SCALE } from '../core/layout';
import { resolveImages } from '../manifests/images';
import { app } from './context';

/**
 * Loads every picture in the image manifest (from the device. It's all
 * precached), shows three bouncing dots meanwhile, then goes to the Start scene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    const cam = this.cameras.main;
    cam.setZoom(RENDER_SCALE);
    cam.centerOn(DESIGN.cx, DESIGN.cy);
    this.drawLoadingDots();

    for (const img of resolveImages()) {
      if (img.isSvg) {
        // Draw the vector art at the iPad's real resolution for crisp edges.
        this.load.svg(img.key, img.url, {
          width: Math.round(img.width * RENDER_SCALE),
          height: Math.round(img.height * RENDER_SCALE),
        });
      } else {
        this.load.image(img.key, img.url);
      }
    }
  }

  create(): void {
    makeFxTextures(this);
    // If a break was in progress when the app closed, it continues.
    this.scene.launch('ParentLayer');
    // ?gallery in the address opens the art gallery (for checking new art).
    // ?lab opens the art test bench (old vs new art side by side).
    const q = new URLSearchParams(location.search);
    if (q.has('gallery')) this.scene.start('Gallery');
    else if (q.has('lab')) this.scene.start('Lab');
    else this.scene.start(app.playTimer.onBreak ? 'Break' : 'Start');
  }

  private drawLoadingDots(): void {
    const colors = [0xff6b5a, 0xffb400, 0x7bd148];
    colors.forEach((c, i) => {
      const dot = this.add.circle(DESIGN.cx - 70 + i * 70, DESIGN.cy, 22, c);
      this.tweens.add({
        targets: dot,
        y: DESIGN.cy - 50,
        duration: 320,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeOut',
        delay: i * 120,
      });
    });
  }
}
