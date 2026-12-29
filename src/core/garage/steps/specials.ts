import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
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
    this.mountHose();
    const y = this.c.roadY + 210;
    this.add(x, y, this.spec.logs, 210);
    this.flame = this.add(x, y - 40, this.spec.flame, 211);
    const b = baseScale(this.flame);
    this.c.scene.tweens.add({ targets: this.flame, scaleY: b.y * 1.12, scaleX: b.x * 0.94, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private nozzle!: Phaser.GameObjects.Graphics;
  private jet!: Phaser.GameObjects.Graphics;
  private elapsed = -1;

  // Build the rounded barrel once. Its origin is the pivot on the ladder.
  private mountHose(): void {
    const scene = this.c.scene;
    this.jet = scene.add.graphics().setDepth(220);
    this.nozzle = scene.add.graphics().setDepth(221).setVisible(false);
    const g = this.nozzle;
    const sleeve = (x: number, w: number, h: number, shade: number, face: number, light: number) => {
      g.fillStyle(shade).fillRoundedRect(x, -h / 2, w, h, 6);
      g.fillStyle(face).fillRoundedRect(x, -h / 2, w, h - 5, 5);
      g.fillStyle(light).fillRoundedRect(x + 2, -h / 2 + 3, w - 4, 5, 2);
    };
    sleeve(0, 88, 27, 0x15569c, 0x258ee4, 0x8de4ff);
    sleeve(21, 16, 32, 0xe98a13, 0xffc336, 0xffed99);
    sleeve(61, 32, 35, 0xe98a13, 0xffc336, 0xffed99);
    sleeve(87, 11, 38, 0xe68e15, 0xffd451, 0xfff4b2);
    g.fillStyle(0x164b87).fillCircle(0, 2, 21);
    g.fillStyle(0x308ee1).fillCircle(0, -1, 19);
    g.fillStyle(0xa1e8ff).fillCircle(-3, -5, 13);
    g.fillStyle(0xffb629).fillCircle(0, 0, 11);
    g.fillStyle(0xffedaa).fillCircle(-3, -4, 5);
  }

  override update(dx: number, dt: number): void {
    super.update(dx, dt);
    if (this.elapsed >= 0) this.elapsed += dt * 1000;
    const t = this.elapsed;
    const ease = (v: number) => Phaser.Math.SmoothStep(v, 0, 1);
    const open = t < 0 ? ease(1 - (this.flame.x - this.stopX) / 480) : 1 - ease((t - 2350) / 540);
    const g = this.jet.clear();
    this.nozzle.setVisible(open > 0);
    if (!open) return;

    const v = this.c.vehicle;
    const ladder = v.byKey.get('firetruck.ladder');
    const pivot = v.toWorld(this.spec.waterFrom.x, ladder?.y ?? this.spec.waterFrom.y);
    const kick = t < 0 ? 0 : Math.sin(t / 53) * Math.exp(-t / 145);
    const angle = 0.06 - 0.76 * open - 0.065 * kick;
    const scale = 1 - 0.1 * kick;
    this.nozzle.setPosition(pivot.x, pivot.y).setRotation(angle).setScale(open * scale, open);
    // The last water leaves at 1.96 s and travels for 480 ms, as before.
    if (t <= 0 || t > 2850) return;
    const x = pivot.x + 94 * scale * Math.cos(angle);
    const y = pivot.y + 94 * scale * Math.sin(angle);
    const targetX = this.flame.x + 12 * Math.sin(t / 174);
    const targetY = this.flame.y - 95 + 90 * ease((t - 500) / 1500);
    const width = targetX - x;
    const fall = targetY - y;
    const slope = Math.tan(angle) * width;
    const head = Math.min(1, t / 480);
    const tail = Math.max(0, (t - 1960) / 480);
    if (head > tail) {
      // A parabola tangent to the barrel. Slide the bright ripples along it.
      const height = (u: number) => y + u * (slope + u * (fall - slope));
      const line = (a: number, b: number, thickness: number, color: number, lift: number) => {
        const n = Math.max(2, Math.ceil((b - a) * 28));
        g.lineStyle(thickness, color, 1).beginPath();
        for (let i = 0; i <= n; i++) {
          const u = a + (b - a) * i / n;
          const px = x + u * width;
          const py = height(u) - lift;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      };
      line(tail, head, 26, 0x168ddd, 0);
      line(tail, head, 21, 0x28c9fa, 2);
      line(tail, head, 12, 0x76efff, 5);
      for (let i = 0; i < 4; i++) {
        const u = ((t / 480 + i * 0.3125) % 1.25) - 0.125;
        const a = Math.max(tail, u - 0.12);
        const b = Math.min(head, u);
        if (b > a) line(a, b, 4, 0xeaffff, 7);
        if (u > tail && u < head) {
          const separation = u * u * (70 + i * 18);
          this.bead(x + width * u, height(u) + separation, (5 + i) * ease((1 - u) * 5));
        }
      }
      if (head < 1) this.bead(x + width * head, height(head), 12);
      if (tail > 0) this.bead(x + width * tail, height(tail), 12);
    }

    // Short arcs of spray, then wisps rising from the cooling logs.
    if (t < 480) return;
    const fade = 1 - ease((t - 2440) / 380);
    const pressure = ease((t - 480) / 125) * (1 - ease((t - 2400) / 220));
    if (pressure > 0) {
      for (const side of [-1, 1]) {
        const reach = pressure * (68 + 10 * Math.sin(t / 48 + side));
        const rise = pressure * (43 + 9 * Math.sin(t / 65 + side));
        // Draw each colour all the way across, so the spray has an unbroken shine.
        for (let layer = 0; layer < 2; layer++) {
          g.fillStyle(layer ? 0x94f3ff : 0x31c7fa);
          for (let j = 0; j <= 12; j++) {
            const u = j / 12;
            const px = targetX + side * reach * u;
            const py = targetY - rise * u * (2.5 - 1.5 * u);
            const r = pressure * (17 - 11 * u);
            g.fillEllipse(px, py - layer * 0.28 * r, r * (layer ? 1.85 : 2.5), r * (layer ? 1.15 : 2), 12);
          }
        }
      }
    }
    for (let i = 0; i < 10; i++) {
      const age = (t - 480 - i * 42) / 420;
      if (age < 0) break;
      const u = age % 1;
      const side = i % 2 ? 1 : -1;
      this.bead(targetX + side * (60 + i * 6) * u, targetY - (240 + i * 19) * u * (1 - u) + 24 * u, (10 - 6 * u) * fade);
    }
    for (let i = 0; i < 7; i++) {
      const r = (20 - 3 * Math.abs(i - 3) + 4 * Math.sin(t / 62 + i * 2)) * fade;
      g.fillStyle(i % 2 ? 0x9ceaff : 0xe0fbff).fillCircle(targetX + (i - 3) * 14, targetY + 7 * Math.sin(i * 4 + t / 89), r);
    }
    for (let i = 0; i < 6; i++) {
      const age = (t - 500 - i * 110) / 660;
      if (age < 0) break;
      const u = age % 1;
      g.fillStyle(0xffffff, 0.52 * Math.sin(Math.PI * u) * fade).fillCircle(targetX + 38 * Math.sin(i * 4 + u), targetY - 135 * u, 12 + u * 25);
    }
  }

  private bead(x: number, y: number, r: number): void {
    if (r < 0.5) return;
    this.jet.fillStyle(0x26bdfa).fillEllipse(x, y, 1.8 * r, 2.3 * r, 12);
    this.jet.fillStyle(0xc3faff).fillCircle(x - r * 0.22, y - r * 0.35, r * 0.42);
  }

  override destroy(): void {
    this.jet.destroy();
    this.nozzle.destroy();
    super.destroy();
  }

  act(): void {
    const { scene } = this.c;
    const flame = this.flame;
    this.elapsed = 0;
    app.audio.playSfx('spray');
    app.haptics.play('medium');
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
