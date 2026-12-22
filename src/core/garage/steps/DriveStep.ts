import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { VIEW_EDGE } from '../../layout';
import { Vehicle } from '../Vehicle';
import { GarageStep } from './GarageStep';
import { type DriveControl, type DriveSpecial, makeSpecial } from './specials';

/** Stage x where the vehicle drives, and how big it is on the road. */
const DRIVE_X = 470;
const DRIVE_SCALE = 0.62;
const TOP_SPEED = 430; // stage px per second
/** How far before its stopping point the vehicle starts to brake. */
const BRAKE_DIST = 650;
/** Nobody tapped at the special moment? It happens by itself after this long. */
const AUTO_ACT_MS = 7000;

/**
 * DRIVE (the finale): Bear hops into the driver's seat and off they go! The road and
 * scenery roll past, the wheels spin, and every tap sounds the horn or siren (lights
 * flash, the vehicle hops). Then the vehicle's SPECIAL MOMENT (steps/specials.ts:
 * put out a campfire, jump the toy cars, zoom over the finish line, let the ducks
 * cross): it stops, the child taps (or it happens by itself), everyone cheers, and
 * it drives away. Then the sticker.
 */
export class DriveStep extends GarageStep {
  private speed = 0;
  private distance = 0;
  private nextScenery = 300;
  private hop = 0;
  private air = 0;
  private dashes: Phaser.GameObjects.Rectangle[] = [];
  private scenery: Phaser.GameObjects.Image[] = [];
  private special?: DriveSpecial;
  private state: 'start' | 'driving' | 'arriving' | 'waiting' | 'acting' | 'leaving' = 'start';
  private groundY = 0;
  private wheelBottom = 0;

  start(): void {
    const { scene } = this;
    const d = this.recipe.drive;
    const v = this.vehicle;
    this.groundY = d.roadY + 40;
    this.wheelBottom = Vehicle.groundOffset(this.recipe);

    // Off the lift and onto the road.
    scene.tweens.add({ targets: this.ctx.lift, y: '+=400', alpha: 0, duration: 500, ease: 'Back.easeIn' });
    v.container.setDepth(200);
    scene.tweens.add({
      targets: v.container,
      x: DRIVE_X,
      y: this.restY,
      scale: DRIVE_SCALE,
      duration: 700,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        // Its normal size is the road size now (bounces like squash() spring back to it).
        setBaseScale(v.container, DRIVE_SCALE);
        v.groundY = this.groundY;
        this.seatBear();
      },
    });

    // Lane markings that slide past.
    for (let x = VIEW_EDGE.left - 100; x < VIEW_EDGE.right + 200; x += 240) {
      this.dashes.push(scene.add.rectangle(x, d.roadY, 110, 16, 0xffffff, 0.85).setDepth(60));
    }

    this.onInput('pointerdown', () => this.tapped());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.ctx.setHint((count) => {
      if (this.state === 'waiting' && this.special) {
        const h = this.special.hintAt();
        this.ctx.hand.showTap(h.x, h.y);
        if (d.voice.special) app.voice.say(d.voice.special);
        return;
      }
      this.ctx.hand.showTap(v.x + 60, v.y);
      if (d.voice.hint && count % 2 === 1) app.voice.say(d.voice.hint);
    });
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.dashes.forEach((o) => o.destroy());
      this.scenery.forEach((o) => o.destroy());
      this.special?.destroy();
    });
  }

  /** Where the vehicle's middle is when its wheels are on the road. */
  private get restY(): number {
    return this.groundY - this.wheelBottom * DRIVE_SCALE;
  }

  /** What the special moment may use. */
  private control(): DriveControl {
    const step = this;
    return {
      scene: this.scene,
      vehicle: this.vehicle,
      roadY: this.recipe.drive.roadY,
      driveX: DRIVE_X,
      get speed() {
        return step.speed;
      },
      speedTo: (speed, ms) => {
        this.scene.tweens.killTweensOf(this);
        this.scene.tweens.add({ targets: this, speed, duration: ms, ease: 'Sine.easeInOut' });
      },
      setAir: (px, angle = 0) => {
        this.air = px;
        this.vehicle.container.setAngle(angle);
      },
      flash: (times) => this.flash(times),
      done: () => this.momentDone(),
    };
  }

  /** Bear pops into the seat, waves, and they're off. */
  private seatBear(): void {
    const bear = this.vehicle.seatDriver();
    popIn(this.scene, bear.container, 0, 500);
    this.scene.time.delayedCall(500, () => bear.happy());
    const d = this.recipe.drive;
    if (d.voice.intro) app.voice.say(d.voice.intro, { interrupt: false });
    this.scene.time.delayedCall(1400, () => {
      app.audio.playSfx('vroom');
      this.state = 'driving';
      this.scene.tweens.add({ targets: this, speed: TOP_SPEED, duration: 1200, ease: 'Sine.easeIn' });
    });
  }

  private update(_t: number, delta: number): void {
    const dt = delta / 1000;
    const dx = this.speed * dt;
    this.distance += dx;
    const v = this.vehicle;
    v.roll(dx);
    // A gentle rumble while moving, plus any hop from a tap or a jump.
    this.hop = Math.max(0, this.hop - dt * 260);
    if (this.state !== 'start' && this.state !== 'leaving') {
      const rumble = this.speed > 5 && this.air === 0 ? Math.sin(this.distance / 18) * 3 : 0;
      v.container.y = this.restY + rumble - Math.sin((this.hop / 60) * Math.PI) * 30 - this.air;
    }
    for (const dash of this.dashes) {
      dash.x -= dx;
      if (dash.x < VIEW_EDGE.left - 160) dash.x += this.dashes.length * 240;
    }
    for (const s of this.scenery) s.x -= dx * 0.8;
    this.scenery = this.scenery.filter((s) => (s.x < VIEW_EDGE.left - 300 ? (s.destroy(), false) : true));
    this.special?.update(dx, dt);

    // Something new to drive past every so often (it keeps rolling behind the sticker too).
    if (this.distance > this.nextScenery && (this.state === 'driving' || this.state === 'leaving')) {
      this.nextScenery = this.distance + Phaser.Math.Between(420, 760);
      const key = Phaser.Utils.Array.GetRandom(this.recipe.drive.scenery);
      const img = addArt(this.scene, VIEW_EDGE.right + 350, this.recipe.drive.roadY - 115, key).setOrigin(0.5, 1).setDepth(40);
      this.scenery.push(img);
    }
    // The special moment comes up.
    if (this.state === 'driving' && this.distance > 1500 && !this.special) {
      this.special = makeSpecial(this.control(), this.recipe.drive.special);
      this.special.spawn(VIEW_EDGE.right + 350);
      this.state = 'arriving';
    }
    if (this.state === 'arriving' && this.special) {
      // Slow down smoothly so it stops just before the special place.
      const left = this.special.anchor.x - this.special.stopX;
      if (left < BRAKE_DIST) this.speed = TOP_SPEED * Math.sqrt(Math.max(0, left) / BRAKE_DIST) + 8;
      if (left <= 0) this.arrive();
    }
  }

  /** Every tap: horn/siren, lights flash, a hop. Waiting at the special place: go! */
  private tapped(): void {
    if (this.isEnding) return;
    if (this.state === 'waiting') {
      this.act();
      return;
    }
    if (this.state !== 'driving' && this.state !== 'arriving') return;
    app.audio.playSfx(this.recipe.drive.tapSound);
    app.haptics.play('light');
    this.hop = 60;
    this.flash(8);
    const bear = this.vehicle.driver;
    if (bear && Math.random() < 0.5) bear.nod();
  }

  /** The lights (siren, light bar, roof lights) blink a few times. */
  private flash(times: number): void {
    for (const f of this.vehicle.flashers) {
      let i = 0;
      this.scene.time.addEvent({ delay: 130, repeat: times - 1, callback: () => f.img.setTint(f.colors[i++ % f.colors.length]) });
      this.scene.time.delayedCall(130 * (times + 1), () => f.img.clearTint());
    }
  }

  /** Stopped at the special place: ask for a tap. */
  private arrive(): void {
    this.state = 'waiting';
    this.speed = 0;
    const d = this.recipe.drive;
    this.scene.time.delayedCall(500, () => {
      if (this.state !== 'waiting' || !this.special) return;
      if (d.voice.special) app.voice.say(d.voice.special);
      const h = this.special.hintAt();
      this.ctx.hand.showTap(h.x, h.y);
    });
    this.scene.time.delayedCall(AUTO_ACT_MS, () => {
      if (this.state === 'waiting') this.act();
    });
  }

  private act(): void {
    if (this.state !== 'waiting' || !this.special) return;
    this.state = 'acting';
    this.ctx.hand.hide();
    app.haptics.play('medium');
    this.special.act();
  }

  /** The special moment is over: cheer, then drive away to the right. */
  private momentDone(): void {
    const { scene } = this;
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.vehicle.driver?.happy();
    squash(scene, this.vehicle.container, 0.08);
    const d = this.recipe.drive;
    if (d.voice.cheer) app.voice.say(d.voice.cheer);
    scene.time.delayedCall(2400, () => {
      this.state = 'leaving';
      app.audio.playSfx(d.tapSound);
      app.audio.playSfx('vroom');
      scene.tweens.add({ targets: this, speed: TOP_SPEED, duration: 900, ease: 'Sine.easeIn' });
      scene.tweens.add({
        targets: this.vehicle.container,
        x: VIEW_EDGE.right + 500,
        duration: 1700,
        ease: 'Cubic.easeIn',
        onComplete: () => this.done(),
      });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    if (this.recipe.drive.voice.done) app.voice.say(this.recipe.drive.voice.done, { interrupt: false });
    this.finish();
  }
}
