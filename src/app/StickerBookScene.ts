import Phaser from 'phaser';
import { addArt, baseScale } from '../core/art';
import { popIn, stretch, wobble } from '../core/fx/juice';
import { sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { app } from './context';
import { allStickers } from './registry';

/** Sticker spots per open book (two pages of 2 x 2). */
const PER_SPREAD = 8;
const SLOT = 230;
const BOOK_Y = 640;

/**
 * THE STICKER BOOK: every sticker the games can award, with the ones the child
 * has earned stuck in, and faint outlines for the ones still to collect. Tapping a
 * sticker makes it wiggle and sparkle. Arrows turn the page; home goes back.
 * No text anywhere.
 */
export class StickerBookScene extends BaseScene {
  private spread = 0;
  private layer?: Phaser.GameObjects.Container;
  private arrows: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Stickers');
  }

  create(): void {
    this.setupScene({ music: 'title' });
    addBackdrop(this);
    this.spread = 0;

    const book = addArt(this, DESIGN.cx, BOOK_Y, 'ui.book');
    popIn(this, book, 0, 500);

    const home = addArt(this, 120, 110, 'ui.home-button').setDepth(50);
    home.setScale(home.scaleX * 0.62);
    popIn(this, home, 300);
    this.tap(home, () => this.goTo('Home'));

    const prev = addArt(this, 70, BOOK_Y, 'ui.arrow').setDepth(50).setFlipX(true);
    const next = addArt(this, DESIGN.width - 70, BOOK_Y, 'ui.arrow').setDepth(50);
    this.arrows = [prev, next];
    this.tap(prev, () => this.turn(-1));
    this.tap(next, () => this.turn(1));

    this.showSpread(true);

    this.useIdleHint({
      firstDelayMs: 6000,
      repeatMs: 9000,
      onHint: () => {
        const n = this.arrows[1];
        if (n.visible) this.hand.showTap(n.x, n.y);
        else this.hand.showTap(home.x + 30, home.y + 30);
      },
    });
  }

  private get spreads(): number {
    return Math.max(1, Math.ceil(allStickers().length / PER_SPREAD));
  }

  private turn(dir: number): void {
    const to = Phaser.Math.Clamp(this.spread + dir, 0, this.spreads - 1);
    if (to === this.spread) return;
    this.spread = to;
    app.audio.playSfx('whoosh');
    const old = this.layer;
    if (old) this.tweens.add({ targets: old, x: -dir * 300, alpha: 0, duration: 250, onComplete: () => old.destroy() });
    this.showSpread(false, dir);
  }

  private showSpread(first: boolean, dir = 1): void {
    const earned = new Set(app.save.progress.stickers);
    const all = allStickers();
    const items = all.slice(this.spread * PER_SPREAD, (this.spread + 1) * PER_SPREAD);
    const layer = this.add.container(first ? 0 : dir * 300, 0).setDepth(10);
    if (!first) layer.setAlpha(0);
    this.layer = layer;

    items.forEach((key, i) => {
      // Left page: spots 0-3, right page: 4-7, each page a 2 x 2 grid.
      const page = Math.floor(i / 4);
      const j = i % 4;
      const x = DESIGN.cx + (page ? 1 : -1) * 345 + ((j % 2) - 0.5) * (SLOT + 30);
      const y = BOOK_Y + (Math.floor(j / 2) - 0.5) * (SLOT + 70);
      // The spot: a faint dashed circle.
      const spot = this.add.graphics();
      spot.lineStyle(6, 0xd9c7a8, 1);
      for (let a = 0; a < 24; a += 2) spot.beginPath().arc(x, y, SLOT * 0.46, (a / 24) * Math.PI * 2, ((a + 1) / 24) * Math.PI * 2).strokePath();
      layer.add(spot);
      if (!earned.has(key)) return;
      const s = addArt(this, x, y, key).setAngle(Phaser.Math.Between(-8, 8));
      s.setScale(s.scaleX * 0.9);
      layer.add(s);
      popIn(this, s, (first ? 500 : 150) + i * 90, 450);
      s.setInteractive();
      s.on('pointerup', () => {
        stretch(this, s, 0.2);
        wobble(this, s, 12);
        app.audio.playSfx('sparkle');
        sparkleBurst(this, s.x, s.y, 14);
      });
      // Now and then a sticker wiggles to say hello.
      this.time.addEvent({
        delay: Phaser.Math.Between(2500, 5000),
        loop: true,
        callback: () => s.active && Math.random() < 0.3 && wobble(this, s, 6),
      });
    });
    if (!first) this.tweens.add({ targets: layer, x: 0, alpha: 1, duration: 300, ease: 'Cubic.easeOut' });

    this.arrows[0].setVisible(this.spread > 0);
    this.arrows[1].setVisible(this.spread < this.spreads - 1);
  }

  /** A big, forgiving tap target with a squish. */
  private tap(img: Phaser.GameObjects.Image, onTap: () => void): void {
    img.setInteractive({
      hitArea: new Phaser.Geom.Circle(img.width / 2, img.height / 2, (img.width / 2) * 1.3),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
    });
    img.on('pointerup', () => {
      const b = baseScale(img);
      this.tweens.add({ targets: img, scaleX: b.x * 1.15, scaleY: b.y * 0.85, duration: 90, yoyo: true });
      app.audio.playSfx('pop');
      onTap();
    });
  }
}
