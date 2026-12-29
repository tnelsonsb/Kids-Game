import Phaser from 'phaser';
import { app } from '../../../app/context';
import type { Point } from '../types';
import { HeroStep } from './HeroStep';

/** What the steps up in the air share: she follows the finger (hold, slide or tap), and a tap on her is fun. */
export abstract class SkyStep<Cfg> extends HeroStep<Cfg> {
  protected held = false;
  /** When the child last steered. */
  protected touched = -99999;
  private spoke = -99999;
  private looped = -99999;

  /** `own` = the step does something with this touch itself (then she stays where she is). */
  protected steering(own?: (p: Point) => boolean): void {
    const { sky } = this;
    const go = (p: Point) => {
      sky.steer(p);
      this.touched = this.scene.time.now;
    };
    this.onInput('pointerdown', (e: Phaser.Input.Pointer) => {
      const p = this.stagePoint(e);
      this.ctx.hand.hide();
      if (this.isEnding || own?.(p)) return;
      this.held = true;
      app.haptics.play('light');
      if (sky.hits(p)) this.poke();
      else app.audio.playSfx('flap', { volume: 0.45 });
      go(p);
    });
    this.onInput('pointermove', (e: Phaser.Input.Pointer) => e.isDown && this.held && !this.isEnding && go(this.stagePoint(e)));
    this.onInput('pointerup', () => (this.held = false));
  }

  /** A tap on Kite: once all the way around (with ducklings on board: everybody hops). */
  protected poke(): void {
    const { sky } = this;
    sky.jiggle();
    if (sky.riders.length) app.audio.playSfx(sky.passengers.length ? 'whistle' : 'quack', { pitch: 1.4 });
    else if (this.scene.time.now - this.looped > 2600) {
      this.looped = this.scene.time.now;
      sky.hero.loop();
      app.audio.playSfx('whoosh');
    }
  }

  protected everyFrame(fn: (dt: number) => void): void {
    const tick = (_t: number, delta: number) => fn(Math.min(50, delta) / 1000);
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => this.scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
  }

  /** Something nice to say, but not all the time. */
  protected speak(id: string, gap: number): void {
    const now = this.scene.time.now;
    if (now - this.spoke < gap) return;
    this.spoke = now;
    app.voice.say(id);
  }
}
