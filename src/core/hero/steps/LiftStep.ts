import type Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { confettiBurst, puff } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import type { HoldButton } from '../../ui/HoldButton';
import { sized } from '../sized';
import type { LiftStepConfig } from '../types';
import { StrongStep } from './StrongStep';

/**
 * LIFT: the bus is stuck in a puddle. While the button is held, Tug lifts it: higher and higher, until it's over his
 * head. Letting go only takes a rest: it never comes down again. Then he carries it to the dry road, and off it drives.
 */
export class LiftStep extends StrongStep<LiftStepConfig> {
  private bus!: Phaser.GameObjects.Image;
  private button!: HoldButton;
  private up = 0;
  private said = 0;
  private notes = 0;
  private t = 0;
  private carried = false;
  private on = false;

  start(): void {
    const { scene, cfg, ground } = this;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    ground.look(undefined, 0);
    const { x } = ground.at;
    const puddle = sized(addArt(scene, x, cfg.heavy.y - 12, cfg.puddle.key).setDepth(20), cfg.puddle.scale);
    this.bus = addArt(scene, VIEW_EDGE.left - 400, cfg.heavy.y, cfg.heavy.key).setOrigin(0.5, 1).setDepth(110);
    // Here it comes... splash!
    app.audio.playSfx('honk');
    scene.tweens.add({ targets: this.bus, x, duration: 1300, ease: 'Quad.easeOut', onComplete: () => {
      app.audio.playSfx('splash');
      this.drops(12);
      scene.tweens.add({ targets: this.bus, angle: 3, duration: 140, yoyo: true, repeat: 1 });
    } });
    this.button = this.holdButton(cfg.button, cfg.holdMs, 650, () => {
      if (this.said === 0) this.say();
    });
    this.onCleanup(() => [puddle, this.bus].forEach((o) => o.destroy()));
    this.everyFrame((dt, delta) => this.tick(dt, delta));
    this.ctx.setHint((count) => {
      if (this.isEnding || this.on) return;
      this.ctx.hand.showTap(cfg.button.x + 30, cfg.button.y + 30);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private say(): void {
    this.said++;
    app.voice.say(this.cfg.voice.lift);
  }
  private drops(n: number): void {
    for (const dx of [-220, 0, 220]) puff(this.scene, this.bus.x + dx, this.cfg.heavy.y - 10, 0xbfeaff, n / 2);
  }

  private tick(dt: number, delta: number): void {
    const { ground, cfg, bus } = this;
    const { hero } = ground;
    this.t += dt;
    if (this.carried) {
      if (this.up > 0) bus.setPosition(ground.at.x, ground.overhead + 6 * Math.sin(this.t * 11)).setAngle(2 * Math.sin(this.t * 5.5));
      return;
    }
    if (this.isEnding) return;
    const on = (this.on = this.button.tick(delta));
    const p = this.button.progress;
    this.up += (p - this.up) * (1 - Math.exp(-dt * 6));
    if (this.up > 0.004) {
      const high = cfg.heavy.y - ground.overhead;
      // (Slow at first: it's stuck. Then up it goes.)
      const e = this.up * this.up * (3 - 2 * this.up);
      bus.setPosition(ground.at.x + (on ? 4 * Math.sin(this.t * 60) * (1 - p) : 0), cfg.heavy.y - high * e).setAngle(on ? 2.5 * Math.sin(this.t * 9) : 0);
      hero.pose(this.up < 0.5 ? 'heave' : 'lift');
      hero.crouch(this.up < 0.5 ? 0.5 - 0.3 * this.up : Math.max(0, 0.36 - 0.5 * (this.up - 0.5)));
      hero.happy(false);
    }
    if (p > (this.notes + 1) / 9) {
      app.audio.playSfx('note', { pitch: 2 ** (this.notes++ / 8), volume: 0.6 });
      if (this.notes % 3 === 0) {
        app.audio.playSfx('splash', { volume: 0.4, pitch: 1.3 });
        this.drops(6);
      }
    }
    if (p > 0.5 && this.said === 1) this.say();
    if (p >= 1) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground, bus } = this;
    const { hero } = ground;
    this.putAway(this.button);
    this.carried = true;
    hero.pose('lift');
    hero.jump();
    hero.happy(true);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    app.voice.say(cfg.voice.done);
    confettiBurst(scene, ground.at.x, 480);
    scene.time.delayedCall(700, () => ground.walk(cfg.carryTo, 1500, () => {
      // Down again, softly, in front of him. Beep, beep!
      this.up = 0;
      hero.pose('heave');
      hero.crouch(0.35);
      scene.tweens.add({ targets: bus, y: cfg.heavy.y, angle: 0, duration: 480, ease: 'Quad.easeIn', onComplete: () => {
        app.audio.playSfx('thud');
        app.haptics.play('medium');
        for (const dx of [-220, 220]) puff(scene, bus.x + dx, cfg.heavy.y, 0xffffff, 8);
        hero.jump();
        hero.pose('cheer');
        scene.tweens.add({ targets: bus, y: '-=26', duration: 130, yoyo: true, repeat: 1 });
        scene.time.delayedCall(450, () => app.audio.playSfx('honk'));
        scene.time.delayedCall(700, () => app.audio.playSfx('vroom', { volume: 0.6 }));
        scene.tweens.add({ targets: bus, x: VIEW_EDGE.right + 420, duration: 1500, delay: 700, ease: 'Quad.easeIn' });
        scene.time.delayedCall(2300, () => {
          hero.pose('stand');
          hero.happy(false);
          this.finish();
        });
      } });
    }));
  }
}
