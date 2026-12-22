import { registerActivity } from '../../app/registry';
import { GarageScene } from '../../core/garage/GarageScene';
import { FIRE_TRUCK } from './recipe';
import { FIRE_TRUCK_VOICE } from './voice';

/** The fire truck: the garage engine playing the fire truck recipe. */
class FireTruckScene extends GarageScene {
  constructor() {
    super(FIRE_TRUCK);
  }
}

registerActivity({
  id: 'fire-truck',
  world: 'garage',
  title: 'Fire Truck',
  icon: 'ui.tile-fire-truck',
  color: 0xff4d4d,
  scenes: [FireTruckScene],
  art: ['garage', 'firetruck'],
  entryScene: FIRE_TRUCK.sceneKey,
  voiceLines: FIRE_TRUCK_VOICE,
  nameVoice: 'firetruck.name',
  view3d: 'test',
  stickers: FIRE_TRUCK.stickers,
});
