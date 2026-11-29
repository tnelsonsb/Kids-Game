import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { puff, sparkleBurst } from '../../fx/particles';
import { RENDER_SCALE } from '../../layout';
import type { CookStepConfig } from '../types';
import { Step } from './Step';

/**
 * COOK: slide the food into the oven (drag it, or just tap it), then watch:
 * the door closes, it glows, steam puffs, the timer spins, the cheese melts,
 * DING, and the door pops open.
 */
export class CookStep extends Step<CookStepConfig> {
  private body!: Phaser.GameObjects.Image;
  private door!: Phaser.GameObjects.Image;
  private timer!: Phaser.GameObjects.Image;
  private timerHand!: Phaser.GameObjects.Image;
  private glow?: Phaser.GameObjects.Image;
  private holding = false;
  private grabOffset = { x: 0, y: 0 };
  private downAt = { x: 0, y: 0 };
  private inOven = false;

  start(): void {
    const { scene, cfg } = this;
    const a = cfg.appliance;
    this.ctx.setBoardVisible(false);

    this.body = addArt(scene, a.x, a.y, a.body).setDepth(200);
    this.door = addArt(scene, a.x + a.door_at.x, a.y + a.door_at.y, a.door).setOrigin(0.5, 1).setDepth(230);
    this.timer = addArt(scene, a.x + a.timer_at.x, a.y + a.timer_at.y, a.timer).setDepth(240);
    this.timerHand = addArt(scene, this.timer.x, this.timer.y, a.timerHand).setOrigin(0.5, 0.9).setDepth(241);
    // The door starts open (folded down).
    const db = baseScale(this.door);
    this.door.setScale(db.x, db.y * 0.12);
    for (const [i, o] of [this.body, this.timer, this.timerHand].entries()) popIn(scene, o, i * 80);
    this.onCleanup(() => [this.body, this.door, this.timer, this.timerHand, this.glow].forEach((o) => o?.destroy()));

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
      this.ctx.hand.showDrag({ x: cfg.waitAt.x, y: cfg.waitAt.y }, this.slotPoint());
      if (cfg.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(cfg.voice.hint);
    });
  }

  private slotPoint(): { x: number; y: number } {
    const a = this.cfg.appliance;
    return { x: a.x + a.slot.x, y: a.y + a.slot.y };
  }

  private press(pointer: Phaser.Input.Pointer): void {
    const p = this.stagePoint(pointer);
    // Tapping the oven while it bakes: a happy wobble.
    if (this.inOven) {
      if (Phaser.Math.Distance.Between(p.x, p.y, this.body.x, this.body.y) < 420) {
        wobble(this.scene, this.body, 3);
        app.audio.playSfx('boing', { volume: 0.5 });
      }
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
    const slot = this.slotPoint();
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
    const slot = this.slotPoint();
    const dish = this.dish.container;
    dish.setDepth(210);
    app.audio.playSfx('whoosh');
    scene.tweens.add({
      targets: dish,
      x: slot.x,
      y: slot.y,
      scale: cfg.appliance.slotScale,
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => this.closeDoorAndBake(),
    });
  }

  private closeDoorAndBake(): void {
    const { scene, cfg } = this;
    const db = baseScale(this.door);
    scene.tweens.add({ targets: this.door, scaleY: db.y, duration: 380, ease: 'Back.easeOut' });
    app.audio.playSfx('clunk');
    squash(scene, this.body, 0.05);
    if (cfg.cookingVoice) scene.time.delayedCall(500, () => app.voice.say(cfg.cookingVoice!));

    // Warm glow inside.
    const slot = this.slotPoint();
    this.glow = scene.add
      .image(slot.x, slot.y, 'fx.dot')
      .setTint(cfg.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(7 / RENDER_SCALE, 4.2 / RENDER_SCALE)
      .setAlpha(0)
      .setDepth(220);
    scene.tweens.add({ targets: this.glow, alpha: { from: 0.2, to: 0.55 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Timer hand goes all the way around.
    scene.tweens.add({ targets: this.timerHand, angle: 360, duration: cfg.durationMs, ease: 'Linear' });

    // Melt the cheese, toast the toppings.
    const d = this.dish;
    const fadeIn = cfg.transform.showOverlays.map((id) => d.overlay(id)).filter(Boolean);
    const fadeOut = cfg.transform.hideLayers.map((id) => d.layerImage(id)).filter(Boolean);
    scene.tweens.add({ targets: fadeIn, alpha: 1, duration: cfg.durationMs * 0.8, delay: cfg.durationMs * 0.1 });
    scene.tweens.add({ targets: fadeOut, alpha: 0, duration: cfg.durationMs * 0.8, delay: cfg.durationMs * 0.1 });

    // Steam and sizzle while it bakes.
    const top = { x: this.body.x, y: this.body.y - this.body.displayHeight / 2 };
    const steam = scene.time.addEvent({
      delay: 380,
      loop: true,
      callback: () => this.steamPuff(top.x + Phaser.Math.Between(-160, 160), top.y + 20),
    });
    const sizzle = scene.time.addEvent({
      delay: 1300,
      loop: true,
      callback: () => app.audio.playSfx('sizzle', { volume: 0.7 }),
    });
    const tick = scene.time.addEvent({ delay: 500, loop: true, callback: () => app.audio.playSfx('tick') });
    const bubbles = scene.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => this.cheeseBubble(slot.x + Phaser.Math.Between(-110, 110), slot.y + Phaser.Math.Between(-60, 60)),
    });
    app.audio.playSfx('sizzle', { volume: 0.7 });

    scene.time.delayedCall(cfg.durationMs, () => {
      steam.remove();
      sizzle.remove();
      tick.remove();
      bubbles.remove();
      if (cfg.transform.pieceTint) d.tintPieces(cfg.transform.pieceTint);
      this.openDoor();
    });
  }

  /** A little cheese bubble that grows and pops (seen through the oven window). */
  private cheeseBubble(x: number, y: number): void {
    const b = addArt(this.scene, x, y, 'pizza.cheese-bubble').setDepth(215);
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

  /** Curly steam rising off the hot food for a while after it comes out. */
  private steamFromFood(): void {
    const scene = this.scene;
    const home = this.ctx.dishHome();
    const ev = scene.time.addEvent({
      delay: 420,
      repeat: 14,
      callback: () => {
        const w = addArt(scene, home.x + Phaser.Math.Between(-180, 180), home.y + Phaser.Math.Between(-60, 80), 'pizza.steam-wisp')
          .setDepth(470)
          .setAlpha(0);
        scene.tweens.add({
          targets: w,
          y: w.y - 170,
          alpha: { from: 0.75, to: 0 },
          duration: 1700,
          ease: 'Sine.easeOut',
          onComplete: () => w.destroy(),
        });
      },
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ev.remove());
  }

  private steamPuff(x: number, y: number): void {
    const s = this.scene.add
      .image(x, y, 'fx.dot')
      .setAlpha(0.65)
      .setScale(0.6 / RENDER_SCALE)
      .setDepth(250);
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

  private openDoor(): void {
    const { scene, cfg } = this;
    app.audio.playSfx('ding');
    app.haptics.play('success');
    if (cfg.voice.done) app.voice.say(cfg.voice.done);
    this.glow?.destroy();
    this.glow = undefined;
    const db = baseScale(this.door);
    scene.tweens.add({ targets: this.door, scaleY: db.y * 0.12, duration: 600, ease: 'Bounce.easeOut' });
    squash(scene, this.body, 0.08);
    puff(scene, this.slotPoint().x, this.slotPoint().y - 60, 0xffffff, 16);

    scene.time.delayedCall(700, () => {
      const d = this.dish;
      const target = this.ctx.dishHome();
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
      d.container.setDepth(500);
      // Oven slides away.
      scene.tweens.add({
        targets: [this.body, this.door, this.timer, this.timerHand],
        alpha: 0,
        x: '+=200',
        duration: 500,
        delay: 500,
      });
      scene.time.delayedCall(1800, () => this.finish());
    });
  }
}
