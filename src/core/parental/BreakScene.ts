import Phaser from 'phaser';
import { queueImages } from '../../app/artLoader';
import { app } from '../../app/context';
import { imagesWithKeys } from '../../manifests/images';
import { sparkleBurst } from '../fx/particles';
import { DESIGN, RENDER_SCALE } from '../layout';
import { BaseScene } from '../scenes/BaseScene';
import { layerFor } from '../three/mode';
import { addBackdrop } from '../ui/Backdrop';
import { createChef } from '../ui/Chef';

/**
 * "Time for a break": shown when the play-time limit is reached.
 * A calm night sky, a sleeping chef, floating Zzz's and a lullaby. Nothing to
 * do here (taps just twinkle), until a grown-up ends the break with the
 * parent button, or an hour passes.
 */
export class BreakScene extends BaseScene {
  private lastShush = 0;

  constructor() {
    super('Break');
  }

  /** The night picture exists only in 3D (in 2D the sky below is drawn in code). */
  preload(): void {
    queueImages(this, imagesWithKeys(['bg.night']));
  }

  create(): void {
    this.setupScene({ music: 'lullaby', chef: true });
    app.voice.stop();

    if (layerFor(this) && this.textures.exists('bg.night')) {
      addBackdrop(this, 'bg.night', 0);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.textures.remove('bg.night')); // (big, and rarely seen)
    } else this.drawNight();

    // Twinkling stars
    for (let i = 0; i < 40; i++) {
      const star = this.add
        .image(Phaser.Math.Between(-200, DESIGN.width + 200), Phaser.Math.Between(-100, 700), 'fx.star')
        .setScale(Phaser.Math.FloatBetween(0.15, 0.4) / RENDER_SCALE)
        .setTint(0xfff6d0)
        .setAlpha(Phaser.Math.FloatBetween(0.3, 0.9))
        .setDepth(-95);
      this.tweens.add({
        targets: star,
        alpha: 0.15,
        duration: Phaser.Math.Between(900, 2400),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
        ease: 'Sine.easeInOut',
      });
    }

    // The chef, fast asleep
    const chef = createChef(this, DESIGN.cx, 860, 0.85);
    chef.sleep();

    // Floating Zzz
    this.time.addEvent({ delay: 1400, loop: true, callback: () => this.floatZ(chef.container.x + 90, chef.container.y - 380) });

    this.time.delayedCall(900, () => app.voice.say('common.breakTime'));

    // Taps just twinkle (and now and then a gentle "shhh").
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      sparkleBurst(this, p.x, p.y, 6, [0xfff6d0, 0xffffff]);
      if (this.time.now - this.lastShush > 10000) {
        this.lastShush = this.time.now;
        app.voice.say('common.sleepy');
      }
    });
  }

  /** The flat night: sky, moon and a soft hill to rest on. */
  private drawNight(): void {
    // (Drawn larger than the stage, for wide screens.)
    const sky = this.add.graphics().setDepth(-100);
    sky.fillGradientStyle(0x1d2b5a, 0x1d2b5a, 0x5a4b8a, 0x5a4b8a, 1);
    sky.fillRect(-600, -400, DESIGN.width + 1200, DESIGN.height + 800);

    const moon = this.add.circle(1280, 260, 110, 0xfff3c4).setDepth(-90);
    this.add.circle(1240, 230, 22, 0xf2e2a8).setDepth(-89);
    this.add.circle(1320, 300, 14, 0xf2e2a8).setDepth(-89);
    this.tweens.add({ targets: moon, scale: 1.04, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const hill = this.add.graphics().setDepth(-80);
    hill.fillStyle(0x3b6b4a, 1);
    hill.fillEllipse(DESIGN.cx, 1220, 2600, 560);
  }

  private floatZ(x: number, y: number): void {
    const z = this.add
      .text(x, y, 'Z', { fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif', fontSize: '64px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setAlpha(0)
      .setResolution(RENDER_SCALE);
    this.tweens.add({
      targets: z,
      x: x + Phaser.Math.Between(40, 120),
      y: y - 220,
      alpha: { from: 0.9, to: 0 },
      scale: { from: 0.6, to: 1.3 },
      angle: Phaser.Math.Between(-20, 20),
      duration: 2800,
      ease: 'Sine.easeOut',
      onComplete: () => z.destroy(),
    });
  }
}
