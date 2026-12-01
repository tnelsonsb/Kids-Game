import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import type { DriveSpecialSpec } from '../types';
import type { Vehicle } from '../Vehicle';

/** What a special moment can ask the drive for. */
export interface DriveControl {
  scene: Phaser.Scene;
  vehicle: Vehicle;
  /** The road's middle (stage y) and where the vehicle drives (stage x). */
  roadY: number;
  driveX: number;
  /** Change speed smoothly (stage px per second). */
  speedTo(speed: number, ms: number): void;
  /** Current speed. */
  readonly speed: number;
  /** Lift the vehicle off the road (for jumps), in stage px. */
  setAir(px: number, angle?: number): void;
  /** Flash the vehicle's lights a few times. */
  flash(times: number): void;
  /** The moment is over: everyone cheers, then the vehicle drives away. */
  done(): void;
}

/**
 * A vehicle's SPECIAL MOMENT on the road: its props roll in, the vehicle stops in
 * front of them, the child taps (or it happens by itself after a while), then done().
 * New kinds go in makeSpecial() below.
 */
export abstract class DriveSpecial {
  /** Things that roll past with the road. */
  protected objects: Phaser.GameObjects.Image[] = [];
  /** Where (stage x) the first prop is when the vehicle has stopped. */
  stopX = 1120;

  constructor(protected c: DriveControl) {}

  /** Create the props just off the right edge (stage x). */
  abstract spawn(x: number): void;
  /** The prop the vehicle stops in front of. */
  abstract get anchor(): Phaser.GameObjects.Image;
  /** Where the pointing hand taps while waiting. */
  hintAt(): { x: number; y: number } {
    return { x: this.anchor.x, y: this.anchor.y - 60 };
  }
  /** The tap (or the wait ran out): do the moment, then call this.c.done(). */
  abstract act(): void;
  /** Every frame, with how far the road moved. */
  update(dx: number, _dt: number): void {
    for (const o of this.objects) o.x -= dx;
  }
  destroy(): void {
    this.objects.forEach((o) => o.destroy());
  }

  protected add(x: number, y: number, key: string, depth: number): Phaser.GameObjects.Image {
    const img = addArt(this.c.scene, x, y, key).setOrigin(0.5, 1).setDepth(depth);
    this.objects.push(img);
    return img;
  }
}

/** FIRE TRUCK: a little campfire on the grass (never near a house); water puts it out. */
class FireSpecial extends DriveSpecial {
  private flame!: Phaser.GameObjects.Image;

  constructor(
    c: DriveControl,
    private spec: Extract<DriveSpecialSpec, { kind: 'fire' }>,
  ) {
    super(c);
  }

  get anchor(): Phaser.GameObjects.Image {
    return this.flame;
  }

  spawn(x: number): void {
    const y = this.c.roadY + 210;
    this.add(x, y, this.spec.logs, 210);
    this.flame = this.add(x, y - 40, this.spec.flame, 211);
    const b = baseScale(this.flame);
    this.c.scene.tweens.add({ targets: this.flame, scaleY: b.y * 1.12, scaleX: b.x * 0.94, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  act(): void {
    const { scene, vehicle } = this.c;
    const flame = this.flame;
    const from = this.spec.waterFrom;
    app.audio.playSfx('spray');
    app.haptics.play('medium');
    const drops = scene.time.addEvent({
      delay: 35,
      repeat: 55,
      callback: () => {
        const start = vehicle.toWorld(from.x, from.y);
        const end = { x: flame.x + Phaser.Math.Between(-40, 40), y: flame.y - Phaser.Math.Between(40, 120) };
        const drop = scene.add.image(start.x, start.y, 'fx.dot').setTint(0x6cc4ff).setDepth(220);
        drop.setScale(Phaser.Math.FloatBetween(0.35, 0.6) / RENDER_SCALE);
        const p = { t: 0 };
        scene.tweens.add({
          targets: p,
          t: 1,
          duration: 480,
          onUpdate: () => {
            drop.x = Phaser.Math.Linear(start.x, end.x, p.t);
            drop.y = Phaser.Math.Linear(start.y, end.y, p.t) - Math.sin(p.t * Math.PI) * 220;
          },
          onComplete: () => drop.destroy(),
        });
      },
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => drops.remove());
    scene.time.delayedCall(700, () => app.audio.playSfx('splash'));
    // The flame shrinks away into steam.
    scene.tweens.killTweensOf(flame);
    scene.tweens.add({
      targets: flame,
      scale: 0,
      alpha: 0.4,
      duration: 1500,
      delay: 500,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        if (Math.random() < 0.25) puff(scene, flame.x + Phaser.Math.Between(-50, 50), flame.y - 80, 0xffffff, 2);
      },
      onComplete: () => {
        puff(scene, flame.x, flame.y - 60, 0xffffff, 14);
        sparkleBurst(scene, flame.x, flame.y - 80, 24);
        this.c.done();
      },
    });
  }
}

/** MONSTER TRUCK: a ramp, then a row of little toy cars: tap and the truck jumps over them. */
class JumpSpecial extends DriveSpecial {
  private ramp!: Phaser.GameObjects.Image;
  private flying = false;
  private launched = false;

  constructor(
    c: DriveControl,
    private spec: Extract<DriveSpecialSpec, { kind: 'jump' }>,
  ) {
    super(c);
    this.stopX = c.driveX + 430;
  }

  get anchor(): Phaser.GameObjects.Image {
    return this.ramp;
  }

  hintAt(): { x: number; y: number } {
    return { x: this.c.vehicle.x + 60, y: this.c.vehicle.y };
  }

  spawn(x: number): void {
    const y = this.c.roadY + 60;
    this.ramp = this.add(x, y, this.spec.ramp, 205);
    this.spec.cars.forEach((key, i) => {
      const car = this.add(x + 330 + i * 170, y, key, 204);
      if (i % 2) car.setFlipX(true);
    });
  }

  act(): void {
    this.flying = true;
    app.audio.playSfx('vroom');
    this.c.speedTo(800, 450);
  }

  update(dx: number, dt: number): void {
    super.update(dx, dt);
    // Take off when the front wheels reach the ramp.
    if (this.flying && !this.launched && this.ramp.x < this.c.driveX + 160) this.launch();
  }

  private launch(): void {
    this.launched = true;
    const { scene } = this.c;
    app.audio.playSfx('boing');
    app.haptics.play('medium');
    const p = { t: 0 };
    scene.tweens.add({
      targets: p,
      t: 1,
      duration: 1300,
      ease: 'Linear',
      onUpdate: () => this.c.setAir(Math.sin(p.t * Math.PI) * 380, -14 * Math.cos(p.t * Math.PI)),
      onComplete: () => this.land(),
    });
    scene.time.delayedCall(450, () => sparkleBurst(scene, this.c.vehicle.x, this.c.vehicle.y + 120, 20));
  }

  private land(): void {
    const { scene, vehicle } = this.c;
    this.c.setAir(0, 0);
    app.audio.playSfx('clunk');
    app.haptics.play('success');
    const groundY = vehicle.y + 130;
    puff(scene, vehicle.x - 140, groundY, 0xd9c7a6, 10);
    puff(scene, vehicle.x + 140, groundY, 0xd9c7a6, 10);
    this.c.speedTo(430, 600);
    this.c.done();
  }
}

/** RACE CAR: a checkered finish line and flag: tap to zoom across it into confetti. */
class FinishSpecial extends DriveSpecial {
  private line!: Phaser.GameObjects.Image;
  private zooming = false;
  private crossed = false;

  constructor(
    c: DriveControl,
    private spec: Extract<DriveSpecialSpec, { kind: 'finish' }>,
  ) {
    super(c);
    this.stopX = c.driveX + 520;
  }

  get anchor(): Phaser.GameObjects.Image {
    return this.line;
  }

  spawn(x: number): void {
    this.line = this.add(x, this.c.roadY + 115, this.spec.line, 61);
    const flag = this.add(x + 10, this.c.roadY - 110, this.spec.flag, 45);
    this.c.scene.tweens.add({ targets: flag, angle: { from: -6, to: 6 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  act(): void {
    this.zooming = true;
    app.audio.playSfx('vroom', { pitch: 1.3 });
    this.c.speedTo(1100, 500);
  }

  update(dx: number, dt: number): void {
    super.update(dx, dt);
    if (this.zooming && Math.random() < 0.6) {
      // Speed lines streaking past.
      const { scene, vehicle } = this.c;
      const y = vehicle.y + Phaser.Math.Between(-120, 100);
      const line = scene.add.rectangle(vehicle.x - 220, y, Phaser.Math.Between(80, 160), 8, 0xffffff, 0.8).setDepth(199);
      scene.tweens.add({ targets: line, x: line.x - 300, alpha: 0, duration: 260, onComplete: () => line.destroy() });
    }
    if (this.zooming && !this.crossed && this.line.x < this.c.vehicle.x) this.cross();
  }

  private cross(): void {
    this.crossed = true;
    const { scene, vehicle } = this.c;
    confettiBurst(scene, vehicle.x, vehicle.y - 120, 90);
    sparkleBurst(scene, vehicle.x, vehicle.y - 80, 24);
    scene.time.delayedCall(500, () => {
      this.zooming = false;
      this.c.speedTo(430, 900);
      this.c.done();
    });
  }
}

/** POLICE CAR: a mother duck and her ducklings want to cross: lights on, and they waddle over. */
class DucksSpecial extends DriveSpecial {
  private ducks: Phaser.GameObjects.Image[] = [];

  constructor(
    c: DriveControl,
    private spec: Extract<DriveSpecialSpec, { kind: 'ducks' }>,
  ) {
    super(c);
    this.stopX = c.driveX + 560;
  }

  get anchor(): Phaser.GameObjects.Image {
    return this.ducks[0];
  }

  spawn(x: number): void {
    const y = this.c.roadY + 205;
    [1, 0.6, 0.55, 0.5].forEach((s, i) => {
      const duck = this.add(x + i * 75, y + i * 6, this.spec.duck, 212 - i);
      const b = baseScale(duck);
      duck.setScale(b.x * s);
      setBaseScale(duck, b.x * s);
      this.ducks.push(duck);
      this.c.scene.tweens.add({ targets: duck, angle: { from: -5, to: 5 }, duration: 380 + i * 30, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  act(): void {
    const { scene, roadY } = this.c;
    this.c.flash(16);
    app.audio.playSfx('siren', { volume: 0.6 });
    // One after another, they waddle across to the far side and on behind the hill.
    this.ducks.forEach((duck, i) => {
      scene.tweens.add({
        targets: duck,
        y: roadY - 125,
        x: duck.x - 40,
        duration: 2400,
        delay: 300 + i * 260,
        ease: 'Linear',
        onStart: () => app.audio.playSfx('note', { pitch: 1.4 + i * 0.12 }),
        onComplete: () => {
          duck.setDepth(41);
          scene.tweens.add({ targets: duck, alpha: 0, x: duck.x - 120, duration: 900 });
          // The last duckling is safely across: hooray!
          if (i === this.ducks.length - 1) {
            sparkleBurst(scene, duck.x, duck.y - 60, 18);
            this.c.done();
          }
        },
      });
    });
  }
}

export function makeSpecial(c: DriveControl, spec: DriveSpecialSpec): DriveSpecial {
  switch (spec.kind) {
    case 'fire':
      return new FireSpecial(c, spec);
    case 'jump':
      return new JumpSpecial(c, spec);
    case 'finish':
      return new FinishSpecial(c, spec);
    case 'ducks':
      return new DucksSpecial(c, spec);
  }
}
