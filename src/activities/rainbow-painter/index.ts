import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { RAINBOW_PAINTER } from './recipe';
import { RAINBOW_PAINTER_VOICE } from './voice';

/** Rainbow Painter: the Whoosh Squad engine playing Kite's color mixing. */
class RainbowPainterScene extends HeroScene {
  constructor() {
    super(RAINBOW_PAINTER);
  }
}

registerActivity({
  id: 'rainbow-painter',
  world: 'kite',
  title: 'Rainbow Painter',
  icon: 'ui.tile-rainbow-painter',
  color: 0xffcb2e,
  scenes: [RainbowPainterScene],
  art: ['painter'],
  // (Borrowed from Kite's other games.)
  pictures: ['sky.kite', 'sky.bg-sky', 'sky.cloud-3', 'sky.umbrella-2'],
  models: ['painter', 'sky#(bg-sky|cloud-3|umbrella-2)$'],
  entryScene: RAINBOW_PAINTER.sceneKey,
  voiceLines: RAINBOW_PAINTER_VOICE,
  view3d: 'on',
  hero: 'kite',
  nameVoice: 'painter.name',
  stickers: RAINBOW_PAINTER.stickers,
});
