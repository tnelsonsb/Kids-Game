import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { groundShadow } from '../../three/groundShadow';
import { VIEW_EDGE } from '../../layout';
import { OFF_STAGE } from '../City';
import type { SirenStepConfig } from '../types';
import { CityStep } from './CityStep';

/** How fast the street rolls past (stage px per second), and just after a tap on the siren. */
const CRUISE = 400;
const RUSH = 760;
/** How far in front of the truck's middle a slow car is when the truck has to wait for it. */
const BEHIND = 520;
/** A car this near hears the siren. */
const HEARS = 1150;
/** Nobody taps? After this long (ms) the car moves over by itself. */
const PATIENCE = 4200;
/** The cars' size, and how far up they pull over. */
const CAR = 2;
const ASIDE = 128;

interface Car {
  img: Phaser.GameObjects.Image;
  at: number;
  moved: boolean;
}

/**
 * THE DRIVE: Bear drives by himself, and every tap (anywhere) sounds the siren: the lights
 * flash, the truck speeds up, and the little cars in front hop aside to let it through.
 */
export class SirenStep extends CityStep<SirenStepConfig> {
  private cars: Car[] = [];
  private going = false;
  private speed = 0;
  private rushUntil = 0;
  private waited = 0;
  private baseY = 0;
  private lastSound = 0;
  private lastSiren = -9999;

  start(): void {
    const { scene, cfg } = this;
    const { fireTruck, bear, street } = this.city;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    const at = this.ctx.recipe.truck;

    this.cars = cfg.cars.map((c) => {
      const img = addArt(scene, 0, at.groundY, c.key).setOrigin(0.5, 1).setDepth(96);
      img.setScale(img.scaleX * CAR);
      setBaseScale(img, img.scaleX);
      groundShadow(scene, img, { width: 80, height: 14, feet: 0 });
      street.add(img, c.at + at.x);
      return { img, at: c.at + at.x, moved: false };
    });
    street.scroll(0);

    fireTruck.container.setX(OFF_STAGE.left);
    app.audio.playSfx('vroom');
    fireTruck.driveTo(at.x, 1700, () => {
      this.baseY = fireTruck.container.y;
      this.going = true;
      bear.wave(900);
    });

    this.onInput('pointerdown', () => this.siren());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.going) return;
      this.ctx.hand.showTap(fireTruck.x + 60, fireTruck.container.y - 20);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Wee-woo! */
  private siren(): void {
    if (!this.going || this.isEnding) return;
    const { scene } = this;
    const { fireTruck, bear } = this.city;
    const now = scene.time.now;
    this.ctx.hand.hide();
    this.rushUntil = now + 1500;
    fireTruck.flash(9);
    app.haptics.play('medium');
    // (The siren sounds for a second: faster taps honk, so every tap is still heard.)
    if (now - this.lastSiren > 900) {
      this.lastSiren = now;
      app.audio.playSfx('siren');
      bear.nod();
    } else app.audio.playSfx('honk', { volume: 0.6, pitch: 1.1 });
    const ahead = this.cars.find((c) => !c.moved && c.img.x > fireTruck.x);
    if (ahead && ahead.img.x - fireTruck.x < HEARS) this.pullOver(ahead);
  }

  /** The car hops to the side of the road and bounces happily while the truck goes by. */
  private pullOver(car: Car): void {
    const { scene } = this;
    car.moved = true;
    this.waited = 0;
    app.audio.playSfx('beep', { pitch: 1.35 });
    const y = car.img.y;
    const b = baseScale(car.img);
    const t = { v: 0 };
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: 460,
      ease: 'Sine.easeInOut',
      onUpdate: () => (car.img.y = y - ASIDE * t.v - Math.sin(t.v * Math.PI) * 70),
      onComplete: () => {
        car.img.setDepth(90);
        app.audio.playSfx('boing', { volume: 0.5, pitch: 1.3 });
        scene.tweens.add({ targets: car.img, scaleY: b.y * 0.86, scaleX: b.x * 1.07, duration: 190, yoyo: true, repeat: 7, ease: 'Sine.easeInOut' });
      },
    });
  }

  private update(time: number, delta: number): void {
    if (!this.going || this.isEnding) return;
    const { fireTruck, street } = this.city;
    const left = this.cfg.distance - street.distance;
    let want = time < this.rushUntil ? RUSH : CRUISE;
    // Behind a car it slows down until the car makes room.
    const ahead = this.cars.find((c) => !c.moved && c.img.x > fireTruck.x);
    if (ahead) {
      const room = ahead.img.x - fireTruck.x - BEHIND;
      want = Math.min(want, Math.max(0, room * 2.2));
      if (room < 60) {
        this.waited += delta;
        if (this.waited > PATIENCE) this.pullOver(ahead);
      }
    }
    want = Math.min(want, 60 + left * 1.6);
    this.speed += (want - this.speed) * Math.min(1, delta / 220);
    const dx = Math.min(left, (this.speed * delta) / 1000);
    if (dx > 0.05) {
      street.scroll(dx);
      fireTruck.roll(dx);
      fireTruck.container.y = this.baseY + Math.sin(street.distance / 26) * 2;
      if (time - this.lastSound > 420) {
        this.lastSound = time;
        app.audio.playSfx('rumble', { volume: 0.3, pitch: 1 + Math.random() * 0.2 });
      }
    }
    if (left <= 0.5) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { fireTruck, bear } = this.city;
    this.ctx.hand.hide();
    fireTruck.container.y = this.baseY;
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    bear.happy();
    scene.time.delayedCall(1300, () => {
      app.audio.playSfx('vroom');
      fireTruck.driveTo(Math.max(OFF_STAGE.right, VIEW_EDGE.right + 500), 1400, () => {
        this.cars.forEach((c) => scene.tweens.killTweensOf(c.img));
        this.city.leaveStreet();
        this.finish();
      });
    });
  }
}
