import { app } from '../../../app/context';
import { addArt } from '../../art';
import { confettiBurst, sparkleBurst } from '../../fx/particles';
import { layerFor } from '../../three/mode';
import { D } from '../Studio';
import type { ShowStepConfig } from '../types';
import { StudioStep } from './StudioStep';

/** How wide the frame is (stage px). */
const FRAME = 46;

/**
 * SHOW IT OFF: the colors are put away, a golden frame drops around the picture, and Bear
 * claps and hops for it. A picture fit for a museum!
 */
export class ShowStep extends StudioStep<ShowStepConfig> {
  start(): void {
    const { scene, cfg } = this;
    const studio = this.studio;
    const p = this.ctx.recipe.paper;
    studio.hidePalette();
    app.voice.say(cfg.voice.intro);

    // The frame: four bars around the paper (the picture shows through the middle). It
    // drops in from above with a bounce.
    const g = layerFor(scene) ? addArt(scene, 0, 0, 'studio.frame').setDepth(D.frame) : this.drawFrame();
    g.setPosition(p.x, p.y - 1200);

    scene.tweens.add({
      targets: g,
      y: p.y,
      duration: 700,
      delay: 300,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        app.audio.playSfx('clunk');
        app.haptics.play('medium');
        sparkleBurst(scene, p.x - p.width / 2, p.y - p.height / 2, 12);
        sparkleBurst(scene, p.x + p.width / 2, p.y - p.height / 2, 12);
        sparkleBurst(scene, p.x - p.width / 2, p.y + p.height / 2, 12);
        sparkleBurst(scene, p.x + p.width / 2, p.y + p.height / 2, 12);
        confettiBurst(scene, p.x, p.y - 200);
        app.audio.playSfx('cheer');
        studio.cheerBear();
        studio.bear.hop(40);
        scene.time.delayedCall(700, () => studio.bear.hop(30));
        scene.time.delayedCall(2600, () => this.finish());
      },
    });
  }

  /** The flat frame, around its own middle. */
  private drawFrame(): Phaser.GameObjects.Graphics {
    const { cfg } = this;
    const p = this.ctx.recipe.paper;
    const g = this.scene.add.graphics().setDepth(D.frame);
    const w = p.width + FRAME * 2;
    const h = p.height + FRAME * 2;
    const bars: Array<[number, number, number, number]> = [
      [-w / 2, -h / 2, w, FRAME + 4],
      [-w / 2, h / 2 - FRAME - 4, w, FRAME + 4],
      [-w / 2, -h / 2, FRAME + 4, h],
      [w / 2 - FRAME - 4, -h / 2, FRAME + 4, h],
    ];
    g.fillStyle(0x4a2c1d, 0.2);
    for (const [x, y, bw, bh] of bars) g.fillRect(x + 10, y + 14, bw, bh);
    g.fillStyle(cfg.frame, 1);
    for (const [x, y, bw, bh] of bars) g.fillRect(x, y, bw, bh);
    g.fillStyle(0xffffff, 0.35);
    g.fillRect(-w / 2 + 12, -h / 2 + 10, w - 24, 10);
    g.lineStyle(8, 0x4a2c1d, 1);
    g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeRect(-p.width / 2 - 4, -p.height / 2 - 4, p.width + 8, p.height + 8);
    return g;
  }
}
