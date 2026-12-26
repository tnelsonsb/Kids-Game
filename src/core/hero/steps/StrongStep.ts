import Phaser from 'phaser';
import { addArt } from '../../art';
import { popIn } from '../../fx/juice';
import { HoldButton } from '../../ui/HoldButton';
import { HeroStep } from './HeroStep';

/** What Tug's steps share: something every frame, and the big button to hold (a touch anywhere on the screen counts). */
export abstract class StrongStep<Cfg> extends HeroStep<Cfg> {
  protected everyFrame(fn: (dt: number, delta: number) => void): void {
    const { events } = this.scene;
    const tick = (_t: number, delta: number) => fn(Math.min(delta, 50) / 1000, Math.min(delta, 50));
    events.on(Phaser.Scenes.Events.UPDATE, tick);
    const off = () => events.off(Phaser.Scenes.Events.UPDATE, tick);
    events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.onCleanup(off);
  }

  protected holdButton(at: { key: string; x: number; y: number }, needMs: number, burstMs: number, onPress?: () => void): HoldButton {
    const { scene } = this;
    const img = addArt(scene, at.x, at.y, at.key).setDepth(620);
    const button = new HoldButton(scene, img, needMs, burstMs);
    popIn(scene, img);
    this.onInput('pointerdown', () => {
      if (this.isEnding) return;
      this.ctx.hand.hide();
      button.press();
      onPress?.();
    });
    this.onInput('pointerup', () => button.release());
    this.onCleanup(() => img.destroy());
    return button;
  }
  protected putAway(button: HoldButton): void {
    button.release();
    this.scene.tweens.killTweensOf(button.image!);
    this.scene.tweens.add({ targets: button.image, scale: 0, duration: 260, ease: 'Back.easeIn' });
  }
}
