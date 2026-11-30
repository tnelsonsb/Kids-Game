import Phaser from 'phaser';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef } from '../core/ui/Chef';
import { PuppetBear } from '../core/ui/PuppetBear';
import { app } from './context';

const TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '-apple-system, Segoe UI, sans-serif',
  fontSize: '26px',
  color: '#3b2417',
};

/**
 * PUPPET TEST BENCH (grown-ups only): open the game with ?lab.
 * The chef and the bear with buttons that make them act. Drag around the screen:
 * the bear watches your finger (as he watches the food in the serve step).
 */
export class LabScene extends BaseScene {
  constructor() {
    super('Lab');
  }

  create(): void {
    this.setupScene({ music: 'kitchen' });
    addBackdrop(this, 'bg.kitchen', 0);

    const chef = createChef(this, 450, 640, 0.75);
    const bear = new PuppetBear(this, 1150, 640);
    this.data.set('chef', chef); // for testing from the browser console
    this.data.set('bear', bear);

    const row = (y: number, actions: [string, () => void][]) =>
      actions.forEach(([label, fn], i) => {
        const x = 150 + i * 185;
        const bg = this.add.rectangle(x, y, 170, 56, 0xffffff, 0.9).setStrokeStyle(4, 0x4a2c1d).setInteractive({ useHandCursor: true });
        this.add.text(x, y, label, TEXT).setOrigin(0.5);
        bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, fn);
      });
    row(60, [
      ['chef wave', () => chef.wave()],
      ['chef cheer', () => chef.cheer()],
      ['talk', () => app.voice.say('chef.hello')],
      ['surprised', () => chef.surprised()],
      ['tickle', () => chef.tickle()],
      ['sleep', () => chef.sleep()],
      ['reset', () => this.scene.restart()],
    ]);
    row(130, [
      ['bear reach', () => bear.reach(true)],
      ['bear chomp', () => (bear.reach(false), bear.mouthOpen(), bear.nod(), this.time.delayedCall(200, () => bear.mouthClosed()))],
      ['bear happy', () => bear.happy()],
      ['bear normal', () => bear.normal()],
    ]);

    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      const pt = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (p.isDown) bear.watch(pt.x, pt.y);
    });
    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      bear.stopWatching();
      const pt = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (chef.hitTest(pt.x, pt.y)) chef.tickle();
    });
  }
}
