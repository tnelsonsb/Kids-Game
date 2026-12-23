import Phaser from 'phaser';
import { FIRE_TRUCK_LAYOUT as L } from '../../activities/fire-truck/layout';
import { addArt, setBaseScale } from '../art';
import { Truck } from '../construction/Truck';
import { layerFor } from '../three/mode';
import type { Bear } from '../ui/Bear';

const F = 'firetruck.';
const R = 'rescue.';
type P = { x: number; y: number };

/** The garage's fire truck is big: on the street it stands at this size. */
const SIZE = 0.86;
/** From its middle down to the ground (its own px). */
const FEET = 218;
/** The ladder's joint, on the truck's back. */
const JOINT: P = { x: -278, y: -140 };
/** How long one section is, and how far it can slide out of the one before. */
const SECTION = 350;
const SLIDE = 305;
/** Where the hose hangs (its reel). */
const REEL: P = { x: -75, y: -26 };
const RED = 0xff4d4d;
const FLASH = [0x4da3ff, 0xffffff, 0xff4d4d];

/**
 * THE FIRE TRUCK OF BEAR CITY (facing right): the garage's truck, painted red, with an empty
 * reel for the hose and a ladder that rises and grows: three sections that slide out of each
 * other, and a basket at the tip that always stays level.
 */
export class RescueTruck extends Truck {
  private ladder: Phaser.GameObjects.Container;
  private middle: Phaser.GameObjects.Image;
  private top: Phaser.GameObjects.Image;
  private basket: Phaser.GameObjects.Image;
  private hose: Phaser.GameObjects.Image;
  private siren: Phaser.GameObjects.Image;
  private out = 0;
  private flashing?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, x: number, groundY: number, depth: number) {
    super(scene, x, groundY - FEET * SIZE, depth, 84, L.driver, FEET);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, key);
    const section = (key: string) => at({ x: 0, y: 0 }, R + key).setOrigin(0, 0.5);
    this.top = section('ladder-top');
    this.middle = section('ladder-top');
    this.basket = at({ x: SECTION, y: 0 }, R + 'ladder-basket');
    this.ladder = scene.add.container(JOINT.x, JOINT.y, [this.top, this.middle, section('ladder-base'), this.basket]);
    this.hose = at(REEL, R + 'hose');
    this.siren = at(L.siren, F + 'siren');
    this.container.add([
      at(L.interior, F + 'interior'),
      at(L.frame, F + 'frame'),
      at(L.body, F + 'body').setTint(RED),
      at(L.glass, F + 'glass'),
      at(L.details, R + 'truck-details'),
      this.siren,
      this.ladder,
      ...this.addWheels([L['wheel-back'], L['wheel-front']], R + 'wheel'),
      this.hose,
    ]);
    this.container.setScale(SIZE);
    setBaseScale(this.container, SIZE);
  }

  /** Bear at the wheel (index 1 = in front of the seat, behind the body). His helmet fits under the roof. */
  override seat(bear: Bear): void {
    super.seat(bear);
    const [scale, x, y] = layerFor(this.scene) ? [0.27, L.driver.x - 22, L.driver.y + 68] : [0.3, L.driver.x, L.driver.y + 34];
    bear.container.setPosition(x, y).setScale(scale);
    setBaseScale(bear.container, scale);
  }

  /** (It is drawn smaller, so its wheels turn faster.) */
  override roll(dx: number): void {
    super.roll(dx / SIZE);
  }

  /** What is on board (the ladder and the hose are packed by the child). */
  carry(part: 'hose' | 'ladder', on: boolean): void {
    (part === 'hose' ? this.hose : this.ladder).setVisible(on);
  }

  /** Where a part belongs, on the stage. */
  spotFor(part: 'hose' | 'ladder'): P {
    return this.spot(part === 'hose' ? REEL : { x: JOINT.x + SECTION / 2, y: JOINT.y });
  }

  private spot(p: P): P {
    const c = this.container;
    return { x: c.x + p.x * c.scaleX, y: c.y + p.y * c.scaleY };
  }

  /** Is this stage point on the truck? (generous) */
  hits(pt: P): boolean {
    return Math.abs(pt.x - this.container.x) < 340 && Math.abs(pt.y - this.container.y) < 260;
  }

  /** Where the ladder starts (stage). */
  get joint(): P {
    return this.spot(JOINT);
  }

  /** The basket at the ladder's tip (stage): the top of its rim. */
  get tip(): P {
    const a = Phaser.Math.DegToRad(this.ladder.angle);
    const long = SECTION + this.out;
    return this.spot({ x: JOINT.x + Math.cos(a) * long, y: JOINT.y + Math.sin(a) * long - 24 });
  }

  /** How steep and how long the ladder must be for the basket to come to this stage point. */
  aim(to: P): { angle: number; out: number } {
    const j = this.joint;
    const [dx, dy] = [to.x - j.x, j.y - (to.y + 24 * SIZE)];
    return { angle: Phaser.Math.RadToDeg(Math.atan2(dy, dx)), out: Phaser.Math.Clamp(Math.hypot(dx, dy) / SIZE - SECTION, 0, SLIDE * 2) };
  }

  /** The ladder: `angle` degrees up, slid out by `out` (truck px). */
  setLadder(angle: number, out: number): void {
    this.out = out;
    this.ladder.setAngle(-angle);
    this.middle.x = out / 2;
    this.top.x = out;
    this.basket.setPosition(SECTION + out, 0).setAngle(angle);
  }

  /** Blue, white, red: the lights on the roof flash a few times. */
  flash(times = 8): void {
    this.flashing?.remove();
    let n = 0;
    this.flashing = this.scene.time.addEvent({
      delay: 120,
      repeat: times,
      callback: () => (n++ >= times ? this.siren.clearTint() : this.siren.setTint(FLASH[n % FLASH.length])),
    });
  }
}
