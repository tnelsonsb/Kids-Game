import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn } from '../../fx/juice';
import { sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { PhoneStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/**
 * THE HERO PHONE rings and hops up and down. Tap it: somebody took the birthday cake! Then the Giggle Gang runs
 * by behind her, laughing, with everything they took.
 */
export class PhoneStep extends HeroStep<PhoneStepConfig> {
  start(): void {
    const { scene, cfg, lane } = this;
    const { x, y } = cfg.phone;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    const post = addArt(scene, x, y, cfg.phone.post).setOrigin(0.5, 1).setDepth(70);
    const base = addArt(scene, 0, -86, cfg.phone.base);
    const ear = addArt(scene, 0, -178, cfg.phone.ear);
    const phone = scene.add.container(x, y - 212, [base, ear]).setDepth(71);
    popIn(scene, post);
    let ringing = true;
    let next = 0;
    const tick = () => {
      const t = scene.time.now;
      const on = ringing && t % 1500 < 800;
      if (ringing && t > next) {
        next = t - (t % 1500) + 1500;
        app.audio.playSfx('ring');
        app.haptics.play('light');
      }
      phone.y = y - 212 - (on ? 34 * Math.abs(Math.sin(t / 75)) : 0);
      phone.angle = on ? 5 * Math.sin(t / 34) : 0;
      if (ringing) ear.setPosition(0, -178 - (on ? 14 * Math.abs(Math.sin(t / 50)) : 0)).setAngle(on ? 7 * Math.sin(t / 40) : 0);
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      [post, phone].forEach((o) => o.destroy());
    });
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.stagePoint(p);
      if (!ringing) return;
      // (Only near the phone; anywhere else, she looks at it: "over there!")
      if (Phaser.Math.Distance.Between(at.x, at.y, x, y - 280) > 300) {
        lane.hero.jump();
        return;
      }
      ringing = false;
      this.answer(ear, x, y);
    });
    this.ctx.setHint((count) => {
      if (!ringing) return;
      this.ctx.hand.showTap(x + 20, y - 270);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private answer(ear: Phaser.GameObjects.Image, x: number, y: number): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    this.ctx.hand.hide();
    app.audio.playSfx('pop');
    app.haptics.play('success');
    sparkleBurst(scene, x, y - 380, 16);
    // The handset flies up and wobbles as if it's talking.
    scene.tweens.add({ targets: ear, y: -300, angle: -16, duration: 320, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: ear, angle: 6, y: -286, duration: 170, delay: 340, yoyo: true, repeat: 14 });
    app.voice.say(cfg.voice.news);
    lane.hero.crouch();
    scene.time.delayedCall(700, () => lane.hero.jump());

    const { took, mole } = this.ctx.recipe.lane!;
    scene.time.delayedCall(3600, () => {
      app.voice.say(cfg.voice.moles, { interrupt: false });
      lane.moles.forEach((m, i) => {
        m.container.setVisible(true).setPosition(VIEW_EDGE.left - 200 - i * 60, lane.at.roofY - 90).setDepth(60).setScale(mole.scale);
        m.hold(took[i].key, took[i].scale);
        m.running = true;
        m.laugh(9000);
        scene.tweens.add({ targets: m.container, x: VIEW_EDGE.right + 260, duration: 4300, delay: i * 520 });
        scene.time.delayedCall(500 + i * 900, () => app.audio.playSfx('giggle', { pitch: 1.1 + i * 0.12 }));
      });
      scene.time.delayedCall(2600, () => {
        lane.hero.happy(true);
        lane.hero.jump();
      });
      scene.time.delayedCall(4700, () => {
        lane.hero.happy(false);
        this.finish();
      });
    });
  }
}
