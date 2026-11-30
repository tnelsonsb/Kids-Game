import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { popIn, squash, wobble } from '../fx/juice';
import { puff } from '../fx/particles';
import { RENDER_SCALE } from '../layout';

export interface OvenArt {
  body: string;
  door: string;
  timer: string;
  timerHand: string;
}

/**
 * THE OVEN (shared by every food that bakes): body, a door that folds down,
 * a timer whose hand goes round. bake() closes the door, glows, steams, sizzles,
 * ticks, then DING and the door pops open. Food is moved in and out by the step.
 */
export class Oven {
  readonly body: Phaser.GameObjects.Image;
  private door: Phaser.GameObjects.Image;
  private timer: Phaser.GameObjects.Image;
  private hand: Phaser.GameObjects.Image;
  private glow?: Phaser.GameObjects.Image;
  private events: Phaser.Time.TimerEvent[] = [];

  constructor(
    private scene: Phaser.Scene,
    art: OvenArt,
    x: number,
    y: number,
    doorAt: { x: number; y: number },
    timerAt: { x: number; y: number },
    /** Where food sits inside (stage point). */
    readonly slot: { x: number; y: number },
  ) {
    this.body = addArt(scene, x, y, art.body).setDepth(200);
    this.door = addArt(scene, x + doorAt.x, y + doorAt.y, art.door).setOrigin(0.5, 1).setDepth(230);
    this.timer = addArt(scene, x + timerAt.x, y + timerAt.y, art.timer).setDepth(240);
    this.hand = addArt(scene, this.timer.x, this.timer.y, art.timerHand).setOrigin(0.5, 0.9).setDepth(241);
    // The door starts open (folded down).
    const db = baseScale(this.door);
    this.door.setScale(db.x, db.y * 0.12);
    [this.body, this.timer, this.hand].forEach((o, i) => popIn(scene, o, i * 80));
  }

  /** A happy wobble when tapped while baking. */
  poke(): void {
    wobble(this.scene, this.body, 3);
    app.audio.playSfx('boing', { volume: 0.5 });
  }

  /**
   * Close the door and bake for `durationMs`. `bubble` (optional) pops little bubbles
   * in the window. Calls `done` right after DING, with the door open again.
   */
  bake(opts: { durationMs: number; glow: number; bubble?: string; voice?: string }, done: () => void): void {
    const { scene } = this;
    const db = baseScale(this.door);
    scene.tweens.add({ targets: this.door, scaleY: db.y, duration: 380, ease: 'Back.easeOut' });
    app.audio.playSfx('clunk');
    squash(scene, this.body, 0.05);
    if (opts.voice) scene.time.delayedCall(500, () => app.voice.say(opts.voice!));
    this.glow = scene.add
      .image(this.slot.x, this.slot.y, 'fx.dot')
      .setTint(opts.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(7 / RENDER_SCALE, 4.2 / RENDER_SCALE)
      .setAlpha(0)
      .setDepth(220);
    scene.tweens.add({ targets: this.glow, alpha: { from: 0.2, to: 0.55 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this.hand, angle: 360, duration: opts.durationMs, ease: 'Linear' });

    const top = { x: this.body.x, y: this.body.y - this.body.displayHeight / 2 };
    const every = (delay: number, fn: () => void) => this.events.push(scene.time.addEvent({ delay, loop: true, callback: fn }));
    every(380, () => this.steamPuff(top.x + Phaser.Math.Between(-160, 160), top.y + 20));
    every(1300, () => app.audio.playSfx('sizzle', { volume: 0.7 }));
    every(500, () => app.audio.playSfx('tick'));
    if (opts.bubble) every(260, () => this.bubble(opts.bubble!));
    app.audio.playSfx('sizzle', { volume: 0.7 });

    scene.time.delayedCall(opts.durationMs, () => {
      this.events.forEach((e) => e.remove());
      this.events = [];
      this.glow?.destroy();
      this.glow = undefined;
      app.audio.playSfx('ding');
      app.haptics.play('success');
      scene.tweens.add({ targets: this.door, scaleY: db.y * 0.12, duration: 600, ease: 'Bounce.easeOut' });
      squash(scene, this.body, 0.08);
      puff(scene, this.slot.x, this.slot.y - 60, 0xffffff, 16);
      done();
    });
  }

  /** The oven slides away and fades out. */
  slideAway(delay = 500): void {
    this.scene.tweens.add({ targets: this.parts, alpha: 0, x: '+=200', duration: 500, delay });
  }

  get parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.door, this.timer, this.hand];
  }

  private bubble(key: string): void {
    const b = addArt(this.scene, this.slot.x + Phaser.Math.Between(-110, 110), this.slot.y + Phaser.Math.Between(-60, 60), key).setDepth(215);
    const base = baseScale(b);
    b.setScale(0);
    this.scene.tweens.chain({
      targets: b,
      tweens: [
        { scaleX: base.x, scaleY: base.y, duration: 380, ease: 'Sine.easeOut' },
        { scaleX: base.x * 1.5, scaleY: base.y * 1.5, alpha: 0, duration: 120 },
      ],
      onComplete: () => b.destroy(),
    });
  }

  private steamPuff(x: number, y: number): void {
    const s = this.scene.add.image(x, y, 'fx.dot').setAlpha(0.65).setScale(0.6 / RENDER_SCALE).setDepth(250);
    this.scene.tweens.add({
      targets: s,
      y: y - 220,
      x: x + Phaser.Math.Between(-40, 40),
      scale: 2.2 / RENDER_SCALE,
      alpha: 0,
      duration: 1500,
      ease: 'Sine.easeOut',
      onComplete: () => s.destroy(),
    });
  }

  destroy(): void {
    this.events.forEach((e) => e.remove());
    [...this.parts, this.glow].forEach((o) => o?.destroy());
  }
}
