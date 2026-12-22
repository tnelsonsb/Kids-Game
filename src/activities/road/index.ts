import { registerActivity } from '../../app/registry';
import { ConstructionScene } from '../../core/construction/ConstructionScene';
import { ROAD } from './recipe';
import { ROAD_VOICE } from './voice';

/** Build a road: the construction engine playing the road job. */
class RoadScene extends ConstructionScene {
  constructor() {
    super(ROAD);
  }
}

registerActivity({
  id: 'road',
  world: 'construction',
  title: 'Road',
  icon: 'ui.tile-road',
  color: 0x5b5f69,
  scenes: [RoadScene],
  view3d: 'test',
  art: ['construction', 'road'],
  entryScene: ROAD.sceneKey,
  voiceLines: ROAD_VOICE,
  nameVoice: 'road.name',
  stickers: ROAD.stickers,
});
