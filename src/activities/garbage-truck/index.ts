import { registerActivity } from '../../app/registry';
import { CityScene } from '../../core/city/CityScene';
import { GARBAGE_TRUCK } from './recipe';
import { GARBAGE_VOICE } from './voice';

/** The garbage truck: the city engine playing its first game (collect, crush, tip, sort). */
class GarbageTruckScene extends CityScene {
  constructor() {
    super(GARBAGE_TRUCK);
  }
}

registerActivity({
  id: 'garbage-truck',
  world: 'city',
  title: 'Garbage truck',
  icon: 'ui.tile-garbage-truck',
  color: 0x5cc46a,
  scenes: [GarbageTruckScene],
  art: ['city', 'garbage'],
  entryScene: GARBAGE_TRUCK.sceneKey,
  voiceLines: GARBAGE_VOICE,
  view3d: 'on',
  nameVoice: 'garbage.name',
  stickers: GARBAGE_TRUCK.stickers,
});
