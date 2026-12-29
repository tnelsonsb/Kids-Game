import Phaser from 'phaser';
import { makeFxTextures } from '../core/fx/particles';
import { MENUS, plays3D, prepare3D } from '../core/three/mode';
import { DESIGN, RENDER_SCALE } from '../core/layout';
import { imagesWithKeys } from '../manifests/images';
import { queueImages, startupImages } from './artLoader';
import { app } from './context';
import { worldTiles } from './registry';

/**
 * Loads the shared pictures (buttons, chef, bear, the hub's kitchen; all
 * precached on the device) and the home screen's tiles, shows three bouncing dots meanwhile, then goes to the
 * Start scene. Each food's own pictures load later, when it's picked (LoadingScene).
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

    // Only the shared pictures now; each food's pictures load when it's picked (LoadingScene).
    // The art gallery wants to see everything.
    const q = new URLSearchParams(location.search);
    queueImages(this, startupImages(q.has('gallery')));
    // (The home screen comes next. Its tiles are freed again when it's left.)
    queueImages(this, imagesWithKeys(worldTiles()));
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
    // ?bear3d opens the 3D Bear test screen.
    else if (q.has('bear3d')) this.scene.start('Bear3D');
    else {
      const first = app.playTimer.onBreak ? 'Break' : 'Home';
      if (!plays3D(MENUS)) this.scene.start(first);
      // In 3D the Chef's model has to be there first (if that fails, he shows as a flat drawing).
      else void prepare3D(this.game)
        .then((layer) => layer?.prepareGame([]))
        .catch((err) => console.warn('[3d] models not loaded', err))
        .then(() => this.scene.start(first));
    }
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
