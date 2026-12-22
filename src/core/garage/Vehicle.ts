import Phaser from 'phaser';
import { imageSize } from '../../manifests/images';
import { addArt, setBaseScale } from '../art';
import { type Bear, createBear } from '../ui/Bear';
import type { Buildable } from '../decorate/types';
import { layerFor } from '../three/mode';
import { setToy, type Toy } from '../three/Model3D';
import type { VehiclePiece, VehicleRecipe } from './types';

/** In 3D: how vehicles are turned (the lift is photographed the same way: scripts/models/look.ts). */
export const VEHICLE_3D: Toy = { yaw: -0.28, pitch: 0.14, side: 1.05, seat: -0.2 };

/**
 * THE VEHICLE being built: one container (its middle = 0, 0) holding every piece put
 * on so far. Pieces stack in the order they're added; accessories go in a layer on
 * top. Painting tints every "paint" piece at once. Bear can sit in the driver's seat
 * (just in front of the "seat" piece, behind the body, so he shows through the window).
 */
export class Vehicle implements Buildable {
  readonly container: Phaser.GameObjects.Container;
  readonly wheels: Phaser.GameObjects.Image[] = [];
  readonly flashers: Array<{ img: Phaser.GameObjects.Image; colors: number[] }> = [];
  /** Hose / water point etc. can be found by piece key. */
  readonly byKey = new Map<string, Phaser.GameObjects.Image>();
  private paintables: Phaser.GameObjects.Image[] = [];
  private seat?: Phaser.GameObjects.Image;
  private stickers?: Phaser.GameObjects.Container;
  driver?: Bear;
  /** In 3D: the ground's height (stage y) once it drives; before that, its wheels' (see castShadow). */
  groundY?: number;
  color: number;
  painted = false;

  constructor(
    private scene: Phaser.Scene,
    private recipe: VehicleRecipe,
  ) {
    const at = recipe.build.at;
    this.container = scene.add.container(at.x, at.y).setDepth(100);
    setBaseScale(this.container, 1);
    setToy(this.container, { ...VEHICLE_3D, whole: true });
    if (layerFor(scene)) this.castShadow();
    this.color = recipe.primer;
    for (const p of recipe.frame) this.add(p);
  }

  get x(): number {
    return this.container.x;
  }
  get y(): number {
    return this.container.y;
  }
  /** Where to point at it (a little above its middle). */
  get middle(): { x: number; y: number } {
    return { x: this.container.x, y: this.container.y - 40 };
  }

  /** In 3D: a soft shadow on the ground under it (it stays there when the vehicle hops). */
  private castShadow(): void {
    const { scene, container } = this;
    const bottom = Vehicle.groundOffset(this.recipe);
    if (!scene.textures.exists('fx.shadow')) {
      const tex = scene.textures.createCanvas('fx.shadow', 128, 128)!;
      const g = tex.context.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(40,30,45,1)');
      g.addColorStop(0.55, 'rgba(40,30,45,0.75)');
      g.addColorStop(1, 'rgba(40,30,45,0)');
      tex.context.fillStyle = g;
      tex.context.fillRect(0, 0, 128, 128);
      tex.refresh();
    }
    const shadow = scene.add.image(0, 0, 'fx.shadow').setAngle(3);
    const follow = () => {
      const s = container.scaleX;
      const wheels = container.y + bottom * s;
      const high = Math.max(0, (this.groundY ?? wheels) - wheels);
      shadow.setPosition(container.x + 10 * s, (this.groundY ?? wheels) - 22 * s).setDepth(container.depth - 1);
      shadow.setDisplaySize(680 * s, 92 * s).setAlpha((0.5 * container.alpha) / (1 + high / 120)).setVisible(container.visible && s > 0.01);
    };
    follow();
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));
  }

  /** Put a piece on (no animation). */
  add(p: VehiclePiece): Phaser.GameObjects.Image {
    const img = addArt(this.scene, p.at.x, p.at.y, p.key);
    this.container.add(img);
    if (p.paint) {
      img.setTint(this.color);
      this.paintables.push(img);
    }
    if (p.wheel) this.wheels.push(img);
    if (p.flash) this.flashers.push({ img, colors: p.flash });
    if (p.seat) this.seat = img;
    this.byKey.set(p.key, img);
    // Stickers always stay on top of the parts.
    if (this.stickers) this.container.bringToTop(this.stickers);
    return img;
  }

  /** The whole body becomes this color at once. */
  paint(color: number): void {
    this.color = color;
    this.painted = true;
    for (const img of this.paintables) img.setTint(color);
  }

  /** Stick an accessory on at a spot relative to the vehicle's middle. */
  stick(key: string, x: number, y: number, scale: number, angle = 0): Phaser.GameObjects.Image {
    if (!this.stickers) {
      this.stickers = this.scene.add.container(0, 0);
      this.container.add(this.stickers);
    }
    const img = addArt(this.scene, x, y, key).setAngle(angle);
    img.setScale(img.scaleX * scale);
    setBaseScale(img, img.scaleX);
    this.stickers.add(img);
    return img;
  }

  /** A stage point in the vehicle's own coordinates. */
  toLocal(x: number, y: number): { x: number; y: number } {
    const c = this.container;
    const s = c.scaleX || 1;
    return { x: (x - c.x) / s, y: (y - c.y) / s };
  }

  /** A point in the vehicle's coordinates on the stage. */
  toWorld(x: number, y: number): { x: number; y: number } {
    const c = this.container;
    return { x: c.x + x * c.scaleX, y: c.y + y * c.scaleY };
  }

  /** Is this stage point on the vehicle (its touch box)? `pad` makes the box bigger. */
  hits(x: number, y: number, pad = 0): boolean {
    const l = this.toLocal(x, y);
    const b = this.recipe.build.hitBox;
    return l.x > b.x - pad && l.x < b.x + b.w + pad && l.y > b.y - pad && l.y < b.y + b.h + pad;
  }

  /** Bear climbs into the driver's seat. */
  seatDriver(): Bear {
    const d = this.recipe.driver;
    const bear = createBear(this.scene, d.at.x, d.at.y, { small: true, pose: 'drive' });
    bear.container.setScale(d.scale);
    setBaseScale(bear.container, d.scale);
    const i = this.seat ? this.container.getIndex(this.seat) + 1 : 0;
    this.container.addAt(bear.container, i);
    this.driver = bear;
    return bear;
  }

  /** Wheels turn (call every frame while moving; `dist` = stage px moved). */
  roll(dist: number): void {
    for (const w of this.wheels) {
      const r = (w.displayWidth / 2) * this.container.scaleX;
      w.angle += (dist / r) * (180 / Math.PI);
    }
  }

  /** How far below the vehicle's middle its wheels touch the ground (its own units). */
  static groundOffset(recipe: VehicleRecipe): number {
    let bottom = 0;
    for (const part of [...recipe.parts, { pieces: recipe.frame }]) {
      for (const p of part.pieces) if (p.wheel) bottom = Math.max(bottom, p.at.y + imageSize(p.key).height / 2);
    }
    return bottom;
  }
}
