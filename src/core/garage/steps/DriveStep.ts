import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import { GarageStep } from './GarageStep';

/** Stage x where the vehicle drives, and how big it is on the road. */
const DRIVE_X = 470;
const DRIVE_SCALE = 0.62;
/** How far below its middle the vehicle's wheels touch the ground (before scaling). */
const WHEEL_BOTTOM = 204;
const TOP_SPEED = 430; // stage px per second
/** Where the fire ends up when the truck stops (stage x), and how far ahead braking starts. */
const STOP_X = 1120;
const BRAKE_DIST = 650;

/**
 * DRIVE (the finale): Bear hops into the driver's seat and off they go! The road and
 * scenery roll past, the wheels spin, and every tap sounds the horn or siren (lights
 * flash, the truck hops). Then the vehicle's special moment: the fire truck stops at a
 * little pretend fire, the child taps to spray water (it sprays by itself if they
 * don't), the fire goes out, everyone cheers, and the truck drives away.
 */
export class DriveStep extends GarageStep {
  private speed = 0;
  private distance = 0;
  private nextScenery = 300;
  private hop = 0;
  private dashes: Phaser.GameObjects.Rectangle[] = [];
  private scenery: Phaser.GameObjects.Image[] = [];
  private fire?: { logs: Phaser.GameObjects.Image; flame: Phaser.GameObjects.Image };
  private state: 'start' | 'driving' | 'arriving' | 'waiting' | 'spraying' | 'leaving' = 'start';
  private groundY = 0;

  start(): void {
    const { scene } = this;
    const d = this.recipe.drive;
    const v = this.vehicle;
    this.groundY = d.roadY + 40;

    // Off the lift and onto the road.
    scene.tweens.add({ targets: this.ctx.lift, y: '+=400', alpha: 0, duration: 500, ease: 'Back.easeIn' });
    v.container.setDepth(200);
    scene.tweens.add({
      targets: v.container,
      x: DRIVE_X,
      y: this.groundY - WHEEL_BOTTOM * DRIVE_SCALE,
      scale: DRIVE_SCALE,
      duration: 700,
      ease: 'Cubic.easeInOut',
      onComplete: () => this.seatBear(),
    });

    // Lane markings that slide past.
    for (let x = -100; x < 1800; x += 240) {
      this.dashes.push(scene.add.rectangle(x, d.roadY, 110, 16, 0xffffff, 0.85).setDepth(60));
    }

    this.onInput('pointerdown', () => this.tapped());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.ctx.setHint((count) => {
      if (this.state === 'waiting' && this.fire) {
        this.ctx.hand.showTap(this.fire.flame.x, this.fire.flame.y);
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
      this.fire?.logs.destroy();
      this.fire?.flame.destroy();
    });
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
    // A gentle rumble while moving, plus any hop from a tap.
    this.hop = Math.max(0, this.hop - dt * 260);
    if (this.state !== 'start' && this.state !== 'leaving') {
      const rumble = this.speed > 5 ? Math.sin(this.distance / 18) * 3 : 0;
      v.container.y = this.groundY - WHEEL_BOTTOM * DRIVE_SCALE + rumble - Math.sin((this.hop / 60) * Math.PI) * 30;
    }
    for (const dash of this.dashes) {
      dash.x -= dx;
      if (dash.x < -160) dash.x += this.dashes.length * 240;
    }
    for (const s of this.scenery) s.x -= dx * 0.8;
    this.scenery = this.scenery.filter((s) => (s.x < -300 ? (s.destroy(), false) : true));
    if (this.fire) {
      this.fire.logs.x -= dx;
      this.fire.flame.x -= dx;
    }

    // Something new to drive past every so often (it keeps rolling behind the sticker too).
    if (this.distance > this.nextScenery && (this.state === 'driving' || this.state === 'leaving')) {
      this.nextScenery = this.distance + Phaser.Math.Between(420, 760);
      const key = Phaser.Utils.Array.GetRandom(this.recipe.drive.scenery);
      const img = addArt(this.scene, 1950, this.recipe.drive.roadY - 115, key).setOrigin(0.5, 1).setDepth(40);
      this.scenery.push(img);
    }
    // The special moment comes up.
    if (this.state === 'driving' && this.distance > 1500 && !this.fire) this.spawnFire();
    if (this.state === 'arriving' && this.fire) {
      // Slow down smoothly so the truck stops a little way before the fire.
      const left = this.fire.flame.x - STOP_X;
      if (left < BRAKE_DIST) this.speed = TOP_SPEED * Math.sqrt(Math.max(0, left) / BRAKE_DIST) + 8;
      if (left <= 0) this.arrive();
    }
  }

  /** Every tap: horn/siren, lights flash, the truck hops. Waiting at the fire: spray! */
  private tapped(): void {
    if (this.isEnding) return;
    if (this.state === 'waiting') {
      this.spray();
      return;
    }
    if (this.state === 'start' || this.state === 'leaving') return;
    app.audio.playSfx(this.recipe.drive.tapSound);
    app.haptics.play('light');
    this.hop = 60;
    for (const f of this.vehicle.flashers) {
      let i = 0;
      this.scene.time.addEvent({
        delay: 130,
        repeat: 7,
        callback: () => f.img.setTint(f.colors[i++ % f.colors.length]),
      });
      this.scene.time.delayedCall(130 * 9, () => f.img.clearTint());
    }
    const bear = this.vehicle.driver;
    if (bear && Math.random() < 0.5) bear.nod();
  }

  private spawnFire(): void {
    const s = this.recipe.drive.special;
    // A little campfire on the grass in front of the road, well away from the houses
    // (so it never looks like something important is burning).
    const y = this.recipe.drive.roadY + 210;
    const logs = addArt(this.scene, 1950, y, s.logs).setOrigin(0.5, 1).setDepth(210);
    const flame = addArt(this.scene, 1950, y - 40, s.flame).setOrigin(0.5, 1).setDepth(211);
    const b = baseScale(flame);
    this.scene.tweens.add({ targets: flame, scaleY: b.y * 1.12, scaleX: b.x * 0.94, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.fire = { logs, flame };
    this.state = 'arriving';
  }

  /** Stop at the fire and ask for help. */
  private arrive(): void {
    this.state = 'waiting';
    this.speed = 0;
    const d = this.recipe.drive;
    this.scene.time.delayedCall(500, () => {
      if (d.voice.special) app.voice.say(d.voice.special);
      if (this.fire) this.ctx.hand.showTap(this.fire.flame.x, this.fire.flame.y - 60);
    });
    // Nobody tapped? The firefighters spray anyway.
    this.scene.time.delayedCall(7000, () => {
      if (this.state === 'waiting') this.spray();
    });
  }

  /** Whoosh: water arcs from the hose onto the fire until it goes out. */
  private spray(): void {
    const fire = this.fire;
    if (!fire || this.state !== 'waiting') return;
    this.state = 'spraying';
    this.ctx.hand.hide();
    const { scene } = this;
    const from = this.recipe.drive.special.waterFrom;
    app.audio.playSfx('spray');
    app.haptics.play('medium');
    const drops = scene.time.addEvent({
      delay: 35,
      repeat: 55,
      callback: () => {
        const start = this.vehicle.toWorld(from.x, from.y);
        const end = { x: fire.flame.x + Phaser.Math.Between(-40, 40), y: fire.flame.y - Phaser.Math.Between(40, 120) };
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
    this.onCleanup(() => drops.remove());
    scene.time.delayedCall(700, () => app.audio.playSfx('splash'));
    // The flame shrinks away and turns into steam.
    scene.tweens.killTweensOf(fire.flame);
    scene.tweens.add({
      targets: fire.flame,
      scale: 0,
      alpha: 0.4,
      duration: 1500,
      delay: 500,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        if (Math.random() < 0.25) puff(scene, fire.flame.x + Phaser.Math.Between(-50, 50), fire.flame.y - 80, 0xffffff, 2);
      },
      onComplete: () => this.fireOut(),
    });
  }

  private fireOut(): void {
    const { scene } = this;
    const fire = this.fire!;
    puff(scene, fire.flame.x, fire.flame.y - 60, 0xffffff, 14);
    sparkleBurst(scene, fire.flame.x, fire.flame.y - 80, 24);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    this.vehicle.driver?.happy();
    squash(scene, this.vehicle.container, 0.08);
    const d = this.recipe.drive;
    if (d.voice.cheer) app.voice.say(d.voice.cheer);
    // Off they go: a toot, then away to the right.
    scene.time.delayedCall(2400, () => {
      this.state = 'leaving';
      app.audio.playSfx(d.tapSound);
      app.audio.playSfx('vroom');
      scene.tweens.add({ targets: this, speed: TOP_SPEED, duration: 900, ease: 'Sine.easeIn' });
      scene.tweens.add({
        targets: this.vehicle.container,
        x: 2100,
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
