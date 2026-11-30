import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../core/art';
import { bob, breathe, popIn, stretch } from '../core/fx/juice';
import { sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef } from '../core/ui/Chef';
import { app } from './context';
import { releaseFoodImages } from './artLoader';
import { hubActivities } from './registry';

const TILE_Y = 520;
const TILE_GAP = 380;

/**
 * THE KITCHEN HUB: one big bouncing picture tile per food (from the activity
 * registry, so a new food appears here by itself), plus the sticker book.
 * The chef keeps the child company and asks what to make.
 */
export class HubScene extends BaseScene {
  constructor() {
    super('Hub');
  }

  create(): void {
    this.setupScene({ music: 'title' });
    // Back at the hub: free the last food's pictures (they reload when it's picked again).
    releaseFoodImages(this);
    addBackdrop(this);

    const chef = createChef(this, 200, 860, 0.62).setDepth(20);
    popIn(this, chef.container, 200, 600);
    this.time.delayedCall(700, () => chef.wave());
    this.time.delayedCall(400, () => app.voice.say('hub.hello', { interrupt: false }));

    let leaving = false;
    const pressable = (img: Phaser.GameObjects.Image, onPress: () => void) => {
      img.setInteractive({
        hitArea: new Phaser.Geom.Rectangle(-img.width * 0.1, -img.height * 0.1, img.width * 1.2, img.height * 1.2),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      });
      img.on('pointerdown', () => {
        const b = baseScale(img);
        this.tweens.add({ targets: img, scaleX: b.x * 1.1, scaleY: b.y * 0.9, duration: 90 });
        app.haptics.play('light');
      });
      img.on('pointerup', () => {
        if (leaving) return;
        leaving = true;
        stretch(this, img, 0.2);
        app.audio.playSfx('pop');
        sparkleBurst(this, img.x, img.y, 20);
        chef.cheer();
        this.time.delayedCall(450, onPress);
      });
      img.on('pointerout', () => {
        const b = baseScale(img);
        if (!leaving) this.tweens.add({ targets: img, scaleX: b.x, scaleY: b.y, duration: 120 });
      });
    };

    // One tile per food: a single row for up to 3, then a grid (2 x 2 for four foods).
    const foods = hubActivities();
    const perRow = foods.length <= 3 ? foods.length : Math.min(3, Math.ceil(foods.length / 2));
    const rows = Math.ceil(foods.length / Math.max(1, perRow));
    const shrink = rows > 2 ? 0.8 : 1;
    const tiles: Phaser.GameObjects.Image[] = [];
    foods.forEach((a, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, foods.length - row * perRow);
      const col = i % perRow;
      const x = DESIGN.cx + 120 + (col - (inRow - 1) / 2) * TILE_GAP * shrink;
      const y = TILE_Y - (rows - 1) * 180 + row * 360 * shrink;
      const tile = addArt(this, x, y, a.icon).setDepth(10);
      if (shrink !== 1) setBaseScale(tile, tile.scaleX * shrink);
      popIn(this, tile, 250 + i * 150, 600);
      this.time.delayedCall(900 + i * 150, () => {
        bob(this, tile, 10, 1300 + i * 170);
        breathe(this, tile, 0.03, 900 + i * 120);
      });
      pressable(tile, () => {
        this.goTo('Loading', { target: a.entryScene, groups: a.art }); // (goTo stops any voice, so speak after it)
        if (a.nameVoice) app.voice.say(a.nameVoice);
      });
      tiles.push(tile);
    });

    // The sticker book, bottom right.
    const book = addArt(this, DESIGN.width - 170, 1000, 'ui.sticker-book').setDepth(10);
    popIn(this, book, 700, 600);
    this.time.delayedCall(1400, () => this.tweens.add({ targets: book, angle: { from: -4, to: 4 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
    pressable(book, () => {
      this.goTo('Stickers');
      app.voice.say('hub.stickers');
    });

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (chef.hitTest(p.x, p.y)) chef.tickle();
    });

    this.useIdleHint({
      firstDelayMs: 5000,
      repeatMs: 8000,
      onHint: (count) => {
        const t = tiles[count % Math.max(1, tiles.length)];
        if (t) this.hand.showTap(t.x + 60, t.y + 60);
        if (count % 2 === 1) app.voice.say('hub.pick');
      },
    });
  }
}
