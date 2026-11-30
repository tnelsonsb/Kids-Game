import Phaser from 'phaser';
import { addArt } from '../core/art';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef } from '../core/ui/Chef';
import { app } from './context';

const TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '-apple-system, Segoe UI, sans-serif',
  fontSize: '28px',
  color: '#3b2417',
};

/**
 * ART TEST BENCH (grown-ups only): open the game with ?lab.
 * The chef in the middle, with buttons that make him act (tap him to tickle).
 * Below: the game's current pepperoni and dough (left) next to experiments (right,
 * drawn by scripts/draw-art.ts into images/lab/).
 */
export class LabScene extends BaseScene {
  constructor() {
    super('Lab');
  }

  create(): void {
    this.setupScene({ music: 'kitchen' });
    addBackdrop(this, 'bg.kitchen', 0);

    const chef = createChef(this, 800, 560, 0.75);
    this.data.set('chef', chef); // for testing from the browser console

    const food = (x: number, dough: string, pep: string, label: string) => {
      const add = (px: number, py: number, key: string, size: number) => addArt(this, px, py, key).setDisplaySize(size, size);
      add(x - 80, 1010, dough, 250);
      add(x - 80, 1000, pep, 55);
      add(x + 120, 1010, pep, 140);
      this.add.text(x, 860, label, TEXT).setOrigin(0.5);
    };
    food(330, 'pizza.dough-flat', 'pizza.topping-pepperoni', 'food now');
    food(1270, 'lab.dough-flat', 'lab.pepperoni', 'food experiment');

    const actions: [string, () => void][] = [
      ['wave', () => chef.wave()],
      ['cheer', () => chef.cheer()],
      ['talk', () => app.voice.say('chef.hello')],
      ['surprised', () => chef.surprised()],
      ['tickle', () => chef.tickle()],
      ['sleep', () => chef.sleep()],
      ['reset', () => this.scene.restart()],
    ];
    actions.forEach(([label, fn], i) => {
      const x = 240 + i * 190;
      const bg = this.add.rectangle(x, 70, 170, 64, 0xffffff, 0.9).setStrokeStyle(4, 0x4a2c1d).setInteractive({ useHandCursor: true });
      this.add.text(x, 70, label, TEXT).setOrigin(0.5);
      bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, fn);
    });

    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      const pt = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (chef.hitTest(pt.x, pt.y)) chef.tickle();
    });
  }
}
