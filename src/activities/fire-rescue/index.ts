import { registerActivity } from '../../app/registry';
import { CityScene } from '../../core/city/CityScene';
import { FIRE_RESCUE } from './recipe';
import { FIRE_RESCUE_VOICE } from './voice';

/** Fire rescue: the city engine playing its second game (get ready, siren, ladder, spray). */
class FireRescueScene extends CityScene {
  constructor() {
    super(FIRE_RESCUE);
  }
}

registerActivity({
  id: 'fire-rescue',
  world: 'city',
  title: 'Fire rescue',
  icon: 'ui.tile-fire-rescue',
  color: 0xff5f57,
  scenes: [FireRescueScene],
  // (The truck's body is the garage's fire truck.)
  art: ['city', 'firetruck', 'rescue'],
  entryScene: FIRE_RESCUE.sceneKey,
  voiceLines: FIRE_RESCUE_VOICE,
  view3d: 'on',
  nameVoice: 'rescue.name',
  stickers: FIRE_RESCUE.stickers,
});
