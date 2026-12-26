import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { ROOFTOP_SWING } from './recipe';
import { ROOFTOP_SWING_VOICE } from './voice';

/** Rooftop swing: the Whoosh Squad engine playing Zip's game. */
class RooftopSwingScene extends HeroScene {
  constructor() {
    super(ROOFTOP_SWING);
  }
}

registerActivity({
  id: 'rooftop-swing',
  world: 'hero',
  title: 'Rooftop swing',
  icon: 'ui.tile-rooftop-swing',
  color: 0x25a7a5,
  scenes: [RooftopSwingScene],
  art: ['squad', 'swing'],
  entryScene: ROOFTOP_SWING.sceneKey,
  voiceLines: ROOFTOP_SWING_VOICE,
  view3d: 'on',
  hero: 'zip',
  nameVoice: 'swing.name',
  stickers: ROOFTOP_SWING.stickers,
});
