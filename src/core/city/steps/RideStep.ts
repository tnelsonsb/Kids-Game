import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { Passenger } from '../Passenger';
import type { RideStepConfig } from '../types';
import { CityStep } from './CityStep';

/** How fast the train goes (stage px per second): a finger near the engine, or far ahead of it. */
const SLOW = 360;
const FAST = 640;
/** It rolls on this long after the finger lets go (ms). */
const ROLL_ON = 900;
/** The last bit into the station it drives by itself. */
const LAST = 700;
/** The tunnel's openings are this far from its middle, and this wide (half): nobody changes places there. */
const WINDOWS = [-420, 0, 420];
const WINDOW = 200;

/**
 * THE RIDE: slide a finger (or hold it anywhere) and the train goes: chugga, chugga. Every tap is
 * a "choo, choo!" and a little push. Over a bridge, past houses and trees, and through a tunnel...
 * where the hen climbs onto the roof! Letting go only makes it roll out; nothing can go wrong.
 */
export class RideStep extends CityStep<RideStepConfig> {
  private going = false;
  private finger?: number;
  private speed = 0;
  private until = 0;
  private last = -9999;
  private tunnel!: Phaser.GameObjects.Image;
  private bridgeAt = 0;
  private said = new Set<string>();
  private hen?: Passenger;

  start(): void {
    const { scene, cfg } = this;
    const { rails, train, bear } = this.city;
    this.city.completeTrain(true);
    this.hen = train.riders.find((p) => p.isHen && p !== train.onRoof);
    app.voice.say(cfg.voice.intro, { interrupt: false });
    rails.clear();
    train.setSize(cfg.size);

    // Along the way: far trees roll past slowly, near things keep up with the rails.
    const y = rails.y;
    const end = cfg.distance + VIEW_EDGE.right;
    const free = (at: number) => Math.abs(at - cfg.bridge.at) > 900 && Math.abs(at - cfg.tunnel.at) > 1080;
    let n = 0;
    for (let at = VIEW_EDGE.left; at < end; at += 330) {
      const key = cfg.scenery[n++ % cfg.scenery.length];
      if (free(at)) rails.add(addArt(scene, 0, y - 46 - (n % 2) * 14, key).setOrigin(0.5, 1).setDepth(24), at);
    }
    for (let at = VIEW_EDGE.left + 100; at < VIEW_EDGE.right + cfg.distance * 0.45; at += 420) {
      const far = addArt(scene, 0, y - 88, cfg.far).setOrigin(0.5, 1).setDepth(20);
      far.setScale(far.scaleX * (0.55 + (n++ % 3) * 0.08));
      rails.add(far, at, 0.45);
    }
    for (let at = VIEW_EDGE.left + 40; at < end; at += 560) if (Math.abs(at - cfg.bridge.at) > 950) rails.add(addArt(scene, 0, 1150 + (n++ % 2) * 26, cfg.near).setOrigin(0.5, 1).setDepth(160), at, 1.15);
    // The river and the bridge's near side; the tunnel in front of the train, its dark behind.
    this.bridgeAt = cfg.bridge.at;
    rails.add(addArt(scene, 0, y - 150 + 280, cfg.bridge.river).setDepth(26), cfg.bridge.at);
    rails.add(addArt(scene, 0, y + 62, cfg.bridge.side).setDepth(120), cfg.bridge.at);
    rails.add(addArt(scene, 0, y - 190, cfg.tunnel.dark).setDepth(60), cfg.tunnel.at);
    this.tunnel = rails.add(addArt(scene, 0, y - 296, cfg.tunnel.key).setDepth(130), cfg.tunnel.at);

    train.moveTo(VIEW_EDGE.left - 260);
    train.driveTo(cfg.x, 2300, () => {
      this.going = true;
      train.whistle(0.6);
      bear.wave(900);
    }, 'Quad.easeOut');

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.going || this.isEnding) return;
      this.finger = this.stagePoint(p).x;
      this.until = scene.time.now + ROLL_ON;
      this.ctx.hand.hide();
      this.toot();
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown && this.finger !== undefined) this.finger = this.stagePoint(p).x;
    });
    this.onInput('pointerup', () => {
      if (this.finger !== undefined) this.until = scene.time.now + ROLL_ON;
      this.finger = undefined;
    });
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      train.hidden = false;
      rails.clear();
    });
    this.ctx.setHint((count) => {
      if (this.isEnding || !this.going || this.finger !== undefined) return; // (a finger that holds still is driving)
      this.ctx.hand.showDrag({ x: train.x - 260, y: y - 90 }, { x: train.x + 260, y: y - 90 });
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  /** Choo, choo! (Faster taps ring the bell instead, so every tap is heard.) */
  private toot(): void {
    const now = this.scene.time.now;
    const { train, bear } = this.city;
    if (now - this.last > 850) {
      this.last = now;
      train.whistle(0.7);
      bear.nod();
      const riders = train.riders;
      if (riders.length) Phaser.Utils.Array.GetRandom(riders).hop(20);
    } else app.audio.playSfx('ding', { volume: 0.6, pitch: 1.2 });
  }

  private update(time: number, delta: number): void {
    if (!this.going || this.isEnding) return;
    const { cfg } = this;
    const { rails, train } = this.city;
    const left = cfg.distance - rails.distance;
    let want = 0;
    if (this.finger !== undefined) want = Phaser.Math.Linear(SLOW, FAST, Phaser.Math.Clamp((this.finger - 500) / 900, 0, 1));
    else if (time < this.until) want = SLOW;
    if (left < LAST) want = Math.min(Math.max(want, SLOW), 70 + (FAST * left) / LAST);
    // (A heavy train: it picks up speed and rolls out gently.)
    this.speed += (want - this.speed) * Math.min(1, delta / (want > this.speed ? 380 : 620));
    const dx = Math.min(left, (this.speed * delta) / 1000);
    if (dx > 0.05) {
      rails.scroll(dx);
      train.roll(dx, rails.distance);
    }
    this.lookAround();
    if (left <= 0.5) this.done();
  }

  private once(what: string): boolean {
    if (this.said.has(what)) return false;
    this.said.add(what);
    return true;
  }

  /** The bridge, the tunnel... and what is that on the roof? */
  private lookAround(): void {
    const { scene, cfg } = this;
    const { rails, train } = this.city;
    const nose = train.x + 200 * cfg.size;
    if (nose > this.bridgeAt - rails.distance - 720 && this.once('bridge')) app.voice.say(cfg.voice.bridge);
    const half = 820;
    const t = this.tunnel.x;
    if (nose > t - half - 60 && this.once('tunnel')) app.voice.say(cfg.voice.tunnel);
    const smoke = train.funnel.x - t;
    train.hidden = Math.abs(smoke) < half && !WINDOWS.some((w) => Math.abs(smoke - w) < 110);
    const hen = this.hen;
    if (!hen) return;
    if (hen !== train.onRoof) {
      // In the dark, where nobody sees, she climbs up.
      const inside = (x: number) => Math.abs(x - t) < half - 90;
      const seen = WINDOWS.some((w) => Math.abs(hen.middle.x - (t + w)) < WINDOW);
      const late = train.x + 330 > t + half; // (the last chance, window or not)
      if (inside(hen.middle.x) && inside(train.roof.x) && (!seen || late)) {
        train.toRoof(hen);
        app.audio.playSfx('boing', { volume: 0.5, pitch: 1.4 });
      }
    } else if (train.roof.x > t + half + 70 && this.once('hen')) {
      const p = hen.middle;
      sparkleBurst(scene, p.x, p.y, 18);
      puff(scene, p.x, p.y, 0xffffff, 6);
      app.audio.playSfx('boing');
      app.voice.say(cfg.voice.surprise);
      const flap = scene.time.addEvent({ delay: 420, repeat: 5, callback: () => hen.hop(34) });
      this.onCleanup(() => flap.remove());
      scene.time.delayedCall(2600, () => !this.isEnding && hen.speak());
      this.city.bear.watch(p.x, p.y);
      scene.time.delayedCall(2400, () => this.city.bear.stopWatching());
    }
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { train, bear } = this.city;
    this.ctx.hand.hide();
    train.stop();
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    bear.happy();
    train.riders.forEach((p, i) => scene.time.delayedCall(i * 120, () => p.hop()));
    scene.time.delayedCall(2300, () => {
      train.whistle();
      train.driveTo(VIEW_EDGE.right + train.length + 60, 2300, () => this.finish(), 'Quad.easeIn');
    });
  }
}
