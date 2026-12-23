import { registerActivity } from '../../app/registry';
import { CityScene } from '../../core/city/CityScene';
import { AIRPORT } from './recipe';
import { AIRPORT_VOICE } from './voice';

/** The airport: the city engine playing its fourth game (bags, stairs, take off, fly, land). */
class AirportScene extends CityScene {
  constructor() {
    super(AIRPORT);
  }
}

const RIDERS = ['cow', 'pig', 'bunny'];

registerActivity({
  id: 'airport',
  world: 'city',
  title: 'Airport',
  icon: 'ui.tile-airport',
  color: 0x4fc0ee,
  scenes: [AirportScene],
  art: ['airport'],
  // (The passengers are the farm's animals, borrowed without the farmyard.)
  pictures: [...RIDERS.flatMap((a) => [`farm.${a}-body`, `farm.${a}-head`]), 'farm.eye', 'farm.mouth'],
  models: ['airport', `farm#${RIDERS.join('|')}`],
  entryScene: AIRPORT.sceneKey,
  voiceLines: AIRPORT_VOICE,
  view3d: 'on',
  nameVoice: 'airport.name',
  stickers: AIRPORT.stickers,
});
