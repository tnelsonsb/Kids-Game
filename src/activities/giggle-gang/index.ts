import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { GIGGLE_GANG } from './recipe';
import { GIGGLE_GANG_VOICE } from './voice';

/** Catch the Giggle Gang: the Whoosh Squad engine playing Scoot's game. */
class GiggleGangScene extends HeroScene {
  constructor() {
    super(GIGGLE_GANG);
  }
}

registerActivity({
  id: 'giggle-gang',
  world: 'scoot',
  title: 'Giggle Gang',
  icon: 'ui.tile-giggle-gang',
  color: 0xf0407f,
  scenes: [GiggleGangScene],
  art: ['squad', 'gang'],
  entryScene: GIGGLE_GANG.sceneKey,
  voiceLines: GIGGLE_GANG_VOICE,
  view3d: 'on',
  hero: 'scoot',
  nameVoice: 'giggle.name',
  stickers: GIGGLE_GANG.stickers,
});
