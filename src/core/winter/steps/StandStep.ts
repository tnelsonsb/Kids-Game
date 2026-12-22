import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { AS_3D } from '../../three/Model3D';
import { layerFor } from '../../three/mode';
import type { StandStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** The lying tree's size (part of its standing size), as it was on the sled. */
const LYING = 0.55;
/** In 3D you can see into the stand: it's this much lower (px), so a bit of trunk shows going in. */
const LOWER_3D = 24;

/**
 * STAND IT UP: inside Bear's house, the tree lies on the floor and its red stand waits.
 * Touch the tree (or the stand), or drag it: up it swings, into the stand.
 */
export class StandStep extends WinterStep<StandStepConfig> {
  private stand!: Phaser.GameObjects.Image;
  /** In 3D: the whole stand, behind the tree; `stand` is then only its front, so the trunk is in it. */
  private standBack?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const t = this.ctx.recipe.tree!;
    this.winter.bearHome(cfg.bearAt);
    tree.container.setPosition(cfg.lying.x, cfg.lying.y).setAngle(90).setScale(t.scale * LYING);
    // (Fades in: a pop would grow it to its standing size while it's still lying down.)
    tree.container.setAlpha(0);
    scene.tweens.add({ targets: tree.container, alpha: 1, duration: 400, delay: 200 });
    this.stand = addArt(scene, t.at.x, t.at.y + 20, cfg.stand).setOrigin(0.5, 1).setDepth(DEPTH.thing + 1);
    setBaseScale(this.stand, this.stand.scaleX);
    popIn(scene, this.stand, 400);
    if (layerFor(scene)) {
      this.stand.y += LOWER_3D;
      this.standBack = addArt(scene, this.stand.x, this.stand.y, cfg.stand).setOrigin(0.5, 1).setDepth(DEPTH.thing - 1);
      setBaseScale(this.standBack, this.standBack.scaleX);
      popIn(scene, this.standBack, 400);
      this.stand.setData(AS_3D, `${cfg.stand}-front`);
    }
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const onStand = Math.abs(pt.x - this.stand.x) < 200 && Math.abs(pt.y - (this.stand.y - 50)) < 160;
      if (tree.hits(pt.x, pt.y, 90) || onStand) this.standUp();
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showDrag(tree.middle, { x: t.at.x, y: t.at.y - 300 });
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private standUp(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const tree = this.winter.tree;
    const t = this.ctx.recipe.tree!;
    this.ctx.hand.hide();
    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: tree.container,
      x: t.at.x,
      y: t.at.y,
      angle: 0,
      scale: t.scale,
      duration: 800,
      ease: 'Back.easeOut',
      onComplete: () => {
        app.audio.playSfx('clunk');
        app.haptics.play('success');
        squash(scene, this.stand, 0.2);
        if (this.standBack) squash(scene, this.standBack, 0.2);
        puff(scene, t.at.x, t.at.y, 0xffffff, 10);
        sparkleBurst(scene, tree.middle.x, tree.middle.y, 16);
        app.voice.say(cfg.voice.done);
        this.winter.cheerBear();
        scene.time.delayedCall(1700, () => this.finish());
      },
    });
  }
}
