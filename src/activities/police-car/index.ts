import { registerActivity } from '../../app/registry';
import { GarageScene } from '../../core/garage/GarageScene';
import { POLICE_CAR } from './recipe';
import { POLICE_CAR_VOICE } from './voice';

/** The police car: the garage engine playing the police car recipe. */
class PoliceCarScene extends GarageScene {
  constructor() {
    super(POLICE_CAR);
  }
}

registerActivity({
  id: 'police-car',
  world: 'garage',
  title: 'Police Car',
  icon: 'ui.tile-police-car',
  color: 0x4da3ff,
  scenes: [PoliceCarScene],
  art: ['garage', 'policecar'],
  entryScene: POLICE_CAR.sceneKey,
  voiceLines: POLICE_CAR_VOICE,
  nameVoice: 'policecar.name',
  view3d: 'test',
  stickers: POLICE_CAR.stickers,
});
