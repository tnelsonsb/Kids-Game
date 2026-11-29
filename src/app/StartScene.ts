import { addBackdrop } from '../core/ui/Backdrop';
import { createPlayButton } from '../core/ui/PlayButton';
import { BaseScene } from '../core/scenes/BaseScene';
import { DESIGN } from '../core/layout';
import { app } from './context';
import { START_SCENE } from './startConfig';

/**
 * The very first screen: one big bouncy play button.
 * That first tap also unlocks sound and speech (an iOS requirement).
 */
export class StartScene extends BaseScene {
  constructor() {
    super('Start');
  }

  create(): void {
    this.setupScene({ music: 'title' });
    addBackdrop(this);

    const button = createPlayButton(this, DESIGN.cx, DESIGN.cy, () => {
      this.goTo(START_SCENE); // (goTo stops any voice, so speak after it)
      app.voice.say('common.letsCook');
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
