import Phaser from 'phaser';
import { plays3D, prepare3D } from '../core/three/mode';
import { DESIGN, RENDER_SCALE } from '../core/layout';
import { imagesInGroups, imagesWithKeys } from '../manifests/images';
import { queueImages, releaseMenuTiles } from './artLoader';
import { allActivities } from './registry';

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

  /** `groups` = picture groups to load; `keys` = single pictures too (e.g. a mini-hub's tiles). */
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
    // The menu we came from is gone: its tiles can go too, before anything new comes in.
    releaseMenuTiles(this, this.registry.get('loadingKeys') as string[]);
    queueImages(this, [...imagesInGroups(this.registry.get('loadingGroups') as string[]), ...imagesWithKeys(this.registry.get('loadingKeys') as string[])]);
  }

  create(): void {
    const game = allActivities().find((a) => a.entryScene === this.target);
    if (!plays3D(game?.view3d)) {
      this.scene.start(this.target);
      return;
    }
    // A 3D game also needs the 3D layer and Bear's model (if that fails, it plays in 2D).
    const target = this.target;
    void prepare3D(this.game).then(async (layer) => {
      // (A game whose models can't load still plays: its pictures show as flat cards.)
      await layer?.prepareGame(game!.models ?? game!.art).catch((err) => console.warn('[3d] models not loaded', err));
      if (game!.hero) await layer?.prepareHero(game!.hero).catch((err) => console.warn('[3d] hero not loaded', err));
      layer?.prewarm(this, imagesInGroups(game!.art).map((i) => i.key));
      this.scene.start(target);
    });
  }
}
