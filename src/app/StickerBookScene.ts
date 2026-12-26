import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../core/art';
import { bob, popIn, stretch, wobble } from '../core/fx/juice';
import { confettiBurst, sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { app } from './context';
import { allWorlds, worldActivities, type ActivityDefinition } from './registry';

/** Sticker spots per page: two pages of 2 x 2. */
const PER_PAGE = 8;
const SLOT = 220;
const BOOK_Y = 590;
const BOOK_SCALE = 0.92;
const TAB_Y = 1122;
/** Save counter: how many stickers the child had the last time the book was opened. */
const SEEN = 'book.seen';

interface Page {
  activity: ActivityDefinition;
  stickers: string[];
}

/**
 * THE STICKER BOOK: one page per game (pizza, cupcakes... fire truck...). Along the bottom,
 * one big tab per WORLD (a tab per game became too small to tap): it jumps to that world's
 * first page, and another tap on it goes to its next page. The arrows turn every page. Earned
 * stickers are stuck in; faint dashed circles show the ones still to collect.
 *
 * - It opens on the page of the NEWEST sticker, which flies in and lands on its spot.
 * - A page with every sticker gets a gold star (and a world's tab a little one, once all its pages are full).
 * - Tapping a sticker wiggles it and says the game's name ("Pizza!").
 * No text anywhere.
 */
export class StickerBookScene extends BaseScene {
  private page = 0;
  private pages: Page[] = [];
  private layer?: Phaser.GameObjects.Container;
  private arrows: Phaser.GameObjects.Image[] = [];
  /** One tab per world: `from` = its first page, `count` = how many pages it has. */
  private chapters: Array<{ tile: string; from: number; count: number }> = [];
  private tabs: Phaser.GameObjects.Image[] = [];
  private tabStars: Phaser.GameObjects.Image[] = [];
  /** Stickers earned since the book was last opened (they fly in). */
  private fresh = new Set<string>();

  constructor() {
    super('Stickers');
  }

  create(): void {
    this.setupScene({ music: 'title' });
    addBackdrop(this);
    // World by world, in the order of the home screen.
    this.pages = [];
    this.chapters = [];
    for (const w of allWorlds()) {
      const games = worldActivities(w.id).filter((a) => a.stickers?.length);
      if (!games.length) continue;
      this.chapters.push({ tile: w.tile, from: this.pages.length, count: games.length });
      for (const a of games) this.pages.push({ activity: a, stickers: [...new Set(a.stickers)].slice(0, PER_PAGE) });
    }

    // What's new since last time? Open on the page of the newest one.
    const earned = app.save.progress.stickers;
    const seen = Math.min(app.save.count(SEEN), earned.length);
    this.fresh = new Set(earned.slice(seen));
    const newest = earned[earned.length - 1];
    const newestPage = this.fresh.size ? this.pages.findIndex((p) => p.stickers.includes(newest)) : -1;
    this.page = Math.max(0, newestPage);
    void app.save.setCount(SEEN, earned.length);

    const book = addArt(this, DESIGN.cx, BOOK_Y, 'ui.book');
    setBaseScale(book, book.scaleX * BOOK_SCALE);
    popIn(this, book, 0, 500);

    const home = addArt(this, 110, 100, 'ui.home-button').setDepth(50);
    setBaseScale(home, home.scaleX * 0.55);
    popIn(this, home, 300);
    this.tap(home, () => this.goTo('Home'));

    const prev = addArt(this, 66, BOOK_Y, 'ui.arrow').setDepth(50).setFlipX(true);
    const next = addArt(this, DESIGN.width - 66, BOOK_Y, 'ui.arrow').setDepth(50);
    this.arrows = [prev, next];
    this.tap(prev, () => this.turnTo(this.page - 1));
    this.tap(next, () => this.turnTo(this.page + 1));

    this.makeTabs();
    this.showPage(true);

    this.useIdleHint({
      firstDelayMs: 6000,
      repeatMs: 9000,
      onHint: (n) => {
        const nextTab = this.tabs[(this.chapterNow() + 1) % this.tabs.length];
        if (n % 2 === 0 && nextTab) this.hand.showTap(nextTab.x, nextTab.y);
        else if (this.arrows[1].visible) this.hand.showTap(this.arrows[1].x, this.arrows[1].y);
        else this.hand.showTap(home.x + 30, home.y + 30);
      },
    });
  }

  // --- the tabs along the bottom: one picture per world -------------------------------------

  /** The tab the open page belongs to. */
  private chapterNow(): number {
    return this.chapters.findIndex((c) => this.page < c.from + c.count);
  }

  private makeTabs(): void {
    this.tabs = [];
    this.tabStars = [];
    const gap = Math.min(165, (DESIGN.width - 260) / Math.max(1, this.chapters.length));
    this.chapters.forEach((c, i) => {
      const x = DESIGN.cx + (i - (this.chapters.length - 1) / 2) * gap;
      const size = gap * 0.8;
      const tab = addArt(this, x, TAB_Y, c.tile).setDepth(40);
      setBaseScale(tab, tab.scaleX * (size / tab.displayWidth));
      popIn(this, tab, 400 + i * 50, 400);
      // (Already in this world? Then on to its next page, and round again.)
      this.tap(tab, () => this.turnTo(this.chapterNow() === i ? c.from + ((this.page - c.from + 1) % c.count) : c.from), 1.05);
      this.tabs.push(tab);
      // A little gold star on the tab's corner once every page of that world is full.
      const star = addArt(this, x + size * 0.42, TAB_Y - size * 0.42, 'chars.gold-star').setDepth(41);
      star.setScale(star.scaleX * 0.5);
      star.setVisible(false);
      this.tabStars.push(star);
    });
    this.updateTabs();
  }

  private updateTabs(): void {
    const earned = new Set(app.save.progress.stickers);
    const now = this.chapterNow();
    this.tabs.forEach((tab, i) => {
      const on = i === now;
      const b = baseScale(tab);
      const { from, count } = this.chapters[i];
      this.tweens.killTweensOf(tab);
      this.tweens.add({ targets: tab, y: on ? TAB_Y - 18 : TAB_Y, scaleX: b.x * (on ? 1.2 : 1), scaleY: b.y * (on ? 1.2 : 1), duration: 220, ease: 'Back.easeOut' });
      tab.setAlpha(on ? 1 : 0.8);
      this.tabStars[i].setVisible(this.pages.slice(from, from + count).every((p) => p.stickers.every((k) => earned.has(k))));
    });
  }

  // --- pages ---------------------------------------------------------------------------------

  private turnTo(to: number): void {
    to = Phaser.Math.Clamp(to, 0, this.pages.length - 1);
    if (to === this.page) return;
    const dir = to > this.page ? 1 : -1;
    this.page = to;
    app.audio.playSfx('whoosh');
    const old = this.layer;
    if (old) this.tweens.add({ targets: old, x: -dir * 300, alpha: 0, duration: 250, onComplete: () => old.destroy() });
    this.showPage(false, dir);
  }

  private showPage(first: boolean, dir = 1): void {
    const earned = new Set(app.save.progress.stickers);
    const page = this.pages[this.page];
    const layer = this.add.container(first ? 0 : dir * 300, 0).setDepth(10);
    if (!first) layer.setAlpha(0);
    this.layer = layer;
    if (!page) return;

    let arriving = 0;
    page.stickers.forEach((key, i) => {
      // Left page: spots 0-3, right page: 4-7, each page a 2 x 2 grid.
      const side = Math.floor(i / 4);
      const j = i % 4;
      const x = DESIGN.cx + (side ? 1 : -1) * 320 + ((j % 2) - 0.5) * (SLOT + 30);
      const y = BOOK_Y + (Math.floor(j / 2) - 0.5) * (SLOT + 70);
      // The spot: a faint dashed circle.
      const spot = this.add.graphics();
      spot.lineStyle(6, 0xd9c7a8, 1);
      for (let a = 0; a < 24; a += 2) spot.beginPath().arc(x, y, SLOT * 0.46, (a / 24) * Math.PI * 2, ((a + 1) / 24) * Math.PI * 2).strokePath();
      layer.add(spot);
      if (!earned.has(key)) return;

      const s = addArt(this, x, y, key).setAngle(Phaser.Math.Between(-8, 8));
      setBaseScale(s, s.scaleX * 0.88);
      layer.add(s);
      if (first && this.fresh.has(key)) this.arrive(s, 900 + arriving++ * 700);
      else popIn(this, s, (first ? 500 : 150) + i * 90, 450);

      s.setInteractive();
      s.on('pointerup', () => {
        stretch(this, s, 0.2);
        wobble(this, s, 12);
        app.audio.playSfx('sparkle');
        sparkleBurst(this, s.x, s.y, 14);
        if (page.activity.nameVoice) app.voice.say(page.activity.nameVoice);
      });
      // Now and then a sticker wiggles to say hello.
      this.time.addEvent({
        delay: Phaser.Math.Between(2500, 5000),
        loop: true,
        callback: () => s.active && Math.random() < 0.3 && wobble(this, s, 6),
      });
    });

    // A whole page collected: a gold star at the top of the book.
    if (page.stickers.every((k) => earned.has(k))) {
      const justFinished = first && arriving > 0;
      const star = addArt(this, DESIGN.cx, BOOK_Y - 405, 'chars.gold-star');
      setBaseScale(star, star.scaleX * 1.5);
      layer.add(star);
      const delay = justFinished ? 900 + arriving * 700 + 300 : first ? 700 : 200;
      popIn(this, star, delay, 600);
      this.time.delayedCall(delay + 600, () => star.active && bob(this, star, 8, 1100));
      if (justFinished) {
        this.time.delayedCall(delay, () => {
          app.audio.playSfx('cheer');
          confettiBurst(this, DESIGN.cx, BOOK_Y - 380, 60);
          app.voice.say('stickers.pageDone');
        });
      }
    }

    if (!first) this.tweens.add({ targets: layer, x: 0, alpha: 1, duration: 300, ease: 'Cubic.easeOut' });
    this.arrows[0].setVisible(this.page > 0);
    this.arrows[1].setVisible(this.page < this.pages.length - 1);
    this.updateTabs();
  }

  /** A new sticker flies in big from the top, spinning, and lands on its spot. */
  private arrive(s: Phaser.GameObjects.Image, delay: number): void {
    const to = { x: s.x, y: s.y, angle: s.angle };
    const b = baseScale(s);
    s.setPosition(DESIGN.cx, 160).setScale(b.x * 1.6).setAngle(-30).setAlpha(0);
    this.tweens.add({
      targets: s,
      ...to,
      scaleX: b.x,
      scaleY: b.y,
      alpha: 1,
      delay,
      duration: 750,
      ease: 'Back.easeOut',
      onStart: () => app.audio.playSfx('whoosh'),
      onComplete: () => {
        app.audio.playSfx('pop');
        app.audio.playSfx('sparkle');
        app.haptics.play('light');
        sparkleBurst(this, s.x, s.y, 24);
        stretch(this, s, 0.2);
      },
    });
  }

  /** A big, forgiving tap target with a squish. */
  private tap(img: Phaser.GameObjects.Image, onTap: () => void, reach = 1.3): void {
    img.setInteractive({
      hitArea: new Phaser.Geom.Circle(img.width / 2, img.height / 2, (img.width / 2) * reach),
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
