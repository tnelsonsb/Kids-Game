import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { idleWiggle, popIn, wobble } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { groundShadow } from '../../three/groundShadow';
import type { ChooseStepConfig } from '../types';
import { DEPTH } from '../Winter';
import { WinterStep } from './WinterStep';

/** The trees in the forest are a bit smaller than the one Bear takes home. */
const FOREST_SIZE = 0.62;

/**
 * PICK A TREE: a few trees stand in the snowy forest. Tap any one: "This one!" The others
 * puff away and the chosen one comes to the middle. (Every tree is the right one.)
 */
export class ChooseStep extends WinterStep<ChooseStepConfig> {
  private trees: Phaser.GameObjects.Image[] = [];

  start(): void {
    const { scene, cfg } = this;
    const t = this.ctx.recipe.tree!;
    cfg.spots.forEach((at, i) => {
      const img = addArt(scene, at.x, at.y, t.key).setOrigin(0.5, 1).setDepth(DEPTH.thing);
      const s = img.scaleX * t.scale * FOREST_SIZE;
      img.setScale(s);
      setBaseScale(img, s);
      popIn(scene, img, 150 + i * 120);
      this.onCleanup(idleWiggle(scene, img, 1600, 4200));
      groundShadow(scene, img, { width: img.width * 0.8, height: img.width * 0.17, feet: 0 });
      this.trees.push(img);
    });
    this.onCleanup(() => this.trees.forEach((tr) => tr.destroy()));
    app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isEnding) return;
      const pt = this.stagePoint(p);
      const tree = this.trees.find((tr) => Math.abs(pt.x - tr.x) < tr.displayWidth * 0.55 && pt.y < tr.y + 40 && pt.y > tr.y - tr.displayHeight - 40);
      if (tree) this.choose(tree);
    });
    this.ctx.setHint((count) => {
      const tr = this.trees[1] ?? this.trees[0];
      this.ctx.hand.showTap(tr.x, tr.y - tr.displayHeight * 0.45);
      if (count === 1 || count % 2 === 1) app.voice.say(cfg.voice.hint);
    });
  }

  private choose(tree: Phaser.GameObjects.Image): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const t = this.ctx.recipe.tree!;
    this.ctx.hand.hide();
    app.audio.playSfx('jingle');
    app.haptics.play('success');
    wobble(scene, tree, 8);
    sparkleBurst(scene, tree.x, tree.y - tree.displayHeight * 0.5, 16);
    app.voice.say(cfg.voice.done);
    this.winter.cheerBear();
    // The others puff away.
    this.trees
      .filter((o) => o !== tree)
      .forEach((o, i) =>
        scene.time.delayedCall(400 + i * 200, () => {
          puff(scene, o.x, o.y - o.displayHeight * 0.4, 0xffffff, 14);
          app.audio.playSfx('pop', { pitch: 0.9 + i * 0.1 });
          scene.tweens.add({ targets: o, scale: 0, alpha: 0, duration: 300, onComplete: () => o.setVisible(false) });
        }),
      );
    // The chosen tree becomes THE tree (the one that gets decorated), and walks to the middle.
    scene.time.delayedCall(900, () => {
      const dt = this.winter.tree;
      const s = baseScale(tree).x / (dt.image.scaleX || 1);
      dt.container.setPosition(tree.x, tree.y).setScale(s);
      tree.setVisible(false);
      scene.tweens.add({ targets: dt.container, x: t.at.x, y: t.at.y, scale: t.scale, duration: 700, ease: 'Sine.easeInOut', onComplete: () => app.audio.playSfx('crunch') });
      scene.time.delayedCall(1500, () => this.finish());
    });
  }
}
