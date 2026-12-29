import Phaser from 'phaser';
import { imageSize } from '../../manifests/images';
import { addArt, setBaseScale } from '../art';
import { type Bear, createBear } from '../ui/Bear';
import type { Buildable } from '../decorate/types';
import { groundShadow } from '../three/groundShadow';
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
  /** In 3D: the ground's height (stage y) once it drives; before that, its wheels' (see groundShadow). */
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
    groundShadow(scene, this.container, { width: 680, height: 92, feet: Vehicle.groundOffset(recipe), dx: 10 }, () => this.groundY);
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
    const ladder = this.byKey.get('firetruck.ladder');
    if (ladder) this.rideFireTruck(bear.container, ladder);
    return bear;
  }

  /** Follow the existing hop after the drive step has placed the truck. Only the
   *  parts move locally, so the touch box and the spray origin stay put. */
  private rideFireTruck(driver: Phaser.GameObjects.Container, ladder: Phaser.GameObjects.Image): void {
    const wheels = this.wheels.map(wheel => ({ wheel, rest: wheel.y }));
    const rest = this.container.y;
    const seat = driver.y;
    let follow = rest;
    let sway = 0;
    const ride = (_time: number, delta: number) => {
      const dt = Math.min(delta, 64) / 1000;
      const y = this.container.y;
      follow += (y - follow) * (1 - Math.exp(-18 * dt));
      const lag = Phaser.Math.Clamp(follow - y, -12, 12);
      sway += (lag - sway) * (1 - Math.exp(-14 * dt));
      // Tuck the tyres into the arches on landing. Keep the existing spin.
      const travel = Phaser.Math.Clamp((rest - y) * 0.65 + lag * 0.45, -4, 5);
      for (const { wheel, rest } of wheels) wheel.y = rest + travel;
      // Rock on the two mounts. Bear settles a little later than the ladder.
      ladder.rotation = lag * 0.0018;
      driver.rotation = -0.09 + sway * 0.008;
      driver.y = seat + sway * 0.65;
    };
    const events = this.scene.events;
    events.on(Phaser.Scenes.Events.POST_UPDATE, ride);
    this.container.once(Phaser.GameObjects.Events.DESTROY, () => events.off(Phaser.Scenes.Events.POST_UPDATE, ride));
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
