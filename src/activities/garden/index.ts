import { registerActivity } from '../../app/registry';
import { FarmScene } from '../../core/farm/FarmScene';
import { GARDEN } from './recipe';
import { GARDEN_VOICE } from './voice';

/** Grow a garden: the farm engine playing the garden game (dig, plant, water, grow, pick). */
class GardenScene extends FarmScene {
  constructor() {
    super(GARDEN);
  }
}

registerActivity({
  id: 'garden',
  world: 'farm',
  title: 'Grow a garden',
  icon: 'ui.tile-garden',
  color: 0x8fd16a,
  scenes: [GardenScene],
  art: ['farm', 'garden'],
  entryScene: GARDEN.sceneKey,
  voiceLines: GARDEN_VOICE,
  view3d: 'test',
  nameVoice: 'garden.name',
  stickers: GARDEN.stickers,
});
