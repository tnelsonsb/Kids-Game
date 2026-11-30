import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, setBaseScale } from '../../art';
import { sparkleBurst } from '../../fx/particles';
import { Oven } from '../../ui/Oven';
import type { CookStepConfig } from '../types';
import { Step } from './Step';

/**
 * COOK: slide the food into the oven (drag it, or just tap it), then watch:
 * the door closes, it glows, steam puffs, the timer spins, the cheese melts,
 * DING, and the door pops open. (The oven itself is shared: core/ui/Oven.)
 */
export class CookStep extends Step<CookStepConfig> {
  private oven!: Oven;
  private holding = false;
  private grabOffset = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private inOven = false;

  start(): void {
    const { scene, cfg } = this;
    const a = cfg.appliance;
    this.ctx.setBoardVisible(false);
    this.oven = new Oven(scene, a, a.x, a.y, a.door_at, a.timer_at, { x: a.x + a.slot.x, y: a.y + a.slot.y });
    this.onCleanup(() => this.oven.destroy());

    // The food hops over to wait beside the oven.
    const dish = this.dish.container;
    scene.tweens.add({
      targets: dish,
      x: cfg.waitAt.x,
      y: cfg.waitAt.y,
      scale: cfg.waitScale,
      duration: 700,
      ease: 'Back.easeInOut',
      onComplete: () => setBaseScale(dish, cfg.waitScale),
    });
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (pointer: Phaser.Input.Pointer) => this.press(pointer));
    this.onInput('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.holding || !pointer.isDown) return;
      const p = this.stagePoint(pointer);
      dish.setPosition(p.x + this.grabOffset.x, p.y + this.grabOffset.y);
    });
    this.onInput('pointerup', (pointer: Phaser.Input.Pointer) => this.release(pointer));

    this.ctx.setHint((count) => {
      if (this.inOven) return;
      this.ctx.hand.showDrag({ x: cfg.waitAt.x, y: cfg.waitAt.y }, this.oven.slot);
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private press(pointer: Phaser.Input.Pointer): void {
    const p = this.stagePoint(pointer);
    if (this.inOven) {
      if (Phaser.Math.Distance.Between(p.x, p.y, this.oven.body.x, this.oven.body.y) < 420) this.oven.poke();
      return;
    }
    const d = this.dish;
    if (Phaser.Math.Distance.Between(p.x, p.y, d.x, d.y) > d.radius * 1.4 + 40) return;
    this.holding = true;
    this.downAt = p;
    this.grabOffset = { x: d.x - p.x, y: d.y - p.y };
    this.scene.tweens.killTweensOf(d.container);
    d.container.setDepth(500);
    app.audio.playSfx('pickup');
    this.ctx.hand.hide();
  }

  private release(pointer: Phaser.Input.Pointer): void {
    if (!this.holding) return;
    this.holding = false;
    const p = this.stagePoint(pointer);
    const slot = this.oven.slot;
    const wasTap = Phaser.Math.Distance.Between(p.x, p.y, this.downAt.x, this.downAt.y) < 20;
    const nearOven = Phaser.Math.Distance.Between(this.dish.x, this.dish.y, slot.x, slot.y) < 360;
    if (wasTap || nearOven) {
      this.putInOven();
    } else {
      app.audio.playSfx('dropBack');
      this.scene.tweens.add({
        targets: this.dish.container,
        x: this.cfg.waitAt.x,
        y: this.cfg.waitAt.y,
        duration: 450,
        ease: 'Sine.easeInOut',
        onComplete: () => this.dish.container.setDepth(100),
      });
    }
  }

  private putInOven(): void {
    if (!this.beginEnding()) return;
    this.inOven = true;
    const { scene, cfg } = this;
    const slot = this.oven.slot;
    const dish = this.dish.container;
    dish.setDepth(210);
    app.audio.playSfx('whoosh');
    scene.tweens.add({ targets: dish, x: slot.x, y: slot.y, scale: cfg.appliance.slotScale, duration: 380, ease: 'Cubic.easeOut', onComplete: () => this.bake() });
  }

  private bake(): void {
    const { scene, cfg } = this;
    // Melt the cheese, toast the toppings.
    const d = this.dish;
    const fadeIn = cfg.transform.showOverlays.map((id) => d.overlay(id)).filter(Boolean);
    const fadeOut = cfg.transform.hideLayers.map((id) => d.layerImage(id)).filter(Boolean);
    scene.tweens.add({ targets: fadeIn, alpha: 1, duration: cfg.durationMs * 0.8, delay: cfg.durationMs * 0.1 });
    scene.tweens.add({ targets: fadeOut, alpha: 0, duration: cfg.durationMs * 0.8, delay: cfg.durationMs * 0.1 });

    this.oven.bake({ durationMs: cfg.durationMs, glow: cfg.glow, bubble: 'pizza.cheese-bubble', voice: cfg.cookingVoice }, () => {
      if (cfg.transform.pieceTint) d.tintPieces(cfg.transform.pieceTint);
      if (cfg.voice.done) app.voice.say(cfg.voice.done);
      // Out it comes, steaming, and the oven slides away.
      scene.time.delayedCall(700, () => {
        const target = this.ctx.dishHome();
        d.container.setDepth(500);
        scene.tweens.add({
          targets: d.container,
          x: target.x,
          y: target.y,
          scale: 1,
          duration: 800,
          ease: 'Back.easeOut',
          onComplete: () => {
            setBaseScale(d.container, 1);
            d.container.setDepth(100);
            sparkleBurst(scene, d.x, d.y, 26);
            app.audio.playSfx('sparkle');
            this.steamFromFood();
          },
        });
        this.oven.slideAway();
        scene.time.delayedCall(1800, () => this.finish());
      });
    });
  }

  /** Curly steam rising off the hot food for a while after it comes out. */
  private steamFromFood(): void {
    const scene = this.scene;
    const home = this.ctx.dishHome();
    const ev = scene.time.addEvent({
      delay: 420,
      repeat: 14,
      callback: () => {
        const w = addArt(scene, home.x + Phaser.Math.Between(-180, 180), home.y + Phaser.Math.Between(-60, 80), 'pizza.steam-wisp').setDepth(470).setAlpha(0);
        scene.tweens.add({ targets: w, y: w.y - 170, alpha: { from: 0.75, to: 0 }, duration: 1700, ease: 'Sine.easeOut', onComplete: () => w.destroy() });
      },
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ev.remove());
  }
}
