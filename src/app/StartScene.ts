import Phaser from 'phaser';
import { addArt, baseScale } from '../core/art';
import { popIn, stretch } from '../core/fx/juice';
import { sparkleBurst } from '../core/fx/particles';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef } from '../core/ui/Chef';
import { createPlayButton } from '../core/ui/PlayButton';
import { isRasterArt } from '../manifests/images';
import { app } from './context';
import { START_SCENE } from './startConfig';

/**
 * The title screen: a happy pizza logo with a bouncing chef hat, the chef
 * waving hello, and one big bouncy play button.
 * That first tap also unlocks sound and speech (an iOS requirement).
 */
export class StartScene extends BaseScene {
  constructor() {
    super('Start');
  }

  create(): void {
    this.setupScene({ music: 'title' });
    addBackdrop(this);

    // Logo: the pizza, plus its hat as a separate piece that bounces.
    const logo = addArt(this, DESIGN.cx, 370, 'ui.title-logo').setDepth(10);
    const hat = addArt(this, DESIGN.cx, 232, 'ui.title-logo-hat').setDepth(11).setOrigin(0.5, 0.85);
    // A painted logo with its hat drawn in doesn't need our separate SVG hat.
    if (isRasterArt('ui.title-logo') && !isRasterArt('ui.title-logo-hat')) hat.setVisible(false);
    popIn(this, logo, 100, 600);
    popIn(this, hat, 450, 600);
    this.time.delayedCall(1100, () => {
      this.tweens.add({ targets: [logo, hat], y: '-=10', duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: hat, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const hb = baseScale(hat);
      this.tweens.add({ targets: hat, scaleY: hb.y * 1.08, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    const chef = createChef(this, 330, 830, 0.72).setDepth(20);
    popIn(this, chef.container, 300, 600);
    this.time.delayedCall(900, () => chef.wave());

    const button = createPlayButton(this, 1000, 830, () => {
      chef.cheer();
      this.goTo(START_SCENE); // (goTo stops any voice, so speak after it)
      app.voice.say('common.letsCook');
    });

    // Tapping the logo or the chef is fun too.
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (chef.hitTest(p.x, p.y)) chef.tickle();
      else if (Phaser.Math.Distance.Between(p.x, p.y, logo.x, logo.y) < 220) {
        stretch(this, logo, 0.15);
        sparkleBurst(this, p.x, p.y, 10);
        app.audio.playSfx('boing');
      }
    });

    this.useIdleHint({
      firstDelayMs: 3500,
      repeatMs: 7000,
      onHint: (count) => {
        this.hand.showTap(button.x + 40, button.y + 40);
        // Speech only works after the first tap, so this mostly helps on return visits.
        if (count % 2 === 1) app.voice.say('common.tapToPlay');
      },
    });
  }
}
