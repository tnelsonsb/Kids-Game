import Phaser from 'phaser';
import { addArt } from '../core/art';
import { DESIGN } from '../core/layout';
import { createChef } from '../core/ui/Chef';
import { PoseCharacter } from '../core/ui/PoseCharacter';
import { IMAGES, ignoredImageFiles, resolveImages, type ResolvedImage } from '../manifests/images';

/**
 * ART GALLERY (for grown-ups making art): open the game with ?gallery.
 * Shows every picture at its real in-game size and checks painted (PNG/WebP)
 * art for common problems:
 *   ⚠ background not transparent (e.g. a fake checkerboard painted in)
 *   ⚠ different shape than the slot it fills (it would look squashed)
 *   ⚠ too small (blurry) or much too big (slow)
 * Page 1 shows the chef and bear acting out their moves and poses.
 */
const PER_PAGE = 12;
const COLS = 4;
const CELL_W = 380;
const CELL_H = 300;

const TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '-apple-system, Segoe UI, sans-serif',
  fontSize: '20px',
  color: '#3b2417',
  align: 'center',
  wordWrap: { width: CELL_W - 20 },
};

export class GalleryScene extends Phaser.Scene {
  private page = 0;
  private items: ResolvedImage[] = [];
  private layer?: Phaser.GameObjects.Container;
  private pageTimers: Phaser.Time.TimerEvent[] = [];

  constructor() {
    super('Gallery');
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setZoom(this.scale.width / DESIGN.width > this.scale.height / DESIGN.height ? this.scale.height / DESIGN.height : this.scale.width / DESIGN.width);
    cam.centerOn(DESIGN.cx, DESIGN.cy);
    this.cameras.main.setBackgroundColor('#fff4e2');
    // Painted art first (that's what you're checking), then the built-in SVGs.
    this.items = resolveImages()
      .filter((i) => !i.key.startsWith('bg.') || !i.isSvg)
      .sort((a, b) => Number(a.isSvg) - Number(b.isSvg) || a.key.localeCompare(b.key));

    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      const pt = p.positionToCamera(cam) as Phaser.Math.Vector2;
      if (pt.y < 1080) return;
      if (pt.x < DESIGN.cx) this.show(this.page - 1);
      else this.show(this.page + 1);
    });
    this.show(0);
  }

  private get pageCount(): number {
    return 1 + Math.ceil(this.items.length / PER_PAGE);
  }

  private show(page: number): void {
    this.page = (page + this.pageCount) % this.pageCount;
    this.layer?.destroy();
    this.pageTimers.forEach((t) => t.remove());
    this.pageTimers = [];
    this.layer = this.add.container(0, 0);

    const raster = this.items.filter((i) => !i.isSvg).length;
    const header = this.add.text(
      DESIGN.cx,
      34,
      `Art gallery: page ${this.page + 1} of ${this.pageCount} · ${raster} painted (PNG/WebP), ${this.items.length - raster} built-in SVG`,
      { ...TEXT, fontSize: '26px', wordWrap: undefined },
    );
    header.setOrigin(0.5, 0);
    this.layer.add(header);

    const ignored = ignoredImageFiles();
    if (ignored.length) {
      const warn = this.add.text(DESIGN.cx, 72, `⚠ Ignored (save as PNG instead): ${ignored.join(', ')}`, {
        ...TEXT,
        color: '#c0392b',
        wordWrap: { width: 1500 },
      });
      warn.setOrigin(0.5, 0);
      this.layer.add(warn);
    }

    if (this.page === 0) this.showCharacters();
    else this.showAssets(this.items.slice((this.page - 1) * PER_PAGE, this.page * PER_PAGE));

    const nav = this.add.text(DESIGN.cx, 1130, '◀  tap here for previous page            tap here for next page  ▶', {
      ...TEXT,
      fontSize: '28px',
      wordWrap: undefined,
    });
    nav.setOrigin(0.5);
    this.layer.add(nav);
  }

  /** Page 1: characters acting out every pose. */
  private showCharacters(): void {
    const label = (x: number, y: number, text: string) => {
      const t = this.add.text(x, y, text, TEXT).setOrigin(0.5, 0);
      this.layer!.add(t);
      return t;
    };

    // Chef: the puppet chef (drawn in code by scripts/draw-art.ts).
    const chef = createChef(this, 420, 720, 0.75);
    this.layer!.add(chef.container);
    label(420, 960, 'Chef (puppet: npm run draw-art)');
    const chefActs: Array<[string, () => void]> = [
      ['wave', () => chef.wave()],
      ['cheer', () => chef.cheer()],
      ['surprised', () => chef.surprised()],
      ['tickle', () => chef.tickle()],
    ];
    const chefNow = label(420, 1000, '');
    let i = 0;
    this.pageTimers.push(
      this.time.addEvent({
        delay: 2200,
        loop: true,
        callback: () => {
          const [name, act] = chefActs[i++ % chefActs.length];
          chefNow.setText(`now: ${name}`);
          act();
        },
      }),
    );

    // Bear: cycle through its poses (painted), or say what's needed.
    const bearPoses = { idle: 'chars.bear-idle', blink: 'chars.bear-blink', chomp: 'chars.bear-chomp', happy: 'chars.bear-happy' };
    if (this.textures.exists(bearPoses.idle)) {
      const bear = new PoseCharacter(this, 1150, 640, 1, bearPoses, 180);
      this.layer!.add(bear.container);
      const names = Object.keys(bearPoses);
      const now = label(1150, 1000, '');
      let j = 0;
      this.pageTimers.push(
        this.time.addEvent({
          delay: 1200,
          loop: true,
          callback: () => {
            const pose = names[j++ % names.length];
            bear.show(pose, true);
            now.setText(`pose: ${pose}${bear.has(pose) ? '' : ' (missing, shows idle)'}`);
          },
        }),
      );
      label(1150, 960, 'Bear (painted poses)');
    } else {
      label(1150, 600, 'Bear: built-in SVG parts.\nAdd chars/bear-idle.png (and blink / chomp / happy) to switch.');
    }

    // Pose files present / missing
    const poseKeys = Object.keys(IMAGES).filter((k) => IMAGES[k].optional);
    const status = poseKeys.map((k) => `${this.textures.exists(k) ? '✓' : '·'} ${k.replace('chars.', '')}`).join('   ');
    const t = this.add.text(DESIGN.cx, 1060, status, { ...TEXT, fontSize: '18px', wordWrap: { width: 1500 } }).setOrigin(0.5, 1);
    this.layer!.add(t);
  }

  /** A grid of assets, each at its in-game size (shrunk only if it can't fit the cell). */
  private showAssets(items: ResolvedImage[]): void {
    items.forEach((item, n) => {
      const col = n % COLS;
      const row = Math.floor(n / COLS);
      const cx = 200 + col * (CELL_W + 20);
      const cy = 105 + row * (CELL_H + 14);
      const frame = this.add.rectangle(cx, cy + CELL_H / 2, CELL_W, CELL_H, item.isSvg ? 0xffffff : 0xeaf7e4).setStrokeStyle(2, 0xe5d6c6);
      this.layer!.add(frame);

      const img = addArt(this, cx, cy + 105, item.key);
      const fit = Math.min(1, (CELL_W - 30) / img.displayWidth, 190 / img.displayHeight);
      img.setScale(img.scaleX * fit, img.scaleY * fit);
      this.layer!.add(img);

      const problems = item.isSvg ? [] : this.check(item);
      const lines = [
        `${item.key}  (${item.isSvg ? 'SVG' : 'PNG'})`,
        `${item.width}×${item.height}${fit < 1 ? ` · shown at ${Math.round(fit * 100)}%` : ''}`,
        ...problems.map((p) => `⚠ ${p}`),
      ];
      if (!item.isSvg && problems.length === 0) lines.push('✓ looks good');
      const t = this.add
        .text(cx, cy + 208, lines.join('\n'), { ...TEXT, fontSize: '17px', color: problems.length ? '#c0392b' : '#3b2417' })
        .setOrigin(0.5, 0);
      this.layer!.add(t);
    });
  }

  /** Looks at a painted picture's pixels and size. */
  private check(item: ResolvedImage): string[] {
    const problems: string[] = [];
    const src = this.textures.get(item.key).getSourceImage() as HTMLImageElement;
    const w = src.naturalWidth || src.width;
    const h = src.naturalHeight || src.height;

    // Shape: should match the slot within ~4%.
    const want = item.width / item.height;
    const got = w / h;
    if (Math.abs(got / want - 1) > 0.04) {
      problems.push(`shape ${w}×${h} doesn't match ${item.width * 2}×${item.height * 2} (would look squashed)`);
    }
    // Size: about 2× the slot.
    if (w < item.width * 1.5) problems.push(`small (${w} px wide; aim for ${item.width * 2}) → may look blurry`);
    if (w > item.width * 3.2) problems.push(`very big (${w} px wide; ${item.width * 2} is enough) → slower to load`);

    // Transparency: look at the four corners.
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (g) {
      const corners = [
        [0, 0],
        [w - 8, 0],
        [0, h - 8],
        [w - 8, h - 8],
      ];
      let opaque = 0;
      let greyish = 0;
      for (const [x, y] of corners) {
        g.clearRect(0, 0, 32, 32);
        g.drawImage(src, x, y, 8, 8, 0, 0, 8, 8);
        const d = g.getImageData(0, 0, 8, 8).data;
        let a = 0;
        let grey = 0;
        for (let i = 0; i < d.length; i += 4) {
          a += d[i + 3];
          const [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
          if (Math.abs(r - gg) < 12 && Math.abs(gg - b) < 12 && r > 140) grey++;
        }
        if (a / (d.length / 4) > 200) opaque++;
        if (grey > 40) greyish++;
      }
      if (opaque >= 3) {
        problems.push(
          greyish >= 3
            ? 'background is a painted checkerboard/grey, not transparent'
            : 'background is not transparent',
        );
      }
    }
    return problems;
  }
}
