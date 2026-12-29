import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { SKY_RESCUE } from './recipe';
import { SKY_RESCUE_VOICE } from './voice';

/** Fly to the rescue: the Whoosh Squad engine playing Kite's game. */
class SkyRescueScene extends HeroScene {
  constructor() {
    super(SKY_RESCUE);
  }
}

registerActivity({
  id: 'sky-rescue',
  world: 'kite',
  title: 'Sky Rescue',
  icon: 'ui.tile-sky-rescue',
  color: 0xffcb2e,
  scenes: [SkyRescueScene],
  art: ['squad', 'sky'],
  entryScene: SKY_RESCUE.sceneKey,
  voiceLines: SKY_RESCUE_VOICE,
  view3d: 'on',
  hero: 'kite',
  nameVoice: 'sky.name',
  stickers: SKY_RESCUE.stickers,
});
