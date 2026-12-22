import Phaser from 'phaser';
import { addArt } from '../art';
import { layerFor } from '../three/mode';
import { MIXER as RIG } from './rigs';
import { Truck } from './Truck';

const K = 'construction.';
type P = { x: number; y: number };
/** How far (in finger px) the drum turns for one quarter-turn picture. */
const PER_FRAME = 34;

/**
 * THE CEMENT MIXER (facing right): the big striped drum on its back always turns a
 * little (something always moves) and spins faster when the child swirls it. The
 * chute at the back swings to point where the cement should go.
 */
export class Mixer extends Truck {
  private drum: Phaser.GameObjects.Image;
  private chute: Phaser.GameObjects.Image;
  private turn = 0;
  private frame = 0;
  /** In 3D the drum really turns (one picture instead of four). */
  private solid: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, depth: number) {
    super(scene, x, y, depth, RIG.wheelRadius, RIG.driver);
    this.solid = !!layerFor(scene);
    const at = (p: P, key: string) => addArt(scene, p.x, p.y, K + key);
    const interior = at(RIG.interior, 'truck-interior');
    const body = at(RIG.body, 'mixer-body');
    const glass = at(RIG.glass, 'truck-glass');
    this.drum = at(RIG.drum, 'drum-1');
    this.chute = addArt(scene, RIG.chutePivot.x, RIG.chutePivot.y, K + 'chute').setOrigin(RIG.chuteOrigin.x, RIG.chuteOrigin.y);
    this.chute.setAngle(this.restAngle);
    this.container.add([interior, body, glass, this.drum, ...this.addWheels(RIG.wheels), this.chute]);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  /** The chute hangs down and back when not pouring. */
  private get restAngle(): number {
    return 115;
  }

  /** Turn the drum by `amount` (finger px). */
  spin(amount: number): void {
    this.turn += amount;
  }

  /** The middle of the drum on the stage (where to swirl). */
  get drumMiddle(): P {
    return { x: this.container.x + RIG.drum.x, y: this.container.y + RIG.drum.y };
  }

  /** Where the chute's pivot is on the stage. */
  get chutePivot(): P {
    return { x: this.container.x + RIG.chutePivot.x, y: this.container.y + RIG.chutePivot.y };
  }

  /** Where the chute's end is on the stage right now (cement comes out here). */
  get chuteTip(): P {
    const a = Phaser.Math.DegToRad(this.chute.angle);
    const p = this.chutePivot;
    return { x: p.x + Math.cos(a) * RIG.chuteLength, y: p.y + Math.sin(a) * RIG.chuteLength };
  }

  /** Swing the chute (a bit at a time) to point at a stage point; or back to rest. */
  aimChute(target?: P): void {
    let goal = this.restAngle;
    if (target) {
      const p = this.chutePivot;
      goal = Phaser.Math.Clamp(Phaser.Math.RadToDeg(Math.atan2(target.y - p.y, target.x - p.x)), 60, 175);
    }
    this.chute.angle += (goal - this.chute.angle) * 0.2;
  }

  private update(_t: number, delta: number): void {
    if (!this.container.visible) return; // (driven away: nothing to turn)
    // A slow turn all the time; spin() adds to it.
    this.turn += delta * 0.05;
    if (this.solid) {
      this.drum.setData('turn3d', (this.turn / (4 * PER_FRAME)) * Math.PI);
      return;
    }
    const f = Math.floor(this.turn / PER_FRAME) % 4;
    if (f !== this.frame) {
      this.frame = f;
      this.drum.setTexture(`${K}drum-${f + 1}`);
    }
  }
}
