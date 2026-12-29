import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../core/art';
import { bob, popIn, stretch, wobble } from '../core/fx/juice';
import { confettiBurst, sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { imagesWithKeys } from '../manifests/images';
import { queueImages, releaseImages } from './artLoader';
import { app } from './context';
import { allWorldActivities, homeWorlds, worldTiles, type ActivityDefinition } from './registry';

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

/** One tab per world: `from` = its first page, `count` = how many pages it has. */
interface Chapter {
  tile: string;
  from: number;
  count: number;
}

/** The whole book, world by world, in the order of the home screen (the Whoosh Squad's pages go hero by hero). */
function readBook(): { pages: Page[]; chapters: Chapter[] } {
  const pages: Page[] = [];
  const chapters: Chapter[] = [];
  for (const w of homeWorlds()) {
    const games = allWorldActivities(w.id).filter((a) => a.stickers?.length);
    if (!games.length) continue;
    chapters.push({ tile: w.tile, from: pages.length, count: games.length });
    for (const a of games) pages.push({ activity: a, stickers: [...new Set(a.stickers)].slice(0, PER_PAGE) });
  }
  return { pages, chapters };
}

/** What's new since the book was last open, and the page to open on: the newest one's. */
function whatsNew(pages: Page[]): { fresh: Set<string>; page: number } {
  const earned = app.save.progress.stickers;
  const fresh = new Set(earned.slice(Math.min(app.save.count(SEEN), earned.length)));
  const newest = earned[earned.length - 1];
  return { fresh, page: fresh.size ? Math.max(0, pages.findIndex((p) => p.stickers.includes(newest))) : 0 };
}

const stickersOf = (pages: Page[], c: Chapter | undefined): string[] => (c ? pages.slice(c.from, c.from + c.count).flatMap((p) => p.stickers) : []);

/** What has to be loaded before the book opens: the tabs, and the stickers of the world it opens on. */
export function stickerBookPictures(): string[] {
  const { pages, chapters } = readBook();
  const { page } = whatsNew(pages);
  return [...worldTiles(), ...stickersOf(pages, chapters.find((c) => page < c.from + c.count))];
}

/**
 * THE STICKER BOOK: one page per game (pizza, cupcakes... fire truck...). Along the bottom,
 * one big tab per WORLD (a tab per game became too small to tap): it jumps to that world's
 * first page, and another tap on it goes to its next page. The arrows turn every page. Earned
 * stickers are stuck in; faint dashed circles show the ones still to collect.
 *
 * - It opens on the page of the NEWEST sticker, which flies in and lands on its spot.
 * - A page with every sticker gets a gold star (and a world's tab a little one, once all its pages are full).
 * - Only one world's stickers are in memory: another world's load when one of its pages opens
 *   (they pop in as soon as they're there), and the last ones are freed.
 * - Tapping a sticker wiggles it and says the game's name ("Pizza!").
 * No text anywhere.
 */
export class StickerBookScene extends BaseScene {
  private page = 0;
  private pages: Page[] = [];
  private layer?: Phaser.GameObjects.Container;
  private arrows: Phaser.GameObjects.Image[] = [];
  private chapters: Chapter[] = [];
  /** The pages on screen (the open one, and any still sliding away), and which tab each belongs to. */
  private showing = new Map<Phaser.GameObjects.Container, number>();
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
    ({ pages: this.pages, chapters: this.chapters } = readBook());
    // What's new since last time? Open on the page of the newest one.
    ({ fresh: this.fresh, page: this.page } = whatsNew(this.pages));
    this.showing.clear();
    void app.save.setCount(SEEN, app.save.progress.stickers.length);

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
    if (old) this.tweens.add({ targets: old, x: -dir * 300, alpha: 0, duration: 250, onComplete: () => {
      old.destroy();
      this.showing.delete(old);
      this.freeStickers();
    } });
    this.showPage(false, dir);
  }

  /** Runs `then` once the open world's stickers are loaded (at once if they are there already). */
  private withStickers(then: () => void): void {
    const keys = stickersOf(this.pages, this.chapters[this.chapterNow()]);
    if (keys.every((k) => this.textures.exists(k))) return then();
    queueImages(this, imagesWithKeys(keys));
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      then();
      this.freeStickers(); // (the child may have gone on to another world meanwhile)
    });
    this.load.start(); // (does nothing if it's still busy: then these simply join in)
  }

  /** Frees the stickers of every world that isn't on screen any more. */
  private freeStickers(): void {
    const keep = new Set([...this.showing.values()].flatMap((c) => stickersOf(this.pages, this.chapters[c])));
    releaseImages(this, this.pages.flatMap((p) => p.stickers).filter((k) => !keep.has(k)));
  }

  private showPage(first: boolean, dir = 1): void {
    const earned = new Set(app.save.progress.stickers);
    const page = this.pages[this.page];
    const layer = this.add.container(first ? 0 : dir * 300, 0).setDepth(10);
    if (!first) layer.setAlpha(0);
    this.layer = layer;
    this.showing.set(layer, this.chapterNow());
    if (!page) return;

    // The spots: faint dashed circles.
    page.stickers.forEach((_, i) => {
      const { x, y } = this.spot(i);
      const spot = this.add.graphics();
      spot.lineStyle(6, 0xd9c7a8, 1);
      for (let a = 0; a < 24; a += 2) spot.beginPath().arc(x, y, SLOT * 0.46, (a / 24) * Math.PI * 2, ((a + 1) / 24) * Math.PI * 2).strokePath();
      layer.add(spot);
    });
    // The stickers earned so far, stuck in (new ones fly in, but only when the book opens).
    const mine = page.stickers.filter((k) => earned.has(k));
    const arriving = first ? mine.filter((k) => this.fresh.has(k)) : [];
    this.withStickers(() => {
      if (!layer.active) return; // (this page was turned already)
      for (const key of mine) if (this.textures.exists(key)) this.stickIn(page, layer, key, first, arriving.indexOf(key));
    });

    // A whole page collected: a gold star at the top of the book.
    if (page.stickers.every((k) => earned.has(k))) {
      const justFinished = arriving.length > 0;
      const star = addArt(this, DESIGN.cx, BOOK_Y - 405, 'chars.gold-star');
      setBaseScale(star, star.scaleX * 1.5);
      layer.add(star);
      const delay = justFinished ? 900 + arriving.length * 700 + 300 : first ? 700 : 200;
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

  /** Where spot `i` is. Left page: spots 0-3, right page: 4-7, each page a 2 x 2 grid. */
  private spot(i: number): { x: number; y: number } {
    const j = i % 4;
    return { x: DESIGN.cx + (i < 4 ? -1 : 1) * 320 + ((j % 2) - 0.5) * (SLOT + 30), y: BOOK_Y + (Math.floor(j / 2) - 0.5) * (SLOT + 70) };
  }

  /** Puts one sticker on its spot. `turn` = its turn to fly in (-1 = it doesn't, it just pops up). */
  private stickIn(page: Page, layer: Phaser.GameObjects.Container, key: string, first: boolean, turn: number): void {
    const i = page.stickers.indexOf(key);
    const { x, y } = this.spot(i);
    const s = addArt(this, x, y, key).setAngle(Phaser.Math.Between(-8, 8));
    setBaseScale(s, s.scaleX * 0.88);
    layer.add(s);
    if (turn >= 0) this.arrive(s, 900 + turn * 700);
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
