import { registerActivity } from '../../app/registry';
import { GarageScene } from '../../core/garage/GarageScene';
import { MONSTER_TRUCK } from './recipe';
import { MONSTER_TRUCK_VOICE } from './voice';

/** The monster truck: the garage engine playing the monster truck recipe. */
class MonsterTruckScene extends GarageScene {
  constructor() {
    super(MONSTER_TRUCK);
  }
}

registerActivity({
  id: 'monster-truck',
  world: 'garage',
  title: 'Monster Truck',
  icon: 'ui.tile-monster-truck',
  color: 0x7bd148,
  scenes: [MonsterTruckScene],
  art: ['garage', 'monstertruck'],
  entryScene: MONSTER_TRUCK.sceneKey,
  voiceLines: MONSTER_TRUCK_VOICE,
  nameVoice: 'monstertruck.name',
  view3d: 'test',
  stickers: MONSTER_TRUCK.stickers,
});
