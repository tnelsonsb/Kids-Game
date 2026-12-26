import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { popIn } from '../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../fx/particles';
import { VIEW_EDGE } from '../layout';
import { groundShadow } from '../three/groundShadow';
import { addGlow } from '../winter/Lights';
import { createHero, type Hero, heroFeet } from './Hero';
import { LET_GO, type Swing, swingAt } from './swingPath';
import type { HeroRecipe, Look, Point, RoofsSpec } from './types';

/** Holding counts from here on (ms), so a slow little tap stays a tap. */
const HOLD_MS = 180;
/** How close he has to come to a star (stage px). */
const STAR_NEAR = 125;
const BOUNCY = (n: number) => Phaser.Math.Wrap(n, 0, 3) === 2;
/** The first two stars are on everybody's way; the others hang high, for a child who holds. */
const STARS: Array<[t: number, high: number]> = [[0.28, 0], [0.42, 0], [0.62, 1], [0.74, 1], [0.86, 1]];
const DUSK = 0xb9a2dc;

interface Roof {
  n: number;
  house: Phaser.GameObjects.Image;
  hook: Phaser.GameObjects.Image;
  awning: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  stars: Phaser.GameObjects.Image[];
}
interface Teddy extends Point {
  n: number;
  bear: Phaser.GameObjects.Image;
  balloon: Phaser.GameObjects.Image;
  state: 'floating' | 'carried' | 'landed';
  up: number;
}
/** How we look at the town: `zoom`, and where the hero's spot (x) and the top of the town (y) are on the screen. */
interface View {
  zoom: number;
  x: number;
  y: number;
}

export interface RoofsEvents {
  /** He let go of the rope and flies. */
  fly?(n: number): void;
  boing?(): void;
  high?(): void;
  teddy?(): void;
  /** He stands on roof `n`. */
  land?(n: number): void;
}

/**
 * THE ROOFTOPS: what stays there all game long. An endless row of houses, the hero, and the swinging itself
 * (one finger: tap = swing, hold = higher). Nothing can go wrong: the swing is a drawn curve (swingPath.ts),
 * so he always lands. The steps say when swinging is allowed (`ready`), what hangs along the way (`hang`),
 * and listen (`on`).
 */
export class Rooftops {
  readonly hero: Hero;
  readonly view: View;
  /** May the child swing now? */
  ready = false;
  on: RoofsEvents = {};
  /** Which roof he stands on, counted from the start. */
  at = 0;

  private s: RoofsSpec;
  private town: Phaser.GameObjects.Container;
  private far: Phaser.GameObjects.Image[];
  private roofs: Roof[] = [];
  private teddies: Teddy[] = [];
  private tower: Phaser.GameObjects.Image;
  private towerN: number;
  private along: { what?: 'stars' | 'teddies'; from: number; to: number } = { from: 0, to: 0 };
  private cam: number;
  private state: 'wait' | 'throw' | 'swing' | 'boing' | 'land' = 'wait';
  private t = 0;
  private high = 0;
  private wasHigh = false;
  private pressedAt = -1;
  private again = false;
  private free = false;
  private caught = 0;
  private spot: Point;
  private dusk = 0;
  private feet: number;

  constructor(
    private scene: Phaser.Scene,
    private r: HeroRecipe,
  ) {
    const s = (this.s = r.roofs!);
    this.view = { zoom: 1, x: s.heroX, y: 0 };
    this.feet = heroFeet(r.hero) * r.scale;
    this.towerN = r.steps.reduce((n, step) => n + (step.type === 'swing' ? step.swings : 0), 1);
    this.far = [0, 1].map(() => addArt(scene, 0, s.far.bottom, s.far.key).setOrigin(0, 1).setDepth(-90));
    const wide = this.far[0].displayWidth;
    // (Wide phones see more of it at once.)
    while (wide * (this.far.length - 1) < VIEW_EDGE.right - VIEW_EDGE.left) this.far.push(addArt(scene, 0, s.far.bottom, s.far.key).setOrigin(0, 1).setDepth(-90));

    this.town = scene.add.container(0, 0);
    this.tower = addArt(scene, 0, 0, s.tower.key).setOrigin(0.5, 0).setVisible(false);
    for (let i = 0; i < 6; i++) {
      const glow = addGlow(scene, 0, 0, 260, 0xffdf66).setAlpha(0);
      const hook = addArt(scene, 0, 0, s.hook.key).setOrigin(0.5, 410 / 480);
      const awning = addArt(scene, 0, 0, s.awning.key).setOrigin(0.5, 0.12);
      const house = addArt(scene, 0, 0, s.houses[i % s.houses.length]).setOrigin(0.5, 0);
      const stars = STARS.map(() => addArt(scene, 0, 0, s.star).setVisible(false));
      this.town.add([glow, hook, awning, house, ...stars]);
      this.roofs.push({ n: 0, glow, hook, awning, house, stars });
    }
    this.town.add(this.tower);
    this.roofs.forEach((roof, i) => this.putRoof(roof, i - 1));

    this.spot = this.stand(0);
    this.cam = this.cameraFor(0);
    const p = this.toScreen(this.spot);
    this.hero = createHero(scene, p.x, p.y, r.hero, { scale: r.scale, cape: r.capes[0].color });
    this.hero.container.setDepth(100);
    groundShadow(scene, this.hero.container, { width: 190, height: 44, feet: heroFeet(r.hero) }, () =>
      this.state === 'swing' || this.state === 'boing' ? null : this.toScreen({ x: 0, y: this.top(this.at) + 6 }).y,
    );

    const tick = (_t: number, delta: number) => this.tick(Math.min(delta, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    this.place();
  }

  // --- where things are (town px) --------------------------------------------------------------------------------

  private top = (n: number) => (n === this.towerN ? this.s.tower.top : this.s.tops[Phaser.Math.Wrap(n, 0, this.s.tops.length)]);
  /** Where his hips are when he stands on a roof. */
  private stand = (n: number): Point => ({ x: n * this.s.apart + 20, y: this.top(n) + 12 - this.feet });
  private hookAt = (n: number): Point => ({ x: n * this.s.apart + this.s.hook.dx, y: this.s.hook.y });
  private cameraFor = (n: number) => this.stand(n).x;
  private onAwning = (n: number): Point => ({ x: n * this.s.apart + this.s.awning.dx, y: this.stand(n).y + this.s.awning.dy });
  private swingFrom = (n: number): Swing => ({ from: this.stand(n), to: BOUNCY(n + 1) ? this.onAwning(n + 1) : this.stand(n + 1) });
  toScreen(p: Point): Point {
    const v = this.view;
    return { x: v.x + v.zoom * (p.x - this.cam), y: v.y + v.zoom * p.y };
  }
  /** The next hook, on the screen. */
  get nextHook(): Point {
    return this.toScreen({ x: this.hookAt(this.at).x, y: this.hookAt(this.at).y });
  }
  get waiting(): boolean {
    return this.state === 'wait';
  }
  /** The top of the roof he stands on, on the screen. */
  roofOnScreen(): number {
    return this.toScreen({ x: 0, y: this.top(this.at) }).y;
  }

  // --- what the steps ask for ----------------------------------------------------------------------------------------

  /** Hang stars or teddies along the next `swings` swings. */
  hang(what: 'stars' | 'teddies' | undefined, swings: number): void {
    this.along = { what, from: this.at, to: this.at + swings };
    for (const roof of this.roofs) {
      this.putRoof(roof, roof.n);
      roof.stars.forEach((s, i) => s.visible && popIn(this.scene, s, i * 90, 400));
    }
  }

  /** Look from closer by or further away. */
  look(to: Look | undefined, ms: number): void {
    const v = to ? { zoom: to.zoom, x: to.x, y: to.roofY - to.zoom * this.top(this.at) } : { zoom: 1, x: this.s.heroX, y: 0 };
    if (!ms) Object.assign(this.view, v);
    else this.scene.tweens.add({ targets: this.view, ...v, duration: ms, ease: 'Sine.easeInOut' });
    this.place();
  }

  /** The sun goes down: the houses turn a little blue. */
  evening(ms: number): void {
    this.scene.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: (tw) => ((this.dusk = tw.getValue() ?? 1), this.colorAll()) });
  }
  private colorAll(): void {
    const mix = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xffffff), Phaser.Display.Color.ValueToColor(DUSK), 100, this.dusk * 100);
    const tint = Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b);
    for (const r of this.roofs) [r.house, r.awning].forEach((o) => o.setTint(tint));
    this.far.forEach((f) => f.setTint(tint));
    this.tower.setTint(tint);
  }

  /** Only the tower stays: the other houses, hooks and the far city make room. */
  clearRow(ms: number): void {
    const away = this.roofs.flatMap((r) => [r.house, r.awning]);
    this.scene.tweens.add({ targets: away, y: '+=1400', duration: ms, ease: 'Sine.easeIn', onComplete: () => away.forEach((o) => o.setVisible(false)) });
    const hooks = this.roofs.map((r) => r.hook);
    this.scene.tweens.add({ targets: hooks, y: '-=700', duration: ms, onComplete: () => hooks.forEach((o) => o.setVisible(false)) });
    this.scene.tweens.add({ targets: this.far, alpha: 0, duration: ms });
    for (const t of this.teddies.splice(0)) [t.bear, t.balloon].forEach((o) => o.destroy());
  }
  /** The tower's lights: a picture that lies on it. */
  lightTower(): Phaser.GameObjects.Image {
    const lit = addArt(this.scene, this.tower.x, this.tower.y, this.s.tower.lit).setOrigin(0.5, 0).setAlpha(0);
    this.town.add(lit);
    this.scene.tweens.add({ targets: lit, alpha: 1, duration: 350 });
    this.tower.setTint(0xe6d3f5);
    return lit;
  }

  // --- one finger ---------------------------------------------------------------------------------------------------------

  press(): void {
    this.pressedAt = this.scene.time.now;
    if (!this.ready) return;
    if (this.state === 'wait') this.throwRope();
    // (A tap just before he lands counts for the next swing.)
    else if (this.state === 'land' || this.state === 'boing' || (this.state === 'swing' && this.t > 0.7)) this.again = true;
  }
  release(): void {
    this.pressedAt = -1;
  }
  private get held(): boolean {
    return this.pressedAt >= 0 && this.scene.time.now - this.pressedAt > HOLD_MS;
  }

  private throwRope(): void {
    this.state = 'throw';
    this.t = 0;
    this.again = false;
    this.hero.happy(false);
    this.hero.pose('stand');
    this.hero.crouch();
    this.hold();
    app.audio.playSfx('rope');
  }
  /** (The ring, a bit below the hook's middle.) */
  private hold(): void {
    const h = this.hookAt(this.at);
    const p = this.toScreen({ x: h.x, y: h.y + 40 });
    this.hero.grab(p.x, p.y);
  }

  // --- every frame -----------------------------------------------------------------------------------------------------------

  private tick(delta: number): void {
    const before = this.cam;
    if (this.state === 'throw') {
      this.t += delta;
      if (this.hero.holding && this.t > 200) this.takeOff();
    } else if (this.state === 'swing') this.fly(delta);
    else if (this.state === 'boing') this.boing(delta);
    else if (this.state === 'land') {
      this.t += delta;
      if (this.t > (this.again && this.ready ? 260 : 1100)) {
        this.state = 'wait';
        this.hero.happy(false);
        this.hero.pose('stand');
        if (this.again && this.ready) this.throwRope();
      }
    }
    this.hero.wind.x = delta > 0 ? ((this.cam - before) / delta) * 1000 : 0;
    this.place();
    if (this.state === 'throw' || (this.state === 'swing' && !this.free)) this.hold();
    this.decorate(delta);
  }

  /** Everything to its place on the screen. */
  private place(): void {
    const v = this.view;
    this.town.setPosition(v.x - v.zoom * this.cam, v.y).setScale(v.zoom);
    for (const r of this.roofs) if (r.n < this.at - 1 && r.house.visible) this.putRoof(r, r.n + this.roofs.length);
    const wide = this.far[0].displayWidth - 1;
    const x = Phaser.Math.Wrap(-this.cam * 0.25, -wide, 0) + VIEW_EDGE.left;
    this.far.forEach((f, i) => f.setX(x + i * wide));
    if (!this.hero) return;
    const p = this.toScreen(this.spot);
    this.hero.container.setPosition(p.x, p.y).setScale(this.r.scale * v.zoom);
  }

  private putRoof(r: Roof, n: number): void {
    const s = this.s;
    r.n = n;
    const isTower = n === this.towerN;
    const x = n * s.apart;
    r.house.setPosition(x, this.top(n)).setTexture(s.houses[Phaser.Math.Wrap(n, 0, s.houses.length)]).setVisible(!isTower);
    if (isTower) this.tower.setPosition(x, this.top(n)).setVisible(true);
    r.awning.setPosition(x + s.awning.dx, this.top(n) + s.awning.dy).setVisible(BOUNCY(n));
    const h = this.hookAt(n);
    r.hook.setPosition(h.x, h.y);
    r.glow.setPosition(h.x, h.y);
    const { what, from, to } = this.along;
    const here = n >= from && n < to;
    r.stars.forEach((star, i) => {
      const [t, high] = STARS[i];
      const p = swingAt(this.swingFrom(n), t, high, s.higher);
      star.setPosition(p.x, p.y - (high ? 70 : 20)).setVisible(here && what === 'stars');
    });
    if (here && what === 'teddies' && !this.teddies.some((t) => t.n === n)) this.addTeddy(n);
  }

  private addTeddy(n: number): void {
    const p = swingAt(this.swingFrom(n), 0.66, 0, 0);
    const balloon = addArt(this.scene, 0, 0, this.s.balloon).setTint([0xff7f86, 0x6fb8ff, 0xffd257][n % 3]).setDepth(98);
    const bear = addArt(this.scene, 0, 0, this.s.teddy).setDepth(99);
    this.teddies.push({ n, x: p.x + 60, y: p.y - 30, bear, balloon, state: 'floating', up: 0 });
  }

  /** The next hook glows and waits; stars and teddies bob a little. */
  private decorate(delta: number): void {
    const now = this.scene.time.now / 1000;
    const v = this.view;
    for (const r of this.roofs) {
      const next = this.ready && r.n === this.at && this.state !== 'land' && this.state !== 'boing';
      r.glow.setAlpha(Phaser.Math.Linear(r.glow.alpha, next ? 0.75 + 0.25 * Math.sin(now * 4) : 0, 0.12));
      r.stars.forEach((s, i) => s.setAngle(9 * Math.sin(now * 2.2 + i)));
    }
    for (const t of [...this.teddies]) {
      let p = this.toScreen({ x: t.x, y: t.y + (t.state === 'floating' ? 14 * Math.sin(now * 1.8 + t.n) : 0) });
      if (t.state === 'carried') {
        const c = this.hero.container;
        p = { x: c.x + 62 * v.zoom, y: c.y + 4 * v.zoom };
        t.x = this.spot.x + 62;
        t.y = this.spot.y + 4;
      }
      t.bear.setPosition(p.x, p.y).setAngle(t.state === 'landed' ? 5 * Math.sin(now * 5) : 7 * Math.sin(now * 2 + t.n));
      // (Without its teddy the balloon floats away, up into the sky.)
      if (t.state !== 'floating') t.up += delta * 0.42;
      const b = t.state === 'floating' ? { x: p.x - 4, y: p.y - 170 } : { x: t.balloon.x - delta * 0.1, y: t.balloon.y - delta * 0.42 };
      t.balloon.setPosition(b.x, b.y).setAngle(4 * Math.sin(now * 1.5 + t.n)).setVisible(t.up < 1500);
      if (t.n < this.at - 2) {
        t.bear.destroy();
        t.balloon.destroy();
        this.teddies.splice(this.teddies.indexOf(t), 1);
      }
    }
  }

  private takeOff(): void {
    this.state = 'swing';
    this.t = 0;
    this.free = this.wasHigh = false;
    this.high = 0;
    this.hero.jump();
    this.hero.pose('hang');
    app.audio.playSfx('ding', { pitch: 1.2, volume: 0.5 });
    app.audio.playSfx('whoosh', { pitch: 0.8 });
    app.haptics.play('medium');
  }

  private fly(delta: number): void {
    const s = this.s;
    // (Teddies float on the plain way, so there he can't fly much too high for them.)
    const most = this.along.what === 'teddies' ? 0.3 : 1;
    this.high = Phaser.Math.Linear(this.high, this.held ? most : 0, 1 - Math.exp(-delta / (this.held ? 170 : 420)));
    if (this.high > 0.75 && !this.wasHigh) {
      this.wasHigh = true;
      this.on.high?.();
    }
    this.t = Math.min(1, this.t + delta / (s.swingMs + s.highMs * this.high));
    // Slow at the ends, quick under the hook, like a real swing.
    const t = this.t - 0.06 * Math.sin(this.t * Math.PI * 2);
    this.spot = swingAt(this.swingFrom(this.at), t, this.high, s.higher);
    this.cam = Phaser.Math.Linear(this.cameraFor(this.at), this.cameraFor(this.at + 1), Phaser.Math.Easing.Sine.InOut(this.t));

    const hook = this.hookAt(this.at);
    if (!this.free) {
      this.hero.lean(Phaser.Math.Clamp(Math.atan2(this.spot.x - hook.x, this.spot.y - hook.y) * 0.6, -0.6, 0.6));
      this.hero.pose(this.spot.x < hook.x - 60 ? 'hang' : 'hangUp');
      if (t > LET_GO) {
        this.free = true;
        this.hero.letGo();
        this.hero.pose('fly');
        this.hero.happy(true);
        app.audio.playSfx('flap');
        app.audio.playSfx('rise', { pitch: 1.2 + this.high * 0.3, volume: 0.6 });
        this.on.fly?.(this.at);
      }
    }
    for (const r of this.roofs) if (r.n === this.at) for (const star of r.stars) this.tryStar(star);
    const teddy = this.teddies.find((q) => q.n === this.at && q.state === 'floating');
    if (teddy && t > 0.64) this.catchTeddy(teddy);
    if (this.t >= 1) {
      if (BOUNCY(this.at + 1)) this.hitAwning();
      else this.landed();
    }
  }

  private hitAwning(): void {
    this.state = 'boing';
    this.t = 0;
    this.hero.jump();
    this.hero.pose('fly');
    app.audio.playSfx('boing');
    app.haptics.play('medium');
    const awning = this.roofs.find((r) => r.n === this.at + 1)?.awning;
    if (awning) this.scene.tweens.add({ targets: awning, scaleY: awning.scaleY * 0.5, duration: 90, yoyo: true, ease: 'Sine.easeOut' });
    this.on.boing?.();
  }

  private boing(delta: number): void {
    this.t = Math.min(1, this.t + delta / this.s.awning.ms);
    const [a, b] = [this.onAwning(this.at + 1), this.stand(this.at + 1)];
    const up = 4 * this.t * (1 - this.t) * this.s.awning.high;
    this.spot = { x: a.x + (b.x - a.x) * this.t, y: a.y + (b.y - a.y) * this.t - up };
    if (this.t >= 1) this.landed();
  }

  private tryStar(s: Phaser.GameObjects.Image): void {
    if (!s.visible || Phaser.Math.Distance.Between(s.x, s.y, this.spot.x, this.spot.y - 70) > STAR_NEAR) return;
    s.setVisible(false);
    this.caught++;
    const p = this.toScreen(s);
    sparkleBurst(this.scene, p.x, p.y, 12);
    app.audio.playSfx('sparkle', { pitch: 1 + 0.12 * (this.caught % 6) });
    app.haptics.play('light');
  }

  private catchTeddy(t: Teddy): void {
    t.state = 'carried';
    t.bear.setDepth(101);
    sparkleBurst(this.scene, t.bear.x, t.bear.y, 16);
    app.audio.playSfx('pop');
    app.audio.playSfx('squish', { volume: 0.7 });
    app.haptics.play('success');
    this.on.teddy?.();
  }

  private landed(): void {
    this.at++;
    this.state = 'land';
    this.t = 0;
    this.spot = this.stand(this.at);
    this.cam = this.cameraFor(this.at);
    this.hero.land();
    this.hero.pose('cheer');
    this.hero.happy(true);
    this.place();
    const { x } = this.toScreen(this.spot);
    puff(this.scene, x, this.roofOnScreen());
    app.audio.playSfx('thud', { volume: 0.7 });
    app.haptics.play('medium');
    app.audio.playSfx('giggle', { pitch: 0.95 + Math.random() * 0.2, volume: 0.6 });
    // The teddy hops down next to him.
    const t = this.teddies.find((q) => q.state === 'carried');
    if (t) {
      t.state = 'landed';
      this.scene.tweens.add({ targets: t, x: this.at * this.s.apart + 150, y: this.top(this.at) - 62, duration: 380, ease: 'Back.easeOut' });
    }
    this.on.land?.(this.at);
  }

  /** A shower of confetti around him. */
  party(): void {
    const c = this.hero.container;
    confettiBurst(this.scene, c.x, c.y - 200);
    app.audio.playSfx('cheer');
  }
}

