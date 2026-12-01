import Phaser from 'phaser';
import { DESIGN, RENDER_SCALE } from '../core/layout';
import { imagesInGroups, imagesWithKeys } from '../manifests/images';
import { queueImages } from './artLoader';

/**
 * Between the hub and a food: loads that food's pictures (three bouncing dots
 * meanwhile, usually only a moment), then starts it. Pictures already loaded are
 * skipped, so "make another" never waits.
 */
export class LoadingScene extends Phaser.Scene {
  private target = '';

  constructor() {
    super('Loading');
  }

  /** `groups` = picture groups to load; `keys` = single pictures too (e.g. every sticker). */
  init(data: { target: string; groups: string[]; keys?: string[] }): void {
    this.target = data.target;
    this.registry.set('loadingGroups', data.groups);
    this.registry.set('loadingKeys', data.keys ?? []);
  }

  preload(): void {
    const cam = this.cameras.main;
    cam.setZoom(RENDER_SCALE);
    cam.centerOn(DESIGN.cx, DESIGN.cy);
    cam.setBackgroundColor('#ffd9a8');
    [0xff6b5a, 0xffb400, 0x7bd148].forEach((c, i) => {
      const dot = this.add.circle(DESIGN.cx - 70 + i * 70, DESIGN.cy, 22, c);
      this.tweens.add({ targets: dot, y: DESIGN.cy - 50, duration: 320, yoyo: true, repeat: -1, ease: 'Sine.easeOut', delay: i * 120 });
    });
    queueImages(this, [...imagesInGroups(this.registry.get('loadingGroups') as string[]), ...imagesWithKeys(this.registry.get('loadingKeys') as string[])]);
  }

  create(): void {
    this.scene.start(this.target);
  }
}
