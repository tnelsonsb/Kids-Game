import type Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import type { Buildable } from '../decorate/types';
import type { PuppetBear } from '../ui/PuppetBear';
import type { HouseSpec } from './types';

type P = { x: number; y: number };

/**
 * THE HOUSE being built on the cement floor: one container (0, 0 = the middle of the
 * bottom of its walls). The crane puts blocks into it; the inside (seen through the
 * windows) appears with the first one. Painting tints every "paint" block at once and
 * decorations stick on top, so the shared paint and decorate steps work on it just
 * like on a vehicle. Bear can stand inside, peeking out of a window.
 */
export class House implements Buildable {
  readonly container: Phaser.GameObjects.Container;
  private inside?: Phaser.GameObjects.Image;
  private paintables: Phaser.GameObjects.Image[] = [];
  private stickers: Phaser.GameObjects.Container;
  /** Every block and decoration put on so far, by picture key (the move-in looks for the door) and block id. */
  readonly stuck: Array<{ key: string; id?: string; img: Phaser.GameObjects.Image }> = [];
  color: number;
  painted = false;

  constructor(
    private scene: Phaser.Scene,
    private spec: HouseSpec,
  ) {
    this.container = scene.add.container(spec.at.x, spec.at.y).setDepth(55);
    setBaseScale(this.container, 1);
    this.color = spec.primer;
    this.stickers = scene.add.container(0, 0);
    if (spec.inside) {
      this.inside = addArt(scene, spec.inside.at.x, spec.inside.at.y, spec.inside.key).setVisible(false);
      this.container.add(this.inside);
    }
    this.container.add(this.stickers);
  }

  get middle(): P {
    return this.toWorld(this.spec.middle.x, this.spec.middle.y);
  }

  /** A block is on (no animation): it goes under the decorations. */
  place(key: string, at: P, paint = false, id?: string): Phaser.GameObjects.Image {
    this.inside?.setVisible(true);
    const img = addArt(this.scene, at.x, at.y, key);
    if (paint) {
      img.setTint(this.color);
      this.paintables.push(img);
    }
    this.container.addAt(img, this.container.getIndex(this.stickers));
    this.stuck.push({ key, id, img });
    return img;
  }

  /** The block the crane put on with this id. */
  block(id: string): Phaser.GameObjects.Image | undefined {
    return this.stuck.find((s) => s.id === id)?.img;
  }

  /** Bear goes inside: just in front of the inside wall, behind the walls (he peeks out of a window). */
  takeIn(bear: PuppetBear, at: P, scale: number): void {
    this.container.addAt(bear.container, this.inside ? this.container.getIndex(this.inside) + 1 : 0);
    bear.container.setPosition(at.x, at.y).setScale(scale).setAlpha(1);
    setBaseScale(bear.container, scale);
  }

  paint(color: number): void {
    this.color = color;
    this.painted = true;
    for (const img of this.paintables) img.setTint(color);
  }

  stick(key: string, x: number, y: number, scale: number, angle = 0): Phaser.GameObjects.Image {
    const img = addArt(this.scene, x, y, key).setAngle(angle);
    img.setScale(img.scaleX * scale);
    setBaseScale(img, img.scaleX);
    this.stickers.add(img);
    this.stuck.push({ key, img });
    return img;
  }

  toLocal(x: number, y: number): P {
    return { x: x - this.container.x, y: y - this.container.y };
  }

  toWorld(x: number, y: number): P {
    return { x: this.container.x + x, y: this.container.y + y };
  }

  hits(x: number, y: number, pad = 0): boolean {
    const l = this.toLocal(x, y);
    const b = this.spec.hitBox;
    return l.x > b.x - pad && l.x < b.x + b.w + pad && l.y > b.y - pad && l.y < b.y + b.h + pad;
  }
}
