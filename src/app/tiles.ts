import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../core/art';
import { bob, breathe, popIn, stretch } from '../core/fx/juice';
import { sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { app } from './context';

/**
 * Big bouncy picture tiles, shared by the home screen (one per world) and the
 * mini-hubs (one per game). Press squishes it; letting go pops, sparkles and runs
 * the action. Only the first tile tapped counts, so a flurry of taps can't start
 * two things at once.
 */
export class TileGrid {
  private leaving = false;
  readonly tiles: Phaser.GameObjects.Image[] = [];

  constructor(private scene: Phaser.Scene) {}

  /**
   * Lay out tiles in a centered grid: one row for up to 3, then rows of up to 3
   * (2 x 2 for four), and rows of 4 from seven tiles on (4 and 3). `cx`/`cy` = middle of the grid, `gap` = distance between tiles.
   */
  static layout(count: number, cx: number, cy: number, gap: number): Array<{ x: number; y: number; scale: number }> {
    const perRow = count <= 3 ? count : count > 6 ? 4 : Math.min(3, Math.ceil(count / 2));
    const rows = Math.ceil(count / Math.max(1, perRow));
    const shrink = rows > 2 ? 0.8 : perRow > 3 ? 0.96 : 1;
    const spots: Array<{ x: number; y: number; scale: number }> = [];
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, count - row * perRow);
      const col = i % perRow;
      spots.push({
        x: cx + (col - (inRow - 1) / 2) * gap * shrink,
        y: cy + (row - (rows - 1) / 2) * gap * 0.95 * shrink,
        scale: shrink,
      });
    }
    return spots;
  }

  /** Add one tile. `onPress` runs after the pop (unless another tile already won). */
  add(key: string, spot: { x: number; y: number; scale: number }, i: number, onPress: () => void, opts: { onDown?: () => void; leaves?: boolean } = {}): Phaser.GameObjects.Image {
    const { scene } = this;
    const tile = addArt(scene, spot.x, spot.y, key).setDepth(10);
    if (spot.scale !== 1) setBaseScale(tile, tile.scaleX * spot.scale);
    popIn(scene, tile, 250 + i * 150, 600);
    scene.time.delayedCall(900 + i * 150, () => {
      bob(scene, tile, 10, 1300 + i * 170);
      breathe(scene, tile, 0.03, 900 + i * 120);
    });
    this.pressable(tile, onPress, opts);
    this.tiles.push(tile);
    return tile;
  }

  /**
   * Make any picture pressable the same way. `leaves: false` = the tap does something
   * small (like saying "soon") and the tile stays usable.
   */
  pressable(img: Phaser.GameObjects.Image, onPress: () => void, opts: { onDown?: () => void; leaves?: boolean } = {}): void {
    const { scene } = this;
    const leaves = opts.leaves ?? true;
    img.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-img.width * 0.1, -img.height * 0.1, img.width * 1.2, img.height * 1.2),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    });
    img.on('pointerdown', () => {
      const b = baseScale(img);
      scene.tweens.add({ targets: img, scaleX: b.x * 1.1, scaleY: b.y * 0.9, duration: 90 });
      app.haptics.play('light');
    });
    img.on('pointerup', () => {
      if (this.leaving) return;
      if (leaves) this.leaving = true;
      stretch(scene, img, 0.2);
      app.audio.playSfx('pop');
      sparkleBurst(scene, img.x, img.y, leaves ? 20 : 8);
      opts.onDown?.();
      if (leaves) scene.time.delayedCall(450, onPress);
      else onPress();
    });
    img.on('pointerout', () => {
      const b = baseScale(img);
      if (!this.leaving) scene.tweens.add({ targets: img, scaleX: b.x, scaleY: b.y, duration: 120 });
    });
  }
}

/** The sticker book, bottom right, rocking gently. */
export function addStickerBook(scene: Phaser.Scene, grid: TileGrid, onPress: () => void): Phaser.GameObjects.Image {
  const book = addArt(scene, DESIGN.width - 170, 1000, 'ui.sticker-book').setDepth(10);
  popIn(scene, book, 700, 600);
  scene.time.delayedCall(1400, () =>
    scene.tweens.add({ targets: book, angle: { from: -4, to: 4 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }),
  );
  grid.pressable(book, onPress);
  return book;
}
