import { registerActivity } from '../../app/registry';
import { GarageScene } from '../../core/garage/GarageScene';
import { RACE_CAR } from './recipe';
import { RACE_CAR_VOICE } from './voice';

/** The race car: the garage engine playing the race car recipe. */
class RaceCarScene extends GarageScene {
  constructor() {
    super(RACE_CAR);
  }
}

registerActivity({
  id: 'race-car',
  world: 'garage',
  title: 'Race Car',
  icon: 'ui.tile-race-car',
  color: 0xffb400,
  scenes: [RaceCarScene],
  art: ['garage', 'racecar'],
  entryScene: RACE_CAR.sceneKey,
  voiceLines: RACE_CAR_VOICE,
  nameVoice: 'racecar.name',
  view3d: 'test',
  stickers: RACE_CAR.stickers,
});
