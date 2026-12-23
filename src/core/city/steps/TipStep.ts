import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { popIn, squash, stretch } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { HoldButton } from '../../ui/HoldButton';
import { OFF_STAGE } from '../City';
import type { TipStepConfig } from '../types';
import { CityStep } from './CityStep';

/** Things start sliding out once the box is this far up (0..1 of the whole hold). */
const SLIDE_FROM = 0.3;

/**
 * TIP IT OUT: at the recycling center Bear parks the truck, and a big button pops up.
 * Holding it (or the truck; tapping works too) tips the box up bit by bit; the gate swings
 * open and everything slides out into a heap. Letting go just pauses. Then the box comes
 * down and the truck drives off.
 */
export class TipStep extends CityStep<TipStepConfig> {
  private busy = true;
  private hold!: HoldButton;
  private button!: Phaser.GameObjects.Image;
  private lastSound = 0;
  private lastThing = 0;
  private n = 0;

  start(): void {
    const { scene, cfg } = this;
    const { truck } = this.city;
    this.city.leaveStreet();
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });
    if (truck.fullness === 0) truck.setFull(1);

    const c = truck.container;
    c.setScale(1).setPosition(OFF_STAGE.left, truck.standOn(this.ctx.recipe.truck.groundY, 1));
    setBaseScale(c, 1);
    scene.time.delayedCall(300, () => {
      app.audio.playSfx('vroom');
      truck.driveTo(cfg.parkX, 2300, () => {
        app.audio.playSfx('beep');
        squash(scene, c, 0.05);
        this.button.setVisible(true);
        popIn(scene, this.button, 0, 450);
        app.audio.playSfx('pop');
        this.busy = false;
      });
    });

    this.button = addArt(scene, cfg.buttonAt.x, cfg.buttonAt.y, cfg.button).setDepth(120).setVisible(false);
    this.hold = new HoldButton(scene, this.button, cfg.holdMs);
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.busy || this.isEnding) return;
      const pt = this.stagePoint(p);
      if (!this.hold.hits(pt, 170) && !truck.hits(pt)) return;
      this.hold.press();
      this.ctx.hand.hide();
    });
    this.onInput('pointerup', () => this.hold.release());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
      this.hold.reset();
      this.button.destroy();
    });
    this.ctx.setHint((count) => {
      if (this.busy || this.isEnding) return;
      this.ctx.hand.showTap(this.button.x, this.button.y);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private update(time: number, delta: number): void {
    if (this.busy || this.isEnding || !this.hold.tick(delta)) return;
    const { cfg } = this;
    const p = this.hold.progress;
    const out = Phaser.Math.Clamp((p - SLIDE_FROM) / (1 - SLIDE_FROM), 0, 1);
    this.city.truck.setTilt(p * cfg.tilt, out);
    if (time - this.lastSound > 380) {
      this.lastSound = time;
      app.audio.playSfx('lift', { pitch: 0.9 + p * 0.4 });
    }
    if (out > 0) {
      this.growHeap(out);
      if (time - this.lastThing > 170) {
        this.lastThing = time;
        this.tumble();
      }
    }
    if (p >= 1) this.done();
  }

  /** The heap grows with everything that lands on it. */
  private growHeap(out: number): void {
    const { scene, cfg } = this;
    let heap = this.city.heap;
    if (!heap) {
      heap = this.city.heap = addArt(scene, cfg.heap.x, cfg.heap.y, cfg.heap.key).setOrigin(0.5, 1).setDepth(95);
    }
    const b = baseScale(heap);
    heap.setScale(b.x * (0.3 + 0.7 * out), b.y * (0.2 + 0.8 * out));
  }

  /** One thing falls out of the back, onto the heap. */
  private tumble(): void {
    const { scene, cfg } = this;
    const from = this.city.truck.mouth;
    const thing = addArt(scene, from.x + Phaser.Math.Between(-10, 20), from.y, cfg.trash[this.n++ % cfg.trash.length]).setDepth(97);
    thing.setScale(thing.scaleX * 0.6);
    scene.tweens.add({ targets: thing, x: cfg.heap.x + Phaser.Math.Between(-90, 90), duration: 420, ease: 'Linear' });
    scene.tweens.add({
      targets: thing,
      y: cfg.heap.y - Phaser.Math.Between(40, 110),
      angle: Phaser.Math.Between(-200, 200),
      duration: 420,
      ease: 'Quad.easeIn',
      onComplete: () => {
        thing.destroy();
        app.audio.playSfx(this.n % 2 ? 'thud' : 'clunk', { volume: 0.4, pitch: 0.9 + Math.random() * 0.4 });
      },
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    const { truck } = this.city;
    this.ctx.hand.hide();
    this.growHeap(1);
    const heap = this.city.heap!;
    stretch(scene, heap, 0.12);
    puff(scene, cfg.heap.x, cfg.heap.y - 30, 0xe4e8ee, 10);
    sparkleBurst(scene, cfg.heap.x, cfg.heap.y - 140, 24);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    this.city.bear.happy();
    app.voice.say(cfg.voice.done);
    scene.tweens.add({ targets: this.button, scale: 0, duration: 260, ease: 'Back.easeIn' });
    // Box down, gate shut, and off it goes.
    const t = { a: cfg.tilt };
    scene.tweens.add({ targets: t, a: 0, delay: 700, duration: 800, ease: 'Sine.easeInOut', onUpdate: () => truck.setTilt(t.a, 1), onComplete: () => app.audio.playSfx('clunk') });
    scene.time.delayedCall(1800, () => {
      app.audio.playSfx('vroom');
      truck.driveTo(OFF_STAGE.right, 1600, () => this.finish());
    });
  }
}
