import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { popIn, stretch } from '../fx/juice';
import { confettiBurst, crumbs, sparkleBurst, trailSparkle } from '../fx/particles';
import { addTableFront } from './Backdrop';
import { maybeSurprise } from './bearSurprises';
import { type Bear, createBear } from './Bear';

type Point = { x: number; y: number };

/** Food in Bear's paws: in front of his chest, and at his mouth (px below his middle); the widest he holds (half). */
const CHEST = 70;
const MOUTH = -92;
const HELD_HALF = 118;

/**
 * THE BEAR'S TABLE (shared by every food's last step): the puppet bear sitting
 * behind the table, and his plate (or coaster) in front of him.
 */
export class BearTable {
  readonly bear: Bear;
  readonly plate: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, o: { customer: Point; tableY: number; backdrop?: string; plate: { key: string; x: number; y: number } }) {
    this.bear = createBear(scene, o.customer.x, o.customer.y);
    this.bear.container.setDepth(90);
    popIn(scene, this.bear.container, 0, 600);
    if (o.backdrop) addTableFront(scene, o.backdrop, o.tableY, 95);
    this.plate = addArt(scene, o.plate.x, o.plate.y, o.plate.key).setDepth(105);
    popIn(scene, this.plate, 250);
    app.audio.playSfx('boing');
  }

  /** Bear eats something in a few bites (it shrinks, crumbs fly), then `done`. `half` = half its width on the stage. */
  eat(scene: Phaser.Scene, food: Phaser.GameObjects.Container, chomps: number, half: number, done: () => void): void {
    if (this.bear.hold) return this.eatHeld(scene, food, chomps, half, done);
    const gap = 520;
    for (let i = 0; i < chomps; i++) {
      scene.time.delayedCall(250 + i * gap, () => {
        this.bear.mouthOpen();
        this.bear.nod();
        scene.time.delayedCall(180, () => {
          this.bear.mouthClosed();
          app.audio.playSfx('chomp', { pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
          const left = 1 - (i + 1) / chomps;
          scene.tweens.add({ targets: food, scale: baseScale(food).x * Math.max(0.05, left), duration: 120 });
          crumbs(scene, food.x, food.y - 10, 'chars.crumb', 5);
        });
      });
    }
    scene.time.delayedCall(250 + chomps * gap + 150, () => {
      food.destroy();
      done();
    });
  }

  /** The 3D Bear picks it up in both paws, brings it to his mouth for each bite, and munches in between. */
  private eatHeld(scene: Phaser.Scene, food: Phaser.GameObjects.Container, chomps: number, half: number, done: () => void): void {
    const { bear } = this;
    const { x, y } = bear.container;
    const full = baseScale(food).x;
    const size = Math.min(1, HELD_HALF / half); // (a whole pancake gets a bit smaller, so his face still shows)
    const [lift, gap] = [420, 720];
    bear.hold!(food, half);
    scene.tweens.add({ targets: food, x, y: y + CHEST, scale: full * size, duration: lift, ease: 'Sine.easeInOut' });
    for (let i = 0; i < chomps; i++) {
      scene.time.delayedCall(lift + 200 + i * gap, () => {
        const left = 1 - i / chomps;
        bear.mouthOpen();
        // (Its top edge goes to his mouth.)
        scene.tweens.add({ targets: food, y: y + MOUTH + half * size * left * 0.75, duration: 190, ease: 'Sine.easeOut' });
        scene.time.delayedCall(220, () => {
          bear.nod();
          bear.mouthClosed();
          app.audio.playSfx('chomp', { pitch: 0.9 + Math.random() * 0.2 });
          app.haptics.play('light');
          crumbs(scene, x, y + MOUTH + 20, 'chars.crumb', 5);
          const now = Math.max(0.05, 1 - (i + 1) / chomps);
          scene.tweens.add({ targets: food, scale: full * size * now, duration: 120 });
          if (i < chomps - 1) scene.tweens.add({ targets: food, y: y + CHEST, delay: 120, duration: 240, ease: 'Sine.easeInOut' });
        });
      });
    }
    scene.time.delayedCall(lift + 200 + (chomps - 1) * gap + 380, () => {
      bear.letGo!();
      food.destroy();
      scene.time.delayedCall(350, done); // (one last munch)
    });
  }

  /** Yum! Bear claps, confetti, the thank-you line, and sometimes a surprise
   *  (core/ui/bearSurprises.ts). `done` when he's settled again. */
  celebrate(scene: Phaser.Scene, voice: string, done: () => void): void {
    const b = this.bear;
    b.happy();
    stretch(scene, b.container, 0.15, 600);
    app.audio.playSfx('yum');
    scene.time.delayedCall(500, () => app.audio.playSfx('cheer'));
    app.haptics.play('success');
    confettiBurst(scene, b.container.x, b.container.y - 120, 60);
    sparkleBurst(scene, b.container.x, b.container.y - 160, 20);
    app.voice.say(voice);
    scene.time.delayedCall(1800, () => {
      b.normal();
      maybeSurprise(scene, b, done);
    });
  }
}

/**
 * FEEDING BEAR: lets the child give him food. Very forgiving: drag a piece onto
 * his plate, let go anywhere near it, or simply TAP a piece and it flies over by
 * itself. He watches it coming and reaches with grabby paws.
 */
export class Feeder {
  private held?: Phaser.GameObjects.Container;
  private grab = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private lastTrail = 0;
  /** True while Bear is busy eating (no new food until he's done). */
  busy = false;

  constructor(
    private scene: Phaser.Scene,
    private table: BearTable,
    /** The pieces of food that can be given; each goes back to its home if not given. */
    readonly items: Phaser.GameObjects.Container[],
    private homes: Map<Phaser.GameObjects.Container, Point>,
    /** Where food sits while being eaten. */
    private serveAt: Point,
    private onServe: (food: Phaser.GameObjects.Container) => void,
  ) {}

  /** Wire up input (pass the step's onInput so it's removed when the step ends). */
  listen(onInput: (event: string, fn: (...args: any[]) => void) => void, stagePoint: (p: Phaser.Input.Pointer) => Point, onTouch?: () => void): void {
    onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      onTouch?.();
      this.press(stagePoint(p));
    });
    onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.held || !p.isDown) return;
      const pt = stagePoint(p);
      this.held.setPosition(pt.x + this.grab.x, pt.y + this.grab.y);
      this.table.bear.watch(this.held.x, this.held.y);
      if (this.scene.time.now - this.lastTrail > 70) {
        this.lastTrail = this.scene.time.now;
        trailSparkle(this.scene, this.held.x, this.held.y);
      }
    });
    onInput('pointerup', (p: Phaser.Input.Pointer) => this.release(stagePoint(p)));
  }

  /** The next piece to suggest in a hint. */
  get next(): Phaser.GameObjects.Container | undefined {
    return this.items[0];
  }

  private press(pt: Point): void {
    if (this.busy || this.held) return;
    let best: Phaser.GameObjects.Container | undefined;
    let bestD = 180;
    for (const t of this.items) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, t.x, t.y);
      if (d < bestD) {
        best = t;
        bestD = d;
      }
    }
    const bear = this.table.bear;
    if (!best) {
      if (Phaser.Math.Distance.Between(pt.x, pt.y, bear.container.x, bear.container.y) < 220) {
        stretch(this.scene, bear.container, 0.1);
        app.audio.playSfx('boing', { pitch: 1.3, volume: 0.6 });
      }
      return;
    }
    this.held = best;
    this.downAt = pt;
    this.grab = { x: best.x - pt.x, y: best.y - pt.y - 30 };
    this.scene.tweens.killTweensOf(best);
    best.setDepth(500);
    const b = baseScale(best);
    this.scene.tweens.add({ targets: best, scale: b.x * 1.15, duration: 140, ease: 'Back.easeOut' });
    bear.mouthOpen();
    bear.reach(true);
    bear.watch(best.x, best.y);
    app.audio.playSfx('pickup');
  }

  private release(pt: Point): void {
    const t = this.held;
    if (!t) return;
    this.held = undefined;
    const bear = this.table.bear;
    bear.reach(false);
    bear.stopWatching();
    const b = baseScale(t);
    const tapped = Phaser.Math.Distance.Between(pt.x, pt.y, this.downAt.x, this.downAt.y) < 25;
    const near = Phaser.Math.Distance.Between(t.x, t.y, this.serveAt.x, this.serveAt.y) < 330;
    if (tapped || near) {
      this.give(t);
      return;
    }
    bear.mouthClosed();
    const home = this.homes.get(t)!;
    app.audio.playSfx('dropBack');
    this.scene.tweens.add({ targets: t, x: home.x, y: home.y, scale: b.x, duration: 450, ease: 'Sine.easeInOut', onComplete: () => t.setDepth(110) });
  }

  /** Off it goes to Bear's plate. */
  private give(t: Phaser.GameObjects.Container): void {
    this.busy = true;
    const i = this.items.indexOf(t);
    if (i >= 0) this.items.splice(i, 1);
    t.setDepth(130);
    app.audio.playSfx('whoosh');
    this.table.bear.watch(this.serveAt.x, this.serveAt.y);
    this.scene.tweens.add({
      targets: t,
      x: this.serveAt.x,
      y: this.serveAt.y,
      scale: baseScale(t).x,
      duration: 380,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.table.bear.stopWatching();
        app.audio.playSfx('pop');
        this.onServe(t);
      },
    });
  }
}
